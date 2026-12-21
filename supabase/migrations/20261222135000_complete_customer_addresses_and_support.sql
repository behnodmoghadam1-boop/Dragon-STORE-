create or replace function public.save_customer_address(
 p_address_id uuid,p_recipient_name text,p_phone text,p_province text,p_city text,
 p_postal_code text,p_address_line text,p_unit text,p_is_default boolean
) returns uuid language plpgsql security invoker set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_id uuid;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if nullif(btrim(p_recipient_name),'') is null or nullif(btrim(p_phone),'') is null or nullif(btrim(p_province),'') is null or nullif(btrim(p_city),'') is null or nullif(btrim(p_address_line),'') is null then
  raise exception 'required address fields missing' using errcode='22023';
 end if;
 if p_address_id is null then
  insert into public.addresses(user_id,recipient_name,phone,province,city,postal_code,address_line,unit,is_default)
  values(v_user,btrim(p_recipient_name),btrim(p_phone),btrim(p_province),btrim(p_city),nullif(btrim(p_postal_code),''),btrim(p_address_line),nullif(btrim(p_unit),''),coalesce(p_is_default,false)) returning id into v_id;
 else
  update public.addresses set recipient_name=btrim(p_recipient_name),phone=btrim(p_phone),province=btrim(p_province),city=btrim(p_city),postal_code=nullif(btrim(p_postal_code),''),address_line=btrim(p_address_line),unit=nullif(btrim(p_unit),''),is_default=coalesce(p_is_default,false)
  where id=p_address_id and user_id=v_user returning id into v_id;
  if v_id is null then raise exception 'address not found' using errcode='P0002'; end if;
 end if;
 if coalesce(p_is_default,false) then update public.addresses set is_default=false where user_id=v_user and id<>v_id; end if;
 return v_id;
end; $$;
revoke all on function public.save_customer_address(uuid,text,text,text,text,text,text,text,boolean) from public,anon;
grant execute on function public.save_customer_address(uuid,text,text,text,text,text,text,text,boolean) to authenticated;

create or replace function public.create_support_ticket(p_subject text,p_body text)
returns uuid language plpgsql security invoker set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_ticket uuid;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if nullif(btrim(p_subject),'') is null or length(btrim(p_subject))>180 or nullif(btrim(p_body),'') is null or length(btrim(p_body))>10000 then raise exception 'invalid ticket' using errcode='22023'; end if;
 insert into public.support_tickets(user_id,subject,status,priority) values(v_user,btrim(p_subject),'open','normal') returning id into v_ticket;
 insert into public.support_messages(ticket_id,sender_id,body) values(v_ticket,v_user,btrim(p_body));
 return v_ticket;
end; $$;
revoke all on function public.create_support_ticket(text,text) from public,anon;
grant execute on function public.create_support_ticket(text,text) to authenticated;

create or replace function public.reply_to_support_ticket(p_ticket_id uuid,p_body text)
returns uuid language plpgsql security invoker set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_message uuid;
begin
 if v_user is null then raise exception 'not authenticated' using errcode='42501'; end if;
 if nullif(btrim(p_body),'') is null or length(btrim(p_body))>10000 then raise exception 'invalid message' using errcode='22023'; end if;
 if not exists(select 1 from public.support_tickets t where t.id=p_ticket_id and t.user_id=v_user and t.status<>'closed') then
  if not private.has_staff_role(array['owner','admin','support_agent']::public.account_role[]) or not exists(select 1 from public.support_tickets t where t.id=p_ticket_id and t.status<>'closed') then
   raise exception 'ticket not found or closed' using errcode='42501';
  end if;
 end if;
 insert into public.support_messages(ticket_id,sender_id,body) values(p_ticket_id,v_user,btrim(p_body)) returning id into v_message;
 return v_message;
end; $$;
revoke all on function public.reply_to_support_ticket(uuid,text) from public,anon;
grant execute on function public.reply_to_support_ticket(uuid,text) to authenticated;

drop policy if exists tickets_staff_update on public.support_tickets;
create policy tickets_staff_update on public.support_tickets for update to authenticated
using(private.has_staff_role(array['owner','admin','support_agent']::public.account_role[]))
with check(private.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));
drop policy if exists messages_staff_insert on public.support_messages;
create policy messages_staff_insert on public.support_messages for insert to authenticated
with check(sender_id=(select auth.uid()) and private.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));
create index if not exists support_messages_ticket_created_idx on public.support_messages(ticket_id,created_at);
create index if not exists support_tickets_status_created_idx on public.support_tickets(status,created_at desc);
