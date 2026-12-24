-- Add covering indexes for the remaining foreign keys reported by Supabase advisors.
create index if not exists discount_coupons_created_by_idx
  on public.discount_coupons(created_by);

create index if not exists orders_coupon_id_idx
  on public.orders(coupon_id);

create index if not exists owner_vault_assets_created_by_idx
  on public.owner_vault_assets(created_by);

create index if not exists owner_vault_events_actor_id_idx
  on public.owner_vault_events(actor_id);

create index if not exists owner_vault_transfers_created_by_idx
  on public.owner_vault_transfers(created_by);

create index if not exists storefront_campaigns_created_by_idx
  on public.storefront_campaigns(created_by);
