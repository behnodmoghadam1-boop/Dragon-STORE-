-- Add further exact-model YouTube references found after a second catalog-by-catalog search.
-- Only active catalog slugs are included; do not attach broad category videos to unrelated products.
with matched_videos(product_slug,title,video_url) as (
  values
    ('xiaomi-sound-outdoor','بررسی اسپیکر Xiaomi Sound Outdoor','https://www.youtube.com/watch?v=1i4lAglz_2s'),
    ('xbox-series-s-512gb','بررسی کنسول Xbox Series S 512GB','https://www.youtube.com/watch?v=3JyU_BMrvNs'),
    ('lenovo-tab-p12-128','بررسی تبلت Lenovo Tab P12','https://www.youtube.com/watch?v=itEOg4Sd8sU'),
    ('lexar-nm620-1tb','بررسی SSD Lexar NM620 1TB','https://www.youtube.com/watch?v=y6DGp3A5tvQ'),
    ('lg-oled-evo-c4-55','بررسی تلویزیون LG OLED evo C4 55-inch','https://www.youtube.com/watch?v=7IHCIdMPBOA'),
    ('xiaomi-poco-c71-64-3','بررسی گوشی Xiaomi Poco C71','https://www.youtube.com/watch?v=51QYN4j1nEU'),
    ('kingston-hyperx-fury-ddr4-16gb','بررسی رم Kingston HyperX Fury DDR4 16GB','https://www.youtube.com/watch?v=vbeyYdp7hUk'),
    ('kingston-kvr-ddr4-8gb','بررسی رم Kingston KVR DDR4 8GB','https://www.youtube.com/watch?v=9pEuCZofst4'),
    ('hp-victus-15-fa1082wm-rtx4050','بررسی لپ‌تاپ HP Victus 15 FA1082WM RTX4050','https://www.youtube.com/watch?v=GjGEVSAeM6o'),
    ('asus-expertbook-b1503cva-i3','معرفی لپ‌تاپ ASUS ExpertBook B1503CVA i3','https://www.youtube.com/watch?v=ACvTt-7vKkw'),
    ('3mk-flexibleglass-redmi-note-14-4g','آموزش ویدیویی 3mk FlexibleGlass برای Redmi Note 14 4G','https://www.youtube.com/watch?v=MHXIP8iydx4'),
    ('ugreen-foldable-phone-stand','معرفی پایه رومیزی UGREEN Foldable Phone Stand','https://www.youtube.com/watch?v=P4jobW1OQL8')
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