-- Permit the trusted pg_cron expiry worker to release reserved stock.
-- API-originated writes must still carry a real authenticated staff actor.
create or replace function public.apply_inventory_movement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if auth.uid() is not null then
    if new.actor_id is distinct from auth.uid() then
      raise exception 'inventory_actor_mismatch' using errcode = '42501';
    end if;
  elsif auth.role() is not null or new.actor_id is not null then
    -- A JWT-backed request without a user, including anon/service_role, is not
    -- the internal scheduler and must not create unattributed inventory rows.
    raise exception 'inventory_actor_mismatch' using errcode = '42501';
  end if;

  if new.delta = 0 or length(trim(coalesce(new.reason, ''))) = 0 then
    raise exception 'invalid_inventory_movement' using errcode = '22023';
  end if;

  update public.product_variants
     set stock_quantity = stock_quantity + new.delta
   where id = new.variant_id
     and stock_quantity + new.delta >= 0;
  get diagnostics v_updated = row_count;

  if v_updated <> 1 then
    raise exception 'variant_not_found_or_insufficient_stock' using errcode = '23514';
  end if;

  return new;
end;
$$;

comment on function public.apply_inventory_movement() is
  'Applies audited stock movements. Authenticated API writes must match auth.uid(); only internal no-JWT scheduler sessions may write system movements with a null actor.';
