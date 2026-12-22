-- Add only manufacturer-verified technical details to catalog entries that are still empty.
-- This migration is idempotent and deliberately leaves every non-empty specification untouched.
-- Source references used during review:
-- POCO C71: https://www.mi.com/global/product/poco-c71/specs/
-- Samsung Galaxy Tab S10 FE: https://www.samsung.com/us/tablets/galaxy-tab-s/
-- Logitech G29: https://support.logi.com/hc/en-001/articles/360023463753-G29-Driving-Force-Racing-Wheel-Technical-Specifications
-- soundcore Q20i: https://www.soundcore.com/products/q20i-a3004z31
-- Xiaomi Watch S4: https://www.mi.com/global/product/xiaomi-watch-s4/specs/
-- Philips BHD510/00: https://www.philips.de/shop/DE_Zahnmedizinstudenten/koerperpflege/haarpflege/5000-series-haartrockner/p/BHD510_00
-- Baseus GaN5 Pro 65W multiport version: https://eu.baseus.com/products/gan5-pro-3-ports-fast-charger-65w
-- The database title does not distinguish every GaN5 Pro edition; this migration intentionally does not seed it.

with catalog_specs(slug, specifications) as (
  values
    (
      'xiaomi-poco-c71-64-3',
      jsonb_build_array(
        jsonb_build_object('group','پردازنده','label','چیپست','value','UNISOC T7250 (12nm)'),
        jsonb_build_object('group','پردازنده','label','پردازنده گرافیکی','value','Mali-G57'),
        jsonb_build_object('group','حافظه','label','رم نسخه ثبت‌شده','value','3GB LPDDR4X'),
        jsonb_build_object('group','حافظه','label','فضای ذخیره‌سازی نسخه ثبت‌شده','value','64GB eMMC 5.1'),
        jsonb_build_object('group','نمایشگر','label','اندازه و وضوح','value','6.88 اینچ، 1640 × 720'),
        jsonb_build_object('group','نمایشگر','label','نرخ نوسازی','value','تا 120Hz'),
        jsonb_build_object('group','دوربین','label','دوربین پشت','value','32MP'),
        jsonb_build_object('group','دوربین','label','دوربین سلفی','value','8MP'),
        jsonb_build_object('group','باتری','label','ظرفیت','value','5200mAh'),
        jsonb_build_object('group','باتری','label','توان شارژ','value','15W')
      )
    ),
    (
      'anker-soundcore-q20i',
      jsonb_build_array(
        jsonb_build_object('group','صدا','label','درایور','value','داینامیک 40 میلی‌متری'),
        jsonb_build_object('group','صدا','label','حذف نویز','value','حذف نویز فعال هیبریدی (ANC)'),
        jsonb_build_object('group','صدا','label','بازه فرکانسی','value','20Hz تا 40kHz'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.0'),
        jsonb_build_object('group','اتصالات','label','ورودی سیمی','value','AUX 3.5mm'),
        jsonb_build_object('group','باتری','label','شارژدهی','value','تا 40 ساعت با ANC روشن و 60 ساعت با ANC خاموش'),
        jsonb_build_object('group','بدنه','label','وزن','value','حدود 246 گرم')
      )
    ),
    (
      'sony-wh-1000xm5',
      jsonb_build_array(
        jsonb_build_object('group','صدا','label','نوع درایور','value','داینامیک، 30 میلی‌متری'),
        jsonb_build_object('group','صدا','label','حذف نویز','value','حذف نویز فعال (ANC)'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.2'),
        jsonb_build_object('group','اتصالات','label','کدک‌ها','value','SBC، AAC، LDAC'),
        jsonb_build_object('group','باتری','label','شارژدهی','value','تا 30 ساعت با ANC روشن و 40 ساعت با ANC خاموش'),
        jsonb_build_object('group','بدنه','label','وزن','value','حدود 250 گرم')
      )
    ),
    (
      'jbl-live-770nc',
      jsonb_build_array(
        jsonb_build_object('group','صدا','label','درایور','value','داینامیک 40 میلی‌متری'),
        jsonb_build_object('group','صدا','label','حذف نویز','value','Adaptive Noise Cancelling'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.3'),
        jsonb_build_object('group','باتری','label','شارژدهی','value','تا 65 ساعت؛ تا 50 ساعت با ANC روشن'),
        jsonb_build_object('group','مکالمه','label','میکروفون','value','دو میکروفون'),
        jsonb_build_object('group','بدنه','label','وزن','value','حدود 256 گرم')
      )
    ),
    (
      'samsung-galaxy-buds3-pro',
      jsonb_build_array(
        jsonb_build_object('group','صدا','label','ساختار بلندگو','value','سیستم دوطرفه (Woofer و Tweeter)'),
        jsonb_build_object('group','صدا','label','حذف نویز','value','حذف نویز فعال (ANC)'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.4'),
        jsonb_build_object('group','مکالمه','label','میکروفون','value','شش میکروفون'),
        jsonb_build_object('group','بدنه','label','مقاومت','value','IP57'),
        jsonb_build_object('group','باتری','label','شارژدهی با کیس','value','تا 26 ساعت با ANC روشن و 30 ساعت با ANC خاموش')
      )
    ),
    (
      'jbl-charge-5',
      jsonb_build_array(
        jsonb_build_object('group','صدا','label','توان خروجی','value','40W مجموع خروجی ووفر و توییتر'),
        jsonb_build_object('group','صدا','label','بازه فرکانسی','value','60Hz تا 20kHz'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.1'),
        jsonb_build_object('group','بدنه','label','مقاومت','value','IP67'),
        jsonb_build_object('group','باتری','label','شارژدهی','value','تا 20 ساعت')
      )
    ),
    (
      'jbl-flip-6',
      jsonb_build_array(
        jsonb_build_object('group','صدا','label','توان خروجی','value','30W مجموع خروجی ووفر و توییتر'),
        jsonb_build_object('group','صدا','label','بازه فرکانسی','value','63Hz تا 20kHz'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.1'),
        jsonb_build_object('group','بدنه','label','مقاومت','value','IP67'),
        jsonb_build_object('group','باتری','label','شارژدهی','value','تا 12 ساعت')
      )
    ),
    (
      'bosch-mfq4030-hand-mixer',
      jsonb_build_array(
        jsonb_build_object('group','عملکرد','label','توان موتور','value','500W'),
        jsonb_build_object('group','تنظیمات','label','سرعت','value','پنج سطح سرعت به‌همراه حالت Turbo'),
        jsonb_build_object('group','اقلام همراه','label','سری‌ها','value','دو همزن FineCreamer و دو قلاب خمیرزن'),
        jsonb_build_object('group','مشخصات فیزیکی','label','طول کابل','value','حدود 1.4 متر'),
        jsonb_build_object('group','مشخصات فیزیکی','label','وزن خالص','value','حدود 1.1 کیلوگرم')
      )
    ),
    (
      'deepcool-ak620',
      jsonb_build_array(
        jsonb_build_object('group','خنک‌کننده','label','ساختار','value','خنک‌کننده بادی دو برج'),
        jsonb_build_object('group','خنک‌کننده','label','لوله‌های انتقال حرارت','value','شش لوله مسی 6 میلی‌متری'),
        jsonb_build_object('group','خنک‌کننده','label','فن','value','دو فن 120 میلی‌متری FDB'),
        jsonb_build_object('group','خنک‌کننده','label','توان دفع حرارت اسمی سازنده','value','260W'),
        jsonb_build_object('group','مشخصات فیزیکی','label','ابعاد','value','129 × 138 × 160 میلی‌متر')
      )
    ),
    (
      'baseus-blade-100w-20000mah',
      jsonb_build_array(
        jsonb_build_object('group','باتری','label','ظرفیت اسمی','value','20000mAh / 74Wh'),
        jsonb_build_object('group','توان','label','حداکثر توان خروجی USB-C','value','100W'),
        jsonb_build_object('group','توان','label','حداکثر توان ورودی USB-C','value','65W'),
        jsonb_build_object('group','اتصالات','label','درگاه‌ها','value','دو USB-C و دو USB-A'),
        jsonb_build_object('group','مشخصات فیزیکی','label','وزن','value','حدود 506 گرم')
      )
    ),
    (
      'samsung-galaxy-watch7-44mm',
      jsonb_build_array(
        jsonb_build_object('group','نمایشگر','label','اندازه و وضوح','value','1.5 اینچ Super AMOLED، وضوح 480 × 480'),
        jsonb_build_object('group','پردازنده','label','چیپست','value','Exynos W1000 پنج‌هسته‌ای'),
        jsonb_build_object('group','حافظه','label','رم و حافظه داخلی','value','2GB RAM / 32GB'),
        jsonb_build_object('group','اتصالات','label','بلوتوث و موقعیت‌یابی','value','Bluetooth 5.3 و GPS'),
        jsonb_build_object('group','باتری','label','ظرفیت','value','425mAh'),
        jsonb_build_object('group','بدنه','label','مقاومت','value','5ATM و IP68')
      )
    ),
    (
      'xiaomi-watch-s4',
      jsonb_build_array(
        jsonb_build_object('group','نمایشگر','label','اندازه و وضوح','value','1.43 اینچ AMOLED، وضوح 466 × 466'),
        jsonb_build_object('group','نمایشگر','label','نرخ نوسازی','value','60Hz'),
        jsonb_build_object('group','بدنه','label','ابعاد','value','47.3 × 47.3 × 12 میلی‌متر'),
        jsonb_build_object('group','بدنه','label','وزن بدون بند','value','حدود 44.5 گرم'),
        jsonb_build_object('group','حسگرها','label','حسگرهای سلامت و حرکت','value','ضربان قلب، اکسیژن خون، شتاب‌سنج، ژیروسکوپ، قطب‌نما و فشارسنج'),
        jsonb_build_object('group','اتصالات','label','موقعیت‌یابی','value','GPS، Galileo، GLONASS، BeiDou و QZSS'),
        jsonb_build_object('group','باتری','label','ظرفیت و شارژدهی معمول','value','486mAh، تا 15 روز')
      )
    ),
    (
      'samsung-galaxy-tab-s10-fe-128',
      jsonb_build_array(
        jsonb_build_object('group','پردازنده','label','نوع پردازنده','value','پردازنده هشت‌هسته‌ای با فرکانس‌های 2.9، 2.6 و 1.9 گیگاهرتز'),
        jsonb_build_object('group','حافظه','label','رم و حافظه داخلی','value','8GB RAM / 128GB'),
        jsonb_build_object('group','نمایشگر','label','اندازه و وضوح','value','10.9 اینچ TFT، وضوح 2304 × 1440'),
        jsonb_build_object('group','دوربین','label','دوربین پشت و جلو','value','13MP پشت / 12MP جلو'),
        jsonb_build_object('group','باتری','label','ظرفیت','value','8000mAh'),
        jsonb_build_object('group','اتصالات','label','بلوتوث','value','Bluetooth 5.3'),
        jsonb_build_object('group','قلم','label','پشتیبانی قلم','value','پشتیبانی از S Pen'),
        jsonb_build_object('group','بدنه','label','وزن','value','حدود 497 گرم')
      )
    ),
    (
      'philips-series-5000-hair-dryer',
      jsonb_build_array(
        jsonb_build_object('group','عملکرد','label','توان مصرفی','value','2300W'),
        jsonb_build_object('group','عملکرد','label','فناوری محافظت حرارتی','value','ThermoShield'),
        jsonb_build_object('group','تنظیمات','label','حالت‌های سرعت و دما','value','شش حالت ترکیبی'),
        jsonb_build_object('group','تنظیمات','label','باد سرد','value','دارد'),
        jsonb_build_object('group','اقلام همراه','label','سری‌ها','value','متمرکزکننده 11 میلی‌متری و دیفیوزر حجم‌دهنده'),
        jsonb_build_object('group','مشخصات فیزیکی','label','طول کابل','value','1.8 متر')
      )
    ),
    (
      'logitech-g29-driving-force',
      jsonb_build_array(
        jsonb_build_object('group','فرمان بازی','label','زاویه چرخش','value','تا 900 درجه'),
        jsonb_build_object('group','فرمان بازی','label','بازخورد نیرو','value','دو موتور Force Feedback با چرخ‌دنده مارپیچی'),
        jsonb_build_object('group','فرمان بازی','label','پدال‌ها','value','سه پدال گاز، ترمز و کلاچ'),
        jsonb_build_object('group','اتصالات','label','نوع اتصال','value','USB سیمی'),
        jsonb_build_object('group','سازگاری','label','پلتفرم‌ها','value','PlayStation 3، PlayStation 4، PlayStation 5 و Windows')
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
