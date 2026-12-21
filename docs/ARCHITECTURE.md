# معماری اولیه

## برنامه وب
Next.js App Router با TypeScript. رابط فارسی و RTL است. صفحه عمومی فروشگاه از مسیر ریشه و پنل مالک از مسیر `/owner` آغاز می‌شود. نام تجاری فروشگاه **DRAGON STORE** و عنوان پنل مالک **DRAGO STORE** است.

## لایه داده
Supabase Postgres منبع حقیقت برای کالا، تنوع، قیمت، موجودی، سفارش و پرداخت خواهد بود. منطق حساس در توابع دیتابیس یا مسیرهای سمت سرور پیاده‌سازی می‌شود. کلاینت مرورگر فقط دسترسی محدود مبتنی بر نشست و RLS خواهد داشت.

## دامنه‌های داده پیشنهادی
- هویت: profiles, roles, role_permissions
- کاتالوگ: products, product_variants, categories, brands, product_images, product_specs
- انبار: inventory_levels, stock_movements, stock_reservations
- خرید: carts, cart_items, wishlists, orders, order_items
- پرداخت: payments, payment_events, refunds
- ارسال: shipments, delivery_verifications
- خدمات: support_tickets, ticket_messages, notifications
- حسابرسی: price_history, audit_logs

این فهرست نقشه طراحی است، نه ادعای وجود جدول‌ها یا سیاست‌های اجرایی در دیتابیس. مهاجرت‌ها پس از ایجاد پروژه Supabase و اعتبارسنجی نسخه CLI ساخته می‌شوند.
