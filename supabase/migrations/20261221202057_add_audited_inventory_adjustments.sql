create policy "inventory_movements_staff_insert"
on public.inventory_movements
for insert
to authenticated
with check (
  actor_id = (select auth.uid())
  and (select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]))
);

create or replace function public.apply_inventory_movement()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if auth.uid() is null or new.actor_id is distinct from auth.uid() then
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

drop trigger if exists inventory_movement_apply on public.inventory_movements;
create trigger inventory_movement_apply
before insert on public.inventory_movements
for each row execute function public.apply_inventory_movement();

revoke update, delete on public.inventory_movements from anon, authenticated;
