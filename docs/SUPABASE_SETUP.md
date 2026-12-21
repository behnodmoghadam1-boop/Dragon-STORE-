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
RESEND_API_KEY=
RESEND_FROM_EMAIL=
NEXT_PUBLIC_SITE_URL=
~~~
کلید Resend فقط در سرور استفاده می‌شود و نباید با پیشوند NEXT_PUBLIC_ تعریف شود. مقدار آن را در GitHub قرار نده.

## Resend و ایمیل‌های سفارش
ارسال رسید ثبت سفارش از مسیر سرور و API رسمی Resend انجام می‌شود. پس از ایجاد سفارش، ایمیل تأیید برای ایمیل حساب کاربر ارسال می‌شود. خطای سرویس ایمیل باعث لغو یا خراب‌شدن سفارش نمی‌شود.

در Netlify این متغیرها را برای Production تنظیم کن:
- RESEND_API_KEY: کلید محرمانه ساخته‌شده در Resend.
- RESEND_FROM_EMAIL: فرستنده تأییدشده، مانند DRAGON STORE <orders@your-domain.com>.
- NEXT_PUBLIC_SITE_URL: آدرس اصلی سایت Netlify.

**مهم:** تا وقتی دامنه فرستنده در Resend تأیید نشده و RESEND_FROM_EMAIL تنظیم نشده باشد، ایمیل سفارش ارسال نمی‌شود. آدرس onboarding@resend.dev فقط برای تست محدود به نشانی‌های تأییدشده در Resend است و برای ارسال ایمیل به مشتریان فروشگاه مناسب نیست.

برای ورود با OTP، Supabase Auth از SMTP جداگانه استفاده می‌کند. API Key به‌تنهایی Supabase SMTP را پیکربندی نمی‌کند. پس از تأیید دامنه فرستنده، در Supabase > Authentication > SMTP Settings از تنظیمات SMTP زیر استفاده کن:
- Host: smtp.resend.com
- Port: 465 (یا 587)
- Username: resend
- Password: کلید API از Resend
- Sender email: آدرس تأییدشده از دامنه
- Sender name: DRAGON STORE

## لینک‌های تنظیمات
- Resend domains: https://resend.com/domains
- Resend API keys: https://resend.com/api-keys
- Supabase SMTP: https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/auth/smtp
- Supabase Site URL و Redirect URLs: https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/auth/url-configuration
- Netlify Environment Variables: https://app.netlify.com/projects/silver-syrniki-0c6a9e/configuration/env
- Netlify project: https://app.netlify.com/projects/silver-syrniki-0c6a9e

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
این تغییر باید دقیقاً یک ردیف را اصلاح کند. ارتقای نقش مالک پس از ثبت‌نام انجام می‌شود.

## تنظیم عملیات
- هزینه ارسال را در /owner/settings/shipping ثبت کن. تا وقتی shipping_configured=true نشود، checkout ثبت سفارش را مسدود می‌کند.
- محصولات واقعی را از /owner/products/new ثبت کن؛ دسته، برند، SKU، قیمت، موجودی، تصویر و ویژگی فنی را کامل وارد کن.
- سفارش بدون درگاه در وضعیت pending_payment/unpaid می‌ماند؛ موجودی رزروشده پس از ۳۰ دقیقه با job زمان‌بندی‌شده آزاد می‌شود.
- درگاه پرداخت بنا به تصمیم مالک به فاز پس از انتشار موکول شده است. SMS و کد تحویل نیز بعداً با سرویس‌دهنده معتبر متصل می‌شوند.
