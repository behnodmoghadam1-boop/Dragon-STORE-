create table if not exists public.product_videos (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  storage_path text,
  video_url text,
  created_at timestamptz not null default now(),
  constraint product_videos_one_source check (
    (storage_path is not null and video_url is null) or
    (storage_path is null and video_url is not null)
  )
);
create index if not exists product_videos_product_created_idx on public.product_videos(product_id, created_at);
alter table public.product_videos enable row level security;
create policy "product videos public active read" on public.product_videos for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.status = 'active'));
create policy "product videos staff read" on public.product_videos for select to authenticated
using ((select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])));
create policy "product videos staff insert" on public.product_videos for insert to authenticated
with check ((select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])));
create policy "product videos staff delete" on public.product_videos for delete to authenticated
using ((select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('product-videos','product-videos',true,104857600,array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public=true,file_size_limit=104857600,allowed_mime_types=array['video/mp4','video/webm','video/quicktime'];
create policy "product videos staff upload" on storage.objects for insert to authenticated
with check (bucket_id='product-videos' and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
and (select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])));
create policy "product videos staff delete storage" on storage.objects for delete to authenticated
using (bucket_id='product-videos' and (select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])));
