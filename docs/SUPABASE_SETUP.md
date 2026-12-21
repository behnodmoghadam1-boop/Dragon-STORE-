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
۲۷ نسخه migration در پروژه فعال ثبت شده و همگی فایل SQL هم‌نام در supabase/migrations دارند. آخرین نسخه‌ها شامل سبد، رزرو سفارش، تنظیم هزینه ارسال، انتقال توابع حساس به private، ادغام RLS، برندها، wishlist، shipment، قیمت مرجع، تاریخچه تغییر قیمت، انقضای رزرو و زمان‌بندی pg_cron هستند.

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
این تغییر باید دقیقاً یک ردیف را اصلاح کند. در آخرین بررسی هنوز کاربری در دیتابیس ثبت نشده بود؛ ارتقای نقش مالک پس از ثبت‌نام انجام می‌شود.

## تنظیم عملیات
- هزینه ارسال را در /owner/settings/shipping ثبت کن. تا وقتی shipping_configured=true نشود، checkout ثبت سفارش را مسدود می‌کند.
- محصولات واقعی را از /owner/products/new ثبت کن؛ دسته، برند، SKU، قیمت، موجودی، تصویر و ویژگی فنی را کامل وارد کن.
- سفارش بدون درگاه در وضعیت pending_payment/unpaid می‌ماند؛ موجودی رزروشده پس از ۳۰ دقیقه با job زمان‌بندی‌شده آزاد می‌شود.
- درگاه پرداخت بنا به تصمیم مالک به فاز پس از انتشار موکول شده است. SMS و کد تحویل نیز بعداً با سرویس‌دهنده معتبر متصل می‌شوند.

## CI و انتشار
GitHub Actions شامل install، lint، typecheck و production build است. تست Vitest/Playwright هنوز اضافه نشده‌اند. هیچ سایت Netlify به این مخزن متصل نشده و deploy انجام نشده است.
## لینک‌های دقیق تنظیمات
- فعال‌سازی Email OTP و تنظیم SMTP در Supabase: https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/auth/smtp
- دریافت Publishable Key: https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/settings/api-keys
- تنظیم Site URL و Redirect URLs: https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/auth/url-configuration
- راهنمای افزودن Environment Variables در Netlify: https://docs.netlify.com/build/environment-variables/overview/
- SQL Editor برای ارتقای نقش مالک: https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/sql/new
- اتصال مخزن به Netlify: https://app.netlify.com/start

### SMTP و ایمیل
در Supabase > Authentication > SMTP Settings، نام فرستنده، آدرس فرستنده (مثلاً no-reply@your-domain.com)، SMTP host، پورت، username و password را از سرویس ایمیل خودت وارد کن. این آدرسِ فرستنده با ایمیل شخصیِ حساب مالک متفاوت است. برای نمونه می‌توانی در https://resend.com/signup حساب بسازی، دامنه فرستنده را تأیید و اطلاعات SMTP را در این بخش وارد کنی. رمز یا کلید SMTP را در GitHub یا چت قرار نده.

### اتصال دامنه بعد از ساخت سایت
پس از Import مخزن در Netlify، دامنه واقعی پروژه را در Authentication > URL Configuration وارد کن:
- Site URL: `https://YOUR-SITE.netlify.app`
- Redirect URL: `https://YOUR-SITE.netlify.app/auth/confirm`
مقدار YOUR-SITE را با آدرس واقعی Netlify جایگزین کن.

### ارتقای حساب مالک
پس از ثبت‌نام و ورود با ایمیل مالک، در SQL Editor ابتدا اجرا کن:
```sql
select id,email from auth.users where lower(email)=lower('OWNER_EMAIL_HERE');
```
سپس:
```sql
update public.profiles p
set role='owner'
from auth.users u
where u.id=p.id and lower(u.email)=lower('OWNER_EMAIL_HERE');
```
باید دقیقاً یک ردیف به‌روزرسانی شود. عبارت OWNER_EMAIL_HERE را با ایمیل خودت جایگزین کن.

### زمان‌بندی سفارش‌ها
job فعال `dragon-store-expire-unpaid-orders` هر پنج دقیقه اجرا می‌شود. سفارش‌های پرداخت‌نشده پس از ۳۰ دقیقه منقضی و موجودی آن‌ها آزاد می‌شود. پرداخت دستی یا جعلی فعال نیست.
