import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Heart, Search, ShoppingBag, UserRound, Menu, PackageOpen, ShieldCheck, Truck, Headset, Zap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductFallbackImage, getCategoryFallbackImage } from "@/lib/product-fallback-images";

type Category = { id: string; name: string; slug: string; parent_id: string | null };
type Brand = { id: string; name: string; slug: string };
type Product = { id: string; name: string; slug: string; summary: string | null; category_id: string | null };
type Variant = { product_id: string; price_toman: number | string; stock_quantity: number; price_source_url: string | null };
type ProductImage = { product_id: string; storage_path: string; is_primary: boolean; sort_order: number };

const labels: Record<string,string> = {
  "mobile-phones":"گوشی موبایل","gaming-consoles":"کنسول بازی","computer-components":"قطعات کامپیوتر",
  "laptops":"لپ‌تاپ","accessories":"لوازم جانبی","digital-goods":"کالای دیجیتال",
  "phone-cases":"قاب و گارد","screen-protectors":"محافظ صفحه","televisions":"تلویزیون",
  "home-appliances":"لوازم خانگی برقی","headphones":"هدفون","smartwatches":"ساعت هوشمند",
  "speakers":"اسپیکر","console-accessories":"دسته بازی","hair-dryers":"سشوار","mixers":"همزن",
};
const popularCategorySlugs = [
  "mobile-phones","headphones","televisions","laptops","hair-dryers",
  "mixers","speakers","smartwatches","console-accessories","computer-components",
];
const featuredOrder = [
  "apple-iphone-17-256", "samsung-galaxy-a17-4g-128-4",
  "playstation-5-slim-digital-cfi21", "gigabyte-rtx-5070-windforce-oc-sff-12gb",
  "samsung-galaxy-a36-5g-128-8", "samsung-galaxy-a57-128-8",
  "asus-tuf-gaming-f16-fx608jmr-rtx5060", "lenovo-v15-g5-i3-1315u",
];
const toman = (n: number) => n.toLocaleString("fa-IR");

export default async function HomePage() {
  let categories: Category[] = [], brands: Brand[] = [], products: Product[] = [];
  let variants: Variant[] = [], images: ProductImage[] = [];
  let getImageUrl: ((path: string) => string) | null = null;
  try {
    const supabase = await createClient();
    const [c, b, p] = await Promise.all([
      supabase.from("categories").select("id,name,slug,parent_id").eq("is_active", true).order("sort_order").limit(100),
      supabase.from("brands").select("id,name,slug").eq("is_active", true).in("slug", ["apple","samsung","xiaomi","asus","playstation"]),
      supabase.from("products").select("id,name,slug,summary,category_id").eq("status","active").order("created_at",{ascending:false}).limit(250),
    ]);
    categories = c.data ?? []; brands = b.data ?? []; products = p.data ?? [];
    const rank = new Map(featuredOrder.map((slug, i) => [slug, i] as const));
    products.sort((a,b) => (rank.get(a.slug) ?? 100) - (rank.get(b.slug) ?? 100));
    products = products.slice(0, 12);
    const ids = products.map(x => x.id);
    if (ids.length) {
      const [v, im] = await Promise.all([
        supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url").in("product_id",ids).eq("is_active",true).order("price_toman"),
        supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",ids).order("is_primary",{ascending:false}).order("sort_order"),
      ]);
      variants = v.data ?? []; images = im.data ?? [];
      getImageUrl = path => supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
  } catch { /* Storefront remains navigable if catalog is temporarily unavailable. */ }
  const variantMap = new Map<string, Variant[]>();
  variants.forEach(v => variantMap.set(v.product_id, [...(variantMap.get(v.product_id) ?? []), v]));
  const imageMap = new Map<string, ProductImage>();
  images.forEach(im => { if (!imageMap.has(im.product_id)) imageMap.set(im.product_id, im); });
  const brandMap = new Map(brands.map(b => [b.slug,b]));
  const rootCategories = categories.filter(c => !c.parent_id);
  const categoryBySlug = new Map(categories.map(c => [c.slug,c]));
  const categorySlugById = new Map(categories.map(c => [c.id,c.slug]));
  const popularCategories = popularCategorySlugs.map(slug => categoryBySlug.get(slug)).filter((c): c is Category => Boolean(c));
  const hero = getProductFallbackImage("apple-iphone-17-256");
  const samsung = getProductFallbackImage("samsung-galaxy-a17-4g-128-4");

  return <main dir="rtl" className="min-h-screen bg-[#f7f7f7] text-[#202124]">
    <div className="bg-[#f5f5f5] border-b border-[#e9e9e9] text-[#555]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2 text-[10px] sm:px-7">
        <div className="flex items-center gap-4"><Link href="/products" className="hover:text-[#b41445]">فروشگاه</Link><Link href="/account/support" className="hidden hover:text-[#b41445] sm:block">پشتیبانی مشتریان</Link><Link href="/account" className="hidden hover:text-[#b41445] sm:block">پیگیری سفارش</Link></div>
        <span className="font-semibold text-[#9b123b]">تجربه‌ای تازه از خرید کالای دیجیتال</span>
      </div>
    </div>
    <header className="sticky top-0 z-40 bg-[#242424] text-white shadow-lg">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-7">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-[#fa2459] to-[#a70d3a]"><Zap size={19} fill="white" /></span>
          <span className="leading-none"><b className="block text-[15px] font-black tracking-[.13em]">DRAGON</b><small className="mt-1 block text-[9px] font-bold tracking-[.34em] text-[#ff557b]">STORE</small></span>
        </Link>
        <Link href="/products" className="hidden shrink-0 items-center gap-2 rounded-md bg-[#c5164c] px-3 py-2.5 text-[11px] font-bold hover:bg-[#df1b58] sm:inline-flex"><Menu size={15}/> دسته‌بندی کالاها</Link>
        <form action="/products" method="get" className="flex h-10 min-w-0 flex-1 items-center overflow-hidden rounded-md bg-white text-[#343434]">
          <input name="q" placeholder="جست‌وجو در بین هزاران کالای دیجیتال..." className="h-full min-w-0 flex-1 px-3 text-[11px] outline-none sm:text-xs"/>
          <button aria-label="جست‌وجو" className="grid h-full w-11 shrink-0 place-items-center bg-[#c5164c] text-white hover:bg-[#df1b58]"><Search size={18}/></button>
        </form>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link href="/account" aria-label="حساب کاربری" className="grid size-9 place-items-center rounded-md hover:bg-white/10"><UserRound size={18}/></Link>
          <Link href="/cart" aria-label="سبد خرید" className="grid size-9 place-items-center rounded-md hover:bg-white/10"><ShoppingBag size={18}/></Link>
          <Link href="/owner" className="hidden rounded-md border border-white/20 px-3 py-2 text-[10px] hover:bg-white/10 lg:block">مدیریت</Link>
        </div>
      </div>
      <nav className="border-t border-white/10 bg-[#fff] text-[#333]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-5 overflow-x-auto px-4 py-2.5 text-[10px] font-semibold [scrollbar-width:none] sm:px-7 sm:text-[11px]">
          <Link href="/products" className="shrink-0 text-[#bd1749]">پیشنهادهای ویژه</Link>
          {rootCategories.map(c => <Link key={c.id} href={"/category/"+c.slug} className="shrink-0 hover:text-[#c5164c]">{labels[c.slug] ?? c.name}</Link>)}
          <Link href="/compare" className="shrink-0 hover:text-[#c5164c]">مقایسه محصولات</Link>
        </div>
      </nav>
    </header>

    <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-7">
      <section className="relative isolate min-h-[245px] overflow-hidden rounded-[18px] bg-gradient-to-l from-[#ff6a30] via-[#f51d4d] to-[#b50049] text-white shadow-sm sm:min-h-[330px]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(255,255,255,.25),transparent_35%)]"/>
        <div className="relative z-10 flex min-h-[245px] max-w-[58%] flex-col justify-center px-5 py-7 sm:min-h-[330px] sm:px-10 lg:px-14">
          <span className="text-[9px] font-black tracking-[.22em] text-white/75 sm:text-[11px]">DRAGON STORE · پیشنهاد ویژه</span>
          <h1 className="mt-3 text-[23px] font-black leading-[1.65] sm:text-4xl">جدیدترین‌های اپل<br/>اینجا منتظر تو هستند</h1>
          <p className="mt-2 max-w-sm text-[10px] leading-6 text-white/85 sm:text-sm sm:leading-7">مدل‌های محبوب را ببین، مقایسه کن و انتخابت را با اطمینان انجام بده.</p>
          <Link href={brandMap.get("apple") ? "/products?brand="+brandMap.get("apple")!.id : "/products"} className="mt-4 inline-flex w-fit items-center gap-2 rounded-md bg-[#252525] px-4 py-2.5 text-[10px] font-bold shadow-lg transition hover:bg-black sm:text-xs">مشاهده محصولات اپل <ArrowLeft size={14}/></Link>
        </div>
        {hero && <div className="absolute left-[-3%] top-1/2 h-[112%] w-[49%] -translate-y-1/2 sm:left-[2%] sm:w-[43%]"><Image src={hero.src} alt={hero.alt} width={600} height={600} unoptimized priority className="h-full w-full object-contain drop-shadow-[0_20px_28px_rgba(70,0,20,.3)]"/></div>}
        <div className="absolute bottom-3 right-5 flex gap-1.5"><i className="h-1.5 w-6 rounded-full bg-white"/><i className="size-1.5 rounded-full bg-white/50"/><i className="size-1.5 rounded-full bg-white/50"/><i className="size-1.5 rounded-full bg-white/50"/></div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.18em] text-[#bd1749]">POPULAR CATEGORIES</p><h2 className="mt-1 text-base font-extrabold sm:text-lg">دسته‌بندی‌های محبوب</h2></div><Link href="/products" className="text-[10px] font-bold text-[#bd1749]">همه دسته‌ها</Link></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-10 sm:gap-3">
          {popularCategories.map(c => {
            const visual = getCategoryFallbackImage(c.slug);
            return <Link key={c.id} href={"/category/"+c.slug} className="group flex min-h-[126px] flex-col items-center justify-between rounded-xl border border-[#ededed] bg-white px-2 py-3 shadow-[0_2px_8px_rgba(0,0,0,.025)] transition hover:-translate-y-0.5 hover:border-[#e9b5c5] hover:shadow-md sm:min-h-[142px]">
              <span className="grid h-[82px] w-full place-items-center overflow-hidden rounded-lg bg-[#fafafa]">
                {visual && <Image src={visual.src} alt={visual.alt} width={110} height={82} unoptimized className="h-full w-full object-contain p-1 transition duration-300 group-hover:scale-105"/>}
              </span>
              <span className="mt-2 text-center text-[9px] font-semibold leading-4 text-[#373c44] group-hover:text-[#bd1749] sm:text-[10px]">{labels[c.slug] ?? c.name}</span>
            </Link>;
          })}
        </div>
      </section>
    </div>

    <section className="mt-7 border-y border-[#ececec] bg-white py-6 sm:py-8">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7">
        <div className="mb-4 flex items-end justify-between"><div><h2 className="text-lg font-extrabold sm:text-xl">پرفروش‌ترین‌ها</h2><p className="mt-1 text-[10px] text-[#888]">انتخاب‌هایی برای شروع یک خرید خوب</p></div><Link href="/products" className="text-[10px] font-bold text-[#bd1749]">مشاهده همه ←</Link></div>
        {products.length ? <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {products.map(product => {
            const rows = variantMap.get(product.id) ?? [];
            const variant = rows[0];
            const dbImage = imageMap.get(product.id);
            const dbSrc = dbImage && getImageUrl ? getImageUrl(dbImage.storage_path) : null;
            const fallback = getProductFallbackImage(product.slug,categorySlugById.get(product.category_id ?? ""));
            const src = dbSrc || fallback?.src || null;
            const inStock = rows.some(v => v.stock_quantity > 0);
            return <article key={product.id} className="group relative overflow-hidden rounded-xl border border-[#ededed] bg-white transition hover:-translate-y-0.5 hover:border-[#e6b4c3] hover:shadow-[0_8px_24px_rgba(0,0,0,.07)]">
              <Link href={"/products/"+product.slug} className="block">
                <div className="relative grid aspect-square place-items-center bg-[#fafafa]">
                  {src ? <Image src={src} alt={fallback?.alt || product.name} width={360} height={360} unoptimized={!dbSrc} className="h-full w-full object-contain p-3 transition group-hover:scale-105"/> : <PackageOpen size={42} className="text-[#c9c9c9]"/>}
                  <span className={"absolute right-2 top-2 rounded px-1.5 py-1 text-[8px] font-bold "+(inStock?"bg-[#e9f7ed] text-[#27834a]":"bg-[#f1f1f1] text-[#777]")}>{inStock?"موجود":rows.length?"ناموجود":"در حال تکمیل"}</span>
                </div>
                <div className="px-3 pb-2 pt-2.5">
                  <div className="mb-1 text-[8px] font-bold text-[#c5164c]">DRAGON STORE</div>
                  <h3 className="line-clamp-2 min-h-10 text-[10px] font-bold leading-5 text-[#30343a] sm:text-[11px]">{product.name}</h3>
                  <div className="mt-2 border-t border-[#f0f0f0] pt-2">
                    {variant ? <><span className="block text-[8px] text-[#999]">{variant.price_source_url?"قیمت مرجع":"قیمت فروش"}</span><b className="mt-1 block text-[12px] font-black text-[#272727] sm:text-sm">{toman(Number(variant.price_toman))} <small className="text-[8px] font-normal text-[#777]">تومان</small></b></> : <span className="text-[9px] font-semibold text-[#9a6b45]">قیمت در حال تکمیل</span>}
                  </div>
                </div>
              </Link>
              <div className="flex items-center justify-between border-t border-[#f0f0f0] px-3 py-2">
                <button aria-label="افزودن به علاقه‌مندی‌ها" className="text-[#a5a5a5] hover:text-[#c5164c]"><Heart size={15}/></button>
                <Link href="/cart" aria-label="رفتن به سبد خرید" className="grid size-7 place-items-center rounded bg-[#c5164c] text-white hover:bg-[#a90f40]"><ShoppingBag size={14}/></Link>
              </div>
            </article>;
          })}
        </div> : <div className="rounded-xl bg-[#f8f8f8] p-8 text-center text-sm text-[#888]">در حال حاضر محصولی برای نمایش وجود ندارد.</div>}
      </div>
    </section>

    <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-4 sm:px-7">
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><Truck className="text-[#bd1749]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">اطلاعات ارسال شفاف</span></div>
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><ShieldCheck className="text-[#bd1749]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">خرید مطمئن</span></div>
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><Headset className="text-[#bd1749]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">پشتیبانی مشتریان</span></div>
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><PackageOpen className="text-[#bd1749]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">پیگیری سفارش</span></div>
    </div>
    <footer className="bg-[#242424] px-4 py-7 text-white sm:px-7">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><b className="text-sm font-black tracking-widest">DRAGON STORE</b><p className="mt-2 text-[10px] text-white/55">فروشگاه تخصصی کالای دیجیتال</p></div><div className="flex flex-wrap gap-4 text-[10px] text-white/65"><Link href="/products">فروشگاه</Link><Link href="/compare">مقایسه</Link><Link href="/account">حساب کاربری</Link><Link href="/owner">پنل مدیریت</Link></div></div>
      <div className="mx-auto mt-5 max-w-[1440px] border-t border-white/10 pt-3 text-center text-[9px] text-white/35">© {new Date().getFullYear()} DRAGON STORE</div>
    </footer>
  </main>;
}
