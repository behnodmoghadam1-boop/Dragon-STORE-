import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight, Mail, MessageSquare, ShieldCheck, CheckCircle2, CircleAlert,
  KeyRound, Settings2, Smartphone, Send, ExternalLink
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "ارتباطات و اعلان‌ها | DRAGON STORE" };

function StatusLine({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  return <div className={"inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold " + (ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800")}>
    {ok ? <CheckCircle2 size={13}/> : <CircleAlert size={13}/>}
    {ok ? yes : no}
  </div>;
}

export default async function CommunicationsSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/settings/communications");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin"].includes(profile.role)) redirect("/owner");

  // Only booleans are rendered. Secret values are never sent to the browser.
  const resendKeyReady = Boolean(process.env.RESEND_API_KEY);
  const resendFromReady = Boolean(process.env.RESEND_FROM_EMAIL);
  const resendReady = resendKeyReady && resendFromReady;
  const smsEnvReady = Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY);

  return <main dir="rtl" className="min-h-screen bg-[#f2f7f7] p-4 text-[#172326] sm:p-7">
    <div className="mx-auto max-w-6xl">
      <Link href="/owner" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#078a8b]"><ArrowRight size={15}/> بازگشت به داشبورد</Link>
      <header className="mt-6 overflow-hidden rounded-[26px] bg-gradient-to-l from-[#08191d] via-[#0b3439] to-[#087d7b] p-6 text-white shadow-xl sm:p-8">
        <p className="flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-[#9bf6ed]"><Settings2 size={14}/> DRAGON STORE / COMMUNICATIONS</p>
        <h1 className="mt-3 text-2xl font-black sm:text-3xl">مرکز ارتباطات و کدهای تأیید</h1>
        <p className="mt-2 max-w-3xl text-xs leading-7 text-white/70">ورود ایمیلی، تأیید شماره موبایل، پیامک‌های سفارش و اطلاع‌رسانی به مشتریان را از یک نقطه بررسی کن.</p>
      </header>

      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#e8f8f6] text-[#087f82]"><Mail size={21}/></span><div><h2 className="font-black">ایمیل و لینک ورود</h2><p className="mt-1 text-[10px] text-slate-500">ورود مشتری و ایمیل‌های سفارش</p></div></div>
            <StatusLine ok={resendReady} yes="Resend آماده" no="Resend کامل تنظیم نشده"/>
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold">ورود با ایمیل</p><p className="mt-1 text-[10px] leading-6 text-slate-500">فرم ورود ایمیلی فعال است و لینک یک‌بارمصرف از Supabase Auth ارسال می‌شود. تنظیم SMTP و قالب ایمیل ورود در بخش Authentication پروژه Supabase انجام می‌شود.</p></div>
            <div className="rounded-xl border border-slate-100 p-3"><p className="text-xs font-bold">ایمیل تأیید سفارش از Resend</p><p className="mt-1 text-[10px] leading-6 text-slate-500">برای اعلان ثبت سفارش به مشتری، هر دو مقدار زیر باید روی سرور تنظیم شوند:</p>
              <div className="mt-3 space-y-2 text-[10px]">
                <div className="flex items-center justify-between gap-3"><code dir="ltr">RESEND_API_KEY</code><StatusLine ok={resendKeyReady} yes="موجود" no="تنظیم نشده"/></div>
                <div className="flex items-center justify-between gap-3"><code dir="ltr">RESEND_FROM_EMAIL</code><StatusLine ok={resendFromReady} yes="موجود" no="تنظیم نشده"/></div>
              </div>
            </div>
            <p className="text-[10px] leading-6 text-slate-400">کلیدها از محیط سرور خوانده می‌شوند و مقدار محرمانه آن‌ها هرگز در این صفحه نمایش داده نمی‌شود.</p>
          </div>
        </article>

        <article className="rounded-2xl border border-[#bfe6e2] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#e8f8f6] text-[#087f82]"><Smartphone size={21}/></span><div><h2 className="font-black">پیامک و کد شش‌رقمی</h2><p className="mt-1 text-[10px] text-slate-500">ورود، اتصال و تغییر شماره همراه</p></div></div>
            <span className="rounded-full bg-sky-50 px-3 py-1.5 text-[10px] font-bold text-sky-700">تنظیم از Supabase Auth</span>
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-[#dcefeb] bg-[#f4fbfa] p-3">
              <p className="text-xs font-bold text-[#145b5a]">اتصال کد پیامکی در سایت پیاده‌سازی شده است</p>
              <p className="mt-1 text-[10px] leading-6 text-slate-600">تب شماره موبایل در صفحه ورود و بخش تأیید/تغییر شماره در حساب کاربری همیشه نمایش داده می‌شود. کد با Supabase Auth درخواست و اعتبارسنجی می‌شود.</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-bold">مراحل فعال‌سازی ارسال واقعی</p>
              <ol className="mt-2 space-y-2 text-[10px] leading-6 text-slate-600">
                <li>۱. وارد پروژه Supabase شو و بخش Authentication را باز کن.</li>
                <li>۲. در Providers، گزینه Phone را فعال کن.</li>
                <li>۳. سرویس پیامکی مورد تأیید Supabase و اطلاعات اتصال آن را تنظیم کن.</li>
                <li>۴. محدودیت ارسال، قالب پیامک و کد کشور را بررسی و ذخیره کن.</li>
              </ol>
            </div>
            <p className="text-[10px] leading-6 text-slate-400">وضعیت واقعی Phone Provider از تنظیمات Auth خوانده نمی‌شود؛ به همین دلیل این صفحه آن را بدون بررسی، فعال اعلام نمی‌کند. پس از فعال‌سازی در Supabase، فرم فعلی سایت بدون تغییر دیگری از همان مسیر استفاده می‌کند.</p>
            <a href="https://supabase.com/dashboard/project/bfibekvzmnsfhzfmtvhf/auth/providers" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-sky-100 bg-sky-50 px-3 py-2 text-[10px] font-bold text-sky-800">باز کردن تنظیمات Authentication در Supabase <ExternalLink size={12}/></a>
            <Link href="/login" className="inline-flex items-center gap-1.5 rounded-lg border border-[#bfe6e2] px-3 py-2 text-[10px] font-bold text-[#087f82]">مشاهده فرم ورود مشتری <ExternalLink size={12}/></Link>
          </div>
        </article>
      </section>

      <section className="mt-5 rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#e8f8f6] text-[#087f82]"><Send size={19}/></span><div><h2 className="font-black">پیامک‌های اطلاع‌رسانی و کد تخفیف</h2><p className="mt-1 text-[10px] text-slate-500">ارسال پیام تبریک، کد وفاداری، وضعیت سفارش و پیام‌های جشنواره‌ای</p></div></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 p-4"><p className="text-xs font-bold">وضعیت متغیرهای سرور</p><div className="mt-3 flex items-center justify-between gap-3 text-[10px]"><code dir="ltr">SMS_PROVIDER</code><StatusLine ok={Boolean(process.env.SMS_PROVIDER)} yes="موجود" no="تنظیم نشده"/></div><div className="mt-2 flex items-center justify-between gap-3 text-[10px]"><code dir="ltr">SMS_API_KEY</code><StatusLine ok={Boolean(process.env.SMS_API_KEY)} yes="موجود" no="تنظیم نشده"/></div><p className="mt-3 text-[9px] leading-5 text-slate-400">وجود متغیرها به معنی اتصال موفق نیست؛ API اختصاصی ارائه‌دهنده باید به آداپتور پیامک متصل و تست شود.</p></div>
          <div className="rounded-xl bg-amber-50 p-4 text-amber-900"><div className="flex items-center gap-2 text-xs font-bold"><CircleAlert size={15}/> هنوز ارسال پیامک تبلیغاتی/اطلاع‌رسانی فعال نیست</div><p className="mt-2 text-[10px] leading-6">کدهای تخفیف به حساب مشتریان اختصاص داده می‌شوند و وضعیت پیامک آن‌ها ثبت می‌شود. برای ارسال خودکار، ابتدا باید نام سرویس پیامکی و قالب API آن مشخص شود؛ تا آن زمان هیچ پیامکی به‌عنوان ارسال‌شده ثبت نخواهد شد.</p></div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-[10px] leading-6 text-slate-400"><KeyRound size={14} className="mt-1 shrink-0"/> کلید API پیامک و ایمیل فقط در متغیرهای محیطی امن سرور قرار می‌گیرند؛ آن‌ها را در پنل عمومی یا جدول مشتریان ذخیره نکن.</p>
      </section>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/owner/marketing" className="rounded-xl bg-[#0b2428] px-4 py-3 text-xs font-bold text-white">مدیریت کد تخفیف و جشنواره</Link>
        <Link href="/owner" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600">بازگشت به داشبورد</Link>
      </div>
    </div>
  </main>;
}
