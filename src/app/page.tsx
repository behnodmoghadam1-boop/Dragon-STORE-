import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, ArrowUpLeft, BadgeCheck, Cpu, Flame, Gamepad2, Headphones,
  Laptop, Layers3, Monitor, PackageOpen, Search, ShieldCheck, ShoppingBag,
  Smartphone, Sparkles, Truck, UserRound
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type Category = { id: string; name: string; slug: string; description: string | null };
type Product = { id: string; name: string; slug: string; summary: string | null; category_id: string | null };
type Variant = { product_id: string; price_toman: number | string; stock_quantity: number; price_source_url: string | null; price_checked_at: string | null };
type ProductImage = { product_id: string; storage_path: string; is_primary: boolean; sort_order: number };

const categoryIcons = [Smartphone, Gamepad2, Cpu, Laptop, Monitor, Headphones, Layers3, PackageOpen];
const money = (value: number) => value.toLocaleString("fa-IR");

export default async function HomePage() {
  let categories: Category[] = [];
  let products: Product[] = [];
  let variants: Variant[] = [];
  let images: ProductImage[] = [];
  let productsTotal = 0;
  let categoriesTotal = 0;
  let getImageUrl: ((path: string) => string) | null = null;

  try {
    const supabase = await createClient();
    const [categoryResult, productResult, productCount, categoryCount] = await Promise.all([
      supabase.from("categories").select("id,name,slug,description").eq("is_active", true).is("parent_id", null).order("sort_order").limit(8),
      supabase.from("products").select("id,name,slug,summary,category_id").eq("status", "active").order("created_at", { ascending: false }).limit(8),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("categories").select("id", { count: "exact", head: true }).eq("is_active", true),
    ]);
    categories = categoryResult.data ?? [];
    products = productResult.data ?? [];
    productsTotal = productCount.count ?? products.length;
    categoriesTotal = categoryCount.count ?? categories.length;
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
    <main className="min-h-screen overflow-hidden bg-[#f5f4f0] text-[#11151b]">
      <div className="bg-[#090d13] px-4 py-2.5 text-center text-[11px] font-medium text-white/75 sm:text-xs">
        انتخاب آگاهانه در دنیای موبایل، گیمینگ و کامپیوتر
        <span className="mx-2 text-red-400">✦</span>
        قیمت‌های مرجع همراه با منبع بررسی
      </div>

      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#f8f7f3]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="صفحه اصلی DRAGON STORE">
            <span className="grid size-11 place-items-center rounded-2xl bg-[#a71925] text-white shadow-lg shadow-red-950/15">
              <Flame size={24} strokeWidth={2.2} />
            </span>
            <span className="leading-none">
              <strong className="block text-[17px] font-black tracking-[.12em]">DRAGON</strong>
              <span className="mt-1.5 block text-[9px] font-bold tracking-[.34em] text-[#a71925]">STORE</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#59616b] lg:flex">
            <Link href="/products" className="transition hover:text-[#a71925]">همه محصولات</Link>
            <Link href="#categories" className="transition hover:text-[#a71925]">دسته‌بندی‌ها</Link>
            <Link href="#featured" className="transition hover:text-[#a71925]">منتخب‌ها</Link>
            <Link href="#about" className="transition hover:text-[#a71925]">درباره دراگون</Link>
          </nav>

          <form action="/products" method="get" className="hidden h-11 min-w-48 max-w-xs flex-1 items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3 text-[#7b838d] xl:flex">
            <Search size={17} />
            <input name="q" placeholder="نام یا مدل محصول..." className="w-full bg-transparent text-xs text-[#151a21] outline-none placeholder:text-[#9aa0a8]" />
          </form>

          <div className="flex shrink-0 items-center gap-2">
            <Link href="/account" aria-label="حساب کاربری" className="grid size-10 place-items-center rounded-xl border border-black/[0.08] bg-white text-[#343c46] transition hover:border-red-200 hover:text-[#a71925]">
              <UserRound size={18} />
            </Link>
            <Link href="/cart" aria-label="سبد خرید" className="grid size-10 place-items-center rounded-xl border border-black/[0.08] bg-white text-[#343c46] transition hover:border-red-200 hover:text-[#a71925]">
              <ShoppingBag size={18} />
            </Link>
            <Link href="/products" className="hidden items-center gap-2 rounded-xl bg-[#a71925] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-red-950/10 transition hover:bg-[#87131d] sm:inline-flex">
              ورود به فروشگاه <ArrowLeft size={15} />
            </Link>
          </div>
        </div>
        <div className="border-t border-black/[0.04] px-4 py-2 lg:hidden">
          <form action="/products" method="get" className="mx-auto flex max-w-7xl items-center gap-2 rounded-lg bg-white px-3 py-2 text-[#7b838d]">
            <Search size={16} />
            <input name="q" placeholder="جست‌وجو در محصولات..." className="w-full bg-transparent text-xs text-[#151a21] outline-none placeholder:text-[#9aa0a8]" />
          </form>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-[#080d14] text-white">
        <div aria-hidden="true" className="absolute inset-0 opacity-[.16] [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:54px_54px]" />
        <div aria-hidden="true" className="absolute -right-40 -top-52 size-[34rem] rounded-full bg-[#a71925]/25 blur-[100px]" />
        <div aria-hidden="true" className="absolute -bottom-64 left-[15%] size-[30rem] rounded-full bg-[#26496b]/25 blur-[100px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 md:grid-cols-[1.05fr_.95fr] md:gap-8 md:pb-24 md:pt-24 lg:px-10">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[11px] font-semibold text-white/75 backdrop-blur">
              <Sparkles size={14} className="text-red-300" />
              انتخاب هوشمندانه، تجربه متفاوت
            </div>
            <p className="mt-7 text-[11px] font-bold tracking-[.36em] text-red-300">THE NEXT LEVEL OF TECH</p>
            <h1 className="mt-4 max-w-2xl text-[2.55rem] font-black leading-[1.45] tracking-tight sm:text-5xl lg:text-[4rem]">
              تکنولوژی را
              <br />
              <span className="bg-gradient-to-l from-[#ff8c82] via-[#f14b55] to-[#c82736] bg-clip-text text-transparent">هوشمندانه انتخاب کن.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-8 text-white/65 sm:text-[15px]">
              از گوشی و کنسول تا لپ‌تاپ و قطعات حرفه‌ای کامپیوتر؛ مشخصات را مقایسه کن، قیمت‌های مرجع را ببین و با اطلاعات کامل تصمیم بگیر.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex items-center gap-3 rounded-xl bg-[#b41f2c] px-6 py-4 text-sm font-bold text-white shadow-xl shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-[#ca2c39]">
                کشف محصولات <ArrowUpLeft size={18} />
              </Link>
              <Link href="#categories" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-6 py-4 text-sm font-semibold text-white/85 transition hover:bg-white/10">
                دسته‌بندی‌ها <ArrowLeft size={16} />
              </Link>
            </div>
            <div className="mt-11 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-7 text-xs text-white/55">
              <span className="inline-flex items-center gap-2"><BadgeCheck size={15} className="text-red-300" /> اطلاعات شفاف محصول</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-red-300" /> مقایسه پیش از خرید</span>
              <span className="inline-flex items-center gap-2"><Layers3 size={15} className="text-red-300" /> دسته‌بندی تخصصی</span>
            </div>
          </div>

          <div className="relative mx-auto flex min-h-[390px] w-full max-w-[500px] items-center justify-center sm:min-h-[470px]">
            <div aria-hidden="true" className="absolute size-[78%] rounded-full border border-white/[0.09]" />
            <div aria-hidden="true" className="absolute size-[60%] rounded-full border border-dashed border-red-300/25" />
            <div aria-hidden="true" className="absolute size-[48%] rounded-full bg-[#b41f2c]/20 blur-3xl" />
            <div className="relative z-10 w-[72%] rotate-[-5deg] rounded-[2rem] border border-white/15 bg-gradient-to-br from-white/15 to-white/[0.025] p-3 shadow-[0_35px_90px_rgba(0,0,0,.5)] backdrop-blur-xl">
              <div className="relative overflow-hidden rounded-[1.45rem] border border-white/10 bg-[#101a25] p-6 sm:p-8">
                <div aria-hidden="true" className="absolute -right-14 -top-16 size-48 rounded-full bg-red-500/20 blur-3xl" />
                <div className="relative flex items-center justify-between text-[10px] font-bold tracking-[.25em] text-white/45">
                  <span>DRAGON / LAB</span><span>01 — 03</span>
                </div>
                <div className="relative mx-auto my-9 grid size-40 place-items-center rounded-[2.2rem] border border-white/10 bg-gradient-to-br from-[#4d2630] via-[#171d28] to-[#0c1118] shadow-2xl sm:size-48">
                  <div className="absolute inset-3 rounded-[1.6rem] border border-white/[.07]" />
                  <Flame size={74} strokeWidth={1.1} className="text-[#ff6b68] drop-shadow-[0_0_24px_rgba(255,80,80,.5)] sm:size-24" />
                  <span className="absolute bottom-5 text-[8px] font-bold tracking-[.42em] text-white/45">ENGINEERED FOR YOU</span>
                </div>
                <div className="relative flex items-end justify-between border-t border-white/10 pt-5">
                  <div><p className="text-[9px] tracking-[.3em] text-white/35">SMART CHOICE</p><p className="mt-2 text-lg font-black tracking-wider">DRAGON STORE</p></div>
                  <span className="rounded-full border border-red-300/25 bg-red-400/10 px-3 py-1.5 text-[9px] font-bold tracking-widest text-red-200">TECH / 2026</span>
                </div>
              </div>
            </div>
            <div className="absolute right-0 top-[15%] z-20 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#17212c]/90 p-3.5 shadow-2xl backdrop-blur-xl sm:right-2">
              <span className="grid size-10 place-items-center rounded-xl bg-red-400/15 text-red-200"><Cpu size={21} /></span>
              <span><b className="block text-xs">قدرت پردازش</b><small className="mt-1 block text-[10px] text-white/45">PC COMPONENTS</small></span>
            </div>
            <div className="absolute bottom-[13%] left-0 z-20 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#17212c]/90 p-3.5 shadow-2xl backdrop-blur-xl sm:left-1">
              <span className="grid size-10 place-items-center rounded-xl bg-sky-300/10 text-sky-200"><Gamepad2 size={21} /></span>
              <span><b className="block text-xs">دنیای گیمینگ</b><small className="mt-1 block text-[10px] text-white/45">PLAY / COMPETE</small></span>
            </div>
            <div className="absolute bottom-[2%] right-[22%] z-20 grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/10 text-white/80 shadow-xl backdrop-blur-xl">
              <Smartphone size={22} />
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-7 max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-black/[.06] bg-[#e6e3dc] shadow-[0_18px_50px_rgba(20,25,32,.08)] sm:grid-cols-3">
          <div className="flex items-center gap-4 bg-white px-6 py-5">
            <span className="grid size-11 place-items-center rounded-xl bg-[#fff1ef] text-[#a71925]"><ShoppingBag size={20} /></span>
            <div><strong className="block text-xl font-black tabular-nums">{money(productsTotal)}+</strong><span className="mt-1 block text-[11px] text-[#858b92]">محصول در کاتالوگ</span></div>
          </div>
          <div className="flex items-center gap-4 bg-white px-6 py-5">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f0f3f6] text-[#35485d]"><Layers3 size={20} /></span>
            <div><strong className="block text-xl font-black tabular-nums">{money(categoriesTotal)}</strong><span className="mt-1 block text-[11px] text-[#858b92]">دسته‌بندی تخصصی</span></div>
          </div>
          <div className="flex items-center gap-4 bg-white px-6 py-5">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f4f0e9] text-[#8b6734]"><BadgeCheck size={20} /></span>
            <div><strong className="block text-xl font-black">شفاف</strong><span className="mt-1 block text-[11px] text-[#858b92]">قیمت مرجع با لینک منبع</span></div>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-5 pb-16 pt-24 sm:px-8 lg:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-black tracking-[.35em] text-[#a71925]">EXPLORE COLLECTIONS</p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">دنیای موردعلاقه‌ات را پیدا کن</h2>
            <p className="mt-3 text-sm text-[#7a818a]">هر مسیر برای یک انتخاب دقیق‌تر طراحی شده است.</p>
          </div>
          <Link href="/products" className="inline-flex items-center gap-2 text-xs font-bold text-[#a71925] transition hover:gap-3">همه دسته‌ها <ArrowLeft size={15} /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => {
            const Icon = categoryIcons[index % categoryIcons.length];
            return (
              <Link key={category.id} href={"/category/" + category.slug} className="group relative overflow-hidden rounded-2xl border border-black/[.06] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_16px_38px_rgba(30,25,25,.08)]">
                <div aria-hidden="true" className="absolute -left-8 -top-8 size-28 rounded-full bg-[#f8e9e7] opacity-0 blur-2xl transition group-hover:opacity-100" />
                <div className="relative flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#f7f5f1] text-[#303944] transition group-hover:bg-[#a71925] group-hover:text-white"><Icon size={22} /></span>
                  <span className="text-[10px] font-bold tracking-[.2em] text-[#b8bbc0]">0{index + 1}</span>
                </div>
                <h3 className="relative mt-6 text-sm font-extrabold">{category.name}</h3>
                <p className="relative mt-2 line-clamp-2 min-h-10 text-xs leading-6 text-[#868d95]">{category.description || "مشاهده و بررسی محصولات این دسته"}</p>
                <span className="relative mt-4 inline-flex items-center gap-2 text-[11px] font-bold text-[#a71925]">مشاهده محصولات <ArrowLeft size={13} className="transition group-hover:-translate-x-1" /></span>
              </Link>
            );
          })}
          {!categories.length && <Link href="/products" className="rounded-2xl border border-dashed border-black/15 bg-white p-8 text-sm text-[#6e7680]">مشاهده کاتالوگ محصولات <ArrowLeft className="mr-2 inline" size={15} /></Link>}
        </div>
      </section>

      <section id="featured" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black tracking-[.35em] text-[#a71925]">THE SELECTION</p>
              <h2 className="mt-3 text-2xl font-black sm:text-3xl">نگاهی به محصولات منتخب</h2>
              <p className="mt-3 text-sm text-[#7a818a]">مدل‌ها را بررسی کن و برای قیمت و موجودی نهایی استعلام بگیر.</p>
            </div>
            <Link href="/products" className="inline-flex items-center gap-2 rounded-xl border border-black/10 px-4 py-3 text-xs font-bold transition hover:border-[#a71925] hover:text-[#a71925]">مشاهده کل کاتالوگ <ArrowLeft size={15} /></Link>
          </div>

          {products.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product, index) => {
                const rows = variantsByProduct.get(product.id) ?? [];
                const variant = rows[0];
                const image = imageByProduct.get(product.id);
                const src = image && getImageUrl ? getImageUrl(image.storage_path) : null;
                const available = rows.some((row) => row.stock_quantity > 0);
                return (
                  <Link key={product.id} href={"/products/" + product.slug} className="group overflow-hidden rounded-2xl border border-black/[.07] bg-[#fbfaf7] transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:bg-white hover:shadow-[0_20px_45px_rgba(20,25,32,.09)]">
                    <div className="relative grid aspect-[1.12/1] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#f0e6e3_0,#f6f2ed_48%,#ece9e2_100%)]">
                      <span className="absolute right-4 top-4 rounded-full border border-white/80 bg-white/75 px-3 py-1.5 text-[9px] font-bold text-[#59616b] backdrop-blur">{available ? "موجود" : "فعلاً ناموجود"}</span>
                      {src ? (
                        <Image src={src} alt={product.name} width={480} height={480} className="h-full w-full object-contain p-7 transition duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="relative grid size-40 place-items-center rounded-[2.5rem] border border-white/80 bg-gradient-to-br from-white/90 to-[#e6ddd8] text-[#9c3540] shadow-[0_20px_40px_rgba(80,40,40,.12)] transition duration-500 group-hover:scale-105 sm:size-44">
                          <div className="absolute inset-3 rounded-[2rem] border border-[#a71925]/10" />
                          {index % 4 === 0 ? <Smartphone size={64} strokeWidth={1.1} /> : index % 4 === 1 ? <Cpu size={64} strokeWidth={1.1} /> : index % 4 === 2 ? <Laptop size={64} strokeWidth={1.1} /> : <Gamepad2 size={64} strokeWidth={1.1} />}
                          <span className="absolute bottom-4 text-[8px] font-black tracking-[.28em] text-[#9c3540]/60">DRAGON TECH</span>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-[9px] font-bold tracking-[.2em] text-[#a71925]">DRAGON / PRODUCT</p>
                      <h3 className="mt-2 min-h-12 text-sm font-extrabold leading-6 text-[#202832]">{product.name}</h3>
                      {product.summary && <p className="mt-1 line-clamp-2 min-h-10 text-[11px] leading-5 text-[#8a9098]">{product.summary}</p>}
                      <div className="mt-4 flex items-end justify-between gap-2 border-t border-black/[.06] pt-4">
                        <div>
                          {variant ? (
                            <>
                              <span className="block text-[10px] text-[#9298a0]">{variant.price_source_url ? "قیمت مرجع بازار" : "قیمت فروش"}</span>
                              <strong className="mt-1 block text-[15px] font-black tabular-nums text-[#141b23]">{money(Number(variant.price_toman))}<span className="mr-1 text-[10px] font-medium text-[#7b838d]">تومان</span></strong>
                            </>
                          ) : <span className="text-xs text-[#9298a0]">قیمت اعلام نشده</span>}
                        </div>
                        <span className="grid size-9 place-items-center rounded-full bg-[#f1e7e4] text-[#a71925] transition group-hover:bg-[#a71925] group-hover:text-white"><ArrowLeft size={16} /></span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-black/15 bg-[#fbfaf7] p-12 text-center">
              <PackageOpen className="mx-auto text-[#9aa0a8]" size={38} />
              <p className="mt-4 text-sm font-bold">کاتالوگ در حال آماده‌سازی است</p>
              <p className="mt-2 text-xs text-[#858c95]">به‌زودی محصولات فروشگاه در این بخش نمایش داده می‌شوند.</p>
            </div>
          )}
          <p className="mt-6 rounded-xl bg-[#f8f5f0] px-4 py-3 text-[11px] leading-6 text-[#777f88]">
            قیمت‌هایی که با عنوان «قیمت مرجع بازار» نمایش داده می‌شوند برای مقایسه و اطلاع‌رسانی هستند و قیمت یا موجودی قطعی فروشگاه محسوب نمی‌شوند. وضعیت فروش هر کالا در صفحه محصول مشخص شده است.
          </p>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
        <div className="overflow-hidden rounded-[2rem] bg-[#111821] text-white shadow-[0_25px_70px_rgba(20,25,32,.15)]">
          <div className="grid gap-9 px-7 py-10 sm:px-10 md:grid-cols-[1.15fr_.85fr] md:items-center md:px-14 md:py-14">
            <div>
              <p className="text-[10px] font-black tracking-[.35em] text-[#f07b7d]">WHY DRAGON STORE</p>
              <h2 className="mt-4 text-2xl font-black leading-relaxed sm:text-3xl">انتخاب خوب، از اطلاعات درست شروع می‌شود.</h2>
              <p className="mt-4 max-w-xl text-sm leading-8 text-white/60">مشخصات فنی، دسته‌بندی دقیق و لینک مرجع قیمت کنار هم قرار گرفته‌اند تا پیش از تصمیم‌گیری، تصویر روشن‌تری از محصول داشته باشی.</p>
              <Link href="/products" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-xs font-extrabold text-[#18212b] transition hover:bg-[#f8dedb]">شروع بررسی محصولات <ArrowLeft size={15} /></Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><Cpu size={22} className="text-[#f18b8b]" /><h3 className="mt-5 text-sm font-bold">جزئیات تخصصی</h3><p className="mt-2 text-[11px] leading-6 text-white/45">ویژگی‌های قابل بررسی برای انتخاب دقیق‌تر.</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><ShieldCheck size={22} className="text-[#f18b8b]" /><h3 className="mt-5 text-sm font-bold">شفافیت اطلاعات</h3><p className="mt-2 text-[11px] leading-6 text-white/45">تفکیک قیمت مرجع از قیمت فروش.</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><Truck size={22} className="text-[#f18b8b]" /><h3 className="mt-5 text-sm font-bold">پیگیری سفارش</h3><p className="mt-2 text-[11px] leading-6 text-white/45">دسترسی به وضعیت سفارش از حساب کاربری.</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><Headphones size={22} className="text-[#f18b8b]" /><h3 className="mt-5 text-sm font-bold">پشتیبانی</h3><p className="mt-2 text-[11px] leading-6 text-white/45">ثبت درخواست و پیگیری پاسخ‌ها در پنل مشتری.</p></div>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" className="border-t border-black/[.07] bg-[#f0eee8]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_.8fr_.8fr] lg:px-10">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#a71925] text-white"><Flame size={21} /></span>
              <strong className="text-lg font-black tracking-[.12em]">DRAGON STORE</strong>
            </Link>
            <p className="mt-4 max-w-sm text-xs leading-7 text-[#777f88]">مرجعی برای بررسی و مقایسه گوشی، کنسول، لپ‌تاپ و قطعات کامپیوتر.</p>
          </div>
          <div>
            <h3 className="text-xs font-black">دسترسی سریع</h3>
            <div className="mt-4 grid gap-3 text-xs text-[#737b84]">
              <Link href="/products" className="transition hover:text-[#a71925]">همه محصولات</Link>
              <Link href="/compare" className="transition hover:text-[#a71925]">مقایسه محصولات</Link>
              <Link href="/account" className="transition hover:text-[#a71925]">حساب کاربری</Link>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-black">راهنمای خرید</h3>
            <div className="mt-4 grid gap-3 text-xs text-[#737b84]">
              <Link href="#categories" className="transition hover:text-[#a71925]">دسته‌بندی‌ها</Link>
              <Link href="#featured" className="transition hover:text-[#a71925]">محصولات منتخب</Link>
              <Link href="#about" className="transition hover:text-[#a71925]">درباره فروشگاه</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-black/[.07] px-5 py-4 text-center text-[10px] text-[#8a9098]">
          © {new Date().getFullYear()} DRAGON STORE — تمامی حقوق محفوظ است.
        </div>
      </footer>
    </main>
  );
}