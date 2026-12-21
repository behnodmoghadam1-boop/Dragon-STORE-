create table if not exists public.shipments(id uuid primary key default gen_random_uuid(),order_id uuid not null unique references public.orders(id) on delete cascade,carrier_name text not null check(char_length(carrier_name) between 2 and 120),tracking_number text not null check(char_length(tracking_number) between 2 and 160),tracking_url text check(tracking_url is null or (tracking_url like 'https://%' and char_length(tracking_url)<=1000)),status text not null default 'shipped' check(status in ('shipped','delivered','exception')),shipped_at timestamptz not null default now(),delivered_at timestamptz,created_by uuid references auth.users(id),created_at timestamptz not null default now(),updated_at timestamptz not null default now(),check((status='delivered' and delivered_at is not null) or status<>'delivered'));
create index if not exists shipments_status_shipped_idx on public.shipments(status,shipped_at desc);
alter table public.shipments enable row level security;
create policy shipments_authenticated_read on public.shipments for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=(select auth.uid())) or private.has_staff_role(array['owner','admin','order_manager']::public.account_role[]));
grant select on public.shipments to authenticated;revoke insert,update,delete on public.shipments from anon,authenticated;
create or replace function private.register_order_shipment_impl(p_order_id uuid,p_carrier_name text,p_tracking_number text,p_tracking_url text default null) returns void language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_status public.order_status;v_payment public.payment_status;
begin
 if v_user is null or not private.has_staff_role(array['owner','admin','order_manager']::public.account_role[]) then raise exception 'forbidden' using errcode='42501';end if;
 if nullif(btrim(p_carrier_name),'') is null or char_length(btrim(p_carrier_name))>120 or nullif(btrim(p_tracking_number),'') is null or char_length(btrim(p_tracking_number))>160 or (p_tracking_url is not null and (p_tracking_url not like 'https://%' or char_length(p_tracking_url)>1000)) then raise exception 'invalid tracking information' using errcode='22023';end if;
 select status,payment_status into v_status,v_payment from public.orders where id=p_order_id for update;
 if not found then raise exception 'order not found' using errcode='P0002';end if;
 if v_status<>'processing' or v_payment<>'paid' then raise exception 'only paid processing orders can be shipped' using errcode='55000';end if;
 insert into public.shipments(order_id,carrier_name,tracking_number,tracking_url,status,shipped_at,created_by) values(p_order_id,btrim(p_carrier_name),btrim(p_tracking_number),nullif(btrim(coalesce(p_tracking_url,'')),''),'shipped',now(),v_user)
 on conflict(order_id) do update set carrier_name=excluded.carrier_name,tracking_number=excluded.tracking_number,tracking_url=excluded.tracking_url,status='shipped',shipped_at=now(),delivered_at=null,updated_at=now();
 update public.orders set status='shipped',updated_at=now() where id=p_order_id;
end;$$;
revoke all on function private.register_order_shipment_impl(uuid,text,text,text) from public,anon;grant execute on function private.register_order_shipment_impl(uuid,text,text,text) to authenticated;
create or replace function public.register_order_shipment(p_order_id uuid,p_carrier_name text,p_tracking_number text,p_tracking_url text default null) returns void language sql security invoker set search_path='' as $$ select private.register_order_shipment_impl(p_order_id,p_carrier_name,p_tracking_number,p_tracking_url); $$;
revoke all on function public.register_order_shipment(uuid,text,text,text) from public,anon;grant execute on function public.register_order_shipment(uuid,text,text,text) to authenticated;
create or replace function private.advance_order_status_impl(p_order_id uuid,p_status public.order_status) returns void language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_old public.order_status;v_payment public.payment_status;
begin
 if v_user is null or not private.has_staff_role(array['owner','admin','order_manager']::public.account_role[]) then raise exception 'forbidden' using errcode='42501';end if;
 select status,payment_status into v_old,v_payment from public.orders where id=p_order_id for update;
 if not found then raise exception 'order not found' using errcode='P0002';end if;
 if not ((v_old='paid' and p_status='processing') or (v_old='shipped' and p_status='delivered')) then raise exception 'invalid order status transition' using errcode='55000';end if;
 if v_payment<>'paid' then raise exception 'order is not paid' using errcode='55000';end if;
 if p_status='delivered' then update public.shipments set status='delivered',delivered_at=now(),updated_at=now() where order_id=p_order_id and status='shipped';if not found then raise exception 'shipment tracking must exist before delivery' using errcode='55000';end if;end if;
 update public.orders set status=p_status,updated_at=now() where id=p_order_id;
end;$$;
revoke all on function private.advance_order_status_impl(uuid,public.order_status) from public,anon;grant execute on function private.advance_order_status_impl(uuid,public.order_status) to authenticated;