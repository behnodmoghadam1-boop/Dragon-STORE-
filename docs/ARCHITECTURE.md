# معماری DRAGON STORE

## مسیرهای فروشگاه
- / صفحه اصلی و دسته‌های سطح اول.
- /products کاتالوگ با جست‌وجو، دسته، برند، قیمت، موجودی و مرتب‌سازی.
- /category/[slug] محصولات دسته و زیر‌دسته‌ها و فیلترهای تخصصی.
- /products/[slug] گالری، ویدیو، تنوع، قیمت، موجودی، مشخصات، افزودن به سبد، علاقه‌مندی و مقایسه.
- /compare مقایسه حداکثر چهار محصول.
- /cart و /checkout برای سبد و تسویه.
- /account، /account/addresses، /account/orders، /account/support و /account/wishlist.
- /account/orders/[id] جزئیات و رهگیری؛ /account/orders/[id]/invoice فاکتور قابل چاپ.

## مسیرهای پنل DRAGO STORE
- /owner داشبورد.
- /owner/products، /owner/products/new و /owner/products/[id] مدیریت محصول/تنوع/رسانه/ویژگی.
- /owner/categories و /owner/brands.
- /owner/inventory گردش موجودی.
- /owner/orders و /owner/orders/[id] عملیات سفارش و رهگیری.
- /owner/settings/shipping هزینه ارسال.
- /owner/support و /owner/support/[id] پشتیبانی.

## مدل داده اصلی
- کاتالوگ: products, product_variants, brands, categories, product_images, product_videos, product_attributes.
- مشتری: profiles, addresses, wishlists.
- خرید: carts, cart_items, orders, order_items.
- انبار: inventory_movements.
- ارسال: shipments.
- پشتیبانی: support_tickets, support_messages.
- تنظیمات: store_settings.

مبالغ به تومان ذخیره می‌شوند. سفارش snapshot قیمت، SKU، نام کالا و نشانی را نگه می‌دارد. ویژگی فنی filterable با کلید انگلیسی ثابت در product_attributes ذخیره می‌شود و نسخه نمایشی در products.specifications باقی می‌ماند.

## جریان سفارش
۱. مشتری فقط variant فعال و محصول فعال را به cart خود اضافه می‌کند.
۲. checkout نشانی و هزینه ارسال پیکربندی‌شده را می‌خواند.
۳. تابع دیتابیس ردیف‌های variant را قفل می‌کند، قیمت/موجودی را دوباره بررسی می‌کند و سفارش pending_payment/unpaid را می‌سازد.
۴. موجودی در همان تراکنش رزرو می‌شود و سبد خالی می‌شود.
۵. تا اتصال درگاه، پرداخت موفق ثبت نمی‌شود. لغو سفارش unpaid موجودی رزروشده را آزاد می‌کند.
۶. بعد از پرداخت معتبر (هنوز پیاده نشده)، مدیر سفارش را به processing می‌برد، مرسوله و کد رهگیری را ثبت می‌کند و سپس وضعیت ارسال/تحویل را تغییر می‌دهد.

## مهاجرت‌ها
۲۶ نسخه migration در دیتابیس فعال ثبت شده‌اند و نام نسخه‌ها با فایل‌های supabase/migrations تطبیق داده شده‌اند. بازسازی clean-room روی پروژه جداگانه هنوز آزمون نشده است.