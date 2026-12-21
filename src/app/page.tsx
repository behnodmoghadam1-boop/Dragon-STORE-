import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Cable, Cpu, Flame, Gamepad2, Headphones, Laptop, Monitor, PackageOpen, Search, ShieldCheck, ShoppingBag, Smartphone, UserRound, Watch } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductFallbackImage } from "@/lib/product-fallback-images";

type Category = { id: string; name: string; slug: string };
type Brand = { id: string; name: string; slug: string };
type Product = { id: string; name: string; slug: string; summary: string | null; brand_id: string | null };
type Variant = { product_id: string; price_toman: number | string; stock_quantity: number; price_source_url: string | null };
type ProductImage = { product_id: string; storage_path: string; is_primary: boolean; sort_order: number };

const featuredOrder = [
  "apple-iphone-17-256", "samsung-galaxy-a17-4g-128-4",
  "playstation-5-slim-digital-cfi21", "gigabyte-rtx-5070-windforce-oc-sff-12gb",
  "samsung-galaxy-a36-5g-128-8", "samsung-galaxy-a57-128-8",
  "asus-tuf-gaming-f16-fx608jmr-rtx5060", "lenovo-v15-g5-i3-1315u",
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
      supabase.from("brands").select("id,name,slug").eq("is_active", true).in("slug", ["apple","samsung","xiaomi","asus","playstation"]),
      supabase.from("products").select("id,name,slug,summary,brand_id").eq("status", "active").order("created_at", { ascending: false }).limit(100),
    ]);
    categories = categoryResult.data ?? [];
    brands = brandResult.data ?? [];
    products = productResult.data ?? [];
    const ranks = new Map(featuredOrder.map((slug, index) => [slug, index] as const));
    products.sort((a,b) => (ranks.get(a.slug) ?? 100) - (ranks.get(b.slug) ?? 100));
    products = products.slice(0,8);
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
    // The catalog remains navigable if project settings are temporarily unavailable.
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

  return (
    <main dir="rtl" className="min-h-screen bg-[#f7f7f5] text-[#171a20]">
      <div className="bg-[#171b22] px-4 py-2 text-center text-[10px] font-medium text-white/75 sm:text-[11px]">قبل از خرید، مدل‌ها و قیمت‌های مرجع را کنار هم بررسی کن.</div>
      <header className="sticky top-0 z-40 border-b border-[#e9e8e4] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="صفحه اصلی DRAGON STORE">
            <span className="grid size-10 place-items-center rounded-xl bg-[#a71925] text-white"><Flame size={22} /></span>
            <span className="leading-none"><strong className="block text-[16px] font-black tracking-[.1em]">DRAGON</strong><span className="mt-1.5 block text-[9px] font-bold tracking-[.34em] text-[#a71925]">STORE</span></span>
          </Link>
          <form action="/products" method="get" className="order-3 flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#e8e7e2] bg-[#f7f7f4] px-3 text-[#7b838d] sm:order-none sm:mx-2 lg:mx-7">
            <Search size={17} /><input name="q" placeholder="دنبال چه مدلی هستی؟" className="w-full bg-transparent text-xs text-[#151a21] outline-none placeholder:text-[#9aa0a8] sm:text-sm" />
          </form>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link href="/owner" className="hidden items-center gap-1.5 rounded-xl border border-[#e8e7e2] px-3 py-2.5 text-[11px] font-bold text-[#3d4650] transition hover:border-red-200 hover:text-[#a71925] md:inline-flex"><ShieldCheck size={15} /> پنل مدیریت</Link>
            <Link href="/account" aria-label="حساب کاربری" className="grid size-10 place-items-center rounded-xl border border-[#e8e7e2] text-[#343c46] hover:border-red-200 hover:text-[#a71925]"><UserRound size={18} /></Link>
            <Link href="/cart" aria-label="سبد خرید" className="grid size-10 place-items-center rounded-xl bg-[#a71925] text-white hover:bg-[#87131d]"><ShoppingBag size={18} /></Link>
          </div>
        </div>
        <nav className="border-t border-[#f0efec]">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-2 text-[11px] font-semibold text-[#626a73] [scrollbar-width:none] sm:px-6 lg:gap-4 lg:px-8">
            <Link href="/products" className="shrink-0 rounded-lg bg-[#fbefed] px-3 py-2 font-extrabold text-[#a71925]">همه محصولات</Link>
            {categories.map((category) => <Link key={category.id} href={"/category/" + category.slug} className="shrink-0 px-2.5 py-2 transition hover:text-[#a71925]">{categoryVisuals[category.slug]?.label ?? category.name}</Link>)}
            <Link href="/compare" className="shrink-0 px-2 py-2 hover:text-[#a71925]">مقایسه</Link>
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-10">
        <section className="grid gap-3 lg:grid-cols-[1.08fr_.92fr]">
          <div className="relative isolate flex min-h-[230px] overflow-hidden rounded-[1.6rem] bg-[#111821] px-6 py-7 text-white sm:min-h-[270px] sm:px-9 sm:py-9">
            <div aria-hidden="true" className="absolute -left-20 -top-20 size-72 rounded-full bg-[#a71925]/25 blur-[90px]" />
            <div aria-hidden="true" className="absolute inset-0 opacity-[.07] [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [background-size:38px_38px]" />
            <div className="relative z-10 flex max-w-[65%] flex-col justify-center">
              <span className="text-[9px] font-bold tracking-[.28em] text-[#f1a4a7]">DRAGON STORE</span>
              <h1 className="mt-3 text-2xl font-black leading-[1.5] sm:text-3xl lg:text-[2.4rem]">دنبال مدل خاصی هستی؟</h1>
              <p className="mt-3 max-w-md text-[11px] leading-7 text-white/65 sm:text-xs sm:leading-8">گوشی، کنسول، لپ‌تاپ و قطعات کامپیوتر را ببین؛ مشخصات و قیمت مرجع هر مدل را کنار هم بررسی کن.</p>
              <Link href="/products" className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-[#b01f2b] px-4 py-3 text-[11px] font-extrabold text-white transition hover:bg-[#c02a37]">رفتن به کاتالوگ <ArrowLeft size={14} /></Link>
            </div>
            <div className="absolute left-[-3%] top-1/2 h-[118%] w-[45%] -translate-y-1/2">
              <Image src="https://img-prd-pim.poorvika.com/cdn-cgi/image/width%3D500%2Cheight%3D500%2Cquality%3D75/product/Apple-iphone-17-lavender-256gb-Front-Back-View.png" alt="iPhone 17" width={420} height={420} unoptimized className="h-full w-full object-contain drop-shadow-[0_25px_40px_rgba(0,0,0,.4)]" />
            </div>
            <span className="absolute bottom-4 left-5 text-[8px] font-bold tracking-[.2em] text-white/35">APPLE · SAMSUNG · GAMING · PC</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(["apple", "samsung"] as const).map((slug) => {
              const brand = brandBySlug.get(slug);
              if (!brand) return null;
              const p = slug === "apple"
                ? { kicker: "APPLE", title: "دنیای iPhone", copy: "مدل‌های آیفون را ببین و مقایسه کن.", word: "Apple", product: "apple-iphone-17-256", theme: "from-[#f6f6f4] via-white to-[#e9e9e6] text-[#191b1e]" }
                : { kicker: "SAMSUNG", title: "خانواده Galaxy", copy: "از سری A تا مدل‌های بالاتر سامسونگ.", word: "SAMSUNG", product: "samsung-galaxy-a17-4g-128-4", theme: "from-[#eaf0f8] via-white to-[#dbe5f1] text-[#132c50]" };
              const image = getProductFallbackImage(p.product);
              return (
                <Link key={slug} href={"/products?brand=" + brand.id} className={"group relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-[1.6rem] border border-[#e9e8e4] bg-gradient-to-br p-4 sm:min-h-[270px] sm:p-5 " + p.theme}>
                  <div className="relative z-10"><span className="text-[8px] font-black tracking-[.22em] opacity-55">{p.kicker}</span><h2 className="mt-2 text-lg font-black sm:text-xl">{p.title}</h2><p className="mt-2 max-w-[190px] text-[10px] leading-6 opacity-65">{p.copy}</p></div>
                  <span className="relative z-10 inline-flex items-center gap-1.5 text-[10px] font-extrabold">دیدن محصولات <ArrowLeft size={13} /></span>
                  {image && <Image src={image.src} alt={image.alt} width={280} height={280} unoptimized className="absolute bottom-0 left-0 h-[66%] w-[82%] object-contain object-bottom opacity-95 transition duration-500 group-hover:scale-105" />}
                  <span className="pointer-events-none absolute bottom-3 right-4 text-[24px] font-black tracking-tight opacity-[.06] sm:text-[32px]">{p.word}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="categories" className="mt-7 scroll-mt-32">
          <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-sm font-black sm:text-base">دسته‌بندی‌ها</h2><Link href="/products" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#a71925]">همه دسته‌ها <ArrowLeft size={13} /></Link></div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-4 md:grid-cols-8">
            {categories.map((category) => {
              const visual = categoryVisuals[category.slug] ?? { icon: PackageOpen, label: category.name };
              const Icon = visual.icon;
              return <Link key={category.id} href={"/category/" + category.slug} className="group flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#e9e8e4] bg-white px-2 py-3 text-center transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-[0_8px_24px_rgba(20,25,32,.06)]"><Icon size={22} strokeWidth={1.7} className="text-[#9c3540] transition group-hover:scale-110" /><span className="text-[9px] font-bold text-[#353d46] sm:text-[10px]">{visual.label}</span></Link>;
            })}
          </div>
        </section>
      </div>

      <section id="featured" className="mt-8 border-y border-[#ecebe7] bg-white py-8 sm:py-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[9px] font-black tracking-[.25em] text-[#a71925]">FROM THE CATALOG</p><h2 className="mt-2 text-lg font-black sm:text-xl">چند مدل برای شروع</h2><p className="mt-1 text-[10px] text-[#818891] sm:text-xs">مشخصات، قیمت مرجع و وضعیت موجودی هر کالا را در صفحه خودش ببین.</p></div>
            <Link href="/products" className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-[#a71925]">دیدن همه محصولات <ArrowLeft size={13} /></Link>
          </div>
          {products.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product, index) => {
                const rows = variantsByProduct.get(product.id) ?? [];
                const variant = rows[0];
                const databaseImage = imageByProduct.get(product.id);
                const databaseSrc = databaseImage && getImageUrl ? getImageUrl(databaseImage.storage_path) : null;
                const fallback = getProductFallbackImage(product.slug);
                const src = databaseSrc || fallback?.src || null;
                const available = rows.some((row) => row.stock_quantity > 0);
                const Icon = index % 4 === 0 ? Smartphone : index % 4 === 1 ? Cpu : index % 4 === 2 ? Laptop : Gamepad2;
                return (
                  <Link key={product.id} href={"/products/" + product.slug} className="group overflow-hidden rounded-2xl border border-[#eae9e5] bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_18px_40px_rgba(20,25,32,.08)]">
                    <div className="relative grid aspect-[1.12/1] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#f3edeb_0,#f8f7f4_50%,#eeece7_100%)]">
                      <span className={"absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[9px] font-bold " + (available ? "border-emerald-200 bg-emerald-50/90 text-emerald-800" : "border-white/80 bg-white/90 text-[#686f78]")}>{available ? "موجود" : "ناموجود"}</span>
                      {src ? <Image src={src} alt={fallback?.alt || product.name} width={480} height={480} unoptimized={!databaseSrc} className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105" /> : <div className="relative grid size-32 place-items-center rounded-[2rem] border border-white/90 bg-gradient-to-br from-white to-[#e9e2dd] text-[#a53a45]"><Icon size={54} strokeWidth={1.1} /><span className="absolute bottom-3 text-[8px] font-bold text-[#858c95]">تصویر به‌زودی</span></div>}
                    </div>
                    <div className="p-4"><p className="text-[8px] font-bold tracking-[.15em] text-[#a71925]">DRAGON STORE</p><h3 className="mt-2 min-h-11 text-xs font-extrabold leading-6 text-[#202832]">{product.name}</h3>{product.summary && <p className="mt-1 line-clamp-2 min-h-9 text-[10px] leading-5 text-[#8a9098]">{product.summary}</p>}<div className="mt-3 flex items-end justify-between gap-2 border-t border-[#efeee9] pt-3"><div>{variant ? <><span className="block text-[9px] text-[#9298a0]">{variant.price_source_url ? "قیمت مرجع بازار" : "قیمت فروش"}</span><strong className="mt-1 block text-sm font-black tabular-nums text-[#141b23]">{money(Number(variant.price_toman))}<span className="mr-1 text-[9px] font-medium text-[#7b838d]">تومان</span></strong></> : <span className="text-[10px] text-[#9298a0]">قیمت اعلام نشده</span>}</div><span className="grid size-8 place-items-center rounded-full bg-[#f8ecea] text-[#a71925] transition group-hover:bg-[#a71925] group-hover:text-white"><ArrowLeft size={14} /></span></div></div>
                  </Link>
                );
              })}
            </div>
          ) : <div className="rounded-2xl bg-[#f8f6f2] p-10 text-center text-sm text-[#747c85]"><PackageOpen className="mx-auto mb-3" />محصولی برای نمایش وجود ندارد.</div>}
          <p className="mt-5 rounded-xl bg-[#f8f6f2] px-4 py-3 text-[10px] leading-6 text-[#777f88]">قیمت‌های دارای منبع، برای مقایسه و اطلاع‌رسانی هستند و قیمت فروش یا موجودی قطعی فروشگاه محسوب نمی‌شوند.</p>
        </div>
      </section>

      <footer className="bg-[#111821] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-9 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.2fr_.8fr_.8fr] lg:px-10">
          <div><Link href="/" className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#a71925]"><Flame size={21} /></span><strong className="text-lg font-black tracking-[.12em]">DRAGON STORE</strong></Link><p className="mt-3 max-w-sm text-[11px] leading-7 text-white/55">موبایل، کنسول، لپ‌تاپ و قطعات کامپیوتر؛ مشخصات و قیمت مرجع را قبل از انتخاب بررسی کن.</p></div>
          <div><h3 className="text-xs font-black">خرید</h3><div className="mt-4 grid gap-3 text-[11px] text-white/55"><Link href="/products" className="hover:text-white">همه محصولات</Link><Link href="#categories" className="hover:text-white">دسته‌بندی‌ها</Link><Link href="/compare" className="hover:text-white">مقایسه محصولات</Link></div></div>
          <div><h3 className="text-xs font-black">حساب و مدیریت</h3><div className="mt-4 grid gap-3 text-[11px] text-white/55"><Link href="/account" className="hover:text-white">حساب کاربری</Link><Link href="/cart" className="hover:text-white">سبد خرید</Link><Link href="/owner" className="hover:text-white">ورود به پنل مدیریت</Link></div></div>
        </div>
        <div className="border-t border-white/10 px-5 py-3 text-center text-[9px] text-white/40">© {new Date().getFullYear()} DRAGON STORE</div>
      </footer>
    </main>
  );
}