import Link from "next/link";
import { PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";
import HorizontalRail from "@/components/horizontal-rail";
import CatalogImage from "@/components/catalog-image";
import ProductCard from "@/components/product-card";
import { getCategoryFallbackImage,getProductFallbackImage } from "@/lib/product-fallback-images";
import { catalogSearchScore, catalogSearchTokens, matchesCatalogSearch } from "@/lib/catalog-search";

export const dynamic="force-dynamic";
type Filters={q?:string;category?:string;brand?:string;minPrice?:string;maxPrice?:string;inStock?:string;sort?:string};
export const metadata={title:"همه محصولات | DRAGON STORE",description:"جست‌وجو و مشاهده محصولات موبایل، گیمینگ، کامپیوتر و لوازم جانبی در دراگون استور."};
type ProductRow={id:string;name:string;slug:string;summary:string|null;brand_id:string|null;category_id:string|null;created_at:string};

export default async function ProductsPage({searchParams}:{searchParams:Promise<Filters>}) {
  const f=await searchParams;
  const supabase=await createClient();
  const [{data:categories},{data:brands}]=await Promise.all([
    supabase.from("categories").select("id,name,slug,parent_id").eq("is_active",true).order("sort_order"),
    supabase.from("brands").select("id,name").eq("is_active",true).order("name"),
  ]);
  let categoryIds:string[]|null=null;
  if(f.category){const {data:category}=await supabase.from("categories").select("id").eq("slug",f.category).eq("is_active",true).maybeSingle();if(category){const {data:children}=await supabase.from("categories").select("id").eq("parent_id",category.id).eq("is_active",true);categoryIds=[category.id,...(children??[]).map(c=>c.id)];}else categoryIds=[];}
  const {data:allProducts,error}=await supabase.from("products").select("id,name,slug,summary,brand_id,category_id,created_at").eq("status","active").order("created_at",{ascending:false}).limit(500);
  const catalogProducts=(allProducts??[]) as ProductRow[];
  const catalogCount=catalogProducts.length;
  let products=[...catalogProducts];
  if(categoryIds) products=products.filter(p=>categoryIds!.includes(p.category_id??""));
  if(f.brand) products=products.filter(p=>p.brand_id===f.brand);
  const searchScopeProducts=[...products];

  // Load the small active catalog once so search can also cover brand, SKU, variant names and specs.
  const ids=catalogProducts.map(p=>p.id);
  const [{data:variants},{data:images},{data:attributes}]=ids.length?await Promise.all([
    supabase.from("product_variants").select("product_id,sku,title,attributes,price_toman,stock_quantity,price_source_url,is_active").in("product_id",ids).eq("is_active",true),
    supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",ids).order("is_primary",{ascending:false}).order("sort_order"),
    supabase.from("product_attributes").select("product_id,attribute_key,attribute_group,attribute_label,attribute_value").in("product_id",ids),
  ]):[{data:[]},{data:[]},{data:[]}];
  const byProduct=new Map<string,typeof variants>();
  (variants??[]).forEach(v=>byProduct.set(v.product_id,[...(byProduct.get(v.product_id)??[]),v]));
  const attributesByProduct=new Map<string,typeof attributes>();
  (attributes??[]).forEach(a=>attributesByProduct.set(a.product_id,[...(attributesByProduct.get(a.product_id)??[]),a]));
  const bestPrice=(id:string)=>{const rows=byProduct.get(id)??[];const priced=rows.filter(v=>Number(v.price_toman)>0).sort((a,b)=>Number(a.price_toman)-Number(b.price_toman));return priced[0]??null;};
  const min=f.minPrice&&/^\d+$/.test(f.minPrice)?Number(f.minPrice):null;
  const max=f.maxPrice&&/^\d+$/.test(f.maxPrice)?Number(f.maxPrice):null;
  if(min!==null) products=products.filter(p=>{const v=bestPrice(p.id);return v&&Number(v.price_toman)>=min;});
  if(max!==null) products=products.filter(p=>{const v=bestPrice(p.id);return v&&Number(v.price_toman)<=max;});
  if(f.inStock==="1") products=products.filter(p=>(byProduct.get(p.id)??[]).some(v=>v.stock_quantity>0));
  if(f.sort==="price_asc"||f.sort==="price_desc") products=[...products].sort((a,b)=>{const av=bestPrice(a.id)?Number(bestPrice(a.id)!.price_toman):Number.MAX_SAFE_INTEGER;const bv=bestPrice(b.id)?Number(bestPrice(b.id)!.price_toman):Number.MAX_SAFE_INTEGER;return f.sort==="price_asc"?av-bv:bv-av;});
  else products=[...products].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime());
  const imageFor=(id:string)=>{const img=(images??[]).find(x=>x.product_id===id);return img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:null;};
  const brandFor=(id:string|null)=>id?(brands??[]).find(b=>b.id===id)?.name??null:null;
  const searchableValues=(p:ProductRow):Array<string|null|undefined>=>[
    p.name,p.slug,p.summary,brandFor(p.brand_id),
    ...(byProduct.get(p.id)??[]).flatMap(v=>[v.sku,v.title,JSON.stringify(v.attributes??{})]),
    ...(attributesByProduct.get(p.id)??[]).flatMap(a=>[a.attribute_key,a.attribute_group,a.attribute_label,a.attribute_value]),
  ];
  if(f.q?.trim()) products=products.filter(p=>matchesCatalogSearch(f.q!.slice(0,100),searchableValues(p)));
  const searchTokens=f.q?catalogSearchTokens(f.q.slice(0,100)):[];
  const searchSuggestions=f.q?.trim()&&!products.length
    ? searchScopeProducts
        .map(product=>({product,score:catalogSearchScore(f.q!.slice(0,100),searchableValues(product))}))
        .filter(item=>item.score>0&&item.score<searchTokens.length&&item.score>=Math.max(1,Math.ceil(searchTokens.length/2)))
        .sort((a,b)=>b.score-a.score)
        .slice(0,4)
    : [];
  const roots=(categories??[]).filter(c=>!c.parent_id);
  const hasFilters=Object.values(f).some(value=>Boolean(value?.trim()));

  return <main dir="rtl" className="min-h-screen bg-[#f7f7f7] pb-24 text-[#202124] md:pb-0">
    <StoreHeader searchQuery={f.q??""}/>
    <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <section className="relative isolate overflow-hidden rounded-[28px] border border-[#0b4245] bg-gradient-to-l from-[#071e24] via-[#086c70] to-[#0b3338] p-5 text-white shadow-[0_22px_50px_-36px_rgba(5,77,79,.65)] sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(105,245,230,.2),transparent_34%),radial-gradient(ellipse_at_4%_100%,rgba(255,255,255,.08),transparent_38%)]"/>
        <div className="pointer-events-none absolute -left-12 -top-20 size-56 rounded-full border border-white/10"/>
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[9px] font-black tracking-[.2em] text-[#a2fff5]">DRAGON STORE / DIGITAL & TECH</p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">همه محصولات</h1>
            <p className="mt-2 text-[11px] leading-7 text-white/75 sm:text-sm">موبایل، کالای دیجیتال، گیمینگ، لپ‌تاپ و قطعات کامپیوتر؛ دسته موردنظرت را انتخاب کن و مدل‌ها را با هم مقایسه کن.</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center backdrop-blur-sm">
            <b className="block text-2xl font-black tabular-nums">{(hasFilters?products.length:catalogCount).toLocaleString("fa-IR")}</b>
            <span className="mt-1 block text-[9px] font-bold text-white/70">{hasFilters?"نتیجه با فیلتر فعلی":"کالای فعال در کاتالوگ"}</span>
            {hasFilters&&<span className="mt-1 block text-[9px] text-white/55">از {catalogCount.toLocaleString("fa-IR")} کالای فعال</span>}
          </div>
        </div>
      </section>

      <section className="mt-5">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-extrabold">دسته‌بندی‌ها</h2><span className="text-[10px] text-[#969ba3]">انتخاب سریع</span></div>
        <HorizontalRail label="دسته‌بندی‌ها">
          {roots.map(c=>{const image=getCategoryFallbackImage(c.slug);return <Link key={c.id} href={"/category/"+c.slug} className="group w-[158px] shrink-0 snap-start overflow-hidden rounded-[22px] border border-[#dfecea] bg-white p-2.5 shadow-[0_8px_24px_-20px_rgba(8,71,73,.45)] transition duration-300 hover:-translate-y-1 hover:border-[#8bded8] hover:shadow-[0_18px_32px_-22px_rgba(7,138,139,.28)] sm:w-[194px] sm:p-3">
            <div className="overflow-hidden rounded-[17px] border border-[#edf4f3] bg-gradient-to-br from-[#eaf7f5] via-[#fbfdfd] to-[#e6f4f2]">
              <CatalogImage src={image?.src} alt={image?.alt??c.name} className="aspect-[5/4] w-full" imageClassName="p-2 transition-transform duration-500 group-hover:scale-110"/>
            </div>
            <span className="mt-3 flex min-h-8 items-center justify-between gap-2 px-1 pb-1 text-[11px] font-black leading-5 text-[#26383b] group-hover:text-[#078a8b]"><span>{c.name}</span><span className="text-[#13aaa5]">←</span></span>
            <span className="block px-1 pb-1 text-[9px] text-[#8a9a9c]">ورود به دسته‌بندی</span>
          </Link>;})}
        </HorizontalRail>
      </section>

      <section className="mt-5 rounded-2xl border border-[#e9e9e9] bg-white p-3.5 sm:p-5">
        <details>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold"><span className="inline-flex items-center gap-2"><SlidersHorizontal size={17}/> فیلتر و مرتب‌سازی</span><span className="text-[10px] font-normal text-[#90969e]">انتخاب برند، قیمت و ترتیب نمایش</span></summary>
          <form method="get" className="mt-4 grid gap-3 border-t border-[#f0f0f0] pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-1 text-[10px] text-[#818791]">نام یا مدل<input name="q" defaultValue={f.q} placeholder="مثلاً iPhone یا Galaxy" className="rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-xs"/></label>
            <label className="grid gap-1 text-[10px] text-[#818791]">دسته‌بندی<select name="category" defaultValue={f.category??""} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs"><option value="">همه دسته‌ها</option>{roots.map(root=><optgroup key={root.id} label={root.name}><option value={root.slug}>{root.name}</option>{(categories??[]).filter(c=>c.parent_id===root.id).map(child=><option key={child.id} value={child.slug}>{child.name}</option>)}</optgroup>)}</select></label>
            <label className="grid gap-1 text-[10px] text-[#818791]">برند<select name="brand" defaultValue={f.brand??""} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs"><option value="">همه برندها</option>{(brands??[]).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
            <label className="grid gap-1 text-[10px] text-[#818791]">مرتب‌سازی<select name="sort" defaultValue={f.sort??"newest"} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs"><option value="newest">جدیدترین</option><option value="price_asc">ارزان‌ترین</option><option value="price_desc">گران‌ترین</option></select></label>
            <label className="grid gap-1 text-[10px] text-[#818791]">حداقل قیمت<input name="minPrice" inputMode="numeric" defaultValue={f.minPrice} className="rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-xs"/></label>
            <label className="grid gap-1 text-[10px] text-[#818791]">حداکثر قیمت<input name="maxPrice" inputMode="numeric" defaultValue={f.maxPrice} className="rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-xs"/></label>
            <label className="flex items-center gap-2 self-end rounded-lg border border-[#e8e8e8] px-3 py-3 text-xs"><input type="checkbox" name="inStock" value="1" defaultChecked={f.inStock==="1"}/> فقط کالاهای موجود</label>
            <div className="flex items-end gap-2"><button className="flex-1 rounded-lg bg-[#242424] py-3 text-xs font-bold text-white">اعمال فیلتر</button><Link href="/products" className="inline-flex items-center gap-1 px-2 py-3 text-xs text-[#818791]"><X size={13}/> پاک‌کردن</Link></div>
          </form>
        </details>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-end justify-between"><div><h2 className="text-base font-black">کاتالوگ محصولات</h2><p className="mt-1 text-[10px] text-[#9298a0]">جست‌وجو در نام، برند، کد کالا، تنوع و مشخصات فنی.</p></div><span className="text-[10px] font-bold text-[#777]">{products.length.toLocaleString("fa-IR")} نتیجه{hasFilters? " از "+catalogCount.toLocaleString("fa-IR")+" کالا":""}</span></div>
        {error?<p className="rounded-xl bg-red-50 p-5 text-sm text-red-700">دریافت کاتالوگ ناموفق بود.</p>:!products.length?<div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center sm:p-10"><PackageSearch className="mx-auto text-neutral-300" size={38}/><h3 className="mt-4 font-bold">{f.q?.trim() ? "مدل «"+f.q.trim()+"» دقیقاً در کاتالوگ پیدا نشد" : hasFilters?"محصولی با این فیلترها پیدا نشد":"هنوز محصولی برای نمایش وجود ندارد"}</h3><p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-neutral-500">{f.q?.trim()?"نام برند، شماره مدل یا عبارت کوتاه‌تری را امتحان کن. جست‌وجو، مشخصات و کد تنوع را هم بررسی می‌کند.":"فیلترهای قیمت، دسته، برند یا موجودی را تغییر بده."}</p><Link href="/products" className="mt-4 inline-block rounded-lg bg-[#edf9f8] px-4 py-2.5 text-xs font-bold text-[#078a8b]">پاک کردن فیلترها</Link></div>:<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{products.map(p=>{const rows=byProduct.get(p.id)??[];const best=bestPrice(p.id);const stock=rows.reduce((n,v)=>n+Number(v.stock_quantity||0),0);const fallback=getProductFallbackImage(p.slug);const src=imageFor(p.id)??fallback?.src;return <ProductCard key={p.id} product={p} src={src} fallbackSrc={fallback?.src} price={best?Number(best.price_toman):null} priceLabel={best?.price_source_url?"قیمت مرجع بازار":"قیمت فروش"} stock={stock} brandName={brandFor(p.brand_id)}/>;})}</div>}
        {searchSuggestions.length>0&&<div className="mt-6 rounded-2xl border border-[#dce9e8] bg-white p-4 sm:p-5"><h3 className="font-black text-[#20383b]">نزدیک‌ترین نتیجه‌ها (نه تطابق دقیق مدل)</h3><p className="mt-1 text-[10px] leading-5 text-neutral-500">این کالاها فقط بخشی از واژه‌های جست‌وجو را دارند؛ پیش از خرید، مدل دقیق را بررسی کن.</p><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{searchSuggestions.map(({product,score})=>{const rows=byProduct.get(product.id)??[];const best=bestPrice(product.id);const stock=rows.reduce((n,v)=>n+Number(v.stock_quantity||0),0);const fallback=getProductFallbackImage(product.slug);return <div key={product.id} className="min-w-0"><ProductCard product={product} src={imageFor(product.id)??fallback?.src} fallbackSrc={fallback?.src} price={best?Number(best.price_toman):null} priceLabel={best?.price_source_url?"قیمت مرجع بازار":"قیمت فروش"} stock={stock} brandName={brandFor(product.brand_id)}/><p className="mt-2 text-center text-[10px] font-semibold text-[#8b7771]">تطابق {score} از {searchTokens.length} واژه</p></div>})}</div></div>}
      </section>
    </div>
    <MobileDock/>
  </main>;
}
