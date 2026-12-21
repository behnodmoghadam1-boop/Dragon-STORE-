create index if not exists product_price_history_variant_id_idx
on public.product_price_history (variant_id);

create index if not exists product_price_history_changed_by_idx
on public.product_price_history (changed_by);
