create index if not exists cart_items_variant_id_idx on public.cart_items(variant_id);
create index if not exists store_settings_updated_by_idx on public.store_settings(updated_by);