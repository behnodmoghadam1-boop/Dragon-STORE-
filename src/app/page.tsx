import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, ArrowUpLeft, BadgeCheck, Cpu, Flame, Gamepad2, Headphones,
  Laptop, Monitor, PackageOpen, Search, ShieldCheck, ShoppingBag,
  Smartphone, Sparkles, UserRound, Watch
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type Category = { id: string; name: string; slug: string; description: string | null };
type Product = { id: string; name: string; slug: string; summary: string | null; category_id: string | null };
type Variant = { product_id: string; price_toman: number | string; stock_quantity: number; price_source_url: string | null; price_checked_at: string | null };
type ProductImage = { product_id: string; storage_path: string; is_primary: boolean; sort_order: number };

const categoryVisuals: Record<string, { icon: typeof Smartphone; caption: string; tone: string }> = {
  "mobile-phones": { icon: Smartphone, caption: "iPhone · Samsung · Xiaomi", tone: "rose" },
  "gaming-consoles": { icon: Gamepad2, caption: "PlayStation · Xbox", tone: "violet" },
  "computer-components": { icon: Cpu, caption: "CPU · GPU · RAM", tone: "blue" },
  "laptops": { icon: Laptop, caption: "Gaming · Business · Creator", tone: "slate" },
  "accessories": { icon: Headphones, caption: "Audio · Charging · Power", tone: "amber" },
  "digital-goods": { icon: Monitor, caption: "Smart devices", tone: "cyan" },
  "phone-cases": { icon: ShieldCheck, caption: "Cases & Covers", tone: "orange" },
  "screen-protectors": { icon: Watch, caption: "Glass & Protection", tone: "emerald" },
};
const money = (value: number) => value.toLocaleString("fa-IR");

export default async function HomePage() {
  let categories: Category[] = [];
  let products: Product[] = [];
  let variants: Variant[] = [];
  let images: ProductImage[] = [];
  let getImageUrl: ((path: string) => string) | null = null;

  try {
    const supabase = await createClient();
    const [categoryResult, productResult] = await Promise.all([
      supabase.from("categories").select("id,name,slug,description").eq("is_active", true).is("parent_id", null).order("sort_order").limit(8),
      supabase.from("products").select("id,name,slug,summary,category_id").eq("status", "active").order("created_at", { ascending: false }).limit(8),
    ]);
    categories = categoryResult.data ?? [];
    products = productResult.data ?? [];
    const ids = products.map((product) => product.id);
    if (ids.length) {
      const [variantResult, imageResult] = await Promise.all([
        supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url,price_checked_at").in("product_id", ids).eq("is_active", true).order("price_toman"),
        supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id", ids).order("is_primary", { ascending: false }).order("sort_order"),
      ]);
      variants = variantResult.data ?? [];
      images = imageResult.data ?? [];
      getImageUrl = (path) => supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
  } catch {
    // Keep the storefront navigable while project settings are being completed.
  }

  const variantsByProduct = new Map<string, Variant[]>();
  for (const variant of variants) {
    const rows = variantsByProduct.get(variant.product_id) ?? [];
    rows.push(variant);
    variantsByProduct.set(variant.product_id, rows);
  }
  const imageByProduct = new Map<string, ProductImage>();
  for (const image of images) if (!imageByProduct.has(image.product_id)) imageByProduct.set(image.product_id, image);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f6f4] text-[#11151b]">
      <div className="bg-[#101318] px-4 py-2 text-center text-[10px] font-medium text-white/75 sm:text-xs">
        DRAGON STORE <span className="mx-2 text-[#ee626a]">✦</span> دنیای تکنولوژی، یک انتخاب هوشمندانه
      </div>

      <header className="sticky top-0 z-40 border-b border-black/[.06] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="صفحه اصلی DRAGON STORE">
            <span className="grid size-10 place-items-center rounded-xl bg-[#a71925] text-white shadow-md shadow-red-950/15"><Flame size={22} /></span>
            <span className="leading-none"><strong className="block text-[16px] font-black tracking-[.1em]">DRAGON</strong><span className="mt-1.5 block text-[9px] font-bold tracking-[.34em] text-[#a71925]">STORE</span></span>
          </Link>

          <form action="/products" method="get" className="order-3 flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#e9e9e6] bg-[#f6f6f4] px-3 text-[#7b838d] sm:order-none sm:mx-2 lg:mx-7">
            <Search size={17} />
            <input name="q" placeholder="جست‌وجوی گوشی، لپ‌تاپ، کنسول و قطعات..." className="w-full bg-transparent text-xs text-[#151a21] outline-none placeholder:text-[#9aa0a8] sm:text-sm" />
          </form>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link href="/owner" className="hidden items-center gap-1.5 rounded-xl border border-[#e9e9e6] px-3 py-2.5 text-[11px] font-bold text-[#3d4650] transition hover:border-red-200 hover:text-[#a71925] md:inline-flex">
              <ShieldCheck size={15} /> پنل مدیریت
            </Link>
            <Link href="/account" aria-label="حساب کاربری" className="grid size-10 place-items-center rounded-xl border border-[#e9e9e6] text-[#343c46] transition hover:border-red-200 hover:text-[#a71925]"><UserRound size={18} /></Link>
            <Link href="/cart" aria-label="سبد خرید" className="grid size-10 place-items-center rounded-xl bg-[#a71925] text-white transition hover:bg-[#87131d]"><ShoppingBag size={18} /></Link>
          </div>
        </div>

        <nav className="border-t border-black/[.045]">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-2.5 text-[11px] font-semibold text-[#626a73] [scrollbar-width:none] sm:px-6 lg:gap-5 lg:px-8">
            <Link href="/products" className="shrink-0 rounded-lg bg-[#f8ecea] px-3 py-2 font-extrabold text-[#a71925]">همه محصولات</Link>
            {categories.map((category) => <Link key={category.id} href={"/category/" + category.slug} className="shrink-0 rounded-lg px-2.5 py-2 transition hover:bg-[#f5f4f1] hover:text-[#a71925]">{category.name}</Link>)}
            <Link href="/compare" className="shrink-0 px-2 py-2 transition hover:text-[#a71925]">مقایسه محصولات</Link>
          </div>
        </nav>
      </header>

      <section className="relative isolate overflow-hidden bg-[#0b1119] text-white">
        <div aria-hidden="true" className="absolute inset-0 opacity-[.14] [background-image:linear-gradient(rgba(255,255,255,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.1)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div aria-hidden="true" className="absolute -right-36 -top-44 size-[30rem] rounded-full bg-[#a71925]/30 blur-[100px]" />
        <div aria-hidden="true" className="absolute -bottom-48 left-[18%] size-[25rem] rounded-full bg-[#23547c]/25 blur-[100px]" />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-5 px-5 py-9 sm:px-8 md:grid-cols-[1fr_.92fr] md:gap-8 md:py-12 lg:px-12 lg:py-14">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-2 text-[10px] font-semibold text-white/75">
              <Sparkles size={13} className="text-[#ff9999]" /> تجربه خرید تکنولوژی با استانداردی تازه
            </div>
            <p className="mt-5 text-[10px] font-bold tracking-[.34em] text-[#ff9298]">DISCOVER YOUR NEXT TECH</p>
            <h1 className="mt-3 max-w-2xl text-[2rem] font-black leading-[1.5] tracking-tight sm:text-4xl lg:text-[3.55rem]">
              انتخابت را
              <span className="block bg-gradient-to-l from-[#ffaaa9] via-[#f46b72] to-[#cf3544] bg-clip-text text-transparent">یک سطح بالاتر ببر.</span>
            </h1>
            <p className="mt-4 max-w-xl text-xs leading-7 text-white/65 sm:text-sm sm:leading-8">
              موبایل، کنسول، لپ‌تاپ و قطعات حرفه‌ای؛ مدل‌ها را کنار هم ببین، مشخصات را مقایسه کن و با اطلاعات روشن انتخاب کن.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-[#b41f2c] px-5 py-3.5 text-xs font-extrabold text-white shadow-xl shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-[#ca2c39]">
                مشاهده همه محصولات <ArrowLeft size={15} />
              </Link>
              <Link href="#categories" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[.04] px-5 py-3.5 text-xs font-bold text-white/85 transition hover:bg-white/10">
                انتخاب دسته‌بندی <ArrowUpLeft size={15} />
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[10px] text-white/55 sm:text-xs">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck size={14} className="text-[#ff9298]" /> مشخصات فنی</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-[#ff9298]" /> قیمت مرجع شفاف</span>
              <span className="inline-flex items-center gap-1.5"><Cpu size={14} className="text-[#ff9298]" /> مقایسه تخصصی</span>
            </div>
          </div>

          <div className="relative mx-auto grid min-h-[245px] w-full max-w-[590px] grid-cols-[1.04fr_.96fr] gap-3 sm:min-h-[300px] md:min-h-[330px]">
            <div className="relative flex items-center justify-center overflow-hidden rounded-[1.8rem] border border-white/10 bg-gradient-to-br from-[#28313c] via-[#17212d] to-[#0e151e] p-4 shadow-2xl">
              <div aria-hidden="true" className="absolute -right-12 -top-10 size-44 rounded-full bg-[#e14a58]/20 blur-3xl" />
              <div className="relative w-[68%] max-w-[190px] rounded-[2rem] border-[5px] border-[#697581] bg-[#111821] p-2 shadow-[0_25px_70px_rgba(0,0,0,.5)] rotate-[-6deg]">
                <div className="relative grid aspect-[9/17] place-items-center overflow-hidden rounded-[1.4rem] border border-white/10 bg-gradient-to-br from-[#a7b2c2] via-[#45566b] to-[#151e29]">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_35%,rgba(255,255,255,.45),transparent_30%)]" />
                  <div className="relative grid size-16 place-items-center rounded-[1.3rem] border border-white/25 bg-white/10 text-white shadow-xl backdrop-blur-sm sm:size-20"><Smartphone size={40} strokeWidth={1.1} /></div>
                  <span className="absolute bottom-4 text-[8px] font-bold tracking-[.25em] text-white/75">MOBILE / PREMIUM</span>
                </div>
              </div>
              <div className="absolute bottom-4 right-4 rounded-xl border border-white/10 bg-black/25 px-3 py-2 backdrop-blur"><b className="block text-[10px]">موبایل‌های روز</b><span className="mt-1 block text-[8px] text-white/45">APPLE · SAMSUNG</span></div>
            </div>

            <div className="grid grid-rows-2 gap-3">
              <div className="relative flex items-center justify-center overflow-hidden rounded-[1.8rem] border border-white/10 bg-gradient-to-br from-[#343143] to-[#151725]">
                <div aria-hidden="true" className="absolute -left-8 -top-8 size-32 rounded-full bg-violet-400/20 blur-3xl" />
                <div className="relative grid size-20 place-items-center rounded-[1.6rem] border border-white/15 bg-white/[.07] text-[#d9c7ff] shadow-xl backdrop-blur sm:size-24"><Gamepad2 size={48} strokeWidth={1.15} /></div>
                <span className="absolute bottom-3 text-[8px] font-bold tracking-[.22em] text-white/65">GAMING WORLD</span>
              </div>
              <div className="relative flex items-center justify-center overflow-hidden rounded-[1.8rem] border border-white/10 bg-gradient-to-br from-[#293d49] to-[#111d27]">
                <div aria-hidden="true" className="absolute -right-8 -bottom-8 size-32 rounded-full bg-sky-400/20 blur-3xl" />
                <div className="relative grid size-20 place-items-center rounded-[1.6rem] border border-white/15 bg-white/[.07] text-[#a9e3f7] shadow-xl backdrop-blur sm:size-24"><Cpu size={48} strokeWidth={1.15} /></div>
                <span className="absolute bottom-3 text-[8px] font-bold tracking-[.22em] text-white/65">PC COMPONENTS</span>
              </div>
            </div>
            <div className="absolute -bottom-3 left-[37%] rounded-full border border-white/15 bg-[#111b27]/95 px-4 py-2 text-[9px] font-black tracking-[.2em] text-white/75 shadow-xl backdrop-blur">DRAGON / SELECTED TECH</div>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-[1440px] scroll-mt-32 px-4 pb-10 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-black tracking-[.3em] text-[#a71925]">SHOP BY CATEGORY</p>
            <h2 className="mt-2 text-xl font-black sm:text-2xl">از کجا شروع کنیم؟</h2>
            <p className="mt-1.5 text-[11px] text-[#818891] sm:text-xs">دسته موردنظرت را مستقیم انتخاب کن.</p>
          </div>
          <Link href="/products" className="mb-1 inline-flex shrink-0 items-center gap-1.5 text-[10px] font-extrabold text-[#a71925] sm:text-xs">همه کالاها <ArrowLeft size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((category, index) => {
            const visual = categoryVisuals[category.slug] ?? { icon: PackageOpen, caption: "مشاهده محصولات", tone: "slate" };
            const Icon = visual.icon;
            const toneClass: Record<string, string> = {
              rose: "bg-[#fff0ef] text-[#b32635]",
              violet: "bg-[#f1edff] text-[#7252b5]",
              blue: "bg-[#edf3ff] text-[#446ca7]",
              slate: "bg-[#eef0f2] text-[#4c5968]",
              amber: "bg-[#fff5e7] text-[#aa7130]",
              cyan: "bg-[#eaf7fa] text-[#398091]",
              orange: "bg-[#fff0e8] text-[#b56538]",
              emerald: "bg-[#eaf6ef] text-[#3f8761]",
            };
            return (
              <Link key={category.id} href={"/category/" + category.slug} className="group relative flex min-h-[122px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#e9e8e4] bg-white px-2 py-4 text-center shadow-[0_4px_16px_rgba(20,25,32,.025)] transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_14px_30px_rgba(20,25,32,.07)]">
                <span className={"grid size-12 place-items-center rounded-2xl transition duration-300 group-hover:scale-105 " + toneClass[visual.tone]}><Icon size={24} strokeWidth={1.8} /></span>
                <b className="mt-3 text-[11px] font-extrabold text-[#252c34] sm:text-xs">{category.name}</b>
                <span className="mt-1 line-clamp-1 text-[8px] text-[#969ca3]">{visual.caption}</span>
                <span className="absolute left-2 top-2 text-[8px] font-bold text-[#c5c8cb]">0{index + 1}</span>
              </Link>
            );
          })}
          {!categories.length && <Link href="/products" className="col-span-2 rounded-2xl border border-dashed border-black/15 bg-white p-8 text-sm text-[#6e7680]">مشاهده کاتالوگ محصولات <ArrowLeft className="mr-2 inline" size={15} /></Link>}
        </div>
      </section>

      <section id="featured" className="scroll-mt-32 border-y border-[#ecebe7] bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-black tracking-[.3em] text-[#a71925]">THE DRAGON SELECTION</p>
              <h2 className="mt-2 text-xl font-black sm:text-2xl">محصولات برای کشف‌کردن</h2>
              <p className="mt-1.5 text-[11px] text-[#818891] sm:text-xs">قیمت‌های مرجع و مشخصات مدل‌ها را یک‌جا ببین.</p>
            </div>
            <Link href="/products" className="inline-flex items-center gap-2 rounded-xl border border-[#e8e7e3] px-4 py-2.5 text-[10px] font-extrabold text-[#424b55] transition hover:border-red-200 hover:text-[#a71925]">ورود به کاتالوگ <ArrowLeft size={14} /></Link>
          </div>

          {products.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product, index) => {
                const rows = variantsByProduct.get(product.id) ?? [];
                const variant = rows[0];
                const image = imageByProduct.get(product.id);
                const src = image && getImageUrl ? getImageUrl(image.storage_path) : null;
                const available = rows.some((row) => row.stock_quantity > 0);
                const PlaceholderIcon = index % 4 === 0 ? Smartphone : index % 4 === 1 ? Cpu : index % 4 === 2 ? Laptop : Gamepad2;
                return (
                  <Link key={product.id} href={"/products/" + product.slug} className="group overflow-hidden rounded-2xl border border-[#eae9e5] bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_18px_40px_rgba(20,25,32,.08)]">
                    <div className="relative grid aspect-[1.2/1] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#f3edeb_0,#f8f7f4_50%,#eeece7_100%)]">
                      <span className={"absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[9px] font-bold backdrop-blur " + (available ? "border-emerald-200 bg-emerald-50/90 text-emerald-800" : "border-white/80 bg-white/85 text-[#686f78]")}>{available ? "موجود" : "فعلاً ناموجود"}</span>
                      {src ? <Image src={src} alt={product.name} width={480} height={480} className="h-full w-full object-contain p-7 transition duration-500 group-hover:scale-105" /> :
                        <div className="relative grid size-36 place-items-center rounded-[2rem] border border-white/90 bg-gradient-to-br from-white to-[#e9e2dd] text-[#a53a45] shadow-[0_18px_35px_rgba(70,40,40,.1)] transition duration-500 group-hover:scale-105">
                          <div className="absolute inset-3 rounded-[1.55rem] border border-[#a71925]/10" />
                          <PlaceholderIcon size={58} strokeWidth={1.1} />
                          <span className="absolute bottom-3 text-[7px] font-black tracking-[.25em] text-[#9c3540]/60">PRODUCT IMAGE</span>
                        </div>}
                    </div>
                    <div className="p-4">
                      <p className="text-[8px] font-bold tracking-[.2em] text-[#a71925]">DRAGON / PRODUCT</p>
                      <h3 className="mt-2 min-h-11 text-xs font-extrabold leading-6 text-[#202832]">{product.name}</h3>
                      {product.summary && <p className="mt-1 line-clamp-2 min-h-9 text-[10px] leading-5 text-[#8a9098]">{product.summary}</p>}
                      <div className="mt-3 flex items-end justify-between gap-2 border-t border-[#efeee9] pt-3">
                        <div>{variant ? <>
                          <span className="block text-[9px] text-[#9298a0]">{variant.price_source_url ? "قیمت مرجع بازار" : "قیمت فروش"}</span>
                          <strong className="mt-1 block text-sm font-black tabular-nums text-[#141b23]">{money(Number(variant.price_toman))}<span className="mr-1 text-[9px] font-medium text-[#7b838d]">تومان</span></strong>
                        </> : <span className="text-[10px] text-[#9298a0]">قیمت اعلام نشده</span>}</div>
                        <span className="grid size-8 place-items-center rounded-full bg-[#f8ecea] text-[#a71925] transition group-hover:bg-[#a71925] group-hover:text-white"><ArrowLeft size={14} /></span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-black/15 bg-[#fbfaf7] p-10 text-center">
              <PackageOpen className="mx-auto text-[#9aa0a8]" size={34} />
              <p className="mt-4 text-sm font-bold">کاتالوگ در حال آماده‌سازی است</p>
              <p className="mt-2 text-xs text-[#858c95]">به‌زودی محصولات فروشگاه در این بخش نمایش داده می‌شوند.</p>
            </div>
          )}
          <p className="mt-5 rounded-xl bg-[#f8f6f2] px-4 py-3 text-[10px] leading-6 text-[#777f88]">
            قیمت‌های دارای منبع با عنوان «قیمت مرجع بازار» صرفاً برای مقایسه هستند و قیمت یا موجودی قطعی فروشگاه محسوب نمی‌شوند.
          </p>
        </div>
      </section>

      <footer className="bg-[#111821] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.2fr_.8fr_.8fr] lg:px-10">
          <div>
            <Link href="/" className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#a71925]"><Flame size={21} /></span><strong className="text-lg font-black tracking-[.12em]">DRAGON STORE</strong></Link>
            <p className="mt-4 max-w-sm text-[11px] leading-7 text-white/55">فروشگاه تخصصی موبایل، کنسول بازی، لپ‌تاپ، قطعات کامپیوتر و لوازم جانبی.</p>
          </div>
          <div><h3 className="text-xs font-black">خرید</h3><div className="mt-4 grid gap-3 text-[11px] text-white/55">
            <Link href="/products" className="hover:text-white">همه محصولات</Link><Link href="#categories" className="hover:text-white">دسته‌بندی‌ها</Link><Link href="/compare" className="hover:text-white">مقایسه محصولات</Link>
          </div></div>
          <div><h3 className="text-xs font-black">حساب و مدیریت</h3><div className="mt-4 grid gap-3 text-[11px] text-white/55">
            <Link href="/account" className="hover:text-white">حساب کاربری</Link><Link href="/cart" className="hover:text-white">سبد خرید</Link><Link href="/owner" className="hover:text-white">ورود به پنل مدیریت</Link>
          </div></div>
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-center text-[9px] text-white/40">© {new Date().getFullYear()} DRAGON STORE — تمامی حقوق محفوظ است.</div>
      </footer>
    </main>
  );
}