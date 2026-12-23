-- Never allow a market-reference price to become a customer order price.
-- A variant is sellable only after the owner removes price_source_url and records
-- a confirmed store price, in addition to recording real stock.

create or replace function private.add_cart_item_impl(p_variant_id uuid,p_quantity integer default 1)
returns uuid language plpgsql security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid();
 v_cart uuid;
 v_item uuid;
 v_stock integer;
 v_price bigint;
 v_source text;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if p_quantity<1 or p_quantity>50 then raise exception 'invalid quantity' using errcode='22023'; end if;
 select pv.stock_quantity,pv.price_toman,pv.price_source_url
 into v_stock,v_price,v_source
 from public.product_variants pv
 join public.products p on p.id=pv.product_id
 where pv.id=p_variant_id and pv.is_active and p.status='active'
 for update of pv;
 if not found or v_stock<1 or v_price<=0 or v_source is not null then
   raise exception 'variant unavailable for sale' using errcode='23514';
 end if;
 insert into public.carts(user_id) values(v_user)
 on conflict(user_id) do update set updated_at=now()
 returning id into v_cart;
 insert into public.cart_items(cart_id,variant_id,quantity)
 values(v_cart,p_variant_id,p_quantity)
 on conflict(cart_id,variant_id) do update
 set quantity=public.cart_items.quantity+excluded.quantity,updated_at=now()
 where public.cart_items.quantity+excluded.quantity<=least(v_stock,50)
 returning id into v_item;
 if v_item is null then raise exception 'quantity exceeds available stock' using errcode='23514'; end if;
 return v_item;
end;
$$;

revoke all on function private.add_cart_item_impl(uuid,integer) from public,anon;
grant execute on function private.add_cart_item_impl(uuid,integer) to authenticated;

create or replace function private.create_order_from_cart(p_address_id uuid,p_customer_note text default null)
returns uuid language plpgsql security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid();
 v_cart uuid;
 v_address jsonb;
 v_shipping bigint;
 v_configured boolean;
 v_order uuid;
 v_number text;
 v_subtotal bigint:=0;
 v_item record;
 v_verified_phone text;
 v_phone_confirmed_at timestamptz;
 v_national_code text;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if length(coalesce(p_customer_note,''))>1000 then raise exception 'note too long' using errcode='22023'; end if;
 select u.phone,u.phone_confirmed_at into v_verified_phone,v_phone_confirmed_at
 from auth.users u where u.id=v_user;
 if v_verified_phone is null or v_phone_confirmed_at is null
    or private.normalize_iran_phone(v_verified_phone) is null then
   raise exception 'verified phone required' using errcode='42501';
 end if;
 select p.national_code into v_national_code from public.profiles p where p.id=v_user;
 if not private.is_valid_iran_national_code(v_national_code) then
   raise exception 'valid national code required' using errcode='22023';
 end if;
 select to_jsonb(a)-'user_id',s.shipping_fee_toman,s.shipping_configured
 into v_address,v_shipping,v_configured
 from public.addresses a cross join public.store_settings s
 where a.id=p_address_id and a.user_id=v_user and s.id=true;
 if v_address is null then raise exception 'address not found' using errcode='P0002'; end if;
 if not coalesce(v_configured,false) then
   raise exception 'shipping is not configured by store owner' using errcode='55000';
 end if;
 if coalesce(v_address->>'recipient_name','') !~ '.{2,}'
    or coalesce(v_address->>'province','')=''
    or coalesce(v_address->>'city','')=''
    or coalesce(v_address->>'address_line','') !~ '.{8,}'
    or coalesce(v_address->>'postal_code','') !~ '^[0-9]{10}$' then
   raise exception 'complete delivery address required' using errcode='22023';
 end if;
 if private.normalize_iran_phone(v_address->>'phone') is distinct from private.normalize_iran_phone(v_verified_phone) then
   raise exception 'delivery phone must match verified phone' using errcode='22023';
 end if;
 select id into v_cart from public.carts where user_id=v_user for update;
 if v_cart is null or not exists(select 1 from public.cart_items where cart_id=v_cart) then
   raise exception 'cart is empty' using errcode='P0002';
 end if;
 for v_item in
  select ci.id as cart_item_id,ci.quantity,pv.id as variant_id,pv.sku,
         pv.title as variant_title,pv.price_toman,pv.price_source_url,
         pv.stock_quantity,p.name as product_name,pv.is_active,p.status as product_status
  from public.cart_items ci
  join public.product_variants pv on pv.id=ci.variant_id
  join public.products p on p.id=pv.product_id
  where ci.cart_id=v_cart
  order by pv.id
  for update of pv
 loop
  if not v_item.is_active or v_item.product_status<>'active'
     or v_item.stock_quantity<v_item.quantity then
    raise exception 'product unavailable or insufficient stock for SKU %',v_item.sku using errcode='23514';
  end if;
  if v_item.price_toman<=0 or v_item.price_source_url is not null then
    raise exception 'a confirmed store selling price is required for SKU %',v_item.sku using errcode='23514';
  end if;
  v_subtotal:=v_subtotal+(v_item.price_toman*v_item.quantity);
 end loop;
 if v_subtotal>9000000000000000 or v_shipping>1000000000 then
   raise exception 'order total exceeds limit' using errcode='22003';
 end if;
 v_number:='DS-'||to_char(now(),'YYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 insert into public.orders(order_number,user_id,status,payment_status,subtotal_toman,discount_toman,
   shipping_toman,total_toman,shipping_snapshot,customer_note,national_code_snapshot)
 values(v_number,v_user,'pending_payment','unpaid',v_subtotal,0,v_shipping,v_subtotal+v_shipping,
   v_address,nullif(btrim(coalesce(p_customer_note,'')),''),v_national_code)
 returning id into v_order;
 for v_item in
  select ci.quantity,pv.id as variant_id,pv.sku,pv.title as variant_title,
         pv.price_toman,p.name as product_name
  from public.cart_items ci
  join public.product_variants pv on pv.id=ci.variant_id
  join public.products p on p.id=pv.product_id
  where ci.cart_id=v_cart
  order by pv.id
 loop
  insert into public.order_items(order_id,variant_id,product_name_snapshot,variant_name_snapshot,
    sku_snapshot,unit_price_toman,quantity,line_total_toman)
  values(v_order,v_item.variant_id,v_item.product_name,v_item.variant_title,v_item.sku,
    v_item.price_toman,v_item.quantity,v_item.price_toman*v_item.quantity);
  insert into public.inventory_movements(variant_id,delta,reason,reference,actor_id)
  values(v_item.variant_id,-v_item.quantity,'order_reserved',v_number,v_user);
 end loop;
 delete from public.cart_items where cart_id=v_cart;
 update public.carts set updated_at=now() where id=v_cart;
 return v_order;
end;
$$;

revoke all on function private.create_order_from_cart(uuid,text) from public,anon;
grant execute on function private.create_order_from_cart(uuid,text) to authenticated;
