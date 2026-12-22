drop policy if exists profiles_authenticated_read on public.profiles;

create policy profiles_authenticated_read
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or (select private.has_staff_role(array['owner','admin','order_manager']::public.account_role[]))
);
