import CatalogImage from "@/components/catalog-image";
import HorizontalRail from "@/components/horizontal-rail";
import ProductCard from "@/components/product-card";
import HeroCarousel from "@/components/hero-carousel";
import MobileDock from "@/components/mobile-dock";
import StoreHeader from "@/components/store-header";
import Link from "next/link";
import { ArrowLeft, PackageOpen, ShieldCheck, Truck, Headset } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductFallbackImage, getCategoryFallbackImage } from "@/lib/product-fallback-images";

type Category = { id: string; name: string; slug: string; parent_id: string | null };
type Product = { id: string; name: string; slug: string; summary: string | null; category_id: string | null };
type Variant = { product_id: string; price_toman: number | string; stock_quantity: number; price_source_url: string | null };
type ProductImage = { product_id: string; storage_path: string; is_primary: boolean; sort_order: number };
type Brand = { id: string; name: string; slug: string; logo_path: string | null; show_on_home: boolean; sort_order: number };
type StoreCampaign = { id: string; title: string; slug: string; description: string | null; image_url: string | null; video_url: string | null; campaign_type: "occasion" | "sale"; accent_color: string; default_discount_percent: number; sort_order: number; starts_at: string | null; ends_at: string | null };
type CampaignProduct = { campaign_id: string; product_id: string; sort_order: number; discount_percent: number; products: Product | Product[] | null };
type BrandProduct = { id: string; brand_id: string; name: string; slug: string; summary: string | null; category_id: string | null };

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

export default async function HomePage() {
  let categories: Category[] = [], products: Product[] = [];
  let brands: Brand[] = [], brandProducts: BrandProduct[] = [], campaigns: StoreCampaign[] = [], campaignProductRows: CampaignProduct[] = [];
  let variants: Variant[] = [], images: ProductImage[] = [];
  let getImageUrl: ((path: string) => string) | null = null;
  try {
    const supabase = await createClient();
    const [c, p, b, cm] = await Promise.all([
      supabase.from("categories").select("id,name,slug,parent_id").eq("is_active", true).order("sort_order").limit(100),
      supabase.from("products").select("id,name,slug,summary,category_id").eq("status","active").order("created_at",{ascending:false}).limit(250),
      supabase.from("brands").select("id,name,slug,logo_path,show_on_home,sort_order").eq("is_active",true).eq("show_on_home",true).order("sort_order").order("name").limit(4),
      supabase.from("storefront_campaigns").select("id,title,slug,description,image_url,video_url,campaign_type,accent_color,default_discount_percent,sort_order,starts_at,ends_at").eq("is_active",true).order("sort_order").limit(12),
    ]);
    categories = c.data ?? []; products = p.data ?? []; brands = b.data ?? [];
    if (brands.length) {
      const { data: brandRows } = await supabase.from("products")
        .select("id,brand_id,name,slug,summary,category_id")
        .in("brand_id", brands.map((brand) => brand.id))
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(100);
      brandProducts = (brandRows ?? []) as BrandProduct[];
    }
    const now = Date.now();
    campaigns = (cm.data ?? []).filter((campaign) =>
      (!campaign.starts_at || new Date(campaign.starts_at).getTime() <= now)
      && (!campaign.ends_at || new Date(campaign.ends_at).getTime() > now)
    );
    const campaignIds = campaigns.map((campaign) => campaign.id);
    if (campaignIds.length) {
      const { data: campaignRows } = await supabase.from("storefront_campaign_products")
        .select("campaign_id,product_id,sort_order,discount_percent,products(id,name,slug,summary,category_id)")
        .in("campaign_id",campaignIds).order("sort_order");
      campaignProductRows = (campaignRows ?? []) as CampaignProduct[];
    }
    const rank = new Map(featuredOrder.map((slug, i) => [slug, i] as const));
    products.sort((a,b) => (rank.get(a.slug) ?? 100) - (rank.get(b.slug) ?? 100));
    products = products.slice(0, 12);
    const allIds = [...new Set([
      ...products.map((x) => x.id),
      ...campaignProductRows.map((row) => row.product_id),
      ...brandProducts.map((row) => row.id),
    ])];
    if (allIds.length) {
      const [v, im] = await Promise.all([
        supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url").in("product_id",allIds).eq("is_active",true).order("price_toman"),
        supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",allIds).order("is_primary",{ascending:false}).order("sort_order"),
      ]);
      variants = v.data ?? []; images = im.data ?? [];
      getImageUrl = path => supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
  } catch { /* Storefront remains navigable if catalog is temporarily unavailable. */ }
  const variantMap = new Map<string, Variant[]>();
  variants.forEach(v => variantMap.set(v.product_id, [...(variantMap.get(v.product_id) ?? []), v]));
  const imageMap = new Map<string, ProductImage>();
  images.forEach(im => { if (!imageMap.has(im.product_id)) imageMap.set(im.product_id, im); });
  const visibleBrands = [...brands].sort((a,b)=>a.sort_order-b.sort_order || a.name.localeCompare(b.name));
  const brandProductOrder: Record<string, string[]> = {
    apple: ["apple-iphone-17-256", "apple-iphone-16-pro-256"],
    samsung: ["samsung-galaxy-s25-ultra-256", "samsung-galaxy-a17-4g-128-4"],
    xiaomi: ["redmi-note-14-4g-8-256", "xiaomi-pad-7-128"],
    google: ["google-pixel-9-pro-xl"],
  };
  const brandShowcase = visibleBrands.map((brand) => {
    const candidates = brandProducts.filter((product) => product.brand_id === brand.id);
    const preferred = brandProductOrder[brand.slug] ?? [];
    const product = candidates.find((candidate) => preferred.includes(candidate.slug))
      ?? candidates.find((candidate) => imageMap.has(candidate.id))
      ?? candidates.find((candidate) => Boolean(getProductFallbackImage(candidate.slug)))
      ?? candidates[0]
      ?? null;
    const dbImage = product ? imageMap.get(product.id) : null;
    const fallback = product ? getProductFallbackImage(product.slug) : null;
    return {
      brand,
      product,
      imageSrc: dbImage && getImageUrl ? getImageUrl(dbImage.storage_path) : fallback?.src ?? null,
      imageAlt: product?.name ?? brand.name,
    };
  });
  const campaignCards = campaigns.map((campaign) => {
    const rows = campaignProductRows.filter((row) => row.campaign_id === campaign.id);
    const items = rows.flatMap((row) => {
      const product = Array.isArray(row.products) ? row.products[0] : row.products;
      if (!product) return [];
      const productVariants = variantMap.get(product.id) ?? [];
      const variant = productVariants[0];
      const basePrice = variant ? Number(variant.price_toman) : null;
      const discountPercent = campaign.campaign_type === "sale" && !variant?.price_source_url ? Number(row.discount_percent) : 0;
      const price = basePrice !== null && discountPercent > 0 ? Math.round(basePrice * (100 - discountPercent) / 100) : basePrice;
      const dbImage = imageMap.get(product.id);
      const dbSrc = dbImage && getImageUrl ? getImageUrl(dbImage.storage_path) : null;
      const fallback = getProductFallbackImage(product.slug);
      return [{
        product,
        src: dbSrc || fallback?.src || null,
        fallbackSrc: fallback?.src,
        price,
        originalPrice: discountPercent > 0 ? basePrice : null,
        discountPercent,
        priceLabel: variant?.price_source_url ? "قیمت مرجع بازار" : "قیمت فروش",
        stock: productVariants.reduce((total,row) => total + Number(row.stock_quantity || 0),0),
      }];
    });
    return { ...campaign, items };
  }).filter((campaign) => campaign.items.length > 0);
  const categoryBySlug = new Map(categories.map(c => [c.slug,c]));
  const popularCategories = popularCategorySlugs.map(slug => categoryBySlug.get(slug)).filter((c): c is Category => Boolean(c));
  const heroSlides = products.slice(0, 5).map((product, index) => {
    const databaseImage = imageMap.get(product.id);
    const databaseSrc = databaseImage && getImageUrl ? getImageUrl(databaseImage.storage_path) : null;
    const fallback = getProductFallbackImage(product.slug);
    return {
      id: product.id,
      eyebrow: index === 0 ? "پیشنهاد ویژه" : index === 1 ? "منتخب این هفته" : "انتخاب محبوب فروشگاه",
      title: product.name,
      description: product.summary || "مشخصات محصول را ببین، گزینه‌ها را مقایسه کن و انتخاب آگاهانه‌تری داشته باش.",
      href: "/products/" + product.slug,
      imageSrc: databaseSrc || fallback?.src || null,
      imageAlt: product.name,
    };
  });

  const featuredProducts = products.slice(0, 4);
  const moreSelectedProducts = products.slice(4);
  const productCardProps = (product: Product) => {
    const rows = variantMap.get(product.id) ?? [];
    const variant = rows[0];
    const dbImage = imageMap.get(product.id);
    const dbSrc = dbImage && getImageUrl ? getImageUrl(dbImage.storage_path) : null;
    const fallback = getProductFallbackImage(product.slug);
    return {
      product,
      src: dbSrc || fallback?.src || null,
      fallbackSrc: fallback?.src,
      price: variant ? Number(variant.price_toman) : null,
      priceLabel: variant?.price_source_url ? "قیمت مرجع بازار" : "قیمت فروش",
      stock: rows.reduce((total, row) => total + Number(row.stock_quantity || 0), 0),
    };
  };

  return <main dir="rtl" className="store-page-enter min-h-screen bg-[#f3f8f8] pb-24 text-[#172326] md:pb-0">
    <StoreHeader/>
    <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-7">
      <HeroCarousel slides={heroSlides}/>

      <section className="store-section-enter mt-6">
        <div className="mb-3 flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.18em] text-[#078a8b]">POPULAR CATEGORIES</p><h2 className="mt-1 text-base font-extrabold sm:text-lg">دسته‌بندی‌های محبوب</h2></div><Link href="/products" className="text-[10px] font-bold text-[#078a8b]">همه دسته‌ها</Link></div>
        <HorizontalRail label="دسته‌بندی‌های محبوب" className="mt-1" autoPlay intervalMs={3400}>
          {popularCategories.map(c => {
            const visual = getCategoryFallbackImage(c.slug);
            return <Link key={c.id} href={"/category/"+c.slug} className="store-card-enter group w-[166px] shrink-0 snap-start rounded-[22px] border border-[#e1ebea] bg-white p-2.5 shadow-[0_5px_18px_-15px_rgba(14,65,66,.35)] transition duration-300 hover:-translate-y-1 hover:border-[#8bded8] hover:shadow-[0_16px_30px_-20px_rgba(7,138,139,.35)] sm:w-[194px] sm:p-3">
              <div className="overflow-hidden rounded-[17px] border border-[#edf3f2] bg-gradient-to-br from-[#eef8f7] via-[#f8fbfb] to-[#e6f4f2]">
                <CatalogImage src={visual?.src} alt={visual?.alt ?? c.name} className="aspect-[4/5] w-full" imageClassName="p-1 transition duration-500 group-hover:scale-110"/>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1">
                <span className="min-w-0 text-[11px] font-black leading-5 text-[#26383b] group-hover:text-[#078a8b] sm:text-xs">{labels[c.slug] ?? c.name}</span>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e8f8f6] text-[#078a8b] transition group-hover:bg-[#12b8b2] group-hover:text-[#073437]"><ArrowLeft size={14}/></span>
              </div>
              <span className="block px-1 pb-1 text-[9px] text-[#8a9a9c]">مشاهده کالاهای این دسته</span>
            </Link>;
          })}
        </HorizontalRail>
      </section>

    </div>

    <section className="store-section-enter mt-8 border-y border-[#e1eceb] bg-white py-7 sm:py-9">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-black tracking-[.2em] text-[#078a8b]">CURATED FOR YOU</p>
            <h2 className="mt-1 text-lg font-extrabold sm:text-xl">مدل‌های منتخب</h2>
            <p className="mt-1 text-[10px] leading-5 text-[#879397] sm:text-xs">چند انتخاب ویژه در ردیف متحرک، و مدل‌های بیشتر در ادامه صفحه</p>
          </div>
          <Link href="/products" className="shrink-0 rounded-full border border-[#cce9e6] bg-[#effaf9] px-3 py-2 text-[10px] font-black text-[#078a8b] transition hover:bg-[#def5f2]">همه محصولات ←</Link>
        </div>
        {products.length ? <>
          <div className="rounded-[26px] border border-[#dcece9] bg-gradient-to-br from-[#eef9f7] via-white to-[#f4fbfa] p-3 shadow-[0_12px_34px_-28px_rgba(7,138,139,.45)] sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <div><span className="text-[9px] font-black tracking-[.16em] text-[#0b9996]">FEATURED ROW</span><h3 className="mt-1 text-sm font-black text-[#20383b]">انتخاب‌های ویژه</h3></div>
              <span className="rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-bold text-[#789093] shadow-sm">حرکت افقی آرام</span>
            </div>
            <HorizontalRail label="ردیف افقی مدل‌های منتخب" autoPlay intervalMs={4600} className="featured-products-rail">
              {featuredProducts.map(product => <div key={product.id} className="store-card-enter w-[190px] shrink-0 snap-start sm:w-[230px] lg:w-[250px]"><ProductCard {...productCardProps(product)}/></div>)}
            </HorizontalRail>
          </div>
          {moreSelectedProducts.length > 0 && <div className="mt-7">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div><h3 className="text-base font-black text-[#26383b]">مدل‌های بیشتر برای بررسی</h3><p className="mt-1 text-[10px] text-[#879397]">پایین‌تر برو و گزینه‌ها را با هم مقایسه کن.</p></div>
              <span className="text-[10px] font-bold text-[#8b9b9d]">{moreSelectedProducts.length.toLocaleString("fa-IR")} مدل</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {moreSelectedProducts.map(product => <div key={product.id} className="store-card-enter min-w-0"><ProductCard {...productCardProps(product)}/></div>)}
            </div>
          </div>}
        </> : <div className="rounded-xl bg-[#f8f8f8] p-8 text-center text-sm text-[#888]">به‌زودی محصولات تازه‌ای در این بخش می‌بینی.</div>}
      </div>
    </section>

    {campaignCards.map((campaign) => <section key={campaign.id} className="store-section-enter mt-8 border-y border-[#e1eceb] bg-white py-7 sm:py-9">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7">
        <div className="relative isolate mb-5 overflow-hidden rounded-[24px] bg-[#0b2428] p-5 text-white sm:p-7" style={{ backgroundColor: campaign.accent_color }}>
          {campaign.image_url && <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-30" style={{ backgroundImage: "url(" + campaign.image_url + ")" }}/>}
          {campaign.video_url && <video src={campaign.video_url} autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25"/>}
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-[9px] font-black tracking-[.2em] text-[#a2fff5]">{campaign.campaign_type === "sale" ? "SPECIAL SALE" : "CURATED OCCASION"}</p><h2 className="mt-2 text-xl font-black sm:text-2xl">{campaign.title}</h2><p className="mt-2 max-w-2xl text-xs leading-6 text-white/75">{campaign.description || "منتخب محصولات ویژه برای انتخاب و خرید آسان‌تر."}</p></div>
            {campaign.campaign_type === "sale" && <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black text-[#c8fffa]">جشنواره تخفیف</span>}
          </div>
        </div>
        <HorizontalRail label={"محصولات " + campaign.title} className="campaign-products-rail">
          {campaign.items.map((item) => <div key={item.product.id} className="w-[190px] shrink-0 snap-start sm:w-[230px] lg:w-[250px]"><ProductCard {...item}/></div>)}
        </HorizontalRail>
      </div>
    </section>)}

    <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-4 sm:px-7">
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><Truck className="text-[#078a8b]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">اطلاعات ارسال شفاف</span></div>
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><ShieldCheck className="text-[#078a8b]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">خرید مطمئن</span></div>
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><Headset className="text-[#078a8b]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">پشتیبانی مشتریان</span></div>
      <div className="flex items-center gap-2 rounded-lg bg-white p-3"><PackageOpen className="text-[#078a8b]" size={20}/><span className="text-[9px] font-bold sm:text-[10px]">پیگیری سفارش</span></div>
    </div>
    {brandShowcase.length > 0 && <section className="store-section-enter mt-8 border-y border-[#dcece9] bg-white py-8 sm:py-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-black tracking-[.2em] text-[#078a8b]">THE BRAND EDIT</p>
            <h2 className="mt-1 text-lg font-black sm:text-xl">دنیای برندها</h2>
            <p className="mt-1 text-[10px] leading-5 text-slate-400 sm:text-xs">محصول شاخص هر شرکت را ببین و مستقیم وارد ویترین همان برند شو.</p>
          </div>
          <Link href="/products" className="shrink-0 rounded-full border border-[#cce9e6] bg-[#effaf9] px-3 py-2 text-[10px] font-black text-[#078a8b]">همه محصولات ←</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {brandShowcase.map(({ brand, product, imageSrc, imageAlt }) => {
            const tone = brand.slug === "apple"
              ? "from-[#202631] via-[#3b4656] to-[#64748b]"
              : brand.slug === "samsung"
                ? "from-[#062c68] via-[#0759a6] to-[#1593c7]"
                : brand.slug === "xiaomi"
                  ? "from-[#381b0a] via-[#8a3c11] to-[#dd6b20]"
                  : brand.slug === "google"
                    ? "from-[#123c37] via-[#16766d] to-[#34a88c]"
                    : "from-[#15383c] via-[#146b70] to-[#20aaa3]";
            return <Link key={brand.id} href={"/brand/" + brand.slug}
              className={"group relative isolate flex min-h-[236px] flex-col overflow-hidden rounded-[25px] border border-white/10 bg-gradient-to-br " + tone + " p-3.5 text-white shadow-[0_16px_34px_-24px_rgba(4,44,48,.65)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_42px_-24px_rgba(4,44,48,.55)] sm:min-h-[286px] sm:rounded-[28px] sm:p-4"}>
              <span className="pointer-events-none absolute -left-10 -top-12 size-36 rounded-full border border-white/15 transition duration-700 group-hover:scale-125"/>
              <span className="pointer-events-none absolute -bottom-16 -right-10 size-44 rounded-full bg-white/10 blur-2xl transition duration-700 group-hover:scale-125"/>
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[8px] font-black tracking-[.2em] text-white/60 sm:text-[9px]">DRAGON / BRAND</p>
                  <h3 className="mt-1 truncate text-sm font-black sm:text-base">{brand.name}</h3>
                </div>
                <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[7px] font-black tracking-[.12em] text-white/80 sm:px-2.5 sm:text-[8px]">SHOP NOW</span>
              </div>
              <div className="relative z-10 mx-auto my-2 h-[112px] w-full max-w-[240px] overflow-hidden rounded-[18px] border border-white/65 bg-white/90 shadow-[0_12px_25px_-18px_rgba(0,0,0,.4)] sm:h-[150px]">
                {imageSrc
                  ? <CatalogImage src={imageSrc} alt={imageAlt} className="h-full w-full bg-white" imageClassName="p-2 transition duration-500 group-hover:scale-105 sm:p-3"/>
                  : <div className="grid h-full place-items-center text-xs font-black text-slate-500">{brand.name}</div>}
              </div>
              <div className="relative z-10 mt-auto flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[8px] font-bold text-white/60 sm:text-[9px]">محصول شاخص</p>
                  <p className="mt-1 line-clamp-2 text-[9px] font-bold leading-4 text-white sm:text-[10px] sm:leading-5">{product?.name ?? "محصولات " + brand.name}</p>
                </div>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 bg-white/15 text-white transition duration-300 group-hover:bg-white group-hover:text-[#087f82]"><ArrowLeft size={15}/></span>
              </div>
            </Link>;
          })}
        </div>
      </div>
    </section>}

    <footer className="bg-[#242424] px-4 py-7 text-white sm:px-7">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><b className="text-sm font-black tracking-widest">DRAGON STORE</b><p className="mt-2 text-[10px] text-white/55">فروشگاه تخصصی کالای دیجیتال</p></div><div className="flex flex-wrap gap-4 text-[10px] text-white/65"><Link href="/products">فروشگاه</Link><Link href="/compare">مقایسه</Link><Link href="/account">حساب کاربری</Link><Link href="/account/orders">پیگیری سفارش</Link><Link href="/account/support">پشتیبانی</Link></div></div>
      <div className="mx-auto mt-5 max-w-[1440px] border-t border-white/10 pt-3 text-center text-[9px] text-white/35">© {new Date().getFullYear()} DRAGON STORE</div>
    </footer>
    <MobileDock/>
  </main>;
}
