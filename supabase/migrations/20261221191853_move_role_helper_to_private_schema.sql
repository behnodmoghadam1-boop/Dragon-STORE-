create schema if not exists private;
revoke all on schema private from public,anon;
grant usage on schema private to authenticated;
alter function public.has_staff_role(public.account_role[]) set schema private;
revoke all on function private.has_staff_role(public.account_role[]) from public,anon;
grant execute on function private.has_staff_role(public.account_role[]) to authenticated;
