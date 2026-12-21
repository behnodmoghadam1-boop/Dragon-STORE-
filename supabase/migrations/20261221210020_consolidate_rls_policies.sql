drop policy if exists brands_staff_manage on public.brands;
drop policy if exists brands_public_active on public.brands;
create policy brands_public_active_anon on public.brands for select to anon using(is_active);
create policy brands_authenticated_read on public.brands for select to authenticated using(is_active or private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy brands_staff_insert on public.brands for insert to authenticated with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy brands_staff_update on public.brands for update to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy brands_staff_delete on public.brands for delete to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

drop policy if exists categories_staff_manage on public.categories;
drop policy if exists categories_public_active on public.categories;
create policy categories_public_active_anon on public.categories for select to anon using(is_active);
create policy categories_authenticated_read on public.categories for select to authenticated using(is_active or private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy categories_staff_insert on public.categories for insert to authenticated with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy categories_staff_update on public.categories for update to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy categories_staff_delete on public.categories for delete to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

drop policy if exists products_staff_manage on public.products;
drop policy if exists products_public_active on public.products;
create policy products_public_active_anon on public.products for select to anon using(status='active');
create policy products_authenticated_read on public.products for select to authenticated using(status='active' or private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy products_staff_insert on public.products for insert to authenticated with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy products_staff_update on public.products for update to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy products_staff_delete on public.products for delete to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

drop policy if exists variants_staff_manage on public.product_variants;
drop policy if exists variants_public_active_product on public.product_variants;
create policy variants_public_active_anon on public.product_variants for select to anon using(is_active and exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy variants_authenticated_read on public.product_variants for select to authenticated using((is_active and exists(select 1 from public.products p where p.id=product_id and p.status='active')) or private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy variants_staff_insert on public.product_variants for insert to authenticated with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy variants_staff_update on public.product_variants for update to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy variants_staff_delete on public.product_variants for delete to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

drop policy if exists images_staff_manage on public.product_images;
drop policy if exists images_public_active_product on public.product_images;
create policy images_public_active_anon on public.product_images for select to anon using(exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy images_authenticated_read on public.product_images for select to authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='active') or private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy images_staff_insert on public.product_images for insert to authenticated with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy images_staff_update on public.product_images for update to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy images_staff_delete on public.product_images for delete to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

drop policy if exists "Product staff manage attributes" on public.product_attributes;
drop policy if exists "Public can read active product attributes" on public.product_attributes;
create policy product_attributes_public_anon on public.product_attributes for select to anon using(exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy product_attributes_authenticated_read on public.product_attributes for select to authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='active') or private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy product_attributes_staff_insert on public.product_attributes for insert to authenticated with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy product_attributes_staff_update on public.product_attributes for update to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy product_attributes_staff_delete on public.product_attributes for delete to authenticated using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

drop policy if exists "product videos public active read" on public.product_videos;
drop policy if exists "product videos staff read" on public.product_videos;
create policy product_videos_public_anon on public.product_videos for select to anon using(exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy product_videos_authenticated_read on public.product_videos for select to authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='active') or private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

drop policy if exists orders_select_own on public.orders;
drop policy if exists orders_staff_read on public.orders;
create policy orders_authenticated_read on public.orders for select to authenticated using(user_id=(select auth.uid()) or private.has_staff_role(array['owner','admin','order_manager']::public.account_role[]));
drop policy if exists order_items_select_own_order on public.order_items;
drop policy if exists order_items_staff_read on public.order_items;
create policy order_items_authenticated_read on public.order_items for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=(select auth.uid())) or private.has_staff_role(array['owner','admin','order_manager']::public.account_role[]));

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_staff_read on public.profiles;
create policy profiles_authenticated_read on public.profiles for select to authenticated using(id=(select auth.uid()) or private.has_staff_role(array['owner','admin','order_manager','support_agent']::public.account_role[]));

drop policy if exists tickets_select_own on public.support_tickets;
drop policy if exists tickets_staff_read on public.support_tickets;
drop policy if exists tickets_update_own_open on public.support_tickets;
create policy tickets_authenticated_read on public.support_tickets for select to authenticated using(user_id=(select auth.uid()) or private.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));
drop policy if exists tickets_staff_update on public.support_tickets;
create policy tickets_staff_update on public.support_tickets for update to authenticated using(private.has_staff_role(array['owner','admin','support_agent']::public.account_role[])) with check(private.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));

drop policy if exists messages_insert_own_ticket on public.support_messages;
drop policy if exists messages_staff_insert on public.support_messages;
create policy messages_authenticated_insert on public.support_messages for insert to authenticated with check(sender_id=(select auth.uid()) and (exists(select 1 from public.support_tickets t where t.id=ticket_id and t.user_id=(select auth.uid()) and t.status<>'closed') or private.has_staff_role(array['owner','admin','support_agent']::public.account_role[])));
drop policy if exists messages_select_own_ticket on public.support_messages;
drop policy if exists messages_staff_read on public.support_messages;
create policy messages_authenticated_read on public.support_messages for select to authenticated using(exists(select 1 from public.support_tickets t where t.id=ticket_id and t.user_id=(select auth.uid())) or private.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));
