import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Boxes, ClipboardList, LayoutDashboard, ShieldCheck, Users, Warehouse, FolderTree, Tags, MessageSquare, Truck, CreditCard } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "DRAGO STORE | پنل مالک" };

function Metric({ label, value, icon: Icon }: { label: string; value: number | string; icon: typeof Boxes }) {
  return <div className="rounded-2xl border border-neutral-200 bg-white p-5">
    <div className="flex items-center justify-between"><span className="text-sm text-neutral-500">{label}</span><span className="grid size-10 place-items-center rounded-xl bg-neutral-100"><Icon size={18}/></span></div>
    <p className="mt-5 text-3xl font-black tabular-nums">{value}</p>
  </div>;
}

export default async function OwnerPage() {
  let supabase;
  try { supabase = await createClient(); } catch {
    return <main dir="rtl" className="mx-auto max-w-xl p-8"><h1 className="text-2xl font-black">دسترسی به اطلاعات فروشگاه در حال حاضر برقرار نیست</h1><p className="mt-3 text-neutral-600">ارتباط با سامانه فروش برقرار نشد. چند لحظه بعد دوباره تلاش کنید.</p></main>;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner");
  const { data: profile } = await supabase.from("profiles").select("role,full_name").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin"].includes(profile.role)) {
    return <main dir="rtl" className="mx-auto max-w-xl p-8"><div className="rounded-2xl border border-red-200 bg-white p-7"><ShieldCheck className="text-[#078a8b]" size={28}/><h1 className="mt-4 text-xl font-black">دسترسی مجاز نیست</h1><p className="mt-2 text-sm leading-7 text-neutral-600">این بخش فقط برای مالک و مدیر کل فروشگاه است. حساب شما مجوز ورود به پنل را ندارد.</p><Link className="mt-5 inline-block text-sm text-[#078a8b]" href="/">بازگشت به فروشگاه</Link></div></main>;
  }

  const [products, orders, customers] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["pending_payment", "paid", "processing"]),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
  ]);

  return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] text-neutral-900">
    <aside className="fixed inset-y-0 right-0 hidden w-64 border-l border-neutral-200 bg-white p-6 lg:block">
      <Link href="/" className="text-xl font-black tracking-wide">DRAGO <span className="text-[#078a8b]">STORE</span></Link>
      <p className="mt-1 text-xs text-neutral-400">پنل مدیریت مالک</p>
      <div className="mt-12 flex items-center gap-3 rounded-xl bg-neutral-50 p-3"><span className="grid size-9 place-items-center rounded-lg bg-neutral-900 text-white"><ShieldCheck size={18}/></span><div><b className="block text-sm">دسترسی تأیید شد</b><small className="text-xs text-neutral-400">{profile.role === "owner" ? "مالک فروشگاه" : "مدیر کل"}</small></div></div>
      <Link href="/" className="mt-8 flex items-center gap-2 text-sm text-neutral-500 hover:text-[#078a8b]"><ArrowRight size={16}/> بازگشت به فروشگاه</Link>
    </aside>
    <div className="mx-auto max-w-6xl px-5 py-8 lg:mr-64 lg:px-10">
      <header className="flex items-center justify-between"><div><p className="text-xs font-semibold text-[#078a8b]">DRAGO STORE / OWNER</p><h1 className="mt-2 text-2xl font-black">داشبورد مدیریت</h1><p className="mt-2 text-sm text-neutral-500">خوش آمدید {profile.full_name || user.email}</p></div><span className="grid size-11 place-items-center rounded-xl bg-white text-neutral-600 shadow-sm"><LayoutDashboard size={20}/></span></header>
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <Metric label="کل محصولات" value={products.count ?? "—"} icon={Boxes}/>
        <Metric label="سفارش‌های در جریان" value={orders.count ?? "—"} icon={ClipboardList}/>
        <Metric label="مشتریان ثبت‌شده" value={customers.count ?? "—"} icon={Users}/>
      </section>
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/owner/products" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><Boxes className="text-[#078a8b]"/><h2 className="mt-4 font-bold">مدیریت محصولات</h2><p className="mt-2 text-sm text-neutral-500">مشاهده محصولات و ورود به فرایند ثبت کالا</p></Link>
        <Link href="/owner/inventory" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><Warehouse className="text-[#078a8b]"/><h2 className="mt-4 font-bold">مدیریت موجودی</h2><p className="mt-2 text-sm text-neutral-500">ثبت ورود و خروج کالا و مشاهده موجودی هر تنوع</p></Link>
        <Link href="/owner/categories" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><FolderTree className="text-[#078a8b]"/><h2 className="mt-4 font-bold">مدیریت دسته‌بندی‌ها</h2><p className="mt-2 text-sm text-neutral-500">ساخت دسته اصلی و زیر‌دسته برای همه گروه‌های فروشگاه</p></Link>
        <Link href="/owner/brands" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><Tags className="text-[#078a8b]"/><h2 className="mt-4 font-bold">مدیریت برندها</h2><p className="mt-2 text-sm text-neutral-500">ثبت برندها برای محصول و فیلتر کاتالوگ</p></Link>
        <Link href="/owner/support" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><MessageSquare className="text-[#078a8b]"/><h2 className="mt-4 font-bold">پشتیبانی مشتریان</h2><p className="mt-2 text-sm text-neutral-500">مشاهده درخواست‌ها و پاسخ به مشتریان</p></Link>
        <Link href="/owner/orders" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><ClipboardList className="text-[#078a8b]"/><h2 className="mt-4 font-bold">مدیریت سفارش‌ها</h2><p className="mt-2 text-sm text-neutral-500">مشاهده سفارش‌ها و پیگیری آماده‌سازی و ارسال</p></Link>
        <Link href="/owner/settings/shipping" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><Truck className="text-[#078a8b]"/><h2 className="mt-4 font-bold">تنظیم هزینه ارسال</h2><p className="mt-2 text-sm text-neutral-500">تعیین هزینه ارسال پیش از فعال شدن ثبت سفارش</p></Link>
        <Link href="/owner/settings/payment" className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-[#9ce5df]"><CreditCard className="text-[#078a8b]"/><h2 className="mt-4 font-bold">آماده‌سازی درگاه پرداخت</h2><p className="mt-2 text-sm text-neutral-500">مشاهده مراحل اتصال و تست درگاه آنلاین</p></Link>
      </section>
    </div>
  </main>;
}
