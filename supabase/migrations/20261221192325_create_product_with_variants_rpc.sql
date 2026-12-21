create or replace function public.create_product_with_variants(p_product jsonb,p_variants jsonb)
returns uuid language plpgsql security invoker set search_path=''
as $$
declare v_product_id uuid;v_variant_id uuid;v_variant jsonb;v_price bigint;v_stock integer;
begin
 if auth.uid() is null or not public.has_staff_role(array['owner','admin','product_manager']::public.account_role[]) then raise exception 'not authorized' using errcode='42501';end if;
 if jsonb_typeof(p_product)<>'object' or jsonb_typeof(p_variants)<>'array' or jsonb_array_length(p_variants)<1 or jsonb_array_length(p_variants)>50 then raise exception 'invalid payload' using errcode='22023';end if;
 if nullif(btrim(p_product->>'name'),'') is null or nullif(btrim(p_product->>'slug'),'') is null then raise exception 'name and slug required' using errcode='22023';end if;
 insert into public.products(name,slug,summary,description,status,specifications)
 values(btrim(p_product->>'name'),lower(btrim(p_product->>'slug')),nullif(btrim(p_product->>'summary'),''),nullif(btrim(p_product->>'description'),''),coalesce(p_product->>'status','draft')::public.product_status,coalesce(p_product->'specifications','{}'::jsonb))
 returning id into v_product_id;
 for v_variant in select value from jsonb_array_elements(p_variants) loop
  v_price:=(v_variant->>'price_toman')::bigint;v_stock:=(v_variant->>'stock_quantity')::integer;
  insert into public.product_variants(product_id,sku,title,attributes,price_toman,stock_quantity)
  values(v_product_id,btrim(v_variant->>'sku'),btrim(v_variant->>'title'),coalesce(v_variant->'attributes','{}'::jsonb),v_price,v_stock)
  returning id into v_variant_id;
 end loop;
 return v_product_id;
end; $$;
revoke all on function public.create_product_with_variants(jsonb,jsonb) from public,anon;
grant execute on function public.create_product_with_variants(jsonb,jsonb) to authenticated;
