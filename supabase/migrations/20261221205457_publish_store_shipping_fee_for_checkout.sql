drop policy if exists store_settings_owner_read on public.store_settings;
drop policy if exists store_settings_public_shipping_read on public.store_settings;
create policy store_settings_public_shipping_read on public.store_settings for select to anon,authenticated using(id=true);
grant select on public.store_settings to anon,authenticated;