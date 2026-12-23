-- Reserve customer coupons during pending checkout; consume only on paid orders.
alter table public.customer_coupon_assignments
  drop constraint if exists customer_coupon_assignments_status_check;
alter table public.customer_coupon_assignments
  add constraint customer_coupon_assignments_status_check
  check (status in ('assigned','reserved','redeemed','expired'));

create index if not exists customer_coupon_assignments_order_idx
  on public.customer_coupon_assignments(order_id) where order_id is not null;

create or replace function private.create_order_from_cart_with_coupon(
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
  v_verified_phone text;
  v_phone_confirmed_at timestamptz;
  v_national_code text;
  v_coupon_code text := upper(btrim(coalesce(p_coupon_code,'')));
begin
  if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
  if length(coalesce(p_customer_note,'')) > 1000 then raise exception 'note too long' using errcode='22023'; end if;

  select u.phone, u.phone_confirmed_at
    into v_verified_phone, v_phone_confirmed_at
  from auth.users u where u.id = v_user;
  if v_verified_phone is null or v_phone_confirmed_at is null
    or private.normalize_iran_phone(v_verified_phone) is null then
    raise exception 'verified phone required' using errcode='42501';
  end if;

  select p.national_code into v_national_code
  from public.profiles p where p.id = v_user;
  if not private.is_valid_iran_national_code(v_national_code) then
    raise exception 'valid national code required' using errcode='22023';
  end if;

  select to_jsonb(a)-'user_id', s.shipping_fee_toman, s.shipping_configured
    into v_address, v_shipping, v_configured
  from public.addresses a cross join public.store_settings s
  where a.id = p_address_id and a.user_id = v_user and s.id = true;
  if v_address is null then raise exception 'address not found' using errcode='P0002'; end if;
  if not coalesce(v_configured,false) then raise exception 'shipping is not configured by store owner' using errcode='55000'; end if;
  if coalesce(v_address->>'recipient_name','') !~ '.{2,}'
    or coalesce(v_address->>'province','') = ''
    or coalesce(v_address->>'city','') = ''
    or coalesce(v_address->>'address_line','') !~ '.{8,}'
    or coalesce(v_address->>'postal_code','') !~ '^[0-9]{10}$' then
    raise exception 'complete delivery address required' using errcode='22023';
  end if;
  if private.normalize_iran_phone(v_address->>'phone')
    is distinct from private.normalize_iran_phone(v_verified_phone) then
    raise exception 'delivery phone must match verified phone' using errcode='22023';
  end if;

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
    if v_item.price_toman <= 0 then
      raise exception 'product price is not configured for SKU %', v_item.sku using errcode='23514';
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
    national_code_snapshot, coupon_id, coupon_code_snapshot
  )
  values(
    v_number, v_user, 'pending_payment', 'unpaid', v_subtotal, v_total_discount,
    v_shipping, v_subtotal - v_total_discount + v_shipping, v_address,
    nullif(btrim(coalesce(p_customer_note,'')), ''),
    v_national_code,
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
    -- Count an active reservation against the coupon limit immediately,
    -- but only mark the coupon redeemed after the order is paid.
    update public.discount_coupons
      set redeemed_count = redeemed_count + 1
      where id = v_coupon.id;
    update public.customer_coupon_assignments
      set status = 'reserved', redeemed_at = null, order_id = v_order
      where id = v_coupon.assignment_id;
  end if;

  delete from public.cart_items where cart_id = v_cart;
  update public.carts set updated_at = now() where id = v_cart;
  return v_order;
end;
$$;

revoke all on function private.create_order_from_cart_with_coupon(uuid,text,text) from public, anon, authenticated;
grant execute on function private.create_order_from_cart_with_coupon(uuid,text,text) to authenticated;



create or replace function private.sync_customer_coupon_assignment_status()
returns trigger language plpgsql security definer set search_path=''
as $$
declare
  v_changed integer := 0;
begin
  if new.coupon_id is null then return new; end if;

  if new.payment_status = 'paid' and old.payment_status is distinct from 'paid' then
    update public.customer_coupon_assignments
      set status = 'redeemed', redeemed_at = now()
      where coupon_id = new.coupon_id
        and order_id = new.id
        and status = 'reserved';
  elsif new.status = 'cancelled' and old.status is distinct from 'cancelled'
    and new.payment_status <> 'paid' then
    update public.customer_coupon_assignments
      set status = 'assigned', order_id = null, redeemed_at = null
      where coupon_id = new.coupon_id
        and order_id = new.id
        and status = 'reserved';
    get diagnostics v_changed = row_count;

    if v_changed > 0 then
      update public.discount_coupons
        set redeemed_count = greatest(redeemed_count - v_changed, 0)
        where id = new.coupon_id;
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.sync_customer_coupon_assignment_status() from public, anon, authenticated;

drop trigger if exists customer_coupon_assignment_order_sync on public.orders;
create trigger customer_coupon_assignment_order_sync
  after update of status, payment_status on public.orders
  for each row execute function private.sync_customer_coupon_assignment_status();
