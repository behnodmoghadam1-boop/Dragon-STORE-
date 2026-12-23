-- Move the coupon-aware order writer behind the private schema and keep
-- only a SECURITY INVOKER RPC wrapper in the exposed public schema.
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

revoke all on function private.create_order_from_cart_with_coupon(uuid,text,text) from public, anon, authenticated;
grant execute on function private.create_order_from_cart_with_coupon(uuid,text,text) to authenticated;

create or replace function public.create_order_from_cart_with_coupon(
  p_address_id uuid,
  p_customer_note text default null,
  p_coupon_code text default null
)
returns uuid language sql security invoker set search_path=''
as $$
  select private.create_order_from_cart_with_coupon(p_address_id,p_customer_note,p_coupon_code);
$$;
revoke all on function public.create_order_from_cart_with_coupon(uuid,text,text) from public, anon, authenticated;
grant execute on function public.create_order_from_cart_with_coupon(uuid,text,text) to authenticated;

revoke all on table
  public.storefront_campaigns,
  public.storefront_campaign_products,
  public.discount_coupons,
  public.customer_coupon_assignments
from public, anon;

grant select on public.storefront_campaigns, public.storefront_campaign_products to anon;
grant select, insert, update, delete on public.storefront_campaigns, public.storefront_campaign_products to authenticated;
grant select, insert, update, delete on public.discount_coupons, public.customer_coupon_assignments to authenticated;

drop policy if exists storefront_campaigns_public_read on public.storefront_campaigns;
drop policy if exists storefront_campaigns_staff_manage on public.storefront_campaigns;
create policy storefront_campaigns_public_read_anon on public.storefront_campaigns
  for select to anon
  using (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()));
create policy storefront_campaigns_authenticated_read on public.storefront_campaigns
  for select to authenticated
  using (
    (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()))
    or private.has_staff_role(array['owner','admin']::public.account_role[])
  );
create policy storefront_campaigns_staff_insert on public.storefront_campaigns
  for insert to authenticated
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy storefront_campaigns_staff_update on public.storefront_campaigns
  for update to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy storefront_campaigns_staff_delete on public.storefront_campaigns
  for delete to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]));

drop policy if exists storefront_campaign_products_public_read on public.storefront_campaign_products;
drop policy if exists storefront_campaign_products_staff_manage on public.storefront_campaign_products;
create policy storefront_campaign_products_public_read_anon on public.storefront_campaign_products
  for select to anon
  using (exists (
    select 1 from public.storefront_campaigns c
    where c.id = campaign_id and c.is_active
      and (c.starts_at is null or c.starts_at <= now())
      and (c.ends_at is null or c.ends_at > now())
  ));
create policy storefront_campaign_products_authenticated_read on public.storefront_campaign_products
  for select to authenticated
  using (exists (
    select 1 from public.storefront_campaigns c
    where c.id = campaign_id and (
      (c.is_active and (c.starts_at is null or c.starts_at <= now()) and (c.ends_at is null or c.ends_at > now()))
      or private.has_staff_role(array['owner','admin']::public.account_role[])
    )
  ));
create policy storefront_campaign_products_staff_insert on public.storefront_campaign_products
  for insert to authenticated
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy storefront_campaign_products_staff_update on public.storefront_campaign_products
  for update to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy storefront_campaign_products_staff_delete on public.storefront_campaign_products
  for delete to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]));

drop policy if exists discount_coupons_staff_manage on public.discount_coupons;
drop policy if exists discount_coupons_assigned_customer_read on public.discount_coupons;
create policy discount_coupons_authenticated_read on public.discount_coupons
  for select to authenticated
  using (
    private.has_staff_role(array['owner','admin']::public.account_role[])
    or exists (
      select 1 from public.customer_coupon_assignments a
      where a.coupon_id = id and a.customer_id = (select auth.uid()) and a.status = 'assigned'
    )
  );
create policy discount_coupons_staff_insert on public.discount_coupons
  for insert to authenticated
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy discount_coupons_staff_update on public.discount_coupons
  for update to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy discount_coupons_staff_delete on public.discount_coupons
  for delete to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]));

drop policy if exists customer_coupon_assignments_staff_manage on public.customer_coupon_assignments;
drop policy if exists customer_coupon_assignments_customer_read on public.customer_coupon_assignments;
create policy customer_coupon_assignments_authenticated_read on public.customer_coupon_assignments
  for select to authenticated
  using (
    customer_id = (select auth.uid())
    or private.has_staff_role(array['owner','admin']::public.account_role[])
  );
create policy customer_coupon_assignments_staff_insert on public.customer_coupon_assignments
  for insert to authenticated
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy customer_coupon_assignments_staff_update on public.customer_coupon_assignments
  for update to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]))
  with check (private.has_staff_role(array['owner','admin']::public.account_role[]));
create policy customer_coupon_assignments_staff_delete on public.customer_coupon_assignments
  for delete to authenticated
  using (private.has_staff_role(array['owner','admin']::public.account_role[]));
