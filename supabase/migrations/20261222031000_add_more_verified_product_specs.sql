-- Add manufacturer-verified specifications to a second small group of empty catalog records.
-- This migration is idempotent and only updates active products with empty specifications and no product_attributes.
-- Samsung Galaxy A57: https://www.samsung.com/uk/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/
-- Samsung Galaxy A57 2026 product report: https://images.samsung.com/is/content/samsung/assets/global/ir/docs/2026_3Q_Interim_Report.pdf
-- Apple AirPods 4: https://support.apple.com/en-ie/121203
-- Dyson Supersonic Nural HD16: https://www.dyson.hk/en-HK/dyson-supersonic-nural-hair-dryer-prussian-blue
-- PlayStation DualSense: https://www.playstation.com/de-de/accessories/dualsense-wireless-controller/buy-now/product/midnight-black/
-- Xbox Wireless Controller: https://www.xbox.com/en-US/accessories/controllers/xbox-wireless-controller
-- Huawei Watch GT 5: https://consumer.huawei.com/uk/wearables/watch-gt5/specs/

with catalog_specs(slug, specifications) as (
  values
    (
      'samsung-galaxy-a57-128-8',
      jsonb_build_array(
        jsonb_build_object('group','پردازنده','label','چیپست','value','Samsung Exynos 1680'),
        jsonb_build_object('group','پردازنده','label','ساختار پردازنده','value','هشت‌هسته‌ای؛ فرکانس‌های 2.9، 2.6 و 1.9 گیگاهرتز'),
        jsonb_build_object('group','حافظه','label','رم و حافظه داخلی نسخه ثبت‌شده','value','8GB RAM / 128GB'),
        jsonb_build_object('group','نمایشگر','label','اندازه و نوع','value','6.7 اینچ Super AMOLED Plus'),
        jsonb_build_object('group','نمایشگر','label','وضوح و نرخ نوسازی','value','FHD+ (2340 × 1080)، 120Hz'),
        jsonb_build_object('group','دوربین','label','دوربین پشت','value','50MP + 12MP + 5MP'),
        jsonb_build_object('group','دوربین','label','دوربین سلفی','value','12MP'),
        jsonb_build_object('group','باتری','label','ظرفیت','value','5000mAh'),
        jsonb_build_object('group','بدنه','label','مقاومت در برابر آب و گردوغبار','value','IP68'),
        jsonb_build_object('group','بدنه','label','وزن','value','179 گرم')
      )
    ),
    (
      'apple-airpods-4',
      jsonb_build_array(
        jsonb_build_object('group','پردازنده','label','چیپ صوتی','value','Apple H2 headphone chip'),
        jsonb_build_object('group','صدا','label','درایور','value','درایور اختصاصی High-Excursion اپل'),
        jsonb_build_object('group','صدا','label','فناوری صوتی','value','Adaptive EQ و Personalized Spatial Audio با رهگیری حرکت سر'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.3'),
        jsonb_build_object('group','مکالمه','label','میکروفون‌ها','value','دو میکروفون Beamforming و میکروفون رو به داخل'),
        jsonb_build_object('group','بدنه','label','مقاومت','value','IP54؛ مقاومت در برابر گردوغبار، عرق و آب'),
        jsonb_build_object('group','باتری','label','شارژدهی','value','تا 5 ساعت با هر بار شارژ و تا 30 ساعت همراه کیس'),
        jsonb_build_object('group','بدنه','label','وزن هر گوشی','value','حدود 4.3 گرم')
      )
    ),
    (
      'dyson-supersonic-nural',
      jsonb_build_array(
        jsonb_build_object('group','مدل','label','شماره مدل','value','HD16'),
        jsonb_build_object('group','عملکرد','label','توان مصرفی','value','1600W'),
        jsonb_build_object('group','عملکرد','label','دبی هوا','value','13 لیتر بر ثانیه'),
        jsonb_build_object('group','تنظیمات','label','تنظیم دما و سرعت','value','چهار حالت دما و سه حالت سرعت'),
        jsonb_build_object('group','فناوری','label','محافظت از پوست سر','value','Scalp Protect با تنظیم هوشمند حرارت'),
        jsonb_build_object('group','فناوری','label','حسگر و تشخیص سری','value','تشخیص اتصال و یادگیری سری‌های هوشمند'),
        jsonb_build_object('group','اقلام همراه','label','سری‌های معرفی‌شده','value','Gentle Air، Styling Concentrator، Diffuser، Flyaway و Smoothing Nozzle'),
        jsonb_build_object('group','بدنه','label','وزن','value','حدود 0.7 کیلوگرم')
      )
    ),
    (
      'sony-dualsense-wireless-controller',
      jsonb_build_array(
        jsonb_build_object('group','ویژگی‌ها','label','بازخورد لمسی','value','Haptic Feedback با محرک‌های دوگانه'),
        jsonb_build_object('group','ویژگی‌ها','label','تریگرها','value','Adaptive Triggers با مقاومت پویا'),
        jsonb_build_object('group','مکالمه','label','میکروفون','value','میکروفون داخلی'),
        jsonb_build_object('group','اتصالات','label','درگاه هدست','value','جک 3.5 میلی‌متری'),
        jsonb_build_object('group','اتصالات','label','اتصال و شارژ','value','بی‌سیم؛ درگاه USB برای اتصال و شارژ'),
        jsonb_build_object('group','مدل','label','شماره مدل مرجع','value','CFI-ZCT2W'),
        jsonb_build_object('group','بدنه','label','ابعاد تقریبی','value','160 × 66 × 106 میلی‌متر'),
        jsonb_build_object('group','بدنه','label','وزن تقریبی','value','حدود 300 گرم')
      )
    ),
    (
      'xbox-wireless-controller-carbon-black',
      jsonb_build_array(
        jsonb_build_object('group','اتصالات','label','اتصال بی‌سیم','value','Xbox Wireless و Bluetooth'),
        jsonb_build_object('group','اتصالات','label','درگاه هدست','value','جک 3.5 میلی‌متری'),
        jsonb_build_object('group','سازگاری','label','پلتفرم‌های سازگار','value','Xbox Series X|S، Xbox One، Windows 10/11، Android و iOS'),
        jsonb_build_object('group','باتری','label','نوع تغذیه','value','دو باتری AA'),
        jsonb_build_object('group','باتری','label','شارژدهی اعلام‌شده','value','تا 40 ساعت؛ بسته به نوع باتری و شرایط استفاده')
      )
    ),
    (
      'huawei-watch-gt5-46mm',
      jsonb_build_array(
        jsonb_build_object('group','نمایشگر','label','اندازه و نوع','value','1.43 اینچ AMOLED'),
        jsonb_build_object('group','نمایشگر','label','وضوح','value','466 × 466 پیکسل'),
        jsonb_build_object('group','بدنه','label','ابعاد','value','45.8 × 45.8 × 10.7 میلی‌متر'),
        jsonb_build_object('group','بدنه','label','وزن بدون بند','value','حدود 48 گرم'),
        jsonb_build_object('group','حسگرها','label','حسگرهای سلامت و حرکت','value','شتاب‌سنج، ژیروسکوپ، مغناطیس‌سنج، ضربان قلب، فشارسنج، دما و نور محیط'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.2'),
        jsonb_build_object('group','اتصالات','label','موقعیت‌یابی','value','GPS، GLONASS، Galileo، BeiDou و QZSS'),
        jsonb_build_object('group','بدنه','label','مقاومت','value','5 ATM و IP69K'),
        jsonb_build_object('group','باتری','label','شارژدهی 46 میلی‌متری','value','تا 14 روز حداکثر استفاده، 9 روز استفاده معمول و 5 روز با AOD روشن')
      )
    )
)
update public.products as product
set specifications = catalog_specs.specifications
from catalog_specs
where product.slug = catalog_specs.slug
  and product.status = 'active'
  and (
    product.specifications is null
    or product.specifications = '[]'::jsonb
    or product.specifications = '{}'::jsonb
    or product.specifications = 'null'::jsonb
  )
  and not exists (
    select 1
    from public.product_attributes as attribute
    where attribute.product_id = product.id
  );
