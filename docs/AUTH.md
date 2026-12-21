# راه‌اندازی احراز هویت

## تنظیم متغیرها
مقادیر زیر را در محیط محلی یا تنظیمات امن میزبان قرار دهید:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

کلید secret یا service role نباید در مرورگر یا در Git قرار گیرد.

## تنظیم ایمیل OTP
1. در Supabase بخش Authentication > URL Configuration، آدرس سایت و مسیر بازگشت `/auth/confirm` را به Redirect URLs مجاز اضافه کنید.
2. در قالب ایمیل Magic Link و Confirm Signup از الگوی token hash استفاده کنید، برای مثال:
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
3. تنظیمات SMTP/ارسال ایمیل را تکمیل و با یک حساب آزمایشی بررسی کنید.
4. نشست سمت سرور با کوکی‌های امن و `getUser()` در مسیر حساب بررسی می‌شود.

## نکته امنیتی
مسیر `/owner` هنوز به نقش مالک متصل نشده و تا زمان تکمیل جداول نقش‌ها و RLS نباید برای مدیریت واقعی استفاده شود. صرف داشتن حساب کاربری یا ایمیل تأییدشده مجوز مالک ایجاد نمی‌کند.
