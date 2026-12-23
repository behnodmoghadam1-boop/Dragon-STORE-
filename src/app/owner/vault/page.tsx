import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  LockKeyhole, ShieldCheck, Database, Github, Server, Globe, KeyRound,
  ArrowUpRight, CircleAlert, CheckCircle2, Clock3, ClipboardCheck,
  Plus, FileCheck2, History, LogOut
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  hasVaultSession,
  isVaultPasswordConfigured,
  isVaultSecureTransport,
  isVaultEnabled,
} from "@/lib/vault/security";
import {
  VAULT_ASSET_CATEGORIES,
  VAULT_ASSET_STATUSES,
  VAULT_TRANSFER_STATUSES,
} from "@/lib/vault/constants";
import OwnerVaultMfaGate from "@/components/owner-vault-mfa-gate";
import OwnerVaultUnlockForm from "@/components/owner-vault-unlock-form";
import {
  completeVaultTransfer,
  createVaultAsset,
  createVaultTransfer,
  lockVault,
  updateTransferChecklistItem,
  updateVaultAssetStatus,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "DRAGON VAULT | مخزن امن مالک" };

type Asset = {
  id: string;
  label: string;
  provider: string;
  category: string;
  dashboard_url: string | null;
  public_identifier: string | null;
  status: string;
  transfer_notes: string | null;
  updated_at: string;
};
type ChecklistItem = { key: string; label: string; done: boolean };
type Transfer = {
  id: string;
  buyer_name: string;
  buyer_email: string;
  status: string;
  checklist: ChecklistItem[];
  created_at: string;
  completed_at: string | null;
};
type VaultEvent = { id: string; event_type: string; summary: string; created_at: string };

const errors: Record<string,string> = {
  https: "برای حفاظت از رمز و کدهای یک‌بارمصرف، Vault فقط روی اتصال HTTPS باز می‌شود. ابتدا دامنه و SSL را فعال و هدر X-Forwarded-Proto را در Nginx تنظیم کن.",
  setup: "رمز مستقل Vault هنوز روی سرور تنظیم نشده است. دستور ساخت هش را در Termius اجرا کن و فقط خروجی هش را به متغیر محیطی سرور اضافه کن.",
  mfa: "ابتدا ورود دومرحله‌ای Authenticator را کامل کن.",
  locked: "به‌دلیل چند تلاش ناموفق، ورود موقتاً قفل شده است. ۱۵ دقیقه بعد دوباره امتحان کن.",
  wrong: "رمز Vault صحیح نیست.",
  asset_invalid: "اطلاعات دارایی معتبر نیست.",
  no_secrets: "این بخش فقط برای مشخصات غیرمحرمانه است. رمز، توکن یا کلید API را وارد نکن.",
  url_invalid: "لینک داشبورد باید HTTPS باشد و نباید شامل رمز، پارامتر یا توکن باشد.",
  asset_save: "ذخیره دارایی انجام نشد.",
  transfer_invalid: "اطلاعات پرونده تحویل معتبر نیست.",
  transfer_save: "تغییر پرونده تحویل ذخیره نشد.",
  transfer_confirmation: "برای ثبت تحویل، عبارت تأیید را دقیق وارد کن.",
  transfer_incomplete: "تا وقتی همه مراحل تکمیل نشده‌اند، تحویل نهایی قابل ثبت نیست.",
};
const notices: Record<string,string> = {
  locked: "Vault قفل شد.",
  asset_created: "دارایی جدید ثبت شد.",
  asset_updated: "وضعیت دارایی به‌روزرسانی شد.",
  transfer_created: "پرونده تحویل ایجاد شد.",
  checklist_updated: "مرحله چک‌لیست به‌روزرسانی شد.",
  transfer_completed: "ثبت تحویل انجام شد. دسترسی‌های فروشنده را پس از اطمینان از پذیرش خریدار لغو کن.",
};

function StatusPill({ status, label }: { status:string; label:string }) {
  const tone = status === "connected" || status === "completed" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
    status === "ready_for_handover" ? "border-cyan-200 bg-cyan-50 text-cyan-800" :
    status === "retired" || status === "cancelled" ? "border-slate-200 bg-slate-100 text-slate-500" :
    "border-amber-200 bg-amber-50 text-amber-800";
  return <span className={"inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold "+tone}>{label}</span>;
}

export default async function DragonVaultPage({ searchParams }: { searchParams: Promise<{error?:string;notice?:string}> }) {
  if (!isVaultEnabled()) notFound();
  const query = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=%2Fowner%2Fvault");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "owner") {
    return <main dir="rtl" className="p-6"><section className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-7"><ShieldCheck className="text-red-500"/><h1 className="mt-3 text-xl font-black">این بخش فقط برای مالک اصلی است</h1></section></main>;
  }

  const isSecure = await isVaultSecureTransport();
  if (!isSecure) {
    return <main dir="rtl" className="min-h-[70vh] bg-[#f2f7f7] p-5 sm:p-8">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-xl shadow-slate-900/5">
        <div className="bg-[#0b1418] p-7 text-white sm:p-9"><span className="grid size-14 place-items-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-200"><LockKeyhole size={27}/></span><p className="mt-5 text-[10px] font-black tracking-[.2em] text-amber-200">DRAGON VAULT · LOCKED</p><h1 className="mt-2 text-2xl font-black">اتصال امن لازم است</h1><p className="mt-3 text-sm leading-7 text-white/70">هیچ فرم رمز یا کد Authenticator روی HTTP نمایش داده نمی‌شود.</p></div>
        <div className="p-6 sm:p-8"><div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"><CircleAlert className="mt-1 shrink-0" size={18}/><p>سایت فعلی با IP و HTTP اجرا می‌شود. برای فعال‌کردن Vault ابتدا دامنه را به VPS وصل کن، گواهی TLS بگیر و در تنظیمات Nginx هدر <code dir="ltr">X-Forwarded-Proto $scheme</code> را ارسال کن. سپس آدرس HTTPS را استفاده کن.</p></div><Link href="/owner" className="mt-5 inline-flex rounded-xl bg-[#0b1418] px-5 py-3 text-sm font-bold text-white">بازگشت به پنل OWNER</Link></div>
      </div>
    </main>;
  }

  const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assurance?.currentLevel !== "aal2") {
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const hasVerifiedFactor = Boolean(factors?.totp?.some((factor) => factor.status === "verified"));
    return <main dir="rtl" className="min-h-[70vh] bg-[#f2f7f7] p-5 sm:p-8">
      <div className="mx-auto max-w-3xl"><Link href="/owner" className="text-xs font-bold text-[#078a8b]">← بازگشت به داشبورد</Link><OwnerVaultMfaGate hasVerifiedFactor={hasVerifiedFactor}/></div>
    </main>;
  }

  if (!isVaultPasswordConfigured()) {
    return <main dir="rtl" className="min-h-[70vh] bg-[#f2f7f7] p-5 sm:p-8"><section className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8"><LockKeyhole className="text-amber-600" size={30}/><h1 className="mt-4 text-2xl font-black">رمز مستقل Vault تنظیم نشده</h1><p className="mt-3 text-sm leading-7 text-slate-600">روی VPS از مسیر پروژه، یک رمز طولانی و مستقل بساز. اسکریپت رمز را نمایش نمی‌دهد؛ فقط هش آن را چاپ می‌کند. رمز اصلی را در Password Manager خودت نگه دار و به هیچ‌کس ارسال نکن.</p><pre dir="ltr" className="mt-4 overflow-x-auto rounded-xl bg-[#0b1418] p-4 text-sm text-[#9bf1e9]">node scripts/create-dragon-vault-hash.mjs</pre><p className="mt-3 text-xs leading-6 text-slate-500">خروجی متغیر DRAGON_VAULT_ACCESS_HASH را فقط در فایل <code dir="ltr">.env.production</code> روی VPS قرار بده؛ هرگز در GitHub، چت یا مرورگر ذخیره نکن.</p></section></main>;
  }

  const unlocked = await hasVaultSession(user.id);
  if (!unlocked) {
    const errorMessage = query.error ? errors[query.error] ?? null : null;
    return <main dir="rtl" className="min-h-[70vh] bg-[#f2f7f7] p-5 sm:p-8"><div className="mx-auto max-w-3xl"><OwnerVaultUnlockForm errorMessage={errorMessage ?? undefined}/></div></main>;
  }

  const [assetResult, transferResult, eventResult] = await Promise.all([
    supabase.from("owner_vault_assets").select("id,label,provider,category,dashboard_url,public_identifier,status,transfer_notes,updated_at").order("sort_order").order("created_at"),
    supabase.from("owner_vault_transfers").select("id,buyer_name,buyer_email,status,checklist,created_at,completed_at").order("created_at",{ascending:false}).limit(20),
    supabase.from("owner_vault_events").select("id,event_type,summary,created_at").order("created_at",{ascending:false}).limit(12),
  ]);
  const assets = (assetResult.data ?? []) as Asset[];
  const transfers = (transferResult.data ?? []) as Transfer[];
  const events = (eventResult.data ?? []) as VaultEvent[];
  const activeTransfers = transfers.filter((item) => !["completed","cancelled"].includes(item.status)).length;
  const connectionCount = assets.filter((item) => item.status === "connected").length;
  const errorMessage = query.error ? errors[query.error] ?? null : null;
  const noticeMessage = query.notice ? notices[query.notice] ?? null : null;

  return <main dir="rtl" className="min-h-screen bg-[#f2f7f7] p-4 text-[#172326] sm:p-7">
    <div className="mx-auto max-w-7xl">
      <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-l from-[#07191d] via-[#0b3439] to-[#067a78] p-6 text-white shadow-xl shadow-[#0b3439]/10 sm:p-9">
        <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full border border-white/10"/><div className="pointer-events-none absolute -left-10 -top-14 size-48 rounded-full border border-white/10"/>
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl"><div className="flex items-center gap-2 text-[10px] font-black tracking-[.22em] text-[#9af7ed]"><LockKeyhole size={14}/> PRIVATE OWNER VAULT</div><h1 className="mt-3 text-2xl font-black sm:text-4xl">DRAGON VAULT</h1><p className="mt-3 max-w-2xl text-xs leading-7 text-white/75 sm:text-sm">مرکز ثبت دارایی‌های فنی، دسترسی‌های مدیریتی غیرمحرمانه، وضعیت زیرساخت و چک‌لیست تحویل امن فروشگاه.</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1.5 text-[10px] font-bold text-emerald-100">MFA · AAL2 تأیید شد</span><span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/80">نشست ۱۵ دقیقه‌ای</span><span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/80">فقط Owner</span></div></div>
          <form action={lockVault}><button className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/15"><LogOut size={15}/> قفل‌کردن Vault</button></form>
        </div>
      </section>

      {errorMessage&&<p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-800">{errorMessage}</p>}
      {noticeMessage&&<p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{noticeMessage}</p>}
      {(assetResult.error||transferResult.error||eventResult.error)&&<p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">بعضی اطلاعات Vault بارگذاری نشد. دسترسی جدول‌ها و وضعیت اتصال Supabase را بررسی کن.</p>}

      <section className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#dce8e7] bg-white p-5"><div className="flex items-center justify-between text-xs text-slate-500"><span>دارایی‌های ثبت‌شده</span><Database className="text-[#078a8b]" size={19}/></div><b className="mt-3 block text-3xl font-black tabular-nums">{assets.length.toLocaleString("fa-IR")}</b></div>
        <div className="rounded-2xl border border-[#dce8e7] bg-white p-5"><div className="flex items-center justify-between text-xs text-slate-500"><span>اتصال‌های ثبت‌شده</span><CheckCircle2 className="text-emerald-600" size={19}/></div><b className="mt-3 block text-3xl font-black tabular-nums">{connectionCount.toLocaleString("fa-IR")}</b></div>
        <div className="rounded-2xl border border-[#dce8e7] bg-white p-5"><div className="flex items-center justify-between text-xs text-slate-500"><span>پرونده‌های تحویل باز</span><ClipboardCheck className="text-[#078a8b]" size={19}/></div><b className="mt-3 block text-3xl font-black tabular-nums">{activeTransfers.toLocaleString("fa-IR")}</b></div>
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
        <div className="overflow-hidden rounded-3xl border border-[#dce8e7] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6"><div><h2 className="text-lg font-black">دفتر دارایی‌های فنی</h2><p className="mt-1 text-[10px] text-slate-500">فقط شناسه‌ها و لینک‌های غیرمحرمانه؛ نه رمز و نه کلید خصوصی.</p></div><span className="rounded-full bg-[#e8f8f6] px-3 py-1.5 text-[10px] font-bold text-[#087f82]">OWNER ONLY</span></div>
          <div className="divide-y divide-slate-100">
            {assets.map((asset)=>{
              const Icon = asset.category==="source" ? Github : asset.category==="database" ? Database : asset.category==="domain" ? Globe : asset.category==="hosting" ? Server : KeyRound;
              return <article key={asset.id} className="p-5 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#edf8f7] text-[#078a8b]"><Icon size={18}/></span><div className="min-w-0"><h3 className="text-sm font-black">{asset.label}</h3><p className="mt-1 text-[10px] text-slate-500">{VAULT_ASSET_CATEGORIES[asset.category] ?? asset.category} · {asset.provider}</p></div></div>
                  <StatusPill status={asset.status} label={VAULT_ASSET_STATUSES[asset.status] ?? asset.status}/>
                </div>
                {asset.public_identifier&&<p dir="auto" className="mt-3 break-words rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">{asset.public_identifier}</p>}
                {asset.dashboard_url&&<a href={asset.dashboard_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#078a8b]">بازکردن داشبورد رسمی <ArrowUpRight size={13}/></a>}
                {asset.transfer_notes&&<p className="mt-3 text-[10px] leading-6 text-slate-500">{asset.transfer_notes}</p>}
                <form action={updateVaultAssetStatus} className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <input type="hidden" name="assetId" value={asset.id}/>
                  <label className="text-[10px] text-slate-500">وضعیت</label><select name="status" defaultValue={asset.status} className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-[10px]"><option value="connected">متصل</option><option value="pending">در انتظار تنظیم</option><option value="not_configured">تنظیم‌نشده</option><option value="retired">بازنشسته</option></select>
                  <button className="rounded-lg bg-[#0b2428] px-3 py-2 text-[10px] font-bold text-white transition hover:bg-[#0e5558]">ذخیره وضعیت</button>
                </form>
              </article>;
            })}
          </div>
        </div>

        <div className="space-y-5">
          <section className="rounded-3xl border border-[#dce8e7] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2"><Plus className="text-[#078a8b]" size={19}/><h2 className="font-black">ثبت دارایی جدید</h2></div>
            <p className="mt-2 text-[10px] leading-6 text-slate-500">مثل دامنه، سرویس پیامک، ایمیل یا درگاه پرداخت. هیچ رمز، توکن یا فایل env را اینجا قرار نده.</p>
            <form action={createVaultAsset} className="mt-4 space-y-3">
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">عنوان دارایی<input name="label" required minLength={2} maxLength={120} className="rounded-xl border border-slate-200 px-3 py-3 text-xs"/></label>
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">ارائه‌دهنده<input name="provider" required minLength={2} maxLength={120} placeholder="مثلاً Resend" className="rounded-xl border border-slate-200 px-3 py-3 text-xs"/></label>
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">نوع دارایی<select name="category" defaultValue="other" className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs">{Object.entries(VAULT_ASSET_CATEGORIES).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">لینک داشبورد رسمی (HTTPS)<input name="dashboardUrl" type="url" placeholder="https://..." dir="ltr" className="rounded-xl border border-slate-200 px-3 py-3 text-left text-xs"/></label>
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">شناسه عمومی / نام حساب<input name="publicIdentifier" maxLength={240} className="rounded-xl border border-slate-200 px-3 py-3 text-xs"/></label>
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">یادداشت تحویل غیرمحرمانه<textarea name="transferNotes" rows={3} maxLength={1200} placeholder="فقط مراحل و توضیحات؛ بدون رمز و کلید" className="rounded-xl border border-slate-200 px-3 py-3 text-xs leading-6"/></label>
              <button className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#079b9a] px-4 py-3 text-xs font-black text-white transition hover:bg-[#087f82]"><Plus size={15}/> افزودن به دفتر دارایی‌ها</button>
            </form>
          </section>
          <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2 text-amber-900"><CircleAlert size={18}/><h2 className="text-sm font-black">قانون مهم امنیتی</h2></div>
            <p className="mt-2 text-[10px] leading-7 text-amber-900">این Vault مدیر رمز نیست. کلیدهای Supabase Secret، service_role، GitHub Token، رمز root، SSH Private Key، Resend، SMS و درگاه پرداخت نباید در دیتابیس یا کادرهای این صفحه ذخیره شوند. آن‌ها باید در Password Manager امن و متغیرهای محیطی خصوصی بمانند.</p>
          </section>
        </div>
      </section>

      <section className="mt-6 overflow-hidden rounded-3xl border border-[#dce8e7] bg-white">
        <div className="border-b border-slate-100 p-5 sm:px-6"><div className="flex items-center gap-2"><ClipboardCheck className="text-[#078a8b]" size={20}/><h2 className="text-lg font-black">انتقال سایت به خریدار</h2></div><p className="mt-2 text-xs leading-7 text-slate-500">پرونده تحویل و چک‌لیست را می‌سازد. انتقال مالکیت واقعی هر سرویس باید جداگانه در داشبورد رسمی همان ارائه‌دهنده انجام شود؛ این دکمه به‌تنهایی دسترسی خارجی ایجاد یا منتقل نمی‌کند.</p></div>
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[.8fr_1.2fr]">
          <div className="rounded-2xl bg-[#f3faf9] p-4 sm:p-5">
            <h3 className="font-black">شروع پرونده جدید</h3>
            <form action={createVaultTransfer} className="mt-4 space-y-3">
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">نام خریدار<input name="buyerName" required minLength={2} maxLength={120} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs"/></label>
              <label className="grid gap-1.5 text-[10px] font-bold text-slate-600">ایمیل حساب خریدار<input name="buyerEmail" type="email" required maxLength={254} dir="ltr" className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-left text-xs"/></label>
              <button className="min-h-11 w-full rounded-xl bg-[#0b2428] px-4 py-3 text-xs font-black text-white transition hover:bg-[#0e5558]">ساخت پرونده تحویل</button>
            </form>
            <div className="mt-4 space-y-2 border-t border-[#d8eae8] pt-4 text-[10px] leading-6 text-slate-600">
              <a className="flex items-center gap-1 font-bold text-[#078a8b]" href="https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository" target="_blank" rel="noreferrer">راهنمای رسمی انتقال مخزن GitHub <ArrowUpRight size={12}/></a>
              <a className="flex items-center gap-1 font-bold text-[#078a8b]" href="https://supabase.com/docs/guides/platform/project-transfer" target="_blank" rel="noreferrer">راهنمای رسمی انتقال پروژه Supabase <ArrowUpRight size={12}/></a>
              <a className="flex items-center gap-1 font-bold text-[#078a8b]" href="https://supabase.com/docs/guides/platform/project-transfer/transfer-ownership" target="_blank" rel="noreferrer">تحویل مالکیت Organization در Supabase <ArrowUpRight size={12}/></a>
            </div>
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between gap-3"><h3 className="font-black">پرونده‌های ثبت‌شده</h3><span className="text-[10px] text-slate-400">{transfers.length.toLocaleString("fa-IR")} پرونده اخیر</span></div>
            {!transfers.length ? <div className="rounded-2xl border border-dashed border-slate-300 p-7 text-center"><FileCheck2 className="mx-auto text-slate-300" size={28}/><p className="mt-3 text-xs text-slate-500">هنوز پرونده تحویلی ساخته نشده است.</p></div> : <div className="space-y-4">{transfers.map((transfer)=>{
              const checklist = Array.isArray(transfer.checklist) ? transfer.checklist : [];
              const doneCount = checklist.filter((step)=>step.done).length;
              return <article key={transfer.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="text-sm font-black">{transfer.buyer_name}</h4><p dir="ltr" className="mt-1 text-[10px] text-slate-500">{transfer.buyer_email}</p><p className="mt-1 text-[9px] text-slate-400">ثبت: {new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeZone:"Asia/Tehran"}).format(new Date(transfer.created_at))}</p></div><StatusPill status={transfer.status} label={VAULT_TRANSFER_STATUSES[transfer.status]??transfer.status}/></div>
                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500"><span>پیشرفت چک‌لیست</span><b className="tabular-nums">{doneCount.toLocaleString("fa-IR")} / {checklist.length.toLocaleString("fa-IR")}</b></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#12b8b2]" style={{width: checklist.length ? ((doneCount/checklist.length)*100)+"%" : "0%"}}/></div>
                <div className="mt-4 space-y-2">{checklist.map((step)=> <div key={step.key} className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3">
                  <div className="flex min-w-0 items-start gap-2 text-[10px] leading-6"><span className={"mt-1 grid size-4 shrink-0 place-items-center rounded-full "+(step.done?"bg-emerald-100 text-emerald-700":"bg-white text-slate-300")}>{step.done?<CheckCircle2 size={12}/>:<Clock3 size={12}/>}</span><span className={step.done?"text-slate-400 line-through":"text-slate-700"}>{step.label}</span></div>
                  {!["completed","cancelled"].includes(transfer.status)&&<form action={updateTransferChecklistItem}><input type="hidden" name="transferId" value={transfer.id}/><input type="hidden" name="stepKey" value={step.key}/><input type="hidden" name="done" value={step.done?"false":"true"}/><button className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[9px] font-bold text-slate-600">{step.done?"برگرداندن":"تأیید"}</button></form>}
                </div>)}</div>
                {transfer.status==="ready_for_handover"&&<form action={completeVaultTransfer} className="mt-4 grid gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 sm:grid-cols-[1fr_auto] sm:items-end"><label className="grid gap-1 text-[10px] font-bold text-emerald-900">پس از انجام واقعی همه انتقال‌ها، عبارت زیر را دقیق وارد کن<input name="confirmation" required placeholder="تحویل انجام شد" className="rounded-lg border border-emerald-200 bg-white px-3 py-2.5 text-xs"/></label><input type="hidden" name="transferId" value={transfer.id}/><button className="rounded-lg bg-emerald-700 px-4 py-3 text-[10px] font-black text-white">ثبت نهایی تحویل</button></form>}
                {transfer.status==="completed"&&<p className="mt-4 rounded-lg bg-emerald-50 p-3 text-[10px] leading-6 text-emerald-800">تحویل توسط مالک ثبت شد. پس از تأیید خریدار، دسترسی‌های قبلی فروشنده را در هر سرویس لغو کن.</p>}
              </article>;
            })}</div>}
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-[#dce8e7] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2"><History className="text-[#078a8b]" size={19}/><h2 className="font-black">گزارش رویدادهای اخیر</h2></div>
        {!events.length ? <p className="mt-4 text-xs text-slate-400">هنوز رویدادی ثبت نشده است.</p> : <div className="mt-4 divide-y divide-slate-100">{events.map((event)=><div key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div className="flex items-center gap-2 text-xs text-slate-600"><CheckCircle2 size={14} className="text-[#078a8b]"/>{event.summary}</div><time className="text-[9px] text-slate-400">{new Intl.DateTimeFormat("fa-IR",{dateStyle:"short",timeStyle:"short",timeZone:"Asia/Tehran"}).format(new Date(event.created_at))}</time></div>)}</div>}
      </section>

      <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce8e7] bg-white px-5 py-4 text-[10px] text-slate-500"><span>آخرین رویدادها فقط برای حساب مالک قابل مشاهده‌اند.</span><span className="inline-flex items-center gap-1 text-[#078a8b]"><ShieldCheck size={13}/> نشست امن فعال</span></footer>
    </div>
  </main>;
}
