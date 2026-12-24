# معماری DRAGON STORE

## مسیرهای فروشگاه
- / صفحه اصلی و دسته‌های سطح اول
- /products کاتالوگ با جست‌وجو، دسته، برند، قیمت، موجودی و مرتب‌سازی
- /category/[slug] محصولات دسته و زیر‌دسته‌ها و فیلترهای تخصصی
- /products/[slug] صفحه محصول، رسانه، تنوع، قیمت، مشخصات، سبد، علاقه‌مندی و مقایسه
- /compare مقایسه حداکثر چهار محصول
- /cart و /checkout برای سبد و ثبت سفارش
- /account، /account/addresses، /account/orders، /account/support و /account/wishlist
- /account/orders/[id] جزئیات و رهگیری؛ /account/orders/[id]/invoice فاکتور قابل چاپ

## مسیرهای پنل DRAGO STORE
- /owner داشبورد
- /owner/products، /owner/products/new و /owner/products/[id] مدیریت محصول/تنوع/رسانه/ویژگی
- /owner/categories و /owner/brands
- /owner/inventory گردش موجودی
- /owner/orders و /owner/orders/[id] عملیات سفارش و رهگیری
- /owner/settings/shipping هزینه ارسال
- /owner/support و /owner/support/[id] پشتیبانی
- /owner/marketing مدیریت کمپین‌ها و کوپن‌ها
- /owner/settings/communications وضعیت ایمیل و پیامک

## مدل داده
- کاتالوگ: products, product_variants, brands, categories, product_images, product_videos, product_attributes
- مشتری: profiles, addresses, wishlists
- خرید: carts, cart_items, orders, order_items
- انبار: inventory_movements
- ارسال: shipments
- پشتیبانی: support_tickets, support_messages
- تنظیمات و کمپین: store_settings, storefront_campaigns, storefront_campaign_products, discount_coupons, customer_coupon_assignments
- مدیریت تحویل/دارایی: owner_vault_assets, owner_vault_events, owner_vault_transfers

تمام مبالغ به تومان ذخیره می‌شوند. سفارش snapshot قیمت، SKU، نام کالا و نشانی را نگه می‌دارد. ویژگی‌های فنی فیلترپذیر در product_attributes ذخیره می‌شوند.

## جریان سفارش
۱. مشتری variant فعال را به سبد خودش اضافه می‌کند.
۲. checkout نشانی و هزینه ارسال پیکربندی‌شده را می‌خواند.
۳. تابع دیتابیس قیمت و موجودی را دوباره بررسی کرده و سفارش pending_payment/unpaid می‌سازد.
۴. موجودی در همان تراکنش رزرو و سبد خالی می‌شود.
۵. درگاه آنلاین در نسخه فعلی متصل نیست؛ بنابراین callback معتبر پرداخت وجود ندارد و سفارش به‌طور خودکار paid نمی‌شود.
۶. لغو سفارش پرداخت‌نشده، موجودی رزروشده را آزاد می‌کند؛ job pg_cron هر ۵ دقیقه انقضا را بررسی می‌کند.

## وضعیت دیتابیس
در پروژه فعال زمان ممیزی 2026-12-24، تعداد ۴۵ migration ثبت‌شده بود؛ ۲۷ جدول عمومی همگی RLS فعال داشتند. بازسازی clean-room روی پروژه مستقل هنوز آزمون نشده است.
