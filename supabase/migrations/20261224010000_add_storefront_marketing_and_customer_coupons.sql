-- Storefront campaigns, category videos and assigned loyalty coupons.
alter table public.categories
  add column if not exists hero_video_url text;

create table if not exists public.storefront_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  campaign_type text not null check (campaign_type in ('occasion','sale')),
  description text,
  image_url text,
  video_url text,
  accent_color text not null default '#087f82' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  default_discount_percent integer not null default 0 check (default_discount_percent between 0 and 90),
  is_active boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order integer not null default 100,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at),
  check (campaign_type <> 'sale' or default_discount_percent between 1 and 90)
);

create table if not exists public.storefront_campaign_products (
  campaign_id uuid not null references public.storefront_campaigns(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  sort_order integer not null default 100,
  discount_percent integer not null default 0 check (discount_percent between 0 and 90),
  created_at timestamptz not null default now(),
  primary key (campaign_id, product_id)
);
create index if not exists storefront_campaign_products_product_idx
  on public.storefront_campaign_products(product_id, campaign_id);

create table if not exists public.discount_coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9-]{5,32}$'),
  title text not null check (char_length(btrim(title)) between 2 and 120),
  discount_percent integer not null check (discount_percent between 1 and 90),
  max_discount_toman bigint not null check (max_discount_toman > 0),
  min_order_toman bigint not null default 0 check (min_order_toman >= 0),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  redeemed_count integer not null default 0 check (redeemed_count >= 0),
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at > starts_at),
  check (max_redemptions is null or redeemed_count <= max_redemptions)
);

create table if not exists public.customer_coupon_assignments (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.discount_coupons(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  phone_snapshot text,
  status text not null default 'assigned' check (status in ('assigned','redeemed','expired')),
  sms_status text not null default 'not_configured' check (sms_status in ('not_configured','queued','sent','failed')),
  sms_error text,
  order_id uuid references public.orders(id) on delete set null,
  assigned_at timestamptz not null default now(),
  redeemed_at timestamptz,
  unique (coupon_id, customer_id)
);
create index if not exists customer_coupon_assignments_customer_idx
  on public.customer_coupon_assignments(customer_id, assigned_at desc);
create index if not exists customer_coupon_assignments_coupon_idx
  on public.customer_coupon_assignments(coupon_id, status);

alter table public.orders
  add column if not exists coupon_id uuid references public.discount_coupons(id) on delete set null,
  add column if not exists coupon_code_snapshot text;

drop trigger if exists storefront_campaigns_updated_at on public.storefront_campaigns;
create trigger storefront_campaigns_updated_at before update on public.storefront_campaigns
  for each row execute function public.set_updated_at();
drop trigger if exists discount_coupons_updated_at on public.discount_coupons;
create trigger discount_coupons_updated_at before update on public.discount_coupons
  for each row execute function public.set_updated_at();

alter table public.storefront_campaigns enable row level security;
alter table public.storefront_campaign_products enable row level security;
alter table public.discount_coupons enable row level security;
alter table public.customer_coupon_assignments enable row level security;

drop policy if exists storefront_campaigns_public_read on public.storefront_campaigns;
create policy storefront_campaigns_public_read on public.storefront_campaigns
  for select to anon, authenticated
  using (
    is_active
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  );
drop policy if exists storefront_campaigns_staff_manage on public.storefront_campaigns;
create policy storefront_campaigns_staff_manage on public.storefront_campaigns
  for all to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));

drop policy if exists storefront_campaign_products_public_read on public.storefront_campaign_products;
create policy storefront_campaign_products_public_read on public.storefront_campaign_products
  for select to anon, authenticated
  using (exists (
    select 1 from public.storefront_campaigns c
    where c.id = campaign_id and c.is_active
      and (c.starts_at is null or c.starts_at <= now())
      and (c.ends_at is null or c.ends_at > now())
  ));
drop policy if exists storefront_campaign_products_staff_manage on public.storefront_campaign_products;
create policy storefront_campaign_products_staff_manage on public.storefront_campaign_products
  for all to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));

drop policy if exists discount_coupons_staff_manage on public.discount_coupons;
create policy discount_coupons_staff_manage on public.discount_coupons
  for all to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
drop policy if exists discount_coupons_assigned_customer_read on public.discount_coupons;
create policy discount_coupons_assigned_customer_read on public.discount_coupons
  for select to authenticated
  using (exists (
    select 1 from public.customer_coupon_assignments a
    where a.coupon_id = id and a.customer_id = (select auth.uid())
      and a.status = 'assigned'
  ));

drop policy if exists customer_coupon_assignments_staff_manage on public.customer_coupon_assignments;
create policy customer_coupon_assignments_staff_manage on public.customer_coupon_assignments
  for all to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
drop policy if exists customer_coupon_assignments_customer_read on public.customer_coupon_assignments;
create policy customer_coupon_assignments_customer_read on public.customer_coupon_assignments
  for select to authenticated
  using (customer_id = (select auth.uid()));

grant select on public.storefront_campaigns, public.storefront_campaign_products to anon, authenticated;
grant insert, update, delete on public.storefront_campaigns, public.storefront_campaign_products to authenticated;
grant select, insert, update, delete on public.discount_coupons, public.customer_coupon_assignments to authenticated;

-- The server calculates both campaign and assigned-coupon discounts inside the
-- same transaction that reserves stock and creates the order.
create or replace function public.create_order_from_cart_with_coupon(
  p_address_id uuid,
  p_customer_note text default null,
  p_coupon_code text default null
)
returns uuid language plpgsql security definer set search_path=''
as $$
declare
  v_user uuid := auth.uid();
  v_cart uuid;
  v_address jsonb;
  v_shipping bigint;
  v_configured boolean;
  v_order uuid;
  v_number text;
  v_subtotal bigint := 0;
  v_campaign_discount bigint := 0;
  v_coupon_discount bigint := 0;
  v_total_discount bigint := 0;
  v_discountable bigint := 0;
  v_line_price bigint;
  v_item record;
  v_coupon record;
  v_coupon_code text := upper(btrim(coalesce(p_coupon_code,'')));
begin
  if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
  if length(coalesce(p_customer_note,'')) > 1000 then raise exception 'note too long' using errcode='22023'; end if;

  select to_jsonb(a)-'user_id', s.shipping_fee_toman, s.shipping_configured
    into v_address, v_shipping, v_configured
  from public.addresses a cross join public.store_settings s
  where a.id = p_address_id and a.user_id = v_user and s.id = true;
  if v_address is null then raise exception 'address not found' using errcode='P0002'; end if;
  if not coalesce(v_configured,false) then raise exception 'shipping is not configured by store owner' using errcode='55000'; end if;

  select id into v_cart from public.carts where user_id = v_user for update;
  if v_cart is null or not exists(select 1 from public.cart_items where cart_id = v_cart) then
    raise exception 'cart is empty' using errcode='P0002';
  end if;

  for v_item in
    select ci.quantity, pv.id as variant_id, pv.sku, pv.price_toman, pv.stock_quantity,
      pv.is_active, p.status as product_status, p.id as product_id
    from public.cart_items ci
    join public.product_variants pv on pv.id = ci.variant_id
    join public.products p on p.id = pv.product_id
    where ci.cart_id = v_cart
    order by pv.id
    for update of pv
  loop
    if not v_item.is_active or v_item.product_status <> 'active'
      or v_item.stock_quantity < v_item.quantity then
      raise exception 'product unavailable or insufficient stock for SKU %', v_item.sku using errcode='23514';
    end if;
    v_subtotal := v_subtotal + (v_item.price_toman * v_item.quantity);
    select round(v_item.price_toman * (100 - coalesce(max(cp.discount_percent),0))::numeric / 100)::bigint
      into v_line_price
    from public.storefront_campaign_products cp
    join public.storefront_campaigns c on c.id = cp.campaign_id
    where cp.product_id = v_item.product_id and c.campaign_type = 'sale'
      and c.is_active
      and (c.starts_at is null or c.starts_at <= now())
      and (c.ends_at is null or c.ends_at > now());
    v_line_price := coalesce(v_line_price, v_item.price_toman);
    v_campaign_discount := v_campaign_discount + ((v_item.price_toman - v_line_price) * v_item.quantity);
  end loop;

  if v_subtotal > 9000000000000000 or v_shipping > 1000000000 then
    raise exception 'order total exceeds limit' using errcode='22003';
  end if;

  v_discountable := v_subtotal - v_campaign_discount;
  if v_coupon_code <> '' then
    select c.id, c.code, c.discount_percent, c.max_discount_toman, c.min_order_toman,
      c.starts_at, c.expires_at, c.max_redemptions, c.redeemed_count,
      a.id as assignment_id
    into v_coupon
    from public.discount_coupons c
    join public.customer_coupon_assignments a on a.coupon_id = c.id
    where c.code = v_coupon_code
      and c.is_active
      and c.starts_at <= now()
      and c.expires_at > now()
      and a.customer_id = v_user
      and a.status = 'assigned'
    for update of c, a;

    if not found then raise exception 'coupon_invalid_or_not_assigned' using errcode='22023'; end if;
    if v_coupon.max_redemptions is not null and v_coupon.redeemed_count >= v_coupon.max_redemptions then
      raise exception 'coupon_limit_reached' using errcode='55000';
    end if;
    if v_discountable < v_coupon.min_order_toman then
      raise exception 'coupon_minimum_not_met' using errcode='22023';
    end if;
    v_coupon_discount := least(
      round(v_discountable * v_coupon.discount_percent::numeric / 100)::bigint,
      v_coupon.max_discount_toman,
      v_discountable
    );
  end if;

  v_total_discount := v_campaign_discount + v_coupon_discount;
  v_number := 'DS-' || to_char(now(),'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into public.orders(
    order_number, user_id, status, payment_status, subtotal_toman, discount_toman,
    shipping_toman, total_toman, shipping_snapshot, customer_note,
    coupon_id, coupon_code_snapshot
  )
  values(
    v_number, v_user, 'pending_payment', 'unpaid', v_subtotal, v_total_discount,
    v_shipping, v_subtotal - v_total_discount + v_shipping, v_address,
    nullif(btrim(coalesce(p_customer_note,'')), ''),
    case when v_coupon_code = '' then null else v_coupon.id end,
    case when v_coupon_code = '' then null else v_coupon_code end
  )
  returning id into v_order;

  for v_item in
    select ci.quantity, pv.id as variant_id, pv.sku, pv.title as variant_title,
      pv.price_toman, p.name as product_name, p.id as product_id
    from public.cart_items ci
    join public.product_variants pv on pv.id = ci.variant_id
    join public.products p on p.id = pv.product_id
    where ci.cart_id = v_cart
    order by pv.id
  loop
    select round(v_item.price_toman * (100 - coalesce(max(cp.discount_percent),0))::numeric / 100)::bigint
      into v_line_price
    from public.storefront_campaign_products cp
    join public.storefront_campaigns c on c.id = cp.campaign_id
    where cp.product_id = v_item.product_id and c.campaign_type = 'sale'
      and c.is_active
      and (c.starts_at is null or c.starts_at <= now())
      and (c.ends_at is null or c.ends_at > now());
    v_line_price := coalesce(v_line_price, v_item.price_toman);

    insert into public.order_items(
      order_id, variant_id, product_name_snapshot, variant_name_snapshot,
      sku_snapshot, unit_price_toman, quantity, line_total_toman
    )
    values(
      v_order, v_item.variant_id, v_item.product_name, v_item.variant_title,
      v_item.sku, v_line_price, v_item.quantity, v_line_price * v_item.quantity
    );
    insert into public.inventory_movements(variant_id,delta,reason,reference,actor_id)
    values(v_item.variant_id,-v_item.quantity,'order_reserved',v_number,v_user);
  end loop;

  if v_coupon_code <> '' then
    update public.discount_coupons
      set redeemed_count = redeemed_count + 1
      where id = v_coupon.id;
    update public.customer_coupon_assignments
      set status = 'redeemed', redeemed_at = now(), order_id = v_order
      where id = v_coupon.assignment_id;
  end if;

  delete from public.cart_items where cart_id = v_cart;
  update public.carts set updated_at = now() where id = v_cart;
  return v_order;
end;
$$;

revoke all on function public.create_order_from_cart_with_coupon(uuid,text,text) from public, anon, authenticated;
grant execute on function public.create_order_from_cart_with_coupon(uuid,text,text) to authenticated;
