create or replace function public.has_staff_role(allowed_roles public.account_role[])
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role=any(allowed_roles)); $$;
revoke all on function public.has_staff_role(public.account_role[]) from public,anon;
grant execute on function public.has_staff_role(public.account_role[]) to authenticated;

create policy profiles_select_own on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profiles_staff_read on public.profiles for select to authenticated using(public.has_staff_role(array['owner','admin','order_manager','support_agent']::public.account_role[]));
create policy profiles_update_own on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));

create policy brands_public_active on public.brands for select to anon,authenticated using(is_active);
create policy brands_staff_manage on public.brands for all to authenticated using(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy categories_public_active on public.categories for select to anon,authenticated using(is_active);
create policy categories_staff_manage on public.categories for all to authenticated using(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy products_public_active on public.products for select to anon,authenticated using(status='active');
create policy products_staff_manage on public.products for all to authenticated using(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy variants_public_active_product on public.product_variants for select to anon,authenticated using(is_active and exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy variants_staff_manage on public.product_variants for all to authenticated using(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
create policy images_public_active_product on public.product_images for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy images_staff_manage on public.product_images for all to authenticated using(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[])) with check(public.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));

create policy addresses_select_own on public.addresses for select to authenticated using(user_id=(select auth.uid()));
create policy addresses_insert_own on public.addresses for insert to authenticated with check(user_id=(select auth.uid()));
create policy addresses_update_own on public.addresses for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy addresses_delete_own on public.addresses for delete to authenticated using(user_id=(select auth.uid()));

create policy orders_select_own on public.orders for select to authenticated using(user_id=(select auth.uid()));
create policy orders_staff_read on public.orders for select to authenticated using(public.has_staff_role(array['owner','admin','order_manager']::public.account_role[]));
create policy order_items_select_own_order on public.order_items for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=(select auth.uid())));
create policy order_items_staff_read on public.order_items for select to authenticated using(public.has_staff_role(array['owner','admin','order_manager']::public.account_role[]));

create policy tickets_select_own on public.support_tickets for select to authenticated using(user_id=(select auth.uid()));
create policy tickets_staff_read on public.support_tickets for select to authenticated using(public.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));
create policy tickets_insert_own_open on public.support_tickets for insert to authenticated with check(user_id=(select auth.uid()) and status='open' and assigned_to is null);
create policy tickets_staff_update on public.support_tickets for update to authenticated using(public.has_staff_role(array['owner','admin','support_agent']::public.account_role[])) with check(public.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));
create policy messages_select_own_ticket on public.support_messages for select to authenticated using(exists(select 1 from public.support_tickets t where t.id=ticket_id and t.user_id=(select auth.uid())));
create policy messages_staff_read on public.support_messages for select to authenticated using(public.has_staff_role(array['owner','admin','support_agent']::public.account_role[]));
create policy messages_insert_own_ticket on public.support_messages for insert to authenticated with check(sender_id=(select auth.uid()) and exists(select 1 from public.support_tickets t where t.id=ticket_id and t.user_id=(select auth.uid()) and t.status<>'closed'));
