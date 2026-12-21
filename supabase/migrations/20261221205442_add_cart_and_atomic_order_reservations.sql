-- Secure stock movement trigger and transactional cart/order flow.
create or replace function public.apply_inventory_movement()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_updated integer;
begin
 if auth.uid() is null or new.actor_id is distinct from auth.uid() then raise exception 'inventory_actor_mismatch' using errcode='42501'; end if;
 if new.delta=0 or length(trim(coalesce(new.reason,'')))=0 then raise exception 'invalid_inventory_movement' using errcode='22023'; end if;
 update public.product_variants set stock_quantity=stock_quantity+new.delta where id=new.variant_id and stock_quantity+new.delta>=0;
 get diagnostics v_updated=row_count;
 if v_updated<>1 then raise exception 'variant_not_found_or_insufficient_stock' using errcode='23514'; end if;
 return new;
end; $$;
revoke all on function public.apply_inventory_movement() from public,anon,authenticated;

create table if not exists public.carts(
 id uuid primary key default gen_random_uuid(),user_id uuid not null unique references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.cart_items(
 id uuid primary key default gen_random_uuid(),cart_id uuid not null references public.carts(id) on delete cascade,
 variant_id uuid not null references public.product_variants(id) on delete restrict,
 quantity integer not null check(quantity between 1 and 50),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),unique(cart_id,variant_id)
);
create index if not exists cart_items_cart_id_idx on public.cart_items(cart_id);
alter table public.carts enable row level security; alter table public.cart_items enable row level security;
drop policy if exists carts_select_own on public.carts;
create policy carts_select_own on public.carts for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists cart_items_select_own on public.cart_items;
create policy cart_items_select_own on public.cart_items for select to authenticated
using(exists(select 1 from public.carts c where c.id=cart_id and c.user_id=(select auth.uid())));
grant select on public.carts,public.cart_items to authenticated;
revoke insert,update,delete on public.carts,public.cart_items from anon,authenticated;

create table if not exists public.store_settings(
 id boolean primary key default true check(id),shipping_fee_toman bigint not null default 0 check(shipping_fee_toman>=0),
 shipping_configured boolean not null default false,updated_at timestamptz not null default now(),updated_by uuid references auth.users(id)
);
insert into public.store_settings(id,shipping_fee_toman,shipping_configured) values(true,0,false) on conflict(id) do nothing;
alter table public.store_settings enable row level security;
drop policy if exists store_settings_owner_read on public.store_settings;
drop policy if exists store_settings_public_shipping_read on public.store_settings;
create policy store_settings_public_shipping_read on public.store_settings for select to anon,authenticated using(id=true);
grant select on public.store_settings to anon,authenticated;
revoke insert,update,delete on public.store_settings from anon,authenticated;

create or replace function public.save_shipping_settings(p_shipping_fee_toman bigint)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if auth.uid() is null or not private.has_staff_role(array['owner','admin']::public.account_role[]) then raise exception 'forbidden' using errcode='42501'; end if;
 if p_shipping_fee_toman<0 or p_shipping_fee_toman>1000000000 then raise exception 'invalid shipping fee' using errcode='22023'; end if;
 update public.store_settings set shipping_fee_toman=p_shipping_fee_toman,shipping_configured=true,updated_at=now(),updated_by=auth.uid() where id=true;
end; $$;
revoke all on function public.save_shipping_settings(bigint) from public,anon;
grant execute on function public.save_shipping_settings(bigint) to authenticated;

create or replace function public.add_cart_item(p_variant_id uuid,p_quantity integer default 1)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_cart uuid; v_item uuid; v_stock integer;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if p_quantity<1 or p_quantity>50 then raise exception 'invalid quantity' using errcode='22023'; end if;
 select pv.stock_quantity into v_stock from public.product_variants pv join public.products p on p.id=pv.product_id
 where pv.id=p_variant_id and pv.is_active and p.status='active' for update of pv;
 if not found then raise exception 'variant unavailable' using errcode='P0002'; end if;
 if v_stock<1 then raise exception 'out of stock' using errcode='23514'; end if;
 insert into public.carts(user_id) values(v_user) on conflict(user_id) do update set updated_at=now() returning id into v_cart;
 insert into public.cart_items(cart_id,variant_id,quantity) values(v_cart,p_variant_id,p_quantity)
 on conflict(cart_id,variant_id) do update set quantity=public.cart_items.quantity+excluded.quantity,updated_at=now()
 where public.cart_items.quantity+excluded.quantity<=least(v_stock,50) returning id into v_item;
 if v_item is null then raise exception 'quantity exceeds available stock' using errcode='23514'; end if;
 return v_item;
end; $$;
revoke all on function public.add_cart_item(uuid,integer) from public,anon;
grant execute on function public.add_cart_item(uuid,integer) to authenticated;

create or replace function public.update_cart_item(p_cart_item_id uuid,p_quantity integer)
returns void language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_stock integer; v_variant uuid;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if p_quantity<1 or p_quantity>50 then raise exception 'invalid quantity' using errcode='22023'; end if;
 select ci.variant_id into v_variant from public.cart_items ci join public.carts c on c.id=ci.cart_id where ci.id=p_cart_item_id and c.user_id=v_user;
 if not found then raise exception 'cart item not found' using errcode='P0002'; end if;
 select pv.stock_quantity into v_stock from public.product_variants pv where pv.id=v_variant and pv.is_active for update;
 if not found or p_quantity>v_stock then raise exception 'quantity exceeds available stock' using errcode='23514'; end if;
 update public.cart_items ci set quantity=p_quantity,updated_at=now() from public.carts c where ci.id=p_cart_item_id and ci.cart_id=c.id and c.user_id=v_user;
end; $$;
revoke all on function public.update_cart_item(uuid,integer) from public,anon;
grant execute on function public.update_cart_item(uuid,integer) to authenticated;

create or replace function public.remove_cart_item(p_cart_item_id uuid)
returns void language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid();
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 delete from public.cart_items ci using public.carts c where ci.id=p_cart_item_id and ci.cart_id=c.id and c.user_id=v_user;
end; $$;
revoke all on function public.remove_cart_item(uuid) from public,anon;
grant execute on function public.remove_cart_item(uuid) to authenticated;

create or replace function public.create_order_from_cart(p_address_id uuid,p_customer_note text default null)
returns uuid language plpgsql security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid(); v_cart uuid; v_address jsonb; v_shipping bigint; v_configured boolean;
 v_order uuid; v_number text; v_subtotal bigint:=0; v_item record;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if length(coalesce(p_customer_note,''))>1000 then raise exception 'note too long' using errcode='22023'; end if;
 select to_jsonb(a)-'user_id',s.shipping_fee_toman,s.shipping_configured into v_address,v_shipping,v_configured
 from public.addresses a cross join public.store_settings s where a.id=p_address_id and a.user_id=v_user and s.id=true;
 if v_address is null then raise exception 'address not found' using errcode='P0002'; end if;
 if not coalesce(v_configured,false) then raise exception 'shipping is not configured by store owner' using errcode='55000'; end if;
 select id into v_cart from public.carts where user_id=v_user for update;
 if v_cart is null or not exists(select 1 from public.cart_items where cart_id=v_cart) then raise exception 'cart is empty' using errcode='P0002'; end if;
 for v_item in
  select ci.id as cart_item_id,ci.quantity,pv.id as variant_id,pv.sku,pv.title as variant_title,pv.price_toman,pv.stock_quantity,p.name as product_name,pv.is_active,p.status as product_status
  from public.cart_items ci join public.product_variants pv on pv.id=ci.variant_id join public.products p on p.id=pv.product_id
  where ci.cart_id=v_cart order by pv.id for update of pv
 loop
  if not v_item.is_active or v_item.product_status<>'active' or v_item.stock_quantity<v_item.quantity then raise exception 'product unavailable or insufficient stock for SKU %',v_item.sku using errcode='23514'; end if;
  v_subtotal:=v_subtotal+(v_item.price_toman*v_item.quantity);
 end loop;
 if v_subtotal>9000000000000000 or v_shipping>1000000000 then raise exception 'order total exceeds limit' using errcode='22003'; end if;
 v_number:='DS-'||to_char(now(),'YYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 insert into public.orders(order_number,user_id,status,payment_status,subtotal_toman,discount_toman,shipping_toman,total_toman,shipping_snapshot,customer_note)
 values(v_number,v_user,'pending_payment','unpaid',v_subtotal,0,v_shipping,v_subtotal+v_shipping,v_address,nullif(btrim(coalesce(p_customer_note,'')),''))
 returning id into v_order;
 for v_item in
  select ci.quantity,pv.id as variant_id,pv.sku,pv.title as variant_title,pv.price_toman,p.name as product_name
  from public.cart_items ci join public.product_variants pv on pv.id=ci.variant_id join public.products p on p.id=pv.product_id
  where ci.cart_id=v_cart order by pv.id
 loop
  insert into public.order_items(order_id,variant_id,product_name_snapshot,variant_name_snapshot,sku_snapshot,unit_price_toman,quantity,line_total_toman)
  values(v_order,v_item.variant_id,v_item.product_name,v_item.variant_title,v_item.sku,v_item.price_toman,v_item.quantity,v_item.price_toman*v_item.quantity);
  insert into public.inventory_movements(variant_id,delta,reason,reference,actor_id) values(v_item.variant_id,-v_item.quantity,'order_reserved',v_number,v_user);
 end loop;
 delete from public.cart_items where cart_id=v_cart;
 update public.carts set updated_at=now() where id=v_cart;
 return v_order;
end; $$;
revoke all on function public.create_order_from_cart(uuid,text) from public,anon;
grant execute on function public.create_order_from_cart(uuid,text) to authenticated;

create or replace function public.cancel_pending_order(p_order_id uuid)
returns void language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_order record; v_item record;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 select id,order_number,status,payment_status,user_id into v_order from public.orders where id=p_order_id for update;
 if not found or (v_order.user_id<>v_user and not private.has_staff_role(array['owner','admin','order_manager']::public.account_role[])) then raise exception 'order not found' using errcode='42501'; end if;
 if v_order.status<>'pending_payment' or v_order.payment_status<>'unpaid' then raise exception 'only unpaid pending orders can be cancelled' using errcode='55000'; end if;
 for v_item in select variant_id,quantity from public.order_items where order_id=p_order_id and variant_id is not null loop
  insert into public.inventory_movements(variant_id,delta,reason,reference,actor_id) values(v_item.variant_id,v_item.quantity,'order_cancelled',v_order.order_number,v_user);
 end loop;
 update public.orders set status='cancelled',updated_at=now() where id=p_order_id;
end; $$;
revoke all on function public.cancel_pending_order(uuid) from public,anon;
grant execute on function public.cancel_pending_order(uuid) to authenticated;

create or replace function public.advance_order_status(p_order_id uuid,p_status public.order_status)
returns void language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_old public.order_status; v_payment public.payment_status;
begin
 if v_user is null or not private.has_staff_role(array['owner','admin','order_manager']::public.account_role[]) then raise exception 'forbidden' using errcode='42501'; end if;
 select status,payment_status into v_old,v_payment from public.orders where id=p_order_id for update;
 if not found then raise exception 'order not found' using errcode='P0002'; end if;
 if not ((v_old='paid' and p_status='processing') or (v_old='processing' and p_status='shipped') or (v_old='shipped' and p_status='delivered')) then raise exception 'invalid order status transition' using errcode='55000'; end if;
 if v_payment<>'paid' then raise exception 'order is not paid' using errcode='55000'; end if;
 update public.orders set status=p_status,updated_at=now() where id=p_order_id;
end; $$;
revoke all on function public.advance_order_status(uuid,public.order_status) from public,anon;
grant execute on function public.advance_order_status(uuid,public.order_status) to authenticated;
