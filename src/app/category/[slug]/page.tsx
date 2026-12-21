import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, PackageOpen, SlidersHorizontal } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductFallbackImage } from "@/lib/product-fallback-images";

export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;
 const supabase=await createClient();
 const {data}=await supabase.from("categories").select("name,description").eq("slug",slug).eq("is_active",true).maybeSingle();
 return {title:data?data.name+" | DRAGON STORE":"دسته‌بندی فروشگاه",description:data?.description??undefined};
}

type Filters={q?:string;brand?:string;minPrice?:string;maxPrice?:string;inStock?:string;attributeKey?:string;attributeValue?:string};
export default async function CategoryPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<Filters>}){
 const {slug}=await params;
 const filters=await searchParams;
 const supabase=await createClient();
 const {data:category}=await supabase.from("categories").select("id,name,slug,description,parent_id").eq("slug",slug).eq("is_active",true).maybeSingle();
 if(!category) notFound();
 const [{data:children},{data:brands},{data:parent}]=await Promise.all([supabase.from("categories").select("id,name,slug").eq("parent_id",category.id).eq("is_active",true).order("sort_order"),supabase.from("brands").select("id,name").eq("is_active",true).order("name"),category.parent_id?supabase.from("categories").select("slug").eq("id",category.parent_id).maybeSingle():Promise.resolve({data:null})]);
 const rootSlug=parent?.slug??category.slug;
 const keys=rootSlug==="laptops"?[["laptop_cpu","پردازنده"],["laptop_ram","رم"],["laptop_gpu","کارت گرافیک"],["laptop_storage","حافظه"],["laptop_screen_size","اندازه نمایشگر"]]:rootSlug==="computer-components"?[["cpu_socket","سوکت پردازنده"],["ram_type","نوع رم"],["motherboard_chipset","چیپست مادربرد"],["gpu_model","مدل کارت گرافیک"],["gpu_memory","حافظه گرافیک"]]:[];
 const ids=[category.id,...(children??[]).map(c=>c.id)];
 const {data:allProducts,error}=await supabase.from("products").select("id,name,slug,summary,brand_id").in("category_id",ids).eq("status","active").order("created_at",{ascending:false}).limit(100);
 let products=allProducts??[];
 if(filters.q){const q=filters.q.trim().toLocaleLowerCase("fa");products=products.filter(p=>p.name.toLocaleLowerCase("fa").includes(q)||(p.summary??"").toLocaleLowerCase("fa").includes(q));}
 if(filters.brand)products=products.filter(p=>p.brand_id===filters.brand);
 let idsAllowed=new Set(products.map(p=>p.id));
 if(filters.attributeKey&&filters.attributeValue&&keys.some(([key])=>key===filters.attributeKey)){const {data}=await supabase.from("product_attributes").select("product_id").eq("attribute_key",filters.attributeKey).ilike("attribute_value","%"+filters.attributeValue.replace(/[%_,]/g," ")+"%");const matched=new Set((data??[]).map(x=>x.product_id));idsAllowed=new Set([...idsAllowed].filter(id=>matched.has(id)));}
 const min=filters.minPrice&&/^\d+$/.test(filters.minPrice)?Number(filters.minPrice):null;const max=filters.maxPrice&&/^\d+$/.test(filters.maxPrice)?Number(filters.maxPrice):null;
 if((min!==null||max!==null||filters.inStock==="1")&&idsAllowed.size){let q=supabase.from("product_variants").select("product_id").in("product_id",[...idsAllowed]).eq("is_active",true);if(min!==null)q=q.gte("price_toman",min);if(max!==null)q=q.lte("price_toman",max);if(filters.inStock==="1")q=q.gt("stock_quantity",0);const {data}=await q;const matched=new Set((data??[]).map(x=>x.product_id));idsAllowed=new Set([...idsAllowed].filter(id=>matched.has(id)));}
 products=products.filter(p=>idsAllowed.has(p.id));
 const hasFilters=Object.values(filters).some(Boolean);
 const productIds=(products??[]).map(p=>p.id);
 const [{data:variants},{data:images}]=productIds.length?await Promise.all([
  supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url,price_checked_at").in("product_id",productIds).eq("is_active",true),
  supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",productIds).order("is_primary",{ascending:false}).order("sort_order")
 ]):[{data:[]},{data:[]}];
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] text-neutral-900">
  <header className="border-b border-neutral-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><Link href="/" className="font-black tracking-wide">DRAGON STORE</Link><Link href="/" className="flex items-center gap-2 text-sm text-neutral-500 hover:text-red-700"><ArrowRight size={16}/> صفحه اصلی</Link></div></header>
  <div className="mx-auto max-w-7xl px-5 py-10"><nav className="text-xs text-neutral-400"><Link href="/">خانه</Link> / <span className="text-neutral-700">{category.name}</span></nav>
   <div className="mt-5"><p className="text-xs font-bold tracking-widest text-red-700">STORE / CATEGORY</p><h1 className="mt-2 text-3xl font-black">{category.name}</h1>{category.description&&<p className="mt-3 text-sm text-neutral-500">{category.description} قیمت‌هایی که منبع دارند، قیمت مرجع بازار هستند و موجودی فروشگاه را تضمین نمی‌کنند.</p>}</div>
   {!!children?.length&&<div className="mt-7 flex flex-wrap gap-2">{children.map(c=><Link key={c.id} href={`/category/${c.slug}`} className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm transition hover:border-red-300 hover:text-red-700">{c.name}</Link>)}</div>}
   <form method="get" className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5">
    <h2 className="mb-4 flex items-center gap-2 font-bold"><SlidersHorizontal size={18}/> فیلتر محصولات</h2>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
     <label className="grid gap-1 text-xs text-neutral-500">جست‌وجو<input name="q" defaultValue={filters.q} className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm"/></label>
     <label className="grid gap-1 text-xs text-neutral-500">برند<select name="brand" defaultValue={filters.brand??""} className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm"><option value="">همه برندها</option>{(brands??[]).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
     <label className="grid gap-1 text-xs text-neutral-500">حداقل قیمت (تومان)<input name="minPrice" inputMode="numeric" defaultValue={filters.minPrice} className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm"/></label>
     <label className="grid gap-1 text-xs text-neutral-500">حداکثر قیمت (تومان)<input name="maxPrice" inputMode="numeric" defaultValue={filters.maxPrice} className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm"/></label>
     {keys.length>0&&<><label className="grid gap-1 text-xs text-neutral-500">ویژگی فنی<select name="attributeKey" defaultValue={filters.attributeKey??""} className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm"><option value="">انتخاب ویژگی</option>{keys.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label className="grid gap-1 text-xs text-neutral-500">مقدار ویژگی<input name="attributeValue" defaultValue={filters.attributeValue} placeholder="مثلاً AM5 یا DDR5" className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm"/></label></>}
     <label className="flex items-center gap-2 self-end rounded-lg border border-neutral-200 px-3 py-3 text-sm"><input type="checkbox" name="inStock" value="1" defaultChecked={filters.inStock==="1"}/> فقط کالاهای موجود</label>
    </div>
    <div className="mt-4 flex items-center gap-4"><button className="rounded-xl bg-neutral-950 px-5 py-3 text-sm font-bold text-white">اعمال فیلتر</button><Link href={"/category/"+category.slug} className="text-sm text-neutral-500">پاک کردن</Link><span className="mr-auto text-xs text-neutral-400">{products.length.toLocaleString("fa-IR")} محصول</span></div>
   </form>
   {error?<p className="mt-10 rounded-xl bg-red-50 p-5 text-sm text-red-800">دریافت محصولات با خطا مواجه شد.</p>:!products?.length?<div className="mt-10 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center"><PackageOpen className="mx-auto text-neutral-400" size={32}/><h2 className="mt-4 font-bold">{hasFilters?"محصولی با این فیلترها پیدا نشد":"هنوز محصولی در این دسته ثبت نشده است"}</h2><p className="mt-2 text-sm text-neutral-500">{hasFilters?"فیلترها را تغییر بده یا پاک کن.":"محصولات این بخش پس از ثبت و انتشار در اینجا نمایش داده می‌شوند."}</p></div>:<div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map(p=>{
    const v=(variants??[]).filter(x=>x.product_id===p.id);
    const available=v.filter(x=>x.stock_quantity>0);
    const lowest=v.length?[...v].sort((a,b)=>Number(a.price_toman)-Number(b.price_toman))[0]:null;const price=lowest?Number(lowest.price_toman):null;
    const img=(images??[]).find(x=>x.product_id===p.id);
    const databaseSrc=img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:null;
    const fallback=getProductFallbackImage(p.slug);
    const src=databaseSrc||fallback?.src||null;
    return <Link key={p.id} href={`/products/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_18px_42px_rgba(20,25,32,.08)]">
     <div className="grid aspect-square place-items-center bg-[radial-gradient(circle_at_50%_42%,#f0e6e3_0,#f6f2ed_48%,#ece9e2_100%)]">{src?<Image src={src} alt={fallback?.alt||p.name} width={480} height={480} unoptimized={!databaseSrc} className="h-full w-full object-contain p-5"/>:<div className="flex flex-col items-center gap-2 text-neutral-300"><PackageOpen size={42}/><span className="text-[9px] text-neutral-400">تصویر به‌زودی</span></div>}</div>
     <div className="p-4"><h2 className="font-bold leading-7">{p.name}</h2>{p.summary&&<p className="mt-2 line-clamp-2 text-xs leading-6 text-neutral-500">{p.summary}</p>}<div className="mt-4 flex items-end justify-between gap-2"><div>{price!==null?<><p className="text-xs text-neutral-400">{lowest?.price_source_url?"قیمت مرجع بازار":"قیمت فروش"}</p><p className="mt-1 font-black tabular-nums">{price.toLocaleString("fa-IR")} <span className="text-xs font-normal">تومان</span></p></>:<p className="text-xs text-neutral-400">قیمت اعلام نشده</p>}<p className="mt-1 text-[11px] text-neutral-400">{available.length?"موجود":"ناموجود"}</p></div><span className="inline-flex items-center gap-1 text-xs font-bold text-red-700">جزئیات <ArrowLeft size={14}/></span></div></div>
    </Link>
   })}</div>}
  </div>
 </main>;
}
