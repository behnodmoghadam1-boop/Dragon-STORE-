# راه‌اندازی Supabase برای خریدار

این راهنما برای یک نصب مستقل است. پروژه Supabase، دامنه، ایمیل، حساب مالک و کلیدها باید متعلق به خریدار باشند. پروژه یا credential فروشنده را کپی نکنید.

## ۱. ساخت پروژه
1. در حساب Supabase خریدار یک پروژه جدید ایجاد کنید.
2. از Project Settings → API، مقدار Project URL و کلید publishable را بردارید.
3. مقدارها را فقط در محیط سرور/محلی نصب خودتان قرار دهید؛ secret/service_role را در مرورگر یا Git نگذارید.
4. migrationهای پوشه supabase/migrations را به ترتیب نسخه روی پروژه جدید اعمال کنید.
5. Storage bucketهای لازم را از migrationها بسازید و policyهای آن‌ها را بازبینی کنید.

## ۲. متغیرهای محیطی
فایل نمونه .env.example را کپی کنید و مقدارهای محیط خریدار را جایگزین کنید:

~~~dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
RESEND_API_KEY=
RESEND_FROM_EMAIL=
RESEND_TEST_RECIPIENT=
NEXT_PUBLIC_SITE_URL=https://your-domain.example
~~~

کلید Resend و هر کلید پرداخت/پیامک فقط در متغیرهای سمت سرور قرار می‌گیرند.

## ۳. ورود ایمیلی و مالک
- در Authentication → URL Configuration، Site URL و Redirect URLs دامنه خریدار را ثبت کنید.
- برای OTP ایمیلی، SMTP سفارشی Supabase را با فرستنده‌ای از دامنه تأییدشده پیکربندی کنید.
- یک حساب مالک جدید با ایمیل خریدار ثبت کنید.
- نقش owner را فقط برای شناسه حساب تأییدشده و از مسیر امن مدیریت دیتابیس اختصاص دهید؛ هیچ ایمیل یا شناسه فروشنده‌ای را کپی نکنید.
- Leaked Password Protection را در تنظیمات Auth فعال کنید.

## ۴. ایمیل سفارش
- دامنه فرستنده را نزد ارائه‌دهنده ایمیل تأیید کنید.
- RESEND_API_KEY و RESEND_FROM_EMAIL را در محیط سرور تنظیم کنید.
- ابتدا RESEND_TEST_RECIPIENT را فقط برای آزمایش کنترل‌شده نگه دارید؛ پس از تست موفق، آن را حذف کنید تا ایمیل به گیرنده واقعی ارسال شود.
- SMTP ورود Supabase جدا از API ارسال ایمیل برنامه پیکربندی می‌شود.

## ۵. تنظیمات عملیاتی
- هزینه ارسال را در /owner/settings/shipping تعیین کنید.
- اطلاعات محصولات، تنوع‌ها، قیمت فروش، موجودی، تصاویر و رسانه دارای مجوز را وارد کنید.
- تا زمان انتخاب درگاه، callback امن و آزمون تراکنش، پرداخت آنلاین فعال محسوب نمی‌شود.
- SMS فقط پس از انتخاب ارائه‌دهنده و تکمیل آداپتور واقعی قابل استفاده است.

## ۶. استقرار
Node.js 22 لازم است. روی سرور دارای پشتیبانی Next.js:

~~~bash
npm ci
npm run lint
npm run typecheck
npm run build
npm run start
~~~

پیکربندی Nginx، PM2، دامنه و TLS باید بر اساس زیرساخت خریدار انجام شود. فایل env واقعی را در Git commit نکنید.
