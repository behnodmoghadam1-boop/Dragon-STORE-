insert into public.categories (name,slug,description,parent_id,is_active,sort_order)
values
 ('گوشی موبایل','mobile-phones','انواع گوشی هوشمند و موبایل',null,true,10),
 ('کالای دیجیتال','digital-goods','محصولات دیجیتال و هوشمند',null,true,20),
 ('گارد و قاب گوشی','phone-cases','قاب، کاور و محافظ بدنه گوشی',null,true,30),
 ('گلس و محافظ صفحه','screen-protectors','گلس و انواع محافظ نمایشگر',null,true,40),
 ('لوازم جانبی','accessories','شارژر، کابل، پاوربانک و لوازم جانبی',null,true,50)
on conflict (slug) do update set name=excluded.name,description=excluded.description,is_active=true,sort_order=excluded.sort_order;
with parents as (select id,slug from public.categories where slug in ('digital-goods','accessories'))
insert into public.categories (name,slug,description,parent_id,is_active,sort_order)
select v.name,v.slug,v.description,p.id,true,v.sort_order from (values
 ('ساعت هوشمند','smartwatches','ساعت‌ها و دستبندهای هوشمند','digital-goods',10),
 ('هدفون و هندزفری','headphones','هدفون، هدست و هندزفری','digital-goods',20),
 ('تبلت','tablets','تبلت و قلم دیجیتال','digital-goods',30),
 ('اسپیکر','speakers','اسپیکرهای قابل حمل و خانگی','digital-goods',40),
 ('شارژر و آداپتور','chargers','شارژر دیواری و بی‌سیم','accessories',10),
 ('کابل','cables','کابل شارژ و انتقال داده','accessories',20),
 ('پاوربانک','power-banks','شارژر همراه','accessories',30),
 ('هولدر و پایه','holders','هولدر و پایه نگهدارنده','accessories',40)
) as v(name,slug,description,parent_slug,sort_order) join parents p on p.slug=v.parent_slug
on conflict (slug) do update set name=excluded.name,description=excluded.description,parent_id=excluded.parent_id,is_active=true,sort_order=excluded.sort_order;
create or replace function public.create_product_with_variants(p_product jsonb, p_variants jsonb)
returns uuid language plpgsql security invoker set search_path = ''
as $function$
declare v_product_id uuid; v_variant_id uuid; v_variant jsonb; v_price bigint; v_stock integer; v_category_id uuid;
begin
 if (select auth.uid()) is null or not private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]) then raise exception 'not authorized' using errcode='42501'; end if;
 if jsonb_typeof(p_product)<>'object' or jsonb_typeof(p_variants)<>'array' or jsonb_array_length(p_variants)<1 or jsonb_array_length(p_variants)>50 then raise exception 'invalid product payload' using errcode='22023'; end if;
 if nullif(btrim(p_product->>'name'),'') is null or nullif(btrim(p_product->>'slug'),'') is null or length(btrim(p_product->>'name'))>180 or length(btrim(p_product->>'slug'))>180 then raise exception 'invalid product name or slug' using errcode='22023'; end if;
 if coalesce(p_product->>'status','draft') not in ('draft','active','archived') then raise exception 'invalid product status' using errcode='22023'; end if;
 if nullif(p_product->>'category_id','') is not null then
  begin v_category_id := (p_product->>'category_id')::uuid; exception when others then raise exception 'invalid category' using errcode='22023'; end;
  if not exists(select 1 from public.categories c where c.id=v_category_id and c.is_active) then raise exception 'category not found or inactive' using errcode='22023'; end if;
 end if;
 insert into public.products(name,slug,summary,description,status,specifications,category_id)
 values(btrim(p_product->>'name'),lower(btrim(p_product->>'slug')),nullif(btrim(p_product->>'summary'),''),nullif(btrim(p_product->>'description'),''),coalesce(p_product->>'status','draft')::public.product_status,case when jsonb_typeof(p_product->'specifications')='object' then p_product->'specifications' else '{}'::jsonb end,v_category_id) returning id into v_product_id;
 for v_variant in select value from jsonb_array_elements(p_variants) loop
  if jsonb_typeof(v_variant)<>'object' or nullif(btrim(v_variant->>'sku'),'') is null or nullif(btrim(v_variant->>'title'),'') is null then raise exception 'invalid variant details' using errcode='22023'; end if;
  begin v_price:=(v_variant->>'price_toman')::bigint; v_stock:=(v_variant->>'stock_quantity')::integer; exception when others then raise exception 'invalid price or stock quantity' using errcode='22023'; end;
  if v_price<0 or v_stock<0 then raise exception 'price and stock must not be negative' using errcode='22023'; end if;
  insert into public.product_variants(product_id,sku,title,attributes,price_toman,stock_quantity,is_active)
  values(v_product_id,btrim(v_variant->>'sku'),btrim(v_variant->>'title'),case when jsonb_typeof(v_variant->'attributes')='object' then v_variant->'attributes' else '{}'::jsonb end,v_price,0,true) returning id into v_variant_id;
  if v_stock>0 then insert into public.inventory_movements(variant_id,delta,reason,actor_id) values(v_variant_id,v_stock,'initial_stock',(select auth.uid())); end if;
 end loop;
 return v_product_id;
end;
$function$;
revoke all on function public.create_product_with_variants(jsonb,jsonb) from public;
grant execute on function public.create_product_with_variants(jsonb,jsonb) to authenticated;
