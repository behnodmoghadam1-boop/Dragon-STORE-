insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/avif'];

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects for select to public using(bucket_id='product-images');

drop policy if exists "product_images_staff_insert" on storage.objects;
create policy "product_images_staff_insert" on storage.objects for insert to authenticated
with check (bucket_id='product-images' and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$' and (select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])));

drop policy if exists "product_images_staff_delete" on storage.objects;
create policy "product_images_staff_delete" on storage.objects for delete to authenticated
using (bucket_id='product-images' and (select private.has_staff_role(array['owner','admin','product_manager']::public.account_role[])));
