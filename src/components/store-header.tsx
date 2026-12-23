import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag, UserRound, Headset, Menu } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const labels: Record<string,string> = {
  "mobile-phones":"موبایل","laptops":"لپ‌تاپ","computer-components":"قطعات کامپیوتر",
  "gaming-consoles":"کنسول بازی","digital-goods":"کالای دیجیتال","accessories":"لوازم جانبی",
  "televisions":"تلویزیون","home-appliances":"لوازم خانگی","phone-cases":"قاب و گارد",
  "screen-protectors":"محافظ صفحه",
};

export default async function StoreHeader({ searchQuery = "" }: { searchQuery?: string } = {}) {
  let categories: {id:string;name:string;slug:string}[] = [];
  try {
    const supabase = await createClient();
    const {data} = await supabase.from("categories").select("id,name,slug").eq("is_active",true).is("parent_id",null).order("sort_order").limit(20);
    categories = data ?? [];
  } catch { /* The header remains usable when catalog access is temporarily unavailable. */ }

  return (
    <header className="sticky top-0 z-50 border-b border-[#e9e9e9] bg-white shadow-[0_3px_15px_rgba(0,0,0,.045)]">
      <div className="hidden border-b border-white/10 bg-[#0b1418] text-white/70 sm:block">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2 text-[10px] sm:px-7">
          <span className="flex items-center gap-2"><Headset size={13}/> پشتیبانی مشتریان</span>
          <span>خرید آگاهانه؛ مشخصات و قیمت‌های شفاف</span>
          <Link href="/account/orders" className="hover:text-white">پیگیری سفارش</Link>
        </div>
      </div>
      <div className="bg-[#10191d] text-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2.5 px-3 py-3 sm:gap-4 sm:px-7">
          <Link href="/" aria-label="DRAGON STORE، صفحه اصلی" className="flex shrink-0 items-center gap-2 leading-none">
            <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#17c9c1]/35 bg-[#071114] shadow-[0_0_14px_rgba(23,201,193,.18)] sm:size-11">
              <Image src="/dragon-emblem.webp" alt="" width={44} height={44} priority className="h-full w-full object-contain p-0.5" />
            </span>
            <span><b className="block text-[13px] font-black tracking-[.12em] sm:text-[15px]">DRAGON</b><small className="mt-1 block text-[8px] font-bold tracking-[.34em] text-[#73e4dd] sm:text-[9px]">STORE</small></span>
          </Link>
          <form action="/products" method="get" className="flex h-10 min-w-0 flex-1 items-center overflow-hidden rounded-xl bg-white text-[#262626] sm:mx-3 sm:max-w-3xl">
            <input name="q" defaultValue={searchQuery} placeholder="نام کالا، مدل یا برند را جست‌وجو کن..." aria-label="جست‌وجوی محصولات" className="h-full min-w-0 flex-1 bg-transparent px-3 text-[10px] outline-none sm:text-xs"/>
            <button aria-label="جست‌وجو" className="grid h-full w-10 shrink-0 place-items-center bg-[#079b9a] text-white transition hover:bg-[#087f82] sm:w-12"><Search size={17}/></button>
          </form>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link href="/account" aria-label="حساب کاربری" className="grid size-9 place-items-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white"><UserRound size={18}/></Link>
            <Link href="/cart" aria-label="سبد خرید" className="grid size-9 place-items-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white"><ShoppingBag size={18}/></Link>
          </div>
        </div>
      </div>
      <nav aria-label="دسته‌بندی‌های اصلی" className="bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-5 overflow-x-auto px-3 py-2.5 text-[10px] font-bold text-[#3d424a] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-7 sm:text-[11px]">
          <Link href="/products" className="inline-flex shrink-0 items-center gap-1.5 text-[#079b9a]"><Menu size={14}/> همه محصولات</Link>
          {categories.map(c=><Link key={c.id} href={"/category/"+c.slug} className="shrink-0 transition hover:text-[#079b9a]">{labels[c.slug] ?? c.name}</Link>)}
          <Link href="/compare" className="shrink-0 transition hover:text-[#079b9a]">مقایسه محصولات</Link>
        </div>
      </nav>
    </header>
  );
}
