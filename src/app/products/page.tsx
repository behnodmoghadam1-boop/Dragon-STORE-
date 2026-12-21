import Link from "next/link";
import Image from "next/image";
import {createClient} from "@/lib/supabase/server";
import {getProductFallbackImage} from "@/lib/product-fallback-images";
import {ArrowLeft,ArrowRight,PackageOpen,SlidersHorizontal} from "lucide-react";
export const dynamic="force-dynamic";
type Filters={q?:string;category?:string;brand?:string;minPrice?:string;maxPrice?:string;inStock?:string;sort?:string};
export const metadata={title:"همه محصولات | DRAGON STORE",description:"جست‌وجو و مشاهده محصولات موبایل، گیمینگ، کامپیوتر و لوازم جانبی در دراگون استور."};
export default async function ProductsPage({searchParams}:{searchParams:Promise<Filters>}){
 const f=await searchParams;const supabase=await createClient();
 const [{data:categories},{data:brands}]=await Promise.all([
  supabase.from("categories").select("id,name,slug,parent_id").eq("is_active",true).order("sort_order"),
  supabase.from("brands").select("id,name").eq("is_active",true).order("name")
 ]);
 let categoryIds:string[]|null=null;
 if(f.category){const {data:category}=await supabase.from("categories").select("id").eq("slug",f.category).eq("is_active",true).maybeSingle();if(category){const {data:children}=await supabase.from("categories").select("id").eq("parent_id",category.id).eq("is_active",true);categoryIds=[category.id,...(children??[]).map(c=>c.id)];}else categoryIds=[];}
 const {data:allProducts,error}=await supabase.from("products").select("id,name,slug,summary,brand_id,category_id,created_at").eq("status","active").order("created_at",{ascending:false}).limit(250);
 let products=allProducts??[];
 if(categoryIds)products=products.filter(p=>categoryIds!.includes(p.category_id??""));
 if(f.q){const q=f.q.trim().slice(0,100).toLocaleLowerCase("fa");products=products.filter(p=>p.name.toLocaleLowerCase("fa").includes(q)||(p.summary??"").toLocaleLowerCase("fa").includes(q));}
 if(f.brand)products=products.filter(p=>p.brand_id===f.brand);
 let allowed=new Set(products.map(p=>p.id));
 const min=f.minPrice&&/^\d+$/.test(f.minPrice)?Number(f.minPrice):null;
 const max=f.maxPrice&&/^\d+$/.test(f.maxPrice)?Number(f.maxPrice):null;
 if((min!==null||max!==null||f.inStock==="1")&&allowed.size){let query=supabase.from("product_variants").select("product_id").in("product_id",[...allowed]).eq("is_active",true);if(min!==null)query=query.gte("price_toman",min);if(max!==null)query=query.lte("price_toman",max);if(f.inStock==="1")query=query.gt("stock_quantity",0);const {data}=await query;const matched=new Set((data??[]).map(v=>v.product_id));allowed=new Set([...allowed].filter(id=>matched.has(id)));}
 products=products.filter(p=>allowed.has(p.id));
 const ids=products.map(p=>p.id);
 const [{data:variants},{data:images}]=ids.length?await Promise.all([
  supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url,price_checked_at").in("product_id",ids).eq("is_active",true),
  supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",ids).order("is_primary",{ascending:false}).order("sort_order")
 ]):[{data:[]},{data:[]}];
 const getBestVariant=(id:string)=>(variants??[]).filter(v=>v.product_id===id).sort((a,b)=>Number(a.price_toman)-Number(b.price_toman))[0]??null;const getPrice=(id:string)=>{const best=getBestVariant(id);return best?Number(best.price_toman):null;};
 products=[...products].sort((a,b)=>f.sort==="price_asc"?(getPrice(a.id)??Number.MAX_SAFE_INTEGER)-(getPrice(b.id)??Number.MAX_SAFE_INTEGER):f.sort==="price_desc"?(getPrice(b.id)??-1)-(getPrice(a.id)??-1):new Date(b.created_at).getTime()-new Date(a.created_at).getTime());
 const categorySlugById = new Map((categories??[]).map(c=>[c.id,c.slug]));
 const hasFilters=Object.values(f).some(Boolean);
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] text-neutral-900">
  <header className="border-b border-neutral-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><Link href="/" className="font-black tracking-wide">DRAGON STORE</Link><Link href="/" className="flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> صفحه اصلی</Link></div></header>
  <div className="mx-auto max-w-7xl px-5 py-10"><p className="text-xs font-bold tracking-widest text-red-700">STORE / CATALOG</p><h1 className="mt-2 text-3xl font-black">همه محصولات</h1><p className="mt-3 text-sm text-neutral-500">گوشی، کنسول بازی، قطعات کامپیوتر، لپ‌تاپ و لوازم جانبی را جست‌وجو و فیلتر کن. قیمت‌های دارای منبع، مرجع بازار هستند و قیمت فروش قطعی محسوب نمی‌شوند.</p>
   <div className="mt-6 flex flex-wrap gap-2">{(categories??[]).filter(c=>!c.parent_id).map(c=><Link key={c.id} href={"/category/"+c.slug} className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs hover:border-red-300">{c.name}</Link>)}</div>
   <form method="get" className="mt-7 rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="mb-4 flex items-center gap-2 font-bold"><SlidersHorizontal size={18}/> فیلتر کاتالوگ</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <label className="grid gap-1 text-xs text-neutral-500">نام یا مدل محصول<input name="q" defaultValue={f.q} placeholder="جست‌وجو..." className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm"/></label>
    <label className="grid gap-1 text-xs text-neutral-500">دسته‌بندی<select name="category" defaultValue={f.category??""} className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm"><option value="">همه دسته‌ها</option>{(categories??[]).filter(c=>!c.parent_id).map(parent=><optgroup key={parent.id} label={parent.name}><option value={parent.slug}>{parent.name}</option>{(categories??[]).filter(c=>c.parent_id===parent.id).map(child=><option key={child.id} value={child.slug}>{child.name}</option>)}</optgroup>)}</select></label>
    <label className="grid gap-1 text-xs text-neutral-500">برند<select name="brand" defaultValue={f.brand??""} className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm"><option value="">همه برندها</option>{(brands??[]).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
    <label className="grid gap-1 text-xs text-neutral-500">حداقل قیمت<input name="minPrice" inputMode="numeric" defaultValue={f.minPrice} className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm"/></label>
    <label className="grid gap-1 text-xs text-neutral-500">حداکثر قیمت<input name="maxPrice" inputMode="numeric" defaultValue={f.maxPrice} className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm"/></label>
    <label className="grid gap-1 text-xs text-neutral-500">مرتب‌سازی<select name="sort" defaultValue={f.sort??"newest"} className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm"><option value="newest">جدیدترین</option><option value="price_asc">ارزان‌ترین</option><option value="price_desc">گران‌ترین</option></select></label>
    <label className="flex items-center gap-2 self-end rounded-lg border border-neutral-200 px-3 py-3 text-sm"><input type="checkbox" name="inStock" value="1" defaultChecked={f.inStock==="1"}/> فقط موجودها</label>
   </div><div className="mt-4 flex items-center gap-4"><button className="rounded-xl bg-neutral-950 px-5 py-3 text-sm font-bold text-white">اعمال فیلتر</button><Link href="/products" className="text-sm text-neutral-500">پاک کردن</Link><span className="mr-auto text-xs text-neutral-400">{products.length.toLocaleString("fa-IR")} کالا</span></div></form>
   {error?<p className="mt-9 rounded-xl bg-red-50 p-5 text-sm text-red-800">دریافت کاتالوگ ناموفق بود.</p>:!products.length?<div className="mt-9 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center"><PackageOpen className="mx-auto text-neutral-400" size={36}/><h2 className="mt-4 font-bold">{hasFilters?"محصولی با این فیلترها پیدا نشد":"هنوز محصولی برای نمایش وجود ندارد"}</h2><p className="mt-2 text-sm text-neutral-500">پس از ثبت و انتشار محصولات واقعی توسط مدیر فروشگاه، کالاها در این صفحه نمایش داده می‌شوند.</p></div>:<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map(p=>{const rows=(variants??[]).filter(v=>v.product_id===p.id);const best=getBestVariant(p.id);const price=getPrice(p.id);const available=rows.some(v=>v.stock_quantity>0);const img=(images??[]).find(x=>x.product_id===p.id);const databaseSrc=img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:null;const fallback=getProductFallbackImage(p.slug,categorySlugById.get(p.category_id??""));const src=databaseSrc||fallback?.src||null;return <Link key={p.id} href={"/products/"+p.slug} className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_18px_42px_rgba(20,25,32,.08)]"><div className="grid aspect-square place-items-center bg-[radial-gradient(circle_at_50%_42%,#f0e6e3_0,#f6f2ed_48%,#ece9e2_100%)]">{src?<Image src={src} alt={fallback?.alt||p.name} width={480} height={480} unoptimized={!databaseSrc} className="h-full w-full object-contain p-5"/>:<div className="flex flex-col items-center gap-2 text-neutral-300"><PackageOpen size={42}/><span className="text-[9px] text-neutral-400">تصویر به‌زودی</span></div>}</div><div className="p-4"><h2 className="font-bold">{p.name}</h2>{p.summary&&<p className="mt-2 line-clamp-2 text-xs leading-6 text-neutral-500">{p.summary}</p>}<div className="mt-4 flex justify-between gap-2"><div>{price!==null?<><p className="mb-1 text-[10px] text-neutral-400">{best?.price_source_url?"قیمت مرجع بازار":"قیمت فروش"}</p><p className="font-black">{price.toLocaleString("fa-IR")} <span className="text-xs font-normal">تومان</span></p></>:<p className="text-xs font-semibold text-amber-700">قیمت در حال تکمیل</p>}<p className="mt-1 text-xs text-neutral-400">{available?"موجود":rows.length?"ناموجود":"در حال تکمیل"}</p></div><span className="flex items-center gap-1 text-xs font-bold text-red-700">جزئیات <ArrowLeft size={14}/></span></div></div></Link>})}</div>}
  </div>
 </main>;
}
