-- Add official manufacturer videos for the exact Philips and Belkin products.
with matched_videos(product_slug,title,video_url) as (
  values
    ('philips-series-5000-hair-dryer','ویدیوی رسمی Philips Series 5000 Hair Dryer BHD510','https://www.youtube.com/watch?v=jztN5mTYq0Q'),
    ('belkin-ultraglass-2-iphone','آموزش نصب Belkin UltraGlass 2 برای iPhone 16 Pro','https://www.youtube.com/watch?v=oSZVC83gxM0')
)
insert into public.product_videos(product_id,title,video_url)
select p.id,v.title,v.video_url
from matched_videos v
join public.products p on p.slug=v.product_slug
where p.status='active'
and not exists(
  select 1 from public.product_videos existing
  where existing.product_id=p.id
);
