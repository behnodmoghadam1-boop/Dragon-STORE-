import Link from "next/link";
import { ExternalLink, Info, PackageCheck, ShoppingCart } from "lucide-react";
import CatalogImage from "@/components/catalog-image";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";
import HorizontalRail from "@/components/horizontal-rail";
import ProductCard from "@/components/product-card";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addToCart } from "@/app/cart/actions";
import { toggleWishlist } from "@/app/account/wishlist/actions";
import CompareButton from "@/components/compare-button";
import { getProductFallbackImage } from "@/lib/product-fallback-images";

type SpecRow = { group: string; label: string; value: string };
function isRecord(value: unknown): value is Record<string, unknown> {
 return typeof value === "object" && value !== null && !Array.isArray(value);
}
function specRows(input: unknown): SpecRow[] {
 const rows: SpecRow[] = [];
 if (Array.isArray(input)) {
  for (const item of input) if (isRecord(item)) {
   const group=String(item.group??"مشخصات");
   const label=String(item.label??item.name??"");
   const value=item.value;
   if(label&&value!==undefined&&value!==null) rows.push({group,label,value:String(value)});
  }
 } else if (isRecord(input)) {
  for (const [group,items] of Object.entries(input)) {
   if (Array.isArray(items)) {
    for (const item of items) if (isRecord(item)) {
     const label=String(item.label??item.name??"");
     const value=item.value;
     if(label&&value!==undefined&&value!==null) rows.push({group,label,value:String(value)});
    }
   } else if (isRecord(items)) {
    for (const [label,value] of Object.entries(items)) if(value!==undefined&&value!==null) rows.push({group,label,value:String(value)});
   }
  }
 }
 return rows;
}

export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params; const supabase=await createClient();
 const {data}=await supabase.from("products").select("name,summary").eq("slug",slug).eq("status","active").maybeSingle();
 return {title:data?data.name+" | DRAGON STORE":"محصول",description:data?.summary??undefined};
}
function embed(raw:string){
 try{
  const url=new URL(raw);
  if(url.protocol!=="https:"||url.username||url.password)return null;
  const host=url.hostname.toLowerCase();
  const youtubeHosts=["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"];
  if(host==="youtu.be"||youtubeHosts.includes(host)){
   let id="";
   if(host==="youtu.be") id=url.pathname.split("/").filter(Boolean)[0]??"";
   else if(url.pathname==="/watch") id=url.searchParams.get("v")??"";
   else id=url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1]??"";
   return /^[A-Za-z0-9_-]{11}$/.test(id)?"https://www.youtube-nocookie.com/embed/"+id+"?start=0&end=60&rel=0":null;
  }
  if(["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(host)){
   const id=url.pathname.match(/^(?:\/video)?\/(\d+)\/?$/)?.[1]??"";
   return /^\d+$/.test(id)?"https://player.vimeo.com/video/"+id:null;
  }
 }catch{}
 return null;
}
export default async function ProductPublicPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const supabase=await createClient();
 const {data:p}=await supabase.from("products").select("id,name,slug,summary,description,specifications,category_id,brand_id").eq("slug",slug).eq("status","active").maybeSingle();
 if(!p)notFound();
 const sameCategoryQuery=p.category_id
  ?supabase.from("products").select("id,name,slug,summary,brand_id,category_id").eq("category_id",p.category_id).eq("status","active").neq("id",p.id).limit(20)
  :Promise.resolve({data:[]});
 const sameBrandQuery=p.brand_id
  ?supabase.from("products").select("id,name,slug,summary,brand_id,category_id").eq("brand_id",p.brand_id).eq("status","active").neq("id",p.id).limit(20)
  :Promise.resolve({data:[]});
 const [{data:variants},{data:images},{data:videos},{data:category},{data:attributes},{data:sameCategoryRaw},{data:sameBrandRaw}]=await Promise.all([
  supabase.from("product_variants").select("id,title,sku,attributes,price_toman,stock_quantity,price_source_url,price_checked_at").eq("product_id",p.id).eq("is_active",true).order("price_toman"),
  supabase.from("product_images").select("id,storage_path,alt_text,is_primary,sort_order").eq("product_id",p.id).order("is_primary",{ascending:false}).order("sort_order"),
  supabase.from("product_videos").select("id,title,storage_path,video_url").eq("product_id",p.id).order("created_at"),
  p.category_id?supabase.from("categories").select("name,slug").eq("id",p.category_id).maybeSingle():Promise.resolve({data:null}),
  supabase.from("product_attributes").select("attribute_group,attribute_label,attribute_value").eq("product_id",p.id).order("attribute_group"),
  sameCategoryQuery,
  sameBrandQuery
 ]);
 const {data:campaignLinks}=await supabase.from("storefront_campaign_products")
  .select("campaign_id,discount_percent").eq("product_id",p.id);
 const campaignIds=[...new Set((campaignLinks??[]).map(row=>row.campaign_id))];
 const {data:activeSaleCampaigns}=campaignIds.length
  ?await supabase.from("storefront_campaigns").select("id,starts_at,ends_at")
   .in("id",campaignIds).eq("campaign_type","sale").eq("is_active",true)
  :{data:[]};
 const validSaleIds=new Set((activeSaleCampaigns??[]).filter(c=>
  (!c.starts_at||new Date(c.starts_at).getTime()<=Date.now())
  &&(!c.ends_at||new Date(c.ends_at).getTime()>Date.now())
 ).map(c=>c.id));
 const campaignDiscountPercent=Math.max(0,...(campaignLinks??[])
  .filter(row=>validSaleIds.has(row.campaign_id)).map(row=>Number(row.discount_percent)||0));

 const variantLabels:Record<string,string>={
  model:"مدل دقیق",color:"رنگ",ram_gb:"رم",storage_gb:"حافظه داخلی",capacity_mah:"ظرفیت باتری",
  power_w:"توان",connector:"نوع اتصال",length_m:"طول کابل",connectivity:"نوع اتصال شبکه",
  panel:"نوع پنل",size_in:"اندازه نمایشگر",resolution:"وضوح تصویر",cooler_type:"نوع خنک‌کننده",
  case_mm:"اندازه بدنه",band:"نوع بند",includes_cable:"کابل همراه",platform:"سازگاری",edition:"نسخه"
 };
 const attributeSpecs:SpecRow[]=(attributes??[]).map(a=>({group:a.attribute_group,label:a.attribute_label,value:a.attribute_value}));
 const variantSpecs:SpecRow[]=(variants??[]).flatMap(v=>{
  const rows:SpecRow[]=[];
  if(isRecord(v.attributes)){
   for(const [key,value] of Object.entries(v.attributes)){
    if(value===null||value===undefined||value==="")continue;
    const label=variantLabels[key]??key.replace(/_/g," ");
    rows.push({group:"مشخصات تنوع",label,value:typeof value==="boolean"?(value?"دارد":"ندارد"):String(value)});
   }
  }
  if(v.title) rows.push({group:"پیکربندی فروش",label:"تنوع ثبت‌شده",value:v.title});
  return rows;
 });
 const rawSpecs=[...specRows(p.specifications),...attributeSpecs,...variantSpecs];
 const specs=rawSpecs.filter((row,index)=>rawSpecs.findIndex(other=>other.group===row.group&&other.label===row.label&&other.value===row.value)===index);
 const grouped=specs.reduce<Record<string,SpecRow[]>>((acc,s)=>{(acc[s.group]??=[]).push(s);return acc;},{});
 // Prefer products from the same brand across categories, then fill with same-category alternatives.
 const related=Array.from(new Map([...(sameBrandRaw??[]),...(sameCategoryRaw??[])].map(item=>[item.id,item] as const)).values()).slice(0,8);
 const relatedIds=related.map(item=>item.id);
 const [{data:relatedVariants},{data:relatedImages}]=relatedIds.length?await Promise.all([
  supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url,is_active").in("product_id",relatedIds).eq("is_active",true),
  supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",relatedIds).order("is_primary",{ascending:false}).order("sort_order")
 ]):[{data:[]},{data:[]}];
 const relatedCards=related.map(item=>{
  const rows=(relatedVariants??[]).filter(v=>v.product_id===item.id);
  const priced=rows.filter(v=>Number(v.price_toman)>0).sort((a,b)=>Number(a.price_toman)-Number(b.price_toman))[0]??null;
  const image=(relatedImages??[]).find(im=>im.product_id===item.id);
  const databaseImage=image?supabase.storage.from("product-images").getPublicUrl(image.storage_path).data.publicUrl:null;
  const fallback=getProductFallbackImage(item.slug);
  return {item,src:databaseImage??fallback?.src??null,fallbackSrc:fallback?.src??null,price:priced?Number(priced.price_toman):null,priceLabel:priced?.price_source_url?"قیمت مرجع بازار":"قیمت فروش",stock:rows.reduce((total,row)=>total+Number(row.stock_quantity||0),0)};
 });
 const photos=images??[];
 const fallbackImage=getProductFallbackImage(p.slug);
 const hasSellableVariant=(variants??[]).some(v=>v.stock_quantity>0&&Number(v.price_toman)>0&&!v.price_source_url);
 const {data:{user}}=await supabase.auth.getUser();
 const {data:wishlistEntry}=user?await supabase.from("wishlists").select("id").eq("user_id",user.id).eq("product_id",p.id).maybeSingle():{data:null};
 return <main dir="rtl" className="min-h-screen bg-[#f1f7f7] pb-24 text-[#172326] md:pb-0">
  <StoreHeader/>
  <div className="mx-auto max-w-7xl px-4 py-5 sm:px-5 md:py-8">
   <nav className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-[#dce9e8] bg-white px-4 py-2 text-[11px] text-neutral-500 shadow-sm"><Link href="/">خانه</Link>{category&&<> / <Link href={"/category/"+category.slug}>{category.name}</Link></>} / <span className="text-neutral-700">{p.name}</span></nav>
   <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.05fr_.95fr] lg:gap-8">
    <div className="grid content-start gap-3 sm:grid-cols-2">
      {photos.length ? photos.map(img=><div key={img.id} className="overflow-hidden rounded-2xl border border-[#e9e9e9] bg-white"><CatalogImage src={supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl} fallbackSrc={fallbackImage?.src} alt={img.alt_text||p.name} className="aspect-square" imageClassName="p-4"/></div>) : <div className="overflow-hidden rounded-2xl border border-[#e9e9e9] bg-white"><CatalogImage src={fallbackImage?.src??null} alt={p.name} className="aspect-square" imageClassName="p-4"/></div>}
    </div>
    <div className="overflow-hidden rounded-[30px] border border-[#dbe9e8] bg-white shadow-[0_18px_50px_-36px_rgba(8,62,64,.45)]">
     <div className="relative overflow-hidden bg-gradient-to-br from-[#0b171b] via-[#10282c] to-[#0d4242] p-5 text-white sm:p-7">
      <div className="absolute -left-12 -top-16 size-48 rounded-full border border-white/10 bg-white/[0.03]"/>
      <div className="relative flex flex-wrap items-center gap-2">
       <span className="rounded-full border border-[#36cbc3]/30 bg-[#36cbc3]/10 px-3 py-1 text-[10px] font-bold tracking-wider text-[#8af0e8]">DRAGON STORE</span>
       {category&&<span className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-white/75">{category.name}</span>}
      </div>
      <h1 className="relative mt-4 text-2xl font-black leading-[1.8] sm:text-3xl">{p.name}</h1>
      {p.summary&&<p className="relative mt-2 max-w-2xl text-sm leading-8 text-white/75">{p.summary}</p>}
      <div className="relative mt-5 flex flex-wrap items-center gap-2">
       <CompareButton slug={p.slug} appearance="hero"/>
       {user?<form action={toggleWishlist}><input type="hidden" name="productId" value={p.id}/><input type="hidden" name="slug" value={p.slug}/><button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-4 py-2.5 text-xs font-black text-white shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-[#8df6ec] hover:bg-white/20">{wishlistEntry?"حذف از علاقه‌مندی‌ها":"افزودن به علاقه‌مندی‌ها"}</button></form>:<Link href={"/login?next="+encodeURIComponent("/products/"+p.slug)} className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15">ورود برای ذخیره علاقه‌مندی</Link>}
      </div>
     </div>

     <section id="purchase" className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
       <div><p className="text-[10px] font-black tracking-[.18em] text-[#078a8b]">PURCHASE OPTIONS</p><h2 className="mt-1 text-lg font-black sm:text-xl">انتخاب مدل و خرید</h2></div>
       <span className={hasSellableVariant?"rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700":"rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800"}>{hasSellableVariant?"آماده سفارش":"اطلاعات فروش در حال تکمیل"}</span>
      </div>
      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#d9eeee] bg-[#f3fafa] p-3 text-xs leading-6 text-[#456366]">
       <Info size={17} className="mt-0.5 shrink-0 text-[#078a8b]"/>
       <p>قیمت‌هایی که منبع بازار دارند، صرفاً قیمت مرجع برای مقایسه‌اند؛ قیمت قطعی فروش فقط پس از تأیید فروشگاه معتبر است.</p>
      </div>
      {!variants?.length?<div className="mt-4 rounded-2xl border border-dashed border-[#d7e6e5] bg-[#fbfdfd] p-5 text-center">
       <PackageCheck size={26} className="mx-auto text-[#8aa6a6]"/>
       <p className="mt-3 font-bold text-neutral-800">اطلاعات فروش این کالا هنوز تکمیل نشده</p>
       <p className="mt-2 text-xs leading-6 text-neutral-500">پس از ثبت تنوع، قیمت فروش و موجودی واقعی، امکان سفارش این محصول فعال می‌شود.</p>
      </div>: <div className="mt-3 space-y-2.5">
       {variants.map(v=>{
        const discountPercent=v.price_source_url?0:campaignDiscountPercent;
        const discountedPrice=discountPercent>0?Math.round(Number(v.price_toman)*(100-discountPercent)/100):Number(v.price_toman);
        return (
        <article key={v.id} className="rounded-2xl border border-[#dfeae9] bg-white p-3.5 shadow-[0_4px_18px_-18px_rgba(8,74,75,.3)] transition hover:border-[#a9d8d5] sm:p-4">
         <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
           <p className="text-sm font-black text-[#172d31]">{v.title||"مدل اصلی"}</p>
           <p className="mt-1 text-[11px] leading-5 text-neutral-500">{Object.values(v.attributes??{}).map(String).join(" · ")||"تنوع استاندارد کالا"}</p>
          </div>
          <span className={v.stock_quantity>0&&!v.price_source_url&&Number(v.price_toman)>0?"shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700":"shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800"}>{v.stock_quantity<=0?"ناموجود":v.price_source_url||Number(v.price_toman)<=0?"قیمت فروش ثبت نشده":"قابل سفارش"}</span>
         </div>
         <div className="mt-3 flex flex-col gap-3 border-t border-dashed border-[#e6eeee] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 rounded-xl border border-[#dcefed] bg-gradient-to-l from-[#f0faf9] to-[#f8fcfc] px-3.5 py-3">
           <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#547175]">{v.price_source_url?"قیمت مرجع بازار":"قیمت فروش ثبت‌شده"}</span>
            {v.price_source_url&&<span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold text-[#087f82]">صرفاً جهت مقایسه</span>}
            {discountPercent>0&&!v.price_source_url&&<span className="rounded-full bg-rose-50 px-2 py-1 text-[9px] font-black text-rose-700">{discountPercent.toLocaleString("fa-IR")}٪ تخفیف جشنواره</span>}
           </div>
           <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <b className="text-[21px] font-black tabular-nums text-[#102f34] sm:text-2xl">{discountedPrice.toLocaleString("fa-IR")}</b>
            <span className="text-[11px] font-semibold text-neutral-500">تومان</span>
            {discountPercent>0&&!v.price_source_url&&<span className="text-[10px] text-slate-400 line-through">{Number(v.price_toman).toLocaleString("fa-IR")} تومان</span>}
           </div>
           <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            {v.price_source_url&&<a href={v.price_source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#078a8b] underline underline-offset-4"><ExternalLink size={12}/> مشاهده منبع قیمت</a>}
            {v.price_checked_at&&<span className="text-[9px] text-neutral-400">آخرین بررسی: {new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeZone:"Asia/Tehran"}).format(new Date(v.price_checked_at))}</span>}
           </div>
          </div>
          {v.stock_quantity>0&&Number(v.price_toman)>0&&!v.price_source_url?<form action={addToCart} className="grid w-full grid-cols-[76px_minmax(0,1fr)] items-end gap-2 sm:w-[220px] sm:grid-cols-1">
           <input type="hidden" name="variantId" value={v.id}/>
           <label className="grid gap-1 text-[10px] font-semibold text-neutral-600">تعداد<input aria-label="تعداد" name="quantity" type="number" min="1" max={Math.min(50,v.stock_quantity)} defaultValue="1" className="h-11 w-full rounded-xl border border-[#dce8e7] bg-[#f9fcfc] px-2 text-center text-sm font-bold text-neutral-900 outline-none focus:border-[#079b9a]"/></label>
           <button className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#078a8b] to-[#12b8b2] px-3 py-3 text-[11px] font-black text-white shadow-[0_8px_18px_-12px_rgba(7,138,139,.8)] transition hover:-translate-y-0.5 hover:shadow-lg"><ShoppingCart size={16}/> افزودن به سبد خرید</button>
          </form>:<div className="flex w-full items-center gap-2 rounded-xl border border-[#f1e5c7] bg-[#fffaf0] px-3 py-3 text-[11px] leading-6 text-[#76551f] sm:max-w-[235px]">
           <PackageCheck size={18} className="shrink-0 text-[#9b742d]"/>
           <span><b className="block font-black">فعلاً قابل سفارش نیست</b><span className="text-[10px]">{v.price_source_url?"این عدد فقط قیمت مرجع بازار است؛ قیمت فروش نهایی باید ثبت شود.":Number(v.price_toman)<=0?"قیمت فروش معتبر هنوز ثبت نشده است.":"بعد از ثبت موجودی واقعی، سفارش این مدل فعال می‌شود."}</span></span>
          </div>}
         </div>
        </article>
       );})}
      </div>}
     </section>
     {p.description&&<section className="mx-4 mb-5 rounded-2xl border border-[#e3eceb] bg-[#fbfdfd] p-4 sm:mx-6 sm:mb-6 sm:p-5"><p className="text-[10px] font-black tracking-[.16em] text-[#078a8b]">ABOUT THIS PRODUCT</p><h2 className="mt-1 font-black">معرفی محصول</h2><p className="mt-3 whitespace-pre-line text-sm leading-8 text-neutral-600">{p.description}</p></section>}
    </div>
   </div>
   <section className="mt-12"><h2 className="text-xl font-black">مشخصات فنی</h2>{!!Object.keys(grouped).length?<div className="mt-5 grid gap-4 md:grid-cols-2">{Object.entries(grouped).map(([group,rows])=><div key={group} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><h3 className="bg-neutral-50 px-5 py-3 font-bold">{group}</h3>{rows.map((s,i)=><div key={i} className="grid grid-cols-2 gap-3 border-t border-neutral-100 px-5 py-3 text-sm"><span className="text-neutral-500">{s.label}</span><span className="font-medium">{String(s.value)}</span></div>)}</div>)}</div>:<p className="mt-4 rounded-2xl border border-dashed border-neutral-300 bg-white p-5 text-sm leading-7 text-neutral-500">جزئیات فنی این مدل هنوز از سوی فروشگاه تأیید و ثبت نشده است.</p>}</section>
   <section className="mt-12"><h2 className="text-xl font-black">ویدیوی معرفی و بررسی</h2>{!!videos?.length&&<div className="mt-5 grid gap-5 md:grid-cols-2">{videos.map(v=>{const src=v.storage_path?supabase.storage.from("product-videos").getPublicUrl(v.storage_path).data.publicUrl:embed(v.video_url??"");return <article key={v.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><div className="aspect-video bg-neutral-950">{v.storage_path?<video src={src ?? undefined} controls playsInline preload="metadata" className="h-full w-full"/>:src?<iframe src={src} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="h-full w-full"/>:<p className="p-4 text-sm text-white">ویدیو قابل نمایش نیست.</p>}</div><h3 className="px-4 pt-4 pb-1 font-bold">{v.title}</h3>{v.video_url&&<p className="px-4 pb-4 text-[11px] leading-5 text-amber-700">از این ویدیوی مرجع، حداکثر ۶۰ ثانیهٔ اول در فروشگاه پخش می‌شود.</p>}</article>})}</div>}
   {!videos?.length&&<div className="mt-4 rounded-2xl border border-dashed border-neutral-300 bg-white p-5"><p className="text-sm font-bold">ویدیوی اختصاصی و تأییدشده‌ای برای این مدل هنوز ثبت نشده است.</p><p className="mt-2 text-xs leading-6 text-neutral-500">این لینک فقط برای پیدا کردن منابع عمومی است و به معنی انتشار یا تأیید ویدیوی یک‌دقیقه‌ای در فروشگاه نیست. ویدیوی این بخش باید دقیقاً مربوط به همین مدل و حداکثر ۶۰ ثانیه باشد.</p><a href={"https://www.youtube.com/results?search_query="+encodeURIComponent(p.name+" review test")} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-lg bg-[#079b9a] px-4 py-2.5 text-xs font-bold text-white">جست‌وجوی ویدیوی معرفی این مدل</a></div>}
   </section>
   {!!relatedCards.length&&<section className="mt-12">
    <div className="mb-3 flex items-end justify-between"><div><p className="text-[9px] font-black tracking-[.18em] text-[#078a8b]">YOU MAY ALSO LIKE</p><h2 className="mt-1 text-xl font-black">محصولات مشابه</h2><p className="mt-1 text-xs text-neutral-500">مدل‌های هم‌گروه و گزینه‌های نزدیک به این کالا</p></div>{category?.slug&&<Link href={"/category/"+category.slug} className="text-xs font-bold text-[#078a8b]">مشاهده همه</Link>}</div>
    <HorizontalRail label="محصولات مشابه">
     {relatedCards.map(({item,src,fallbackSrc,price,priceLabel,stock})=><div key={item.id} className="w-[190px] shrink-0 snap-start sm:w-[225px]"><ProductCard product={item} src={src} fallbackSrc={fallbackSrc} price={price} priceLabel={priceLabel} stock={stock}/></div>)}
    </HorizontalRail>
   </section>}
  </div>
  <MobileDock/>
 </main>;
}
