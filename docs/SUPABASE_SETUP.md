# راه‌اندازی Supabase — DRAGON STORE

## پروژه فعال
- Project ref: bfibekvzmnsfhzfmtvhf
- Region: eu-central-1
- API URL: https://bfibekvzmnsfhzfmtvhf.supabase.co

## متغیرهای محیطی
مقادیر را در .env.local قرار بده و فایل را commit نکن:
~~~dotenv
NEXT_PUBLIC_SUPABASE_URL=https://bfibekvzmnsfhzfmtvhf.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
~~~
publishable key برای مرورگر است. secret key فقط در سرور مجاز است. هیچ مقدار محرمانه‌ای در GitHub ثبت نشده است.

## تاریخچه migration
۲۶ نسخه migration در پروژه فعال ثبت شده و همگی فایل SQL هم‌نام در supabase/migrations دارند. آخرین نسخه‌ها شامل سبد، رزرو سفارش، تنظیم هزینه ارسال، انتقال توابع حساس به private، ادغام RLS، برندها، wishlist، shipment و ایندکس‌های کلید خارجی هستند.

نسخه دیتابیس فعال را دوباره با دستورهای migration روی همان پروژه اعمال نکن. آزمون بازسازی صفر تا صد روی پروژه جداگانه لازم است و هنوز انجام نشده است.

## Auth و ساخت اولین مالک
مسیر ورود از OTP ایمیلی و callback /auth/confirm استفاده می‌کند. در Supabase Authentication دامنه Site URL و Redirect URLs را تنظیم کن و برای محیط تولید SMTP معتبر معرفی کن.

پس از ثبت اولین حساب واقعی، ابتدا ایمیل/شناسه را بررسی کن:
~~~sql
select id,email from auth.users order by created_at desc;
~~~
سپس ایمیل واقعی را جایگزین کن:
~~~sql
update public.profiles p
set role='owner'
from auth.users u
where u.id=p.id and lower(u.email)=lower('OWNER_EMAIL_HERE');
~~~
این تغییر باید دقیقاً یک ردیف را اصلاح کند. در حال حاضر هیچ profile یا حساب owner در دیتابیس وجود ندارد؛ ارتقای مالک هنوز انجام نشده است.

## تنظیم عملیات
- هزینه ارسال را در /owner/settings/shipping ثبت کن. تا وقتی shipping_configured=true نشود، checkout ثبت سفارش را مسدود می‌کند.
- محصولات واقعی را از /owner/products/new ثبت کن؛ دسته، برند، SKU، قیمت، موجودی، تصویر و ویژگی فنی را کامل وارد کن.
- سفارش بدون درگاه در وضعیت pending_payment/unpaid می‌ماند و برای آزادسازی موجودی باید لغو شود.
- درگاه پرداخت، SMS کد تحویل و SMTP به سرویس‌دهنده و کلید معتبر نیاز دارند.

## CI و انتشار
GitHub Actions شامل install، lint، typecheck و production build است. تست Vitest/Playwright هنوز اضافه نشده‌اند. هیچ سایت Netlify به این مخزن متصل نشده و deploy انجام نشده است.