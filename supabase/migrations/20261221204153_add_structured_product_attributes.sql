create table if not exists public.product_attributes(
 id uuid primary key default gen_random_uuid(),product_id uuid not null references public.products(id) on delete cascade,
 attribute_key text not null check(attribute_key ~ '^[a-z][a-z0-9_]{1,63}$'),
 attribute_group text not null check(char_length(attribute_group) between 1 and 80),
 attribute_label text not null check(char_length(attribute_label) between 1 and 100),
 attribute_value text not null check(char_length(attribute_value) between 1 and 300),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(product_id,attribute_key)
);
create index if not exists product_attributes_key_value_idx on public.product_attributes(attribute_key,attribute_value);
create index if not exists product_attributes_product_id_idx on public.product_attributes(product_id);
alter table public.product_attributes enable row level security;
create policy "Public can read active product attributes" on public.product_attributes for select to anon,authenticated
using(exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy "Product staff manage attributes" on public.product_attributes for all to authenticated
using(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]))
with check(private.has_staff_role(array['owner','admin','product_manager']::public.account_role[]));
grant select on public.product_attributes to anon,authenticated;
grant insert,update,delete on public.product_attributes to authenticated;
