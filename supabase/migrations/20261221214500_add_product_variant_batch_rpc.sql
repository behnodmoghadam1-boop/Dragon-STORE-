create or replace function public.add_product_variants(p_product_id uuid, p_variants jsonb)
returns integer language plpgsql security invoker set search_path = ''
as $function$
declare v jsonb; v_price bigint; v_stock integer; v_count integer := 0; v_variant_id uuid;
begin
 if (select auth.uid()) is null or not private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]) then raise exception 'not authorized' using errcode='42501'; end if;
 if jsonb_typeof(p_variants)<>'array' or jsonb_array_length(p_variants)<1 or jsonb_array_length(p_variants)>50 then raise exception 'invalid variants payload' using errcode='22023'; end if;
 if not exists(select 1 from public.products where id=p_product_id) then raise exception 'product not found' using errcode='P0002'; end if;
 for v in select value from jsonb_array_elements(p_variants) loop
  if jsonb_typeof(v)<>'object' or nullif(btrim(v->>'sku'),'') is null or nullif(btrim(v->>'title'),'') is null then raise exception 'invalid variant details' using errcode='22023'; end if;
  begin v_price:=(v->>'price_toman')::bigint; v_stock:=(v->>'stock_quantity')::integer; exception when others then raise exception 'invalid price or stock quantity' using errcode='22023'; end;
  if v_price<0 or v_stock<0 then raise exception 'negative price or stock' using errcode='22023'; end if;
  insert into public.product_variants(product_id,sku,title,attributes,price_toman,stock_quantity,is_active)
  values(p_product_id,btrim(v->>'sku'),btrim(v->>'title'),case when jsonb_typeof(v->'attributes')='object' then v->'attributes' else '{}'::jsonb end,v_price,0,true)
  returning id into v_variant_id;
  if v_stock>0 then insert into public.inventory_movements(variant_id,delta,reason,actor_id) values(v_variant_id,v_stock,'initial_stock',(select auth.uid())); end if;
  v_count:=v_count+1;
 end loop;
 return v_count;
end; $function$;
revoke all on function public.add_product_variants(uuid,jsonb) from public,anon;
grant execute on function public.add_product_variants(uuid,jsonb) to authenticated;