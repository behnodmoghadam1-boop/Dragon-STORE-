import Link from "next/link";
import { notFound } from "next/navigation";
import { PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";
import HorizontalRail from "@/components/horizontal-rail";
import CatalogImage from "@/components/catalog-image";
import ProductCard from "@/components/product-card";
import { getCategoryFallbackImage, getProductFallbackImage } from "@/lib/product-fallback-images";

export const dynamic = "force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const supabase=await createClient();
  const {data}=await supabase.from("categories").select("name,description").eq("slug",slug).eq("is_active",true).maybeSingle();
  return {title:data?data.name+" | DRAGON STORE":"دسته‌بندی فروشگاه",description:data?.description??undefined};
}

type Filters={q?:string;brand?:string;minPrice?:string;maxPrice?:string;inStock?:string;sort?:string;attributeKey?:string;attributeValue?:string};
type ProductRow={id:string;name:string;slug:string;summary:string|null;brand_id:string|null;category_id:string|null;created_at:string};

function getYoutubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") {
      id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      id = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/)?.[1] ?? "";
    }
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    return "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&mute=1&loop=1&playlist=" + id + "&controls=0&modestbranding=1&playsinline=1&rel=0";
  } catch {
    return null;
  }
}

export default async function CategoryPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<Filters>}) {
  const {slug}=await params;
  const f=await searchParams;
  const supabase=await createClient();
  const {data:category}=await supabase.from("categories").select("id,name,slug,description,parent_id,hero_video_url").eq("slug",slug).eq("is_active",true).maybeSingle();
  if(!category) notFound();

  const [{data:parent},{data:children},{data:brands}] = await Promise.all([
    category.parent_id ? supabase.from("categories").select("id,name,slug").eq("id",category.parent_id).maybeSingle() : Promise.resolve({data:null}),
    supabase.from("categories").select("id,name,slug").eq("parent_id",category.id).eq("is_active",true).order("sort_order"),
    supabase.from("brands").select("id,name").eq("is_active",true).order("name"),
  ]);
  const {data:siblings}=parent ? await supabase.from("categories").select("id,name,slug").eq("parent_id",parent.id).eq("is_active",true).order("sort_order") : await supabase.from("categories").select("id,name,slug").is("parent_id",null).eq("is_active",true).order("sort_order");
  const railCategories=(children?.length?children:(siblings??[]).filter(c=>c.id!==category.id));
  const rootSlug=parent?.slug??category.slug;
  const technicalKeys: [string,string][] = rootSlug==="laptops"
    ? [["laptop_cpu","پردازنده"],["laptop_ram","رم"],["laptop_gpu","کارت گرافیک"],["laptop_storage","حافظه"],["laptop_screen_size","اندازه نمایشگر"]]
    : rootSlug==="computer-components"
      ? [["cpu_socket","سوکت پردازنده"],["ram_type","نوع رم"],["motherboard_chipset","چیپست مادربرد"],["gpu_model","مدل کارت گرافیک"],["gpu_memory","حافظه گرافیک"]]
      : [];
  const categoryIds=[category.id,...(children??[]).map(c=>c.id)];
  const {data:allProducts,error}=await supabase.from("products").select("id,name,slug,summary,brand_id,category_id,created_at").in("category_id",categoryIds).eq("status","active").order("created_at",{ascending:false}).limit(300);
  const videoLookupIds=(allProducts??[]).map((product)=>product.id);
  let products=(allProducts??[]) as ProductRow[];
  if(f.q){const term=f.q.trim().toLocaleLowerCase("fa").slice(0,100);products=products.filter(p=>p.name.toLocaleLowerCase("fa").includes(term)||(p.summary??"").toLocaleLowerCase("fa").includes(term));}
  if(f.brand) products=products.filter(p=>p.brand_id===f.brand);
  if(f.attributeKey&&f.attributeValue&&technicalKeys.some(([key])=>key===f.attributeKey)){
    const value=f.attributeValue.replace(/[%_,]/g," ").trim().slice(0,80);
    if(value){
      const {data:matches}=await supabase.from("product_attributes").select("product_id").eq("attribute_key",f.attributeKey).ilike("attribute_value","%"+value+"%");
      const matched=new Set((matches??[]).map(row=>row.product_id));
      products=products.filter(p=>matched.has(p.id));
    }
  }

  const ids=products.map(p=>p.id);
  const {data:productVideoRows}=videoLookupIds.length
    ? await supabase.from("product_videos").select("product_id,title,storage_path,video_url").in("product_id",videoLookupIds).order("created_at",{ascending:false}).limit(20)
    : {data:[]};
  const selectedProductVideo=(productVideoRows??[]).find(video=>Boolean(video.storage_path)||Boolean(video.video_url))??null;
  const youtubeEmbedUrl=selectedProductVideo?.video_url?getYoutubeEmbedUrl(selectedProductVideo.video_url):null;
  const categoryHeroIsHostedHere=Boolean(category.hero_video_url?.includes("/storage/v1/object/public/product-videos/"));
  const categoryVideo=category.hero_video_url
    ? {kind:"file" as const,src:category.hero_video_url,title:"معرفی "+category.name,sourceUrl:categoryHeroIsHostedHere?null:category.hero_video_url,tagText:categoryHeroIsHostedHere?"میزبانی‌شده در Dragon Store":"ویدیوی معرفی"}
    : selectedProductVideo?.storage_path
      ? {kind:"file" as const,src:supabase.storage.from("product-videos").getPublicUrl(selectedProductVideo.storage_path).data.publicUrl,title:selectedProductVideo.title,sourceUrl:null as string|null,tagText:"میزبانی‌شده در Dragon Store"}
      : youtubeEmbedUrl
        ? {kind:"embed" as const,src:youtubeEmbedUrl,title:selectedProductVideo?.title??("معرفی "+category.name),sourceUrl:selectedProductVideo?.video_url??null,tagText:"ویدیوی منتخب Dragon Store"}
        : null;
  const [{data:variants},{data:images}] = ids.length ? await Promise.all([
    supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url,is_active").in("product_id",ids).eq("is_active",true),
    supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",ids).order("is_primary",{ascending:false}).order("sort_order"),
  ]) : [{data:[]},{data:[]}];

  const variantRows=variants??[];
  const byProduct=new Map<string,typeof variantRows>();
  variantRows.forEach(v=>byProduct.set(v.product_id,[...(byProduct.get(v.product_id)??[]),v]));
  const priceFor=(id:string)=>{const rows=byProduct.get(id)??[];const priced=rows.filter(v=>Number(v.price_toman)>0).sort((a,b)=>Number(a.price_toman)-Number(b.price_toman));return priced[0]??null;};

  if(f.inStock==="1") products=products.filter(p=>(byProduct.get(p.id)??[]).some(v=>v.stock_quantity>0));
  const min=f.minPrice&&/^\d+$/.test(f.minPrice)?Number(f.minPrice):null;
  const max=f.maxPrice&&/^\d+$/.test(f.maxPrice)?Number(f.maxPrice):null;
  if(min!==null) products=products.filter(p=>{const v=priceFor(p.id);return v&&Number(v.price_toman)>=min;});
  if(max!==null) products=products.filter(p=>{const v=priceFor(p.id);return v&&Number(v.price_toman)<=max;});
  if(f.sort==="price_asc"||f.sort==="price_desc") products=[...products].sort((a,b)=>{const ap=priceFor(a.id),bp=priceFor(b.id);const av=ap?Number(ap.price_toman):Number.MAX_SAFE_INTEGER,bv=bp?Number(bp.price_toman):Number.MAX_SAFE_INTEGER;return f.sort==="price_asc"?av-bv:bv-av;});
  const imageFor=(id:string)=>{const img=(images??[]).find(x=>x.product_id===id);return img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:null;};
  const brandName=(id:string|null)=>id?(brands??[]).find(b=>b.id===id)?.name??null:null;
  const hero=getCategoryFallbackImage(category.slug);
  const heroProductSrc=(products[0]?imageFor(products[0].id):null)??hero?.src??null;
  const heroProductAlt=products[0]?.name??hero?.alt??category.name;
  const cinematicVideo=categoryVideo;
  const count=products.length;
  const hasFilters=Object.values(f).some(Boolean);

  return <main dir="rtl" className="min-h-screen bg-[#f7f7f7] pb-24 text-[#202124] md:pb-0">
    <StoreHeader searchQuery={f.q??""}/>
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <nav className="mb-3 text-[10px] text-[#9299a1]"><Link href="/" className="hover:text-[#078a8b]">خانه</Link> / <span className="text-[#343a42]">{category.name}</span></nav>

      <section className="group relative isolate min-h-[330px] overflow-hidden rounded-[30px] border border-[#0b4245] bg-[#061b20] text-white shadow-[0_28px_70px_-38px_rgba(3,52,56,.78)] sm:min-h-[390px] lg:min-h-[430px]">
        {cinematicVideo&&<div className="absolute inset-0 overflow-hidden bg-[#061b20]">
          {cinematicVideo.kind==="file"
            ? <video key={cinematicVideo.src} src={cinematicVideo.src} autoPlay muted loop playsInline preload="metadata" className="h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-[1.025] group-hover:opacity-65"/>
            : <iframe key={cinematicVideo.src} src={cinematicVideo.src} title={"معرفی "+category.name} allow="autoplay; encrypted-media; picture-in-picture" loading="eager" className="pointer-events-none absolute inset-0 h-full w-full scale-[1.14] border-0 opacity-55"/>}
        </div>}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,18,22,.84)_0%,rgba(3,32,37,.62)_48%,rgba(3,24,29,.76)_100%)]"/>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_45%,rgba(23,215,199,.27),transparent_42%),linear-gradient(135deg,transparent_40%,rgba(1,13,18,.32))]"/>
        <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full border border-white/10"/>
        <div className="pointer-events-none absolute -left-5 -top-12 size-56 rounded-full border border-white/10"/>
        <div className="relative z-10 grid min-h-[330px] grid-cols-[minmax(0,1fr)_minmax(128px,.88fr)] items-center gap-1 px-5 py-7 sm:min-h-[390px] sm:grid-cols-[minmax(0,1.1fr)_minmax(200px,.9fr)] sm:px-10 lg:min-h-[430px] lg:px-14">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#8afff3]/30 bg-[#0aaca7]/15 px-3 py-1.5 text-[9px] font-black tracking-[.18em] text-[#bafff7] sm:text-[11px]">
              <span className="size-1.5 rounded-full bg-[#75fff0] shadow-[0_0_12px_#75fff0]"/> DRAGON STORE <span className="text-white/40">/</span> CATEGORY
            </p>
            <h1 className="mt-3 text-[25px] font-black leading-[1.5] drop-shadow-[0_3px_16px_rgba(0,0,0,.4)] sm:mt-5 sm:text-4xl lg:text-5xl">{category.name}</h1>
            <p className="mt-2 max-w-xl text-[11px] leading-7 text-white/85 sm:mt-3 sm:text-sm sm:leading-8">{category.description||"محصولات منتخب این گروه را تماشا کن، مشخصات را مقایسه کن و انتخاب دقیق‌تری داشته باش."}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6">
              <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-bold text-white backdrop-blur">{count.toLocaleString("fa-IR")} محصول</span>
              {parent&&<span className="rounded-full border border-[#7cebe1]/30 bg-[#7cebe1]/15 px-3.5 py-2 text-[10px] font-bold text-[#d3fffa]">{parent.name}</span>}
              <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-bold text-white/90 backdrop-blur">بررسی و مقایسه مدل‌ها</span>
            </div>
          </div>
          {heroProductSrc&&<div className="relative mx-auto h-[225px] w-full max-w-[330px] sm:h-[305px] sm:max-w-[390px] lg:h-[345px]">
            <div className="absolute inset-x-2 bottom-2 h-9 rounded-full bg-[#25d8cb]/30 blur-2xl"/>
            <CatalogImage src={heroProductSrc} alt={heroProductAlt} className="relative h-full w-full bg-transparent" imageClassName="scale-[1.12] p-0 drop-shadow-[0_28px_34px_rgba(0,0,0,.52)] transition-transform duration-700 group-hover:scale-[1.18]"/>
          </div>}
        </div>
      </section>

      {!!railCategories.length&&<section className="mt-6">
        <div className="mb-2 flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.15em] text-[#078a8b]">EXPLORE</p><h2 className="mt-1 text-sm font-extrabold">دسته‌های مرتبط</h2></div><Link href="/products" className="text-[10px] font-bold text-[#078a8b]">همه گروه‌ها</Link></div>
        <HorizontalRail label="دسته‌های مرتبط">
          {railCategories.map(c=>{const image=getCategoryFallbackImage(c.slug);return <Link key={c.id} href={"/category/"+c.slug} className="group w-[152px] shrink-0 snap-start overflow-hidden rounded-[22px] border border-[#dfecea] bg-white p-2.5 shadow-[0_8px_24px_-20px_rgba(8,71,73,.45)] transition duration-300 hover:-translate-y-1 hover:border-[#8bded8] hover:shadow-[0_18px_32px_-22px_rgba(7,138,139,.28)] sm:w-[190px] sm:p-3">
            <div className="overflow-hidden rounded-[17px] border border-[#edf4f3] bg-gradient-to-br from-[#eaf7f5] via-[#fbfdfd] to-[#e6f4f2]">
              <CatalogImage src={image?.src} alt={image?.alt??c.name} className="aspect-[5/4] w-full" imageClassName="p-2 transition-transform duration-500 group-hover:scale-110"/>
            </div>
            <span className="mt-3 flex items-center justify-between gap-2 px-1 pb-1 text-[11px] font-black leading-5 text-[#26383b] group-hover:text-[#078a8b]"><span>{c.name}</span><span className="text-[#13aaa5]">←</span></span>
            <span className="block px-1 pb-1 text-[9px] text-[#8a9a9c]">مشاهده این گروه</span>
          </Link>;})}
        </HorizontalRail>
      </section>}

      <section className="mt-7">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b border-[#e7e7e7] pb-3">
          <div><h2 className="text-base font-black sm:text-lg">{category.name}؛ محصولات</h2><p className="mt-1 text-[10px] text-[#9298a0]">{count.toLocaleString("fa-IR")} محصول در این دسته</p></div>
          <details className="relative z-20">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-[#e4e4e4] bg-white px-3.5 py-2.5 text-[10px] font-bold text-[#454b55] transition hover:border-[#079b9a]"><SlidersHorizontal size={15}/> فیلتر و مرتب‌سازی</summary>
            <form method="get" className="absolute left-0 top-full mt-2 w-[min(90vw,360px)] rounded-2xl border border-[#e7e7e7] bg-white p-4 shadow-xl">
              <div className="mb-3 flex items-center justify-between"><b className="text-sm">فیلتر محصولات</b><Link href={"/category/"+category.slug} className="inline-flex items-center gap-1 text-[10px] text-[#8b929b]"><X size={12}/> پاک کردن</Link></div>
              <div className="grid gap-3">
                <label className="grid gap-1 text-[10px] text-[#818791]">نام یا مدل محصول<input name="q" defaultValue={f.q} placeholder="جست‌وجو..." className="rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-xs text-[#272b32]"/></label>
                <label className="grid gap-1 text-[10px] text-[#818791]">برند<select name="brand" defaultValue={f.brand??""} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs"><option value="">همه برندها</option>{(brands??[]).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="grid gap-1 text-[10px] text-[#818791]">حداقل قیمت<input name="minPrice" inputMode="numeric" defaultValue={f.minPrice} className="min-w-0 rounded-lg border border-[#e5e5e5] px-2 py-2.5 text-xs"/></label>
                  <label className="grid gap-1 text-[10px] text-[#818791]">حداکثر قیمت<input name="maxPrice" inputMode="numeric" defaultValue={f.maxPrice} className="min-w-0 rounded-lg border border-[#e5e5e5] px-2 py-2.5 text-xs"/></label>
                </div>
                <label className="grid gap-1 text-[10px] text-[#818791]">ترتیب نمایش<select name="sort" defaultValue={f.sort??"newest"} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs"><option value="newest">جدیدترین</option><option value="price_asc">ارزان‌ترین</option><option value="price_desc">گران‌ترین</option></select></label>
                {technicalKeys.length>0&&<>
                  <label className="grid gap-1 text-[10px] text-[#818791]">ویژگی فنی<select name="attributeKey" defaultValue={f.attributeKey??""} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs"><option value="">انتخاب ویژگی</option>{technicalKeys.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
                  <label className="grid gap-1 text-[10px] text-[#818791]">مقدار ویژگی<input name="attributeValue" defaultValue={f.attributeValue} placeholder="مثلاً DDR5 یا AM5" className="rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-xs"/></label>
                </>}
                <label className="flex items-center gap-2 rounded-lg border border-[#e8e8e8] px-3 py-2.5 text-xs"><input type="checkbox" name="inStock" value="1" defaultChecked={f.inStock==="1"}/> فقط کالاهای موجود</label>
              </div>
              <button className="mt-4 w-full rounded-lg bg-[#242424] py-3 text-xs font-bold text-white">اعمال فیلترها</button>
            </form>
          </details>
        </div>

        {error?<p className="mt-6 rounded-xl bg-red-50 p-5 text-sm text-red-700">دریافت محصولات با خطا مواجه شد.</p>:!products.length?<div className="mt-6 rounded-2xl border border-dashed border-[#d6d6d6] bg-white p-10 text-center"><PackageSearch className="mx-auto text-[#b8bcc2]" size={38}/><h3 className="mt-4 font-bold">{hasFilters?"با این فیلترها محصولی پیدا نکردیم":"فعلاً محصولی در این دسته نیست"}</h3><p className="mt-2 text-xs leading-6 text-[#868d96]">{hasFilters?"فیلترها را کمی تغییر بده و دوباره جست‌وجو کن.":"دسته‌های دیگر را هم ببین؛ این بخش با اضافه‌شدن مدل‌های تازه به‌روز می‌شود."}</p></div>:<div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {products.map(p=>{const rows=byProduct.get(p.id)??[];const best=priceFor(p.id);const stock=rows.reduce((n,v)=>n+Number(v.stock_quantity||0),0);const fallback=getProductFallbackImage(p.slug);const src=imageFor(p.id)??fallback?.src;return <ProductCard key={p.id} product={p} src={src} fallbackSrc={fallback?.src} price={best?Number(best.price_toman):null} priceLabel={best?.price_source_url?"قیمت مرجع بازار":"قیمت فروش"} stock={stock} brandName={brandName(p.brand_id)}/>;})}
        </div>}
        {cinematicVideo&&<div className="absolute bottom-4 right-5 z-20 flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-[#061b20]/70 px-3 py-2 text-[9px] font-black text-white shadow-lg backdrop-blur-md sm:right-7 sm:text-[10px]">
          <span className="text-[#aafff4]">DRAGON STORE</span>
          <span className="text-white/35">•</span>
          <span>{cinematicVideo.tagText}</span>
          {cinematicVideo.sourceUrl&&<a href={cinematicVideo.sourceUrl} target="_blank" rel="noreferrer" className="mr-1 border-r border-white/20 pr-2 font-semibold text-white/65 underline underline-offset-2">منبع اصلی</a>}
        </div>}
      </section>
    </div>
    <MobileDock/>
  </main>;
}
