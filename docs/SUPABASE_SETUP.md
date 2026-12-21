# اتصال Supabase پروژه DRAGON STORE

پروژه فعال Supabase:
- Project ref: `bfibekvzmnsfhzfmtvhf`
- Region: `eu-central-1`
- API URL: `https://bfibekvzmnsfhzfmtvhf.supabase.co`

## متغیرهای محیطی محلی

مقادیر را در فایل محلی `.env.local` قرار دهید؛ این فایل نباید commit شود:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://bfibekvzmnsfhzfmtvhf.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= # از Supabase API Keys کپی شود
SUPABASE_SECRET_KEY= # فقط سمت سرور؛ در مرورگر یا Git قرار نگیرد
```

کلید publishable برای کد مرورگر طراحی شده است؛ secret key فقط در محیط سرور مجاز است. هیچ‌یک از کلیدهای محرمانه نباید در GitHub ثبت شوند.

## وضعیت دیتابیس

دو migration روی پروژه اعمال و ثبت شده‌اند:
- `20261221191500_initial_store_schema`
- `20261221191506_tighten_profile_permissions_and_indexes`

ساختار اولیه شامل پروفایل و نقش‌ها، برند، دسته‌بندی، محصول و تنوع، تصاویر، نشانی‌ها، سفارش و اقلام سفارش، گردش موجودی، تیکت و پیام پشتیبانی است. RLS روی همه جدول‌های public فعال شده است.

سیاست‌های نوشتن برای سفارش، موجودی و مدیریت محصولات عمداً هنوز به کلاینت داده نشده‌اند؛ این عملیات باید بعداً با توابع تراکنشی سمت سرور و مجوزهای مدیریتی امن تکمیل شوند. ایجاد حساب کاربری، نقش پیش‌فرض customer می‌گیرد؛ ارتقای نقش owner فقط از مسیر امن مدیریتی انجام شود.

## راه‌اندازی Auth

در Supabase Authentication، دامنه‌های محلی و دامنه نهایی سایت را به Redirect URLs اضافه کنید. مسیر تأیید ایمیل برنامه `/auth/confirm` است. برای ایمیل‌های OTP، SMTP معتبر و قالبی که token hash مورد انتظار برنامه را ارسال می‌کند تنظیم شود.
