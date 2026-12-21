import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, Cable, Cpu, Gamepad2, Headphones, Laptop, PackageOpen,
  Search, ShieldCheck, ShoppingBag, Smartphone, UserRound, Watch, Zap,
  BadgeCheck, ClipboardList, Scale
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductFallbackImage } from "@/lib/product-fallback-images";

type Category = { id: string; name: string; slug: string };
type Brand = { id: string; name: string; slug: string };
type Product = { id: string; name: string; slug: string; summary: string | null; brand_id: string | null };
type Variant = { product_id: string; price_toman: number | string; stock_quantity: number; price_source_url: string | null };
type ProductImage = { product_id: string; storage_path: string; is_primary: boolean; sort_order: number };

const featuredOrder = [
  "apple-iphone-17-256",
  "samsung-galaxy-a17-4g-128-4",
  "playstation-5-slim-digital-cfi21",
  "gigabyte-rtx-5070-windforce-oc-sff-12gb",
  "samsung-galaxy-a36-5g-128-8",
  "samsung-galaxy-a57-128-8",
  "asus-tuf-gaming-f16-fx608jmr-rtx5060",
  "lenovo-v15-g5-i3-1315u",
];

const categoryVisuals: Record<string, { icon: typeof Smartphone; label: string }> = {
  "mobile-phones": { icon: Smartphone, label: "موبایل" },
  "gaming-consoles": { icon: Gamepad2, label: "کنسول بازی" },
  "computer-components": { icon: Cpu, label: "قطعات کامپیوتر" },
  "laptops": { icon: Laptop, label: "لپ‌تاپ" },
  "accessories": { icon: Headphones, label: "لوازم جانبی" },
  "digital-goods": { icon: Watch, label: "کالای دیجیتال" },
  "phone-cases": { icon: Cable, label: "قاب و گارد" },
  "screen-protectors": { icon: ShieldCheck, label: "محافظ صفحه" },
};

const money = (value: number) => value.toLocaleString("fa-IR");

export default async function HomePage() {
  let categories: Category[] = [];
  let brands: Brand[] = [];
  let products: Product[] = [];
  let variants: Variant[] = [];
  let images: ProductImage[] = [];
  let getImageUrl: ((path: string) => string) | null = null;

  try {
    const supabase = await createClient();
    const [categoryResult, brandResult, productResult] = await Promise.all([
      supabase.from("categories").select("id,name,slug").eq("is_active", true).is("parent_id", null).order("sort_order").limit(8),
      supabase.from("brands").select("id,name,slug").eq("is_active", true).in("slug", ["apple", "samsung", "xiaomi", "asus", "playstation"]),
      supabase.from("products").select("id,name,slug,summary,brand_id").eq("status", "active").order("created_at", { ascending: false }).limit(100),
    ]);
    categories = categoryResult.data ?? [];
    brands = brandResult.data ?? [];
    products = productResult.data ?? [];
    const ranks = new Map(featuredOrder.map((slug, index) => [slug, index] as const));
    products.sort((a, b) => (ranks.get(a.slug) ?? 100) - (ranks.get(b.slug) ?? 100));
    products = products.slice(0, 8);
    const ids = products.map((product) => product.id);
    if (ids.length) {
      const [variantResult, imageResult] = await Promise.all([
        supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url").in("product_id", ids).eq("is_active", true).order("price_toman"),
        supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id", ids).order("is_primary", { ascending: false }).order("sort_order"),
      ]);
      variants = variantResult.data ?? [];
      images = imageResult.data ?? [];
      getImageUrl = (path) => supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
  } catch {
    // Keep the storefront navigable if the catalog service is temporarily unavailable.
  }

  const variantsByProduct = new Map<string, Variant[]>();
  for (const variant of variants) {
    const rows = variantsByProduct.get(variant.product_id) ?? [];
    rows.push(variant);
    variantsByProduct.set(variant.product_id, rows);
  }
  const imageByProduct = new Map<string, ProductImage>();
  for (const image of images) if (!imageByProduct.has(image.product_id)) imageByProduct.set(image.product_id, image);
  const brandBySlug = new Map(brands.map((brand) => [brand.slug, brand]));

  const appleImage = getProductFallbackImage("apple-iphone-17-256");
  const samsungImage = getProductFallbackImage("samsung-galaxy-a17-4g-128-4");
  const gamingImage = getProductFallbackImage("playstation-5-slim-digital-cfi21");

  return (
    <main dir="rtl" className="min-h-screen bg-[#f5f4f1] text-[#171b22]">
      <div className="bg-[#151920] px-4 py-2 text-center text-[10px] font-medium tracking-wide text-white/75 sm:text-[11px]">
        DRAGON STORE <span className="mx-2 text-white/25">/</span> دنیای تکنولوژی، یک انتخاب دقیق‌تر
      </div>

      <header className="sticky top-0 z-40 border-b border-[#e7e5df] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-6 lg:gap-7 lg:px-9">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="صفحه اصلی DRAGON STORE">
            <span className="grid size-10 place-items-center rounded-[13px] bg-[#a71925] text-white shadow-lg shadow-red-900/15"><Zap size={21} fill="currentColor" /></span>
            <span className="leading-none"><strong className="block text-[15px] font-black tracking-[.12em]">DRAGON</strong><span className="mt-1.5 block text-[9px] font-bold tracking-[.34em] text-[#a71925]">STORE</span></span>
          </Link>

          <form action="/products" method="get" className="order-3 flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-[#e9e7e2] bg-[#f7f7f5] px-3.5 text-[#838a93] sm:order-none sm:mx-2 lg:mx-5">
            <Search size={17} />
            <input name="q" placeholder="نام کالا، برند یا مدل را جست‌وجو کن..." className="w-full bg-transparent text-xs text-[#202630] outline-none placeholder:text-[#9ba1a9] sm:text-sm" />
            <kbd className="hidden rounded-md border border-[#e4e2dc] bg-white px-2 py-1 text-[9px] text-[#9ba1a9] md:inline">جست‌وجو</kbd>
          </form>

          <div className="flex shrink-0 items-center gap-2">
            <Link href="/owner" className="hidden items-center gap-1.5 rounded-xl border border-[#e9e7e2] px-3 py-2.5 text-[11px] font-bold text-[#454c56] transition hover:border-red-200 hover:text-[#a71925] md:inline-flex"><ShieldCheck size={15} /> مدیریت</Link>
            <Link href="/account" aria-label="حساب کاربری" className="grid size-10 place-items-center rounded-xl border border-[#e9e7e2] text-[#333b45] transition hover:border-red-200 hover:text-[#a71925]"><UserRound size={18} /></Link>
            <Link href="/cart" aria-label="سبد خرید" className="grid size-10 place-items-center rounded-xl bg-[#a71925] text-white shadow-md shadow-red-900/15 transition hover:bg-[#87131d]"><ShoppingBag size={18} /></Link>
          </div>
        </div>

        <nav className="border-t border-[#f0efec]">
          <div className="mx-auto flex max-w-[1480px] items-center gap-2 overflow-x-auto px-4 py-2 text-[11px] font-semibold text-[#626a73] [scrollbar-width:none] sm:px-6 lg:gap-5 lg:px-9">
            <Link href="/products" className="shrink-0 rounded-lg bg-[#fbefed] px-3 py-2 font-extrabold text-[#a71925]">فروشگاه</Link>
            {categories.map((category) => <Link key={category.id} href={"/category/" + category.slug} className="shrink-0 px-2 py-2 transition hover:text-[#a71925]">{categoryVisuals[category.slug]?.label ?? category.name}</Link>)}
            <Link href="/compare" className="shrink-0 px-2 py-2 hover:text-[#a71925]">مقایسه محصولات</Link>
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-[1480px] px-4 pt-5 sm:px-6 lg:px-9">
        <section className="grid gap-3 lg:grid-cols-[1.65fr_1fr]">
          <div className="relative isolate min-h-[310px] overflow-hidden rounded-[26px] bg-[#111821] px-6 py-7 text-white sm:min-h-[370px] sm:px-10 sm:py-10 lg:min-h-[420px]">
            <div aria-hidden="true" className="absolute -left-20 -top-28 size-[440px] rounded-full bg-[#a71925]/30 blur-[110px]" />
            <div aria-hidden="true" className="absolute inset-0 opacity-[.055] [background-image:linear-gradient(rgba(255,255,255,.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.2)_1px,transparent_1px)] [background-size:42px_42px]" />
            <div className="relative z-10 flex min-h-[260px] max-w-[58%] flex-col justify-center sm:min-h-[300px] lg:min-h-[340px]">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3 py-1.5 text-[9px] font-bold tracking-[.2em] text-white/70"><span className="size-1.5 rounded-full bg-[#e28a91]" /> THE TECH EDIT</span>
              <h1 className="mt-5 text-[27px] font-black leading-[1.55] sm:text-4xl lg:text-[42px]">انتخاب خوب،<br /><span className="text-[#e7a1a5]">از شناخت شروع می‌شود.</span></h1>
              <p className="mt-4 max-w-md text-[11px] leading-7 text-white/65 sm:text-[13px] sm:leading-8">مدل‌ها را ببین، مشخصات را مقایسه کن و قبل از خرید، قیمت مرجع و وضعیت موجودی را بررسی کن.</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-[#b21f2c] px-5 py-3 text-[11px] font-extrabold text-white shadow-lg shadow-black/20 transition hover:bg-[#c02d3a]">ورود به فروشگاه <ArrowLeft size={14} /></Link>
                <Link href="/compare" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-4 py-3 text-[11px] font-bold text-white/85 transition hover:bg-white/10"><Scale size={14} /> مقایسه مدل‌ها</Link>
              </div>
            </div>
            {appleImage && <div className="absolute -left-[3%] top-1/2 h-[112%] w-[48%] -translate-y-1/2 sm:left-[1%] sm:w-[45%]"><Image src={appleImage.src} alt={appleImage.alt} width={540} height={540} unoptimized className="h-full w-full object-contain drop-shadow-[0_28px_50px_rgba(0,0,0,.5)]" priority /></div>}
            <div className="absolute bottom-5 right-6 flex items-center gap-2 text-[8px] font-bold tracking-[.22em] text-white/35 sm:right-10"><span>APPLE</span><span>·</span><span>SAMSUNG</span><span>·</span><span>GAMING</span><span>·</span><span>PC</span></div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <Link href={brandBySlug.get("apple") ? "/products?brand=" + brandBySlug.get("apple")!.id : "/products"} className="group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[24px] border border-[#e8e6e1] bg-gradient-to-br from-white via-[#f5f5f3] to-[#e6e5e2] p-4 text-[#20242a] transition hover:-translate-y-0.5 sm:min-h-[178px] sm:p-5">
              <div className="relative z-10"><span className="text-[8px] font-black tracking-[.24em] text-[#858b94]">APPLE COLLECTION</span><h2 className="mt-2 text-base font-black sm:text-xl">دنیای iPhone</h2><p className="mt-1 max-w-[150px] text-[9px] leading-5 text-[#747b84] sm:text-[10px]">طراحی مینیمال، جزئیات دقیق.</p></div>
              {appleImage && <Image src={appleImage.src} alt={appleImage.alt} width={220} height={220} unoptimized className="absolute bottom-0 left-0 h-[68%] w-[54%] object-contain object-bottom transition duration-500 group-hover:scale-105" />}
              <span className="relative z-10 mt-4 inline-flex items-center gap-1 text-[9px] font-extrabold text-[#a71925]">مشاهده محصولات <ArrowLeft size={12} /></span>
            </Link>
            <Link href={brandBySlug.get("samsung") ? "/products?brand=" + brandBySlug.get("samsung")!.id : "/products"} className="group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[24px] border border-[#dfe5ec] bg-gradient-to-br from-[#eef3f8] via-[#e7edf5] to-[#d6e0eb] p-4 text-[#152b46] transition hover:-translate-y-0.5 sm:min-h-[178px] sm:p-5">
              <div className="relative z-10"><span className="text-[8px] font-black tracking-[.24em] text-[#71839a]">SAMSUNG GALAXY</span><h2 className="mt-2 text-base font-black sm:text-xl">خانواده Galaxy</h2><p className="mt-1 max-w-[150px] text-[9px] leading-5 text-[#647991] sm:text-[10px]">مدل‌های مختلف سامسونگ را بررسی کن.</p></div>
              {samsungImage && <Image src={samsungImage.src} alt={samsungImage.alt} width={220} height={220} unoptimized className="absolute bottom-0 left-0 h-[67%] w-[54%] object-contain object-bottom transition duration-500 group-hover:scale-105" />}
              <span className="relative z-10 mt-4 inline-flex items-center gap-1 text-[9px] font-extrabold text-[#264b78]">مشاهده محصولات <ArrowLeft size={12} /></span>
            </Link>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-[#e9e7e1] bg-white p-3 sm:grid-cols-4 sm:gap-3 sm:p-4">
          <div className="flex items-center gap-2.5 px-1 py-1 sm:px-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f8eeec] text-[#a71925]"><BadgeCheck size={17} /></span><span><b className="block text-[10px] font-extrabold sm:text-[11px]">اطلاعات شفاف</b><small className="mt-1 block text-[8px] text-[#89909a] sm:text-[9px]">قیمت مرجع و مشخصات</small></span></div>
          <div className="flex items-center gap-2.5 px-1 py-1 sm:px-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f1f3f5] text-[#47596c]"><Scale size={17} /></span><span><b className="block text-[10px] font-extrabold sm:text-[11px]">مقایسه آسان</b><small className="mt-1 block text-[8px] text-[#89909a] sm:text-[9px]">انتخاب با دید بازتر</small></span></div>
          <div className="flex items-center gap-2.5 px-1 py-1 sm:px-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f1f3f5] text-[#47596c]"><ClipboardList size={17} /></span><span><b className="block text-[10px] font-extrabold sm:text-[11px]">پیگیری سفارش</b><small className="mt-1 block text-[8px] text-[#89909a] sm:text-[9px]">از حساب کاربری</small></span></div>
          <div className="flex items-center gap-2.5 px-1 py-1 sm:px-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f1f3f5] text-[#47596c]"><Headphones size={17} /></span><span><b className="block text-[10px] font-extrabold sm:text-[11px]">پشتیبانی</b><small className="mt-1 block text-[8px] text-[#89909a] sm:text-[9px]">درخواست از سایت</small></span></div>
        </section>

        <section id="categories" className="mt-9 scroll-mt-32">
          <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[8px] font-black tracking-[.24em] text-[#a71925]">EXPLORE BY CATEGORY</p><h2 className="mt-1.5 text-base font-black sm:text-lg">از کجا شروع کنیم؟</h2></div><Link href="/products" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#a71925]">همه محصولات <ArrowLeft size={13} /></Link></div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-4 md:grid-cols-8">
            {categories.map((category) => {
              const visual = categoryVisuals[category.slug] ?? { icon: PackageOpen, label: category.name };
              const Icon = visual.icon;
              return <Link key={category.id} href={"/category/" + category.slug} className="group flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#e9e7e1] bg-white px-2 py-3 text-center transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_12px_28px_rgba(20,25,32,.07)]"><span className="grid size-10 place-items-center rounded-xl bg-[#f7f4f0] text-[#8e3b43] transition group-hover:bg-[#f8e9e8]"><Icon size={20} strokeWidth={1.7} /></span><span className="text-[9px] font-bold text-[#353d46] sm:text-[10px]">{visual.label}</span></Link>;
            })}
          </div>
        </section>
      </div>

      <section id="featured" className="mt-10 border-y border-[#e9e7e1] bg-white py-9 sm:py-12">
        <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-9">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[8px] font-black tracking-[.24em] text-[#a71925]">THE COLLECTION</p><h2 className="mt-1.5 text-lg font-black sm:text-xl">محصولات منتخب</h2><p className="mt-1.5 text-[10px] text-[#858d96] sm:text-xs">مشخصات، قیمت مرجع و وضعیت موجودی را برای هر مدل جداگانه ببین.</p></div>
            <Link href="/products" className="inline-flex items-center gap-1.5 rounded-xl border border-[#e9e7e1] px-3.5 py-2.5 text-[10px] font-extrabold text-[#343c46] transition hover:border-red-200 hover:text-[#a71925]">مشاهده کل کاتالوگ <ArrowLeft size={13} /></Link>
          </div>
          {products.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => {
                const rows = variantsByProduct.get(product.id) ?? [];
                const variant = rows[0];
                const databaseImage = imageByProduct.get(product.id);
                const databaseSrc = databaseImage && getImageUrl ? getImageUrl(databaseImage.storage_path) : null;
                const fallback = getProductFallbackImage(product.slug);
                const src = databaseSrc || fallback?.src || null;
                const available = rows.some((row) => row.stock_quantity > 0);
                return (
                  <Link key={product.id} href={"/products/" + product.slug} className="group overflow-hidden rounded-[20px] border border-[#eae8e2] bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_18px_42px_rgba(20,25,32,.08)]">
                    <div className="relative grid aspect-[1.08/1] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#f1efeb_0,#f8f7f4_54%,#eeece7_100%)]">
                      <span className={"absolute right-3 top-3 z-10 rounded-full border px-2.5 py-1 text-[9px] font-bold " + (available ? "border-emerald-200 bg-emerald-50/95 text-emerald-800" : "border-[#e8e5df] bg-white/90 text-[#737b85]")}>{available ? "موجود" : "ناموجود"}</span>
                      {src ? <Image src={src} alt={fallback?.alt || product.name} width={480} height={480} unoptimized={!databaseSrc} className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105" /> : <div className="relative grid size-32 place-items-center rounded-[2rem] border border-white/90 bg-gradient-to-br from-white to-[#e9e2dd] text-[#a53a45]"><PackageOpen size={48} strokeWidth={1.1} /><span className="absolute bottom-3 text-[8px] font-bold text-[#858c95]">تصویر به‌زودی</span></div>}
                    </div>
                    <div className="p-4"><p className="text-[8px] font-bold tracking-[.15em] text-[#a71925]">DRAGON SELECT</p><h3 className="mt-2 min-h-11 text-xs font-extrabold leading-6 text-[#202832]">{product.name}</h3>{product.summary && <p className="mt-1 line-clamp-2 min-h-9 text-[10px] leading-5 text-[#8a9098]">{product.summary}</p>}<div className="mt-3 flex items-end justify-between gap-2 border-t border-[#efeee9] pt-3"><div>{variant ? <><span className="block text-[9px] text-[#9298a0]">{variant.price_source_url ? "قیمت مرجع بازار" : "قیمت فروش"}</span><strong className="mt-1 block text-sm font-black tabular-nums text-[#141b23]">{money(Number(variant.price_toman))}<span className="mr-1 text-[9px] font-medium text-[#7b838d]">تومان</span></strong></> : <span className="text-[10px] text-[#9298a0]">قیمت اعلام نشده</span>}</div><span className="grid size-8 place-items-center rounded-full bg-[#f8ecea] text-[#a71925] transition group-hover:bg-[#a71925] group-hover:text-white"><ArrowLeft size={14} /></span></div></div>
                  </Link>
                );
              })}
            </div>
          ) : <div className="rounded-2xl bg-[#f8f6f2] p-10 text-center text-sm text-[#747c85]"><PackageOpen className="mx-auto mb-3" />محصولی برای نمایش وجود ندارد.</div>}
          <p className="mt-5 rounded-xl bg-[#f8f6f2] px-4 py-3 text-[10px] leading-6 text-[#777f88]">قیمت‌هایی که منبع دارند، برای مقایسه و اطلاع‌رسانی نمایش داده می‌شوند؛ قیمت فروش نهایی و موجودی قطعی فقط پس از تأیید فروشگاه معتبر است.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1480px] px-4 py-9 sm:px-6 sm:py-12 lg:px-9">
        <div className="relative overflow-hidden rounded-[24px] border border-[#e9e7e1] bg-[#eeece7] p-6 sm:p-9">
          <div aria-hidden="true" className="absolute -left-12 -top-16 size-64 rounded-full bg-white/70 blur-3xl" />
          <div className="relative z-10 max-w-2xl"><p className="text-[8px] font-black tracking-[.24em] text-[#a71925]">MAKE A BETTER CHOICE</p><h2 className="mt-2 text-xl font-black sm:text-2xl">قبل از انتخاب، مقایسه کن.</h2><p className="mt-2 text-[11px] leading-7 text-[#6f7781] sm:text-xs">دو یا چند مدل را کنار هم قرار بده و تفاوت مشخصات فنی را راحت‌تر ببین.</p><Link href="/compare" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#171b22] px-4 py-3 text-[10px] font-bold text-white transition hover:bg-[#303843]">رفتن به ابزار مقایسه <ArrowLeft size={13} /></Link></div>
          {gamingImage && <Image src={gamingImage.src} alt={gamingImage.alt} width={320} height={240} unoptimized className="absolute bottom-0 left-2 hidden h-[90%] w-[30%] object-contain object-bottom opacity-80 sm:block" />}
        </div>
      </section>

      <footer className="bg-[#111821] text-white">
        <div className="mx-auto grid max-w-[1480px] gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.2fr_.8fr_.8fr] lg:px-9">
          <div><Link href="/" className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#a71925]"><Zap size={20} fill="currentColor" /></span><strong className="text-lg font-black tracking-[.12em]">DRAGON STORE</strong></Link><p className="mt-3 max-w-sm text-[11px] leading-7 text-white/55">فروشگاه تخصصی کالای دیجیتال؛ برای انتخاب، مقایسه و پیگیری سفارش در یک مسیر منظم.</p></div>
          <div><h3 className="text-xs font-black">فروشگاه</h3><div className="mt-4 grid gap-3 text-[11px] text-white/55"><Link href="/products" className="hover:text-white">همه محصولات</Link><Link href="#categories" className="hover:text-white">دسته‌بندی‌ها</Link><Link href="/compare" className="hover:text-white">مقایسه محصولات</Link></div></div>
          <div><h3 className="text-xs font-black">حساب و پشتیبانی</h3><div className="mt-4 grid gap-3 text-[11px] text-white/55"><Link href="/account" className="hover:text-white">حساب کاربری</Link><Link href="/cart" className="hover:text-white">سبد خرید</Link><Link href="/account/support" className="hover:text-white">درخواست پشتیبانی</Link><Link href="/owner" className="hover:text-white">ورود مدیر فروشگاه</Link></div></div>
        </div>
        <div className="border-t border-white/10 px-5 py-3 text-center text-[9px] text-white/40">© {new Date().getFullYear()} DRAGON STORE · All rights reserved</div>
      </footer>
    </main>
  );
}
