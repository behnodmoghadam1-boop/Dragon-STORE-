import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, PackageSearch } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";
import ProductCard from "@/components/product-card";
import { getProductFallbackImage } from "@/lib/product-fallback-images";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("brands").select("name").eq("slug", slug).eq("is_active", true).maybeSingle();
  return { title: data ? data.name + " | DRAGON STORE" : "برند فروشگاه", description: data ? "مشاهده محصولات برند " + data.name + " در Dragon Store" : undefined };
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: brand } = await supabase.from("brands").select("id,name,slug").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (!brand) notFound();

  const { data: products, error } = await supabase.from("products")
    .select("id,name,slug,summary").eq("brand_id", brand.id).eq("status", "active")
    .order("created_at", { ascending: false }).limit(200);
  const rows = products ?? [];
  const ids = rows.map((product) => product.id);
  const [{ data: variants }, { data: images }] = ids.length ? await Promise.all([
    supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url,is_active")
      .in("product_id", ids).eq("is_active", true).order("price_toman"),
    supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order")
      .in("product_id", ids).order("is_primary", { ascending: false }).order("sort_order"),
  ]) : [{ data: [] }, { data: [] }];

  const byProduct = new Map<string, NonNullable<typeof variants>>();
  (variants ?? []).forEach((variant) => byProduct.set(variant.product_id, [...(byProduct.get(variant.product_id) ?? []), variant]));
  const imageFor = (id: string) => (images ?? []).find((image) => image.product_id === id) ?? null;

  return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] pb-24 text-[#172326] md:pb-0">
    <StoreHeader/>
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-7 sm:py-8">
      <nav className="mb-4 text-[10px] text-slate-400"><Link href="/" className="hover:text-[#078a8b]">خانه</Link> / <span className="text-slate-700">{brand.name}</span></nav>
      <header className="relative isolate overflow-hidden rounded-[26px] border border-[#0b4245] bg-gradient-to-l from-[#071e24] via-[#086c70] to-[#0b3338] p-6 text-white shadow-[0_22px_50px_-36px_rgba(5,77,79,.65)] sm:p-9">
        <div className="pointer-events-none absolute -left-12 -top-20 size-60 rounded-full border border-white/10"/>
        <p className="text-[9px] font-black tracking-[.2em] text-[#a2fff5]">DRAGON STORE / BRAND</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">{brand.name}</h1>
        <p className="mt-3 text-xs leading-7 text-white/75 sm:text-sm">تمام محصولات ثبت‌شده از برند {brand.name} را یک‌جا ببین و مدل‌ها را مقایسه کن.</p>
        <span className="mt-4 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold">{rows.length.toLocaleString("fa-IR")} محصول فعال</span>
      </header>

      <section className="mt-7">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.18em] text-[#078a8b]">EXPLORE THE BRAND</p><h2 className="mt-1 text-lg font-black">{brand.name}؛ محصولات</h2></div><Link href="/products" className="text-xs font-bold text-[#078a8b]">همه محصولات ←</Link></div>
        {error ? <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">فعلاً نتوانستیم محصولات این برند را نمایش بدهیم. کمی بعد دوباره امتحان کن.</p> : !rows.length ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><PackageSearch className="mx-auto text-slate-400" size={30}/><h2 className="mt-3 font-black">فعلاً محصولی از این برند برای نمایش نداریم</h2><p className="mt-2 text-sm text-slate-500">به‌محض اضافه‌شدن محصولات تازه، همین‌جا می‌بینی‌شان.</p><Link href="/" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#087f82] px-4 py-3 text-xs font-bold text-white"><ArrowRight size={14}/> بازگشت به خانه</Link></div> :
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {rows.map((product) => {
              const productVariants = byProduct.get(product.id) ?? [];
              const variant = productVariants[0];
              const image = imageFor(product.id);
              const src = image ? supabase.storage.from("product-images").getPublicUrl(image.storage_path).data.publicUrl : null;
              const fallback = getProductFallbackImage(product.slug);
              return <ProductCard key={product.id} product={product} src={src || fallback?.src || null} fallbackSrc={fallback?.src} price={variant ? Number(variant.price_toman) : null} priceLabel={variant?.price_source_url ? "قیمت مرجع بازار" : "قیمت فروش"} stock={productVariants.reduce((sum, item) => sum + Number(item.stock_quantity || 0), 0)} brandName={brand.name}/>;
            })}
          </div>}
      </section>
    </div>
    <MobileDock/>
  </main>;
}
