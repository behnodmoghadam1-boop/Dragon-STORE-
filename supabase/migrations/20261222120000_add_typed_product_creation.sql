create or replace function public.create_product_with_variants(p_product jsonb, p_variants jsonb)
returns uuid language plpgsql security invoker set search_path=''
as $function$
declare
 v_product_id uuid; v_variant_id uuid; v_variant jsonb; v_price bigint; v_stock integer;
 v_category_id uuid; v_brand_id uuid; v_attributes jsonb;
begin
 if auth.uid() is null or not private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]) then
  raise exception 'not authorized' using errcode='42501';
 end if;
 if jsonb_typeof(p_product)<>'object' or jsonb_typeof(p_variants)<>'array' or jsonb_array_length(p_variants)<1 or jsonb_array_length(p_variants)>50 then
  raise exception 'invalid product payload' using errcode='22023';
 end if;
 if nullif(btrim(p_product->>'name'),'') is null or nullif(btrim(p_product->>'slug'),'') is null or length(btrim(p_product->>'name'))>180 or length(btrim(p_product->>'slug'))>180 then
  raise exception 'invalid product name or slug' using errcode='22023';
 end if;
 if coalesce(p_product->>'status','draft') not in ('draft','active','archived') then raise exception 'invalid product status' using errcode='22023'; end if;
 if jsonb_typeof(coalesce(p_product->'attributes','[]'::jsonb))<>'array' or jsonb_array_length(coalesce(p_product->'attributes','[]'::jsonb))>100 then
  raise exception 'invalid product attributes' using errcode='22023';
 end if;
 if nullif(p_product->>'category_id','') is not null then
  begin v_category_id:=(p_product->>'category_id')::uuid; exception when others then raise exception 'invalid category' using errcode='22023'; end;
  if not exists(select 1 from public.categories c where c.id=v_category_id and c.is_active) then raise exception 'category not found or inactive' using errcode='22023'; end if;
 end if;
 if nullif(p_product->>'brand_id','') is not null then
  begin v_brand_id:=(p_product->>'brand_id')::uuid; exception when others then raise exception 'invalid brand' using errcode='22023'; end;
  if not exists(select 1 from public.brands b where b.id=v_brand_id and b.is_active) then raise exception 'brand not found or inactive' using errcode='22023'; end if;
 end if;
 insert into public.products(name,slug,summary,description,status,specifications,category_id,brand_id)
 values(btrim(p_product->>'name'),lower(btrim(p_product->>'slug')),nullif(btrim(p_product->>'summary'),''),nullif(btrim(p_product->>'description'),''),coalesce(p_product->>'status','draft')::public.product_status,
  case when jsonb_typeof(p_product->'specifications')='array' then p_product->'specifications' else '[]'::jsonb end,v_category_id,v_brand_id)
 returning id into v_product_id;
 insert into public.product_attributes(product_id,attribute_key,attribute_group,attribute_label,attribute_value)
 select v_product_id,x.attribute_key,x.attribute_group,x.attribute_label,x.attribute_value
 from jsonb_to_recordset(coalesce(p_product->'attributes','[]'::jsonb)) as x(attribute_key text,attribute_group text,attribute_label text,attribute_value text);
 for v_variant in select value from jsonb_array_elements(p_variants) loop
  if jsonb_typeof(v_variant)<>'object' or nullif(btrim(v_variant->>'sku'),'') is null or nullif(btrim(v_variant->>'title'),'') is null then raise exception 'invalid variant details' using errcode='22023'; end if;
  begin v_price:=(v_variant->>'price_toman')::bigint; v_stock:=(v_variant->>'stock_quantity')::integer; exception when others then raise exception 'invalid price or stock quantity' using errcode='22023'; end;
  if v_price<0 or v_stock<0 then raise exception 'price and stock must not be negative' using errcode='22023'; end if;
  insert into public.product_variants(product_id,sku,title,attributes,price_toman,stock_quantity,is_active)
  values(v_product_id,btrim(v_variant->>'sku'),btrim(v_variant->>'title'),case when jsonb_typeof(v_variant->'attributes')='object' then v_variant->'attributes' else '{}'::jsonb end,v_price,0,true)
  returning id into v_variant_id;
  if v_stock>0 then insert into public.inventory_movements(variant_id,delta,reason,actor_id) values(v_variant_id,v_stock,'initial_stock',auth.uid()); end if;
 end loop;
 return v_product_id;
end;
$function$;
revoke all on function public.create_product_with_variants(jsonb,jsonb) from public,anon;
grant execute on function public.create_product_with_variants(jsonb,jsonb) to authenticated;
