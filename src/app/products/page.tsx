import Link from "next/link";
import { ArrowRight, Search, SlidersHorizontal, Smartphone } from "lucide-react";

export const metadata = { title: "محصولات موبایل" };

export default function ProductsPage() {
  return <main dir="rtl" className="min-h-screen bg-[#f7f7f5]">
    <header className="border-b border-neutral-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><Link href="/" className="font-black tracking-wide">DRAGON STORE</Link><Link href="/" className="flex items-center gap-2 text-sm text-neutral-500 hover:text-red-700"><ArrowRight size={16}/> بازگشت به خانه</Link></div></header>
    <div className="mx-auto max-w-7xl px-5 py-12">
      <p className="text-xs font-bold tracking-widest text-red-700">STORE / CATALOG</p><h1 className="mt-3 text-3xl font-black">گوشی‌ها و محصولات</h1><p className="mt-3 text-sm text-neutral-500">محصول مناسب خودت را در کاتالوگ دراگون استور پیدا کن.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row"><div className="flex flex-1 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-400"><Search size={18}/> جست‌وجوی نام یا مدل محصول</div><button type="button" disabled className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm text-neutral-400"><SlidersHorizontal size={17}/> فیلترها (به‌زودی)</button></div>
      <div className="mt-12 rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center"><span className="mx-auto grid size-16 place-items-center rounded-2xl bg-neutral-100 text-neutral-500"><Smartphone size={28}/></span><h2 className="mt-5 text-lg font-bold">کاتالوگ در حال راه‌اندازی است</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-neutral-500">به‌محض اتصال پایگاه داده و ثبت محصولات واقعی، فهرست کالاها، قیمت‌ها و موجودی معتبر در این بخش نمایش داده می‌شود.</p><Link href="/" className="mt-7 inline-flex rounded-xl bg-neutral-950 px-5 py-3 text-sm text-white hover:bg-red-700">بازگشت به صفحه اصلی</Link></div>
    </div>
  </main>;
}
