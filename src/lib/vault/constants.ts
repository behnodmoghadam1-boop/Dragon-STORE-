export const VAULT_TRANSFER_STEPS = [
  { key: "sale_agreement", label: "قرارداد فروش، هویت خریدار و محدوده دقیق دارایی‌های قابل تحویل تأیید شد." },
  { key: "github_repository", label: "مخزن GitHub به حساب/سازمان خریدار منتقل شد و خریدار دسترسی Admin را تأیید کرد." },
  { key: "supabase_project", label: "پروژه یا Organization سوپابیس طبق روش رسمی منتقل شد و دسترسی خریدار بررسی شد." },
  { key: "vps_provider", label: "حساب میزبان VPS با هماهنگی پشتیبانی به خریدار تحویل شد و دسترسی SSH تعویض شد." },
  { key: "domain_dns_tls", label: "دامنه، DNS، گواهی HTTPS و تنظیمات ایمیل/بازگشت پرداخت بررسی و تحویل شد." },
  { key: "rotate_credentials", label: "کلیدهای API، توکن‌ها، رمزهای SSH، رمزهای ایمیل، پیامک و پرداخت چرخانده و کلیدهای فروشنده باطل شدند." },
  { key: "backup_billing", label: "نسخه پشتیبان، صورت‌حساب‌ها، روش پرداخت سرویس‌ها و دسترسی‌های پشتیبانی تحویل شد." },
  { key: "buyer_acceptance", label: "خریدار ورود، پنل مالک، سفارش آزمایشی، پشتیبانی و بازیابی دسترسی را شخصاً تأیید کرد." },
] as const;

export type VaultTransferStepKey = (typeof VAULT_TRANSFER_STEPS)[number]["key"];

export const VAULT_ASSET_CATEGORIES: Record<string, string> = {
  source: "کد و مخزن",
  database: "پایگاه داده",
  hosting: "هاست و سرور",
  domain: "دامنه و DNS",
  email: "ایمیل",
  payments: "پرداخت",
  messaging: "پیامک و پیام‌رسان",
  backup: "پشتیبان‌گیری",
  operations: "زیرساخت اجرا",
  other: "سایر",
};

export const VAULT_ASSET_STATUSES: Record<string, string> = {
  connected: "متصل",
  pending: "در انتظار تنظیم",
  not_configured: "تنظیم‌نشده",
  retired: "بازنشسته",
};

export const VAULT_TRANSFER_STATUSES: Record<string, string> = {
  draft: "پیش‌نویس",
  in_progress: "در حال انجام",
  ready_for_handover: "آماده تأیید تحویل",
  completed: "تحویل ثبت‌شده",
  cancelled: "لغوشده",
};
