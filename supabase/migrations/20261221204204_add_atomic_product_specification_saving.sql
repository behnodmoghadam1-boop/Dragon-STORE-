create or replace function public.save_product_specifications(p_product_id uuid,p_specifications jsonb,p_attributes jsonb)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if auth.uid() is null or not private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]) then raise exception 'forbidden' using errcode='42501';end if;
 if jsonb_typeof(p_specifications)<>'array' or jsonb_typeof(p_attributes)<>'array' then raise exception 'invalid payload' using errcode='22023';end if;
 update public.products set specifications=p_specifications,updated_at=now() where id=p_product_id;
 if not found then raise exception 'product not found' using errcode='P0002';end if;
 delete from public.product_attributes where product_id=p_product_id;
 insert into public.product_attributes(product_id,attribute_key,attribute_group,attribute_label,attribute_value)
 select p_product_id,x.attribute_key,x.attribute_group,x.attribute_label,x.attribute_value
 from jsonb_to_recordset(p_attributes) as x(attribute_key text,attribute_group text,attribute_label text,attribute_value text);
end;$$;
revoke all on function public.save_product_specifications(uuid,jsonb,jsonb) from public;
grant execute on function public.save_product_specifications(uuid,jsonb,jsonb) to authenticated;
