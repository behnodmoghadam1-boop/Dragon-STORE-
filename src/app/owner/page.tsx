import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft, Boxes, ClipboardList, Users, Warehouse, FolderTree, Tags,
  MessageSquare, Truck, CreditCard, ShieldCheck, LockKeyhole, Activity,
  CheckCircle2, CircleAlert, LayoutDashboard
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "پنل مالک | DRAGON STORE" };

function Metric({ label, value, icon: Icon, hint }: { label:string; value:number|string; icon:typeof Boxes; hint:string }) {
  return <article className="rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-[0_8px_24px_-22px_rgba(12,65,68,.4)]">
    <div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold text-slate-500">{label}</span><span className="grid size-10 place-items-center rounded-xl bg-[#e8f8f6] text-[#078a8b]"><Icon size={19}/></span></div>
    <p className="mt-4 text-3xl font-black tabular-nums text-[#172326]">{value}</p>
    <p className="mt-1 text-[10px] text-slate-400">{hint}</p>
  </article>;
}

const sections = [
  { href:"/owner/products", title:"مدیریت محصولات", description:"ثبت، ویرایش و تکمیل مشخصات و رسانه کالاها", Icon:Boxes, tag:"کاتالوگ" },
  { href:"/owner/inventory", title:"انبار و موجودی", description:"ورود و خروج کالا و تاریخچه گردش موجودی", Icon:Warehouse, tag:"عملیات" },
  { href:"/owner/categories", title:"دسته‌بندی‌ها", description:"ساخت دسته اصلی و زیر‌دسته‌های فروشگاه", Icon:FolderTree, tag:"ساختار" },
  { href:"/owner/brands", title:"برندها", description:"مدیریت برندها و اتصال آن‌ها به محصولات", Icon:Tags, tag:"کاتالوگ" },
  { href:"/owner/orders", title:"سفارش‌ها", description:"آماده‌سازی، ارسال، رهگیری و وضعیت سفارش", Icon:ClipboardList, tag:"فروش" },
  { href:"/owner/support", title:"پشتیبانی مشتریان", description:"درخواست‌های مشتری و پاسخ‌های پشتیبانی", Icon:MessageSquare, tag:"ارتباط" },
  { href:"/owner/settings/shipping", title:"تنظیمات ارسال", description:"تعیین هزینه ارسال پیش از پذیرش سفارش", Icon:Truck, tag:"تنظیمات" },
  { href:"/owner/settings/payment", title:"درگاه پرداخت", description:"وضعیت اتصال، callback و تست پرداخت", Icon:CreditCard, tag:"تنظیمات" },
];

export default async function OwnerPage() {
  let supabase;
  try { supabase = await createClient(); } catch {
    return <main dir="rtl" className="mx-auto max-w-xl p-8"><h1 className="text-2xl font-black">اتصال به سامانه فروش برقرار نشد</h1><p className="mt-3 text-sm text-slate-500">چند لحظه بعد دوباره تلاش کن.</p></main>;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner");
  const { data: profile } = await supabase.from("profiles").select("role,full_name").eq("id", user.id).maybeSingle();
  if (!profile || !["owner","admin"].includes(profile.role)) {
    return <main dir="rtl" className="p-6"><div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-7"><ShieldCheck className="text-red-500" size={30}/><h1 className="mt-4 text-xl font-black">دسترسی مجاز نیست</h1><p className="mt-2 text-sm leading-7 text-slate-600">این داشبورد فقط برای مالک و مدیر کل فروشگاه است.</p><Link className="mt-5 inline-block text-sm font-bold text-[#078a8b]" href="/">بازگشت به فروشگاه</Link></div></main>;
  }

  const [products, orders, customers, categories, settings] = await Promise.all([
    supabase.from("products").select("id",{count:"exact",head:true}),
    supabase.from("orders").select("id",{count:"exact",head:true}).in("status",["pending_payment","paid","processing"]),
    supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","customer"),
    supabase.from("categories").select("id",{count:"exact",head:true}).eq("is_active",true),
    supabase.from("store_settings").select("shipping_configured").eq("id",true).maybeSingle(),
  ]);

  return <main dir="rtl" className="min-h-screen bg-[#f2f7f7] p-4 sm:p-7">
    <div className="mx-auto max-w-7xl">
      <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-l from-[#08191d] via-[#0b3439] to-[#087d7b] p-6 text-white shadow-xl shadow-[#0b3439]/10 sm:p-9">
        <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full border border-white/10"/><div className="pointer-events-none absolute -left-10 -top-14 size-48 rounded-full border border-white/10"/>
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-5">
          <div><p className="flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-[#9bf6ed]"><LayoutDashboard size={14}/> DRAGON STORE / OWNER</p><h1 className="mt-3 text-2xl font-black sm:text-4xl">مرکز مدیریت فروشگاه</h1><p className="mt-3 text-xs leading-7 text-white/70 sm:text-sm">خوش آمدی {profile.full_name || user.email}. عملیات فروشگاه را از یک نقطه کنترل کن.</p></div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur"><div className="flex items-center gap-2 text-xs font-bold text-[#c8fffa]"><ShieldCheck size={16}/> دسترسی {profile.role==="owner"?"مالک اصلی":"مدیر کل"} تأیید شد</div><p className="mt-1 text-[9px] text-white/55">ناحیه مدیریت محافظت‌شده</p></div>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="کل محصولات" value={products.count??"—"} icon={Boxes} hint="شامل فعال، پیش‌نویس و بایگانی"/>
        <Metric label="سفارش‌های در جریان" value={orders.count??"—"} icon={ClipboardList} hint="در انتظار پرداخت، پرداخت‌شده و در حال پردازش"/>
        <Metric label="مشتریان" value={customers.count??"—"} icon={Users} hint="حساب‌های مشتری ثبت‌شده"/>
        <Metric label="دسته‌بندی فعال" value={categories.count??"—"} icon={FolderTree} hint="دسته‌های قابل انتخاب در فروشگاه"/>
      </section>

      <section className="mt-7">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-black">بخش‌های مدیریت</h2><p className="mt-1 text-[10px] text-slate-500">هر بخش به صفحه عملیاتی خودش متصل است.</p></div><span className="text-[10px] text-slate-400">DRAGON STORE · MANAGEMENT</span></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sections.map(({href,title,description,Icon,tag})=><Link key={href} href={href} className="group rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-[0_8px_24px_-22px_rgba(12,65,68,.4)] transition duration-200 hover:-translate-y-0.5 hover:border-[#8bded8] hover:shadow-lg">
            <div className="flex items-center justify-between gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#e8f8f6] text-[#078a8b] transition group-hover:bg-[#0b2428] group-hover:text-[#8af2e9]"><Icon size={20}/></span><span className="rounded-full bg-slate-50 px-3 py-1 text-[9px] font-bold text-slate-400">{tag}</span></div>
            <h3 className="mt-4 text-sm font-black text-[#1c3135]">{title}</h3><p className="mt-2 min-h-10 text-[10px] leading-6 text-slate-500">{description}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-black text-[#078a8b]">ورود به بخش <ArrowLeft size={13} className="transition group-hover:-translate-x-1"/></span>
          </Link>)}
        </div>
      </section>

      {profile.role==="owner"&&<section className="mt-6 overflow-hidden rounded-3xl border border-[#124b4d] bg-[#0b1c20] text-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
          <div className="flex items-start gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#2ed2c7]/30 bg-[#0e3337] text-[#88f3e9]"><LockKeyhole size={23}/></span><div><p className="text-[9px] font-black tracking-[.2em] text-[#89eee5]">PRIVATE OWNER AREA</p><h2 className="mt-1 text-lg font-black">DRAGON VAULT</h2><p className="mt-2 max-w-2xl text-[10px] leading-6 text-white/60">فهرست دارایی‌های فنی، وضعیت زیرساخت، رویدادهای امنیتی و چک‌لیست تحویل سایت به خریدار. فقط مالک اصلی با HTTPS، MFA و رمز مستقل مجاز است.</p></div></div>
          <Link href="/owner/vault" className="inline-flex items-center gap-2 rounded-xl bg-[#12b8b2] px-5 py-3 text-xs font-black text-[#062528] transition hover:bg-[#7aeee5]">ورود امن به Vault <ArrowLeft size={15}/></Link>
        </div>
      </section>}

      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-[#dce8e7] bg-white p-4"><span className={"mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg "+(settings.data?.shipping_configured?"bg-emerald-50 text-emerald-600":"bg-amber-50 text-amber-700")}>{settings.data?.shipping_configured?<CheckCircle2 size={17}/>:<CircleAlert size={17}/>}</span><div><b className="text-xs">هزینه ارسال</b><p className="mt-1 text-[10px] leading-6 text-slate-500">{settings.data?.shipping_configured?"تنظیم شده است.":"هنوز تنظیم نشده؛ تا آن زمان ثبت سفارش واقعی محدود می‌ماند."}</p></div><Link href="/owner/settings/shipping" className="mr-auto text-[10px] font-bold text-[#078a8b]">تنظیم</Link></div>
        <div className="flex items-start gap-3 rounded-2xl border border-[#dce8e7] bg-white p-4"><span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-[#edf8f7] text-[#078a8b]"><Activity size={17}/></span><div><b className="text-xs">سلامت پنل</b><p className="mt-1 text-[10px] leading-6 text-slate-500">صفحات مدیریتی بر اساس نقش کاربر و سیاست‌های RLS کنترل می‌شوند.</p></div></div>
      </section>
    </div>
  </main>;
}
