import { ArrowRight, Boxes, ClipboardList, LayoutDashboard, Settings, ShieldCheck, Users } from "lucide-react";

const sections = [
  { icon: Boxes, title: "مدیریت محصولات", detail: "کالاها، مدل‌ها، رنگ و ظرفیت" },
  { icon: ClipboardList, title: "سفارش‌ها", detail: "بررسی و مدیریت سفارش‌های مشتریان" },
  { icon: Users, title: "مشتریان", detail: "پروفایل و سوابق خرید" },
  { icon: Settings, title: "تنظیمات فروشگاه", detail: "پیکربندی و سرویس‌های متصل" },
];

export const metadata = { title: "DRAGO STORE | پنل مالک" };

export default function OwnerPage() {
  return <main dir="rtl" className="min-h-screen bg-[#f5f6f8] text-neutral-900">
    <aside className="fixed inset-y-0 right-0 hidden w-64 border-l border-neutral-200 bg-white p-6 lg:block">
      <a href="/" className="text-xl font-black tracking-wide">DRAGO <span className="text-red-700">STORE</span></a>
      <p className="mt-1 text-xs text-neutral-400">پنل مدیریت مالک</p>
      <div className="mt-12 flex items-center gap-3 rounded-xl bg-neutral-50 p-3"><span className="grid size-9 place-items-center rounded-lg bg-neutral-900 text-white"><ShieldCheck size={18}/></span><div><b className="block text-sm">ناحیه مدیریت</b><small className="text-xs text-neutral-400">دسترسی محدود</small></div></div>
      <a href="/" className="mt-8 flex items-center gap-2 text-sm text-neutral-500 hover:text-red-700"><ArrowRight size={16}/> بازگشت به فروشگاه</a>
    </aside>
    <div className="mx-auto max-w-6xl px-5 py-8 lg:mr-64 lg:px-10">
      <header className="flex items-center justify-between"><div><p className="text-xs font-semibold text-red-700">DRAGO STORE / OWNER</p><h1 className="mt-2 text-2xl font-black">داشبورد مدیریت</h1><p className="mt-2 text-sm text-neutral-500">نمای کلی فضای مدیریت فروشگاه</p></div><span className="grid size-11 place-items-center rounded-xl bg-white text-neutral-600 shadow-sm"><LayoutDashboard size={20}/></span></header>
      <div className="mt-9 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900"><b>حالت راه‌اندازی اولیه</b><br/>این صفحه هنوز به احراز هویت و مجوزهای مالک متصل نشده است. پیش از فعال‌سازی پنل، باید پروژه Supabase و سیاست‌های دسترسی امن تنظیم شوند. این مسیر فعلاً اطلاعات عملیاتی یا محرمانه‌ای نمایش نمی‌دهد.</div>
      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {sections.map(({icon:Icon,title,detail})=><div key={title} className="rounded-2xl border border-neutral-200 bg-white p-6"><span className="grid size-11 place-items-center rounded-xl bg-neutral-100 text-neutral-700"><Icon size={20}/></span><h2 className="mt-5 font-bold">{title}</h2><p className="mt-2 text-sm text-neutral-500">{detail}</p><span className="mt-5 inline-block text-xs text-neutral-400">در مرحله بعد فعال می‌شود</span></div>)}
      </section>
    </div>
  </main>;
}
