-- Add four more verified product-specific video references.
with matched_videos(product_slug,title,video_url) as (
  values
    ('lenovo-v15-i7-13620h-16gb','بررسی لپ‌تاپ Lenovo V15 Core i7-13620H','kpOzd9VzAoQ'),
    ('anker-735-charger-65w','بررسی شارژر Anker 735 Charger 65W','tBeZ7jZrzOU'),
    ('samsung-odyssey-g5-27','بررسی مانیتور Samsung Odyssey G5 27-inch','XC9SKmScj4Q'),
    ('xbox-one-fat-used-500gb','بررسی کنسول Xbox One Fat 500GB','g6M6sdEp4d4')
)
insert into public.product_videos(product_id,title,video_url)
select p.id,v.title,'https://www.youtube.com/watch?v='||v.video_url
from matched_videos v
join public.products p on p.slug=v.product_slug
where p.status='active'
and not exists(
  select 1 from public.product_videos existing
  where existing.product_id=p.id
);
