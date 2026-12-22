-- Register verified, model-matched YouTube videos for products with exact catalog matches.
-- The storefront player is updated in this branch to stop YouTube playback after 60 seconds.
-- This migration only inserts a video when that product has no existing video record.
-- Product slugs were cross-checked against the active catalog; unmatched/uncertain products are intentionally omitted.

with matched_videos(product_slug, title, video_url) as (
  values
    ('redmi-note-14-4g-8-256','معرفی و بررسی Xiaomi Redmi Note 14 4G','https://www.youtube.com/watch?v=dfZNrGcmCn4'),
    ('samsung-galaxy-s25-ultra-256','بررسی Samsung Galaxy S25 Ultra','https://www.youtube.com/watch?v=XkXbkxtBlwY'),
    ('apple-iphone-16-pro-256','بررسی Apple iPhone 16 Pro','https://www.youtube.com/watch?v=7fQGx7mZxcw'),
    ('apple-iphone-17-256','معرفی و بررسی Apple iPhone 17','https://www.youtube.com/watch?v=NTfqqK8HEBM'),
    ('oneplus-13-512','بررسی OnePlus 13','https://www.youtube.com/watch?v=dJqK2lvrZNk'),
    ('google-pixel-9-pro-xl','بررسی Google Pixel 9 Pro XL','https://www.youtube.com/watch?v=fybgemCCPYI'),
    ('samsung-galaxy-a07-4g-64-4','بررسی Samsung Galaxy A07 4G','https://www.youtube.com/watch?v=OBtNsaa3OEk'),
    ('samsung-galaxy-a17-4g-128-4','بررسی Samsung Galaxy A17 4G','https://www.youtube.com/watch?v=tjU_GIOTFTs'),
    ('samsung-galaxy-a26-5g-128-6','بررسی Samsung Galaxy A26 5G','https://www.youtube.com/watch?v=45hfkSE5DvA'),
    ('samsung-galaxy-a36-5g-128-8','بررسی Samsung Galaxy A36 5G','https://www.youtube.com/watch?v=cq3srvT2So0'),
    ('samsung-galaxy-a57-128-8','معرفی و بررسی Samsung Galaxy A57','https://www.youtube.com/watch?v=IewesK-oFrY'),
    ('amd-ryzen-5-7500f','بررسی و بنچمارک AMD Ryzen 5 7500F','https://www.youtube.com/watch?v=OOMnmcRwYY8'),
    ('amd-ryzen-5-8400f','بررسی AMD Ryzen 5 8400F','https://www.youtube.com/watch?v=iDcFMRHqB_g'),
    ('amd-ryzen-7-7800x3d','بررسی و بنچمارک AMD Ryzen 7 7800X3D','https://www.youtube.com/watch?v=B31PwSpClk8'),
    ('amd-ryzen-7-9800x3d','بررسی و بنچمارک AMD Ryzen 7 9800X3D','https://www.youtube.com/watch?v=VfXzkBWvHT0'),
    ('amd-ryzen-9-9950x','بررسی AMD Ryzen 9 9950X','https://www.youtube.com/watch?v=iyA9DRTJtyE'),
    ('intel-core-i3-14100f','بررسی Intel Core i3-14100F','https://www.youtube.com/watch?v=Z_r3eYk0AX0'),
    ('intel-core-i5-14400f','بررسی و بنچمارک Intel Core i5-14400F','https://www.youtube.com/watch?v=NHCL2VoFbSk'),
    ('gigabyte-rtx-5070-windforce-oc-sff-12gb','معرفی Gigabyte RTX 5070 Windforce OC SFF','https://www.youtube.com/watch?v=bHFLTGQoIv8'),
    ('asus-e1504fa-ryzen-5-7520u','بررسی ASUS Vivobook Go 15 E1504FA Ryzen 5 7520U','https://www.youtube.com/watch?v=iZZLJqu_mxs'),
    ('asus-tuf-gaming-f16-fx608jmr-rtx5060','بررسی ASUS TUF Gaming F16 FX608JMR','https://www.youtube.com/watch?v=V6wUsOOexSY'),
    ('asus-vivobook-go-14','معرفی ASUS Vivobook Go 14','https://www.youtube.com/watch?v=_pHSEXWxe_w'),
    ('lenovo-thinkpad-x13-gen6','معرفی Lenovo ThinkPad X13 Gen 6','https://www.youtube.com/watch?v=bnz-T4JT16Q'),
    ('xiaomi-pad-7-128','بررسی Xiaomi Pad 7','https://www.youtube.com/watch?v=hNbhXpAkAlg'),
    ('samsung-galaxy-tab-s10-fe-128','بررسی Samsung Galaxy Tab S10 FE','https://www.youtube.com/watch?v=JG-b0GV1jJo'),
    ('samsung-galaxy-tab-s10-plus-256','بررسی Samsung Galaxy Tab S10 Plus','https://www.youtube.com/watch?v=bcZmgI2SUtU'),
    ('apple-ipad-air-11-m3','معرفی و بررسی Apple iPad Air 11-inch M3','https://www.youtube.com/watch?v=hi8pM9u8tGw'),
    ('samsung-galaxy-buds3-pro','بررسی و تست صدای Samsung Galaxy Buds3 Pro','https://www.youtube.com/watch?v=-oS7RhrIFSA'),
    ('sony-wh-1000xm5','بررسی Sony WH-1000XM5','https://www.youtube.com/watch?v=6CsJZxfZsL0'),
    ('apple-airpods-4','بررسی Apple AirPods 4','https://www.youtube.com/watch?v=ZaIKQbGa6Rk'),
    ('dell-s2722dgm','بررسی مانیتور Dell S2722DGM','https://www.youtube.com/watch?v=3P84qUdFb4g'),
    ('lg-ultragear-27gs60f','بررسی مانیتور LG UltraGear 27GS60F','https://www.youtube.com/watch?v=sNvQiKsnEaQ'),
    ('jbl-charge-5','بررسی و تست صدای JBL Charge 5','https://www.youtube.com/watch?v=rcXOa560zVs'),
    ('jbl-flip-6','بررسی و تست صدای JBL Flip 6','https://www.youtube.com/watch?v=jTt2ZSvLpYs'),
    ('jbl-live-770nc','معرفی هدفون JBL Live 770NC','https://www.youtube.com/watch?v=1ljZGcbUReM'),
    ('sony-srs-xb100','بررسی اسپیکر Sony SRS-XB100','https://www.youtube.com/watch?v=jgGHQsb8R_o'),
    ('anker-soundcore-q20i','بررسی هدفون Anker Soundcore Q20i','https://www.youtube.com/watch?v=XazqE1NBT9A'),
    ('anker-soundcore-motion-plus','بررسی اسپیکر Anker Soundcore Motion+','https://www.youtube.com/watch?v=bJhpnFxp2xw'),
    ('amazfit-balance','بررسی ساعت Amazfit Balance','https://www.youtube.com/watch?v=GQyNPaUymCI'),
    ('apple-watch-ultra-2-49mm','بررسی Apple Watch Ultra 2','https://www.youtube.com/watch?v=NePwLq1HkOk'),
    ('apple-watch-se-2-44mm','بررسی Apple Watch SE نسل دوم 44mm','https://www.youtube.com/watch?v=pCnIphDktCE'),
    ('samsung-galaxy-watch7-44mm','معرفی Samsung Galaxy Watch7 44mm','https://www.youtube.com/watch?v=nwYDLREN5RA'),
    ('huawei-watch-gt5-46mm','بررسی Huawei Watch GT 5 46mm','https://www.youtube.com/watch?v=4Lpek_nEBZ8'),
    ('xiaomi-watch-s4','بررسی Xiaomi Watch S4','https://www.youtube.com/watch?v=mdvVPvT_Wxg'),
    ('dyson-supersonic-nural','بررسی سشوار Dyson Supersonic Nural HD16','https://www.youtube.com/watch?v=vxNqpZSaYrI'),
    ('baseus-blade-100w-20000mah','تست پاوربانک Baseus Blade 100W 20000mAh','https://www.youtube.com/watch?v=kfK5BSFbQXE'),
    ('baseus-gan5-pro-65w','معرفی شارژر Baseus GaN5 Pro 65W','https://www.youtube.com/watch?v=KPBNnxNL7Po'),
    ('ugreen-nexode-100w','معرفی و تست شارژر UGREEN Nexode 100W','https://www.youtube.com/watch?v=TBA0GAaDpi8'),
    ('3mk-clear-case-redmi-note-14-4g','تست محافظت قاب 3mk Clear Case برای Redmi Note 14 4G','https://www.youtube.com/watch?v=-KGsl3z2mT0'),
    ('ringke-onyx-iphone-16-pro','بررسی قاب Ringke Onyx برای iPhone 16 Pro','https://www.youtube.com/watch?v=Kk7ZAkgPbOc'),
    ('spigen-liquid-air-iphone-16-pro','بررسی قاب Spigen Liquid Air برای iPhone 16 Pro','https://www.youtube.com/watch?v=t17EOxIriMo'),
    ('spigen-glas-tr-galaxy-s25','آموزش نصب Spigen Glas.tR برای Galaxy S25','https://www.youtube.com/watch?v=SqhPSAi-Vjg'),
    ('antec-c8','بررسی کیس کامپیوتر Antec C8','https://www.youtube.com/watch?v=yJAq2H52A2A'),
    ('nzxt-h6-flow','بررسی کیس NZXT H6 Flow','https://www.youtube.com/watch?v=H9Dcz0k2xiY'),
    ('deepcool-ak620','بررسی خنک‌کننده DeepCool AK620','https://www.youtube.com/watch?v=HZGWt_MWX7Y'),
    ('playstation-5-pro-2tb','معرفی و بررسی PlayStation 5 Pro','https://www.youtube.com/watch?v=pv735ngmlew'),
    ('playstation-5-slim-digital-cfi21','جعبه‌گشایی PlayStation 5 Slim Digital','https://www.youtube.com/watch?v=4xqZZhC1apc'),
    ('playstation-5-slim-standard-cfi21','بررسی PlayStation 5 Slim Standard','https://www.youtube.com/watch?v=fP2qxOndw8I'),
    ('playstation-4-pro-used-1tb','بررسی کنسول PlayStation 4 Pro','https://www.youtube.com/watch?v=WViWZn6fayU'),
    ('playstation-4-slim-used-1tb','بررسی کنسول PlayStation 4 Slim','https://www.youtube.com/watch?v=VGK9e-77RY0'),
    ('playstation-3-slim-used','جعبه‌گشایی و بررسی PlayStation 3 Slim','https://www.youtube.com/watch?v=oBVRi4QwFgc'),
    ('playstation-3-super-slim-used-500gb','جعبه‌گشایی PlayStation 3 Super Slim 500GB','https://www.youtube.com/watch?v=1sgC08h9OWI'),
    ('nintendo-switch-pro-controller','بررسی دسته Nintendo Switch Pro Controller','https://www.youtube.com/watch?v=eYuzUwn2rv8'),
    ('xbox-one-s-used','بررسی کنسول Xbox One S','https://www.youtube.com/watch?v=C-z9V43m5Pg'),
    ('xbox-one-x-used-1tb','بررسی کنسول Xbox One X','https://www.youtube.com/watch?v=KA-Tu4FB740'),
    ('xbox-360-slim-used','جعبه‌گشایی Xbox 360 Slim','https://www.youtube.com/watch?v=wBnDo9CA0CI'),
    ('xbox-series-x-1tb','راهنمای راه‌اندازی و استفاده Xbox Series X','https://www.youtube.com/watch?v=3ijWmmiOnUo'),
    ('logitech-g29-driving-force','بررسی فرمان Logitech G29 Driving Force','https://www.youtube.com/watch?v=DxT2UOmHN-I'),
    ('asus-vivobook-15-x1504va-i3','بررسی ASUS Vivobook 15 X1504VA i3','https://www.youtube.com/watch?v=aOCx6jaeKgM'),
    ('asus-vivobook-16-m1605ya-ryzen-7','بررسی ASUS Vivobook 16 M1605YA Ryzen 7','https://www.youtube.com/watch?v=isbZojtx8Ro'),
    ('asus-vivobook-e410ka','جعبه‌گشایی ASUS Vivobook E410KA','https://www.youtube.com/watch?v=ErqtdTN8cvk'),
    ('hp-victus-15-fa2013dx-rtx3050','بررسی لپ‌تاپ HP Victus 15 FA2013DX','https://www.youtube.com/watch?v=ZTh4qsC1F1M'),
    ('hp-victus-15-fa2082wm-rtx4050','بررسی لپ‌تاپ HP Victus 15 FA2082WM','https://www.youtube.com/watch?v=bJ-_v0cOvQY'),
    ('asus-prime-h610m-k-d4','معرفی مادربرد ASUS PRIME H610M-K D4','https://www.youtube.com/watch?v=ArSrTfXC35I'),
    ('cooler-master-hyper-212-halo','بررسی خنک‌کننده Cooler Master Hyper 212 Halo','https://www.youtube.com/watch?v=ZYPKSwOUDm4'),
    ('logitech-mx-master-3s','بررسی ماوس Logitech MX Master 3S','https://www.youtube.com/watch?v=_C-4quBbII8'),
    ('lenovo-ideapad-slim-3-16irh10-i5','بررسی Lenovo IdeaPad Slim 3 16IRH10 i5','https://www.youtube.com/watch?v=Du3i5xjfxrE'),
    ('steelseries-rival-5','بررسی ماوس گیمینگ SteelSeries Rival 5','https://www.youtube.com/watch?v=wMCQ2QjwdJU'),
    ('jbl-tune-770nc','بررسی هدفون JBL Tune 770NC','https://www.youtube.com/watch?v=hjqPKe3TLm8'),
    ('sony-dualsense-wireless-controller','بررسی دسته Sony DualSense Wireless Controller','https://www.youtube.com/watch?v=OR56lxHfp78'),
    ('razer-blackwidow-v4-pro','بررسی کیبورد Razer BlackWidow V4 Pro','https://www.youtube.com/watch?v=zkJITdU3Ce8')
)
insert into public.product_videos (product_id, title, video_url)
select p.id, v.title, v.video_url
from matched_videos v
join public.products p
  on p.slug = v.product_slug
where p.status = 'active'
  and not exists (
    select 1
    from public.product_videos existing
    where existing.product_id = p.id
  );
