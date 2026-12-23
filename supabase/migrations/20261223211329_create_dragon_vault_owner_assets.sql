create table if not exists public.owner_vault_assets (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(btrim(label)) between 2 and 120),
  provider text not null check (char_length(btrim(provider)) between 2 and 120),
  category text not null check (category in ('source','database','hosting','domain','email','payments','messaging','backup','operations','other')),
  dashboard_url text null check (dashboard_url is null or dashboard_url ~ '^https://'),
  public_identifier text null check (public_identifier is null or char_length(public_identifier) <= 240),
  status text not null default 'connected' check (status in ('connected','pending','not_configured','retired')),
  transfer_notes text null check (transfer_notes is null or char_length(transfer_notes) <= 1200),
  sort_order integer not null default 100,
  created_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.owner_vault_transfers (
  id uuid primary key default gen_random_uuid(),
  buyer_name text not null check (char_length(btrim(buyer_name)) between 2 and 120),
  buyer_email text not null check (char_length(btrim(buyer_email)) between 5 and 254),
  status text not null default 'draft' check (status in ('draft','in_progress','ready_for_handover','completed','cancelled')),
  checklist jsonb not null default '[]'::jsonb check (jsonb_typeof(checklist) = 'array'),
  handover_notes text null check (handover_notes is null or char_length(handover_notes) <= 1200),
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz null
);

create table if not exists public.owner_vault_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('vault_unlocked','asset_created','asset_updated','asset_deleted','transfer_created','transfer_checklist_updated','transfer_completed','transfer_cancelled','vault_locked')),
  summary text not null check (char_length(btrim(summary)) between 2 and 240),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  actor_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists owner_vault_assets_sort_idx on public.owner_vault_assets(sort_order, created_at);
create index if not exists owner_vault_transfers_created_idx on public.owner_vault_transfers(created_at desc);
create index if not exists owner_vault_events_created_idx on public.owner_vault_events(created_at desc);

alter table public.owner_vault_assets enable row level security;
alter table public.owner_vault_assets force row level security;
alter table public.owner_vault_transfers enable row level security;
alter table public.owner_vault_transfers force row level security;
alter table public.owner_vault_events enable row level security;
alter table public.owner_vault_events force row level security;

revoke all on table public.owner_vault_assets, public.owner_vault_transfers, public.owner_vault_events from anon, authenticated;
grant select, insert, update, delete on table public.owner_vault_assets, public.owner_vault_transfers to authenticated;
grant select, insert on table public.owner_vault_events to authenticated;

create policy owner_vault_assets_owner_select on public.owner_vault_assets
  for select to authenticated using (private.has_staff_role(array['owner'::account_role]));
create policy owner_vault_assets_owner_insert on public.owner_vault_assets
  for insert to authenticated with check (private.has_staff_role(array['owner'::account_role]) and (created_by = (select auth.uid()) or created_by is null));
create policy owner_vault_assets_owner_update on public.owner_vault_assets
  for update to authenticated using (private.has_staff_role(array['owner'::account_role]))
  with check (private.has_staff_role(array['owner'::account_role]) and (created_by = (select auth.uid()) or created_by is null));
create policy owner_vault_assets_owner_delete on public.owner_vault_assets
  for delete to authenticated using (private.has_staff_role(array['owner'::account_role]));

create policy owner_vault_transfers_owner_select on public.owner_vault_transfers
  for select to authenticated using (private.has_staff_role(array['owner'::account_role]));
create policy owner_vault_transfers_owner_insert on public.owner_vault_transfers
  for insert to authenticated with check (private.has_staff_role(array['owner'::account_role]) and created_by = (select auth.uid()));
create policy owner_vault_transfers_owner_update on public.owner_vault_transfers
  for update to authenticated using (private.has_staff_role(array['owner'::account_role]))
  with check (private.has_staff_role(array['owner'::account_role]) and created_by = (select auth.uid()));
create policy owner_vault_transfers_owner_delete on public.owner_vault_transfers
  for delete to authenticated using (private.has_staff_role(array['owner'::account_role]));

create policy owner_vault_events_owner_select on public.owner_vault_events
  for select to authenticated using (private.has_staff_role(array['owner'::account_role]));
create policy owner_vault_events_owner_insert on public.owner_vault_events
  for insert to authenticated with check (private.has_staff_role(array['owner'::account_role]) and actor_id = (select auth.uid()));

insert into public.owner_vault_assets (label, provider, category, dashboard_url, public_identifier, status, transfer_notes, sort_order)
values
  ('مخزن کد اصلی Dragon Store', 'GitHub', 'source', 'https://github.com/behnodmoghadam1-boop/Dragon-STORE-', 'behnodmoghadam1-boop/Dragon-STORE-', 'connected', 'انتقال مالکیت مخزن از تنظیمات GitHub انجام می‌شود؛ پیش از تحویل، همکاران و Secrets را بازبینی و توکن‌های قدیمی را تعویض کنید.', 10),
  ('پروژه پایگاه داده Dragon Store', 'Supabase', 'database', 'https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf', 'bfibekvzmnsfhzfmtvhf', 'connected', 'پروژه متعلق به Organization است. انتقال به Organization خریدار یا تحویل کل Organization باید از داشبورد رسمی انجام شود.', 20),
  ('سرور مجازی تولید', 'مبین‌هاست', 'hosting', null, '87.107.129.156 · Ubuntu 24.04', 'connected', 'تحویل مالکیت حساب و سرور را با پشتیبانی رسمی میزبان هماهنگ کنید؛ پس از تحویل، SSH keys و رمزهای سیستم باید تعویض شوند.', 30),
  ('اجرای برنامه و وب‌سرور', 'VPS · PM2 · Nginx', 'operations', null, 'Next.js 15 · Node.js 22 · PM2 dragon-store · Nginx', 'connected', 'این بخش فقط مشخصات غیرمحرمانه محیط اجراست. هیچ رمز root، کلید SSH یا فایل env در Vault ذخیره نمی‌شود.', 40),
  ('دامنه و HTTPS', 'ثبت‌کننده دامنه / TLS', 'domain', null, 'هنوز دامنه اختصاصی ثبت نشده؛ سایت با IP و HTTP اجرا می‌شود.', 'not_configured', 'پیش از فعال‌سازی Vault و تحویل نهایی، دامنه و HTTPS باید تنظیم شوند.', 50);


insert into public.owner_vault_assets (label, provider, category, dashboard_url, public_identifier, status, transfer_notes, sort_order)
values
  ('گردش‌کار CI و GitHub Actions', 'GitHub Actions', 'operations', 'https://github.com/behnodmoghadam1-boop/Dragon-STORE-/actions', 'CI workflow · lint · typecheck · production build', 'connected', 'نتیجه هر اجرای CI را پیش از ادغام بررسی کن. برای انتشار VPS از Netlify استفاده نمی‌شود.', 12),
  ('شاخه الگوی پایه سایت‌سازی', 'GitHub', 'source', 'https://github.com/behnodmoghadam1-boop/Dragon-STORE-/tree/template/dragon-store-base', 'template/dragon-store-base', 'connected', 'نسخه پایه برای شروع سایت‌های بعدی؛ تغییرات پروژه‌های جدید را روی شاخه‌های جداگانه نگه دار.', 14),
  ('کاربران و ورود چندمرحله‌ای', 'Supabase Auth', 'database', 'https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/auth/users', 'OTP email · TOTP MFA for DRAGON VAULT', 'connected', 'برای فعال‌سازی Vault باید TOTP حساب مالک تا سطح AAL2 تأیید شود. محافظت در برابر رمزهای افشاشده هنوز در تنظیمات Auth نیازمند فعال‌سازی است.', 21),
  ('ویرایشگر پایگاه داده', 'Supabase Database', 'database', 'https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/editor', 'Postgres · RLS · 41 categories · 127 products', 'connected', 'کلید secret یا رمز دیتابیس را در Vault وارد نکن. فقط در داشبورد رسمی و secret store نگهداری شود.', 22),
  ('ذخیره‌سازی تصاویر و فایل‌ها', 'Supabase Storage', 'database', 'https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/storage/buckets', 'product-images bucket / storage policies', 'connected', 'برای تحویل، bucketها، policyها، فایل‌ها و دسترسی‌های Storage را در داشبورد رسمی بررسی کن.', 23),
  ('Supabase Edge Functions', 'Supabase', 'operations', 'https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/functions', 'در بررسی فعلی هیچ Edge Function ثبت نشده است.', 'not_configured', 'در صورت اضافه‌شدن Function در آینده، این رکورد را به‌روزرسانی کن.', 24),
  ('ایمیل تراکنشی و SMTP ورود', 'Resend + Supabase Auth', 'email', 'https://resend.com/overview', 'SMTP sender / domain verification pending', 'pending', 'اتصال API ایمیل در برنامه با SMTP ورود Supabase یکی نیست؛ دامنه فرستنده، SMTP و تست OTP باید جداگانه تأیید شود.', 60),
  ('سرویس پیامک', 'SMS provider', 'messaging', null, 'ارائه‌دهنده هنوز انتخاب یا تأیید نشده است.', 'not_configured', 'بعد از انتخاب شرکت پیامکی، نام پنل و لینک رسمی آن را اضافه کن. API Key را هرگز اینجا وارد نکن.', 70),
  ('درگاه پرداخت آنلاین', 'Payment gateway', 'payments', null, 'درگاه و پذیرنده هنوز انتخاب و راه‌اندازی نشده است.', 'not_configured', 'پس از انتخاب درگاه، انتقال حساب پذیرندگی و secretهای callback باید از پنل رسمی و سرور انجام شود.', 80),
  ('پشتیبان‌گیری و بازیابی', 'VPS / Supabase backups', 'backup', 'https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/settings', 'روش backup/restore هنوز در DRAGON VAULT تأیید نشده است.', 'pending', 'وجود backup را فرض نکن؛ زمان‌بندی، محل نسخه خارج از سرور، رمزگذاری و بازیابی آزمایشی را مستند کن.', 90);
