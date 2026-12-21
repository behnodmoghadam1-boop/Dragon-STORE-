import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, PackageOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;
 const supabase=await createClient();
 const {data}=await supabase.from("categories").select("name,description").eq("slug",slug).eq("is_active",true).maybeSingle();
 return {title:data?data.name+" | DRAGON STORE":"دسته‌بندی فروشگاه",description:data?.description??undefined};
}

export default async function CategoryPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const supabase=await createClient();
 const {data:category}=await supabase.from("categories").select("id,name,slug,description,parent_id").eq("slug",slug).eq("is_active",true).maybeSingle();
 if(!category) notFound();
 const {data:children}=await supabase.from("categories").select("id,name,slug").eq("parent_id",category.id).eq("is_active",true).order("sort_order");
 const ids=[category.id,...(children??[]).map(c=>c.id)];
 const {data:products,error}=await supabase.from("products").select("id,name,slug,summary").in("category_id",ids).eq("status","active").order("created_at",{ascending:false}).limit(60);
 const productIds=(products??[]).map(p=>p.id);
 const [{data:variants},{data:images}]=productIds.length?await Promise.all([
  supabase.from("product_variants").select("product_id,price_toman,stock_quantity").in("product_id",productIds).eq("is_active",true),
  supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",productIds).order("is_primary",{ascending:false}).order("sort_order")
 ]):[{data:[]},{data:[]}];
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] text-neutral-900">
  <header className="border-b border-neutral-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><Link href="/" className="font-black tracking-wide">DRAGON STORE</Link><Link href="/" className="flex items-center gap-2 text-sm text-neutral-500 hover:text-red-700"><ArrowRight size={16}/> صفحه اصلی</Link></div></header>
  <div className="mx-auto max-w-7xl px-5 py-10"><nav className="text-xs text-neutral-400"><Link href="/">خانه</Link> / <span className="text-neutral-700">{category.name}</span></nav>
   <div className="mt-5"><p className="text-xs font-bold tracking-widest text-red-700">STORE / CATEGORY</p><h1 className="mt-2 text-3xl font-black">{category.name}</h1>{category.description&&<p className="mt-3 text-sm text-neutral-500">{category.description}</p>}</div>
   {!!children?.length&&<div className="mt-7 flex flex-wrap gap-2">{children.map(c=><Link key={c.id} href={`/category/${c.slug}`} className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm transition hover:border-red-300 hover:text-red-700">{c.name}</Link>)}</div>}
   {error?<p className="mt-10 rounded-xl bg-red-50 p-5 text-sm text-red-800">دریافت محصولات با خطا مواجه شد.</p>:!products?.length?<div className="mt-10 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center"><PackageOpen className="mx-auto text-neutral-400" size={32}/><h2 className="mt-4 font-bold">هنوز محصولی در این دسته ثبت نشده است</h2><p className="mt-2 text-sm text-neutral-500">محصولات این بخش پس از ثبت و انتشار در اینجا نمایش داده می‌شوند.</p></div>:<div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map(p=>{
    const v=(variants??[]).filter(x=>x.product_id===p.id);
    const available=v.filter(x=>x.stock_quantity>0);
    const price=v.length?Math.min(...v.map(x=>Number(x.price_toman))):null;
    const img=(images??[]).find(x=>x.product_id===p.id);
    const src=img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:null;
    return <Link key={p.id} href={`/products/${p.slug}`} className="block overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
     <div className="grid aspect-square place-items-center bg-neutral-50">{src?<Image src={src} alt={p.name} width={480} height={480} className="h-full w-full object-contain p-5"/>:<PackageOpen className="text-neutral-300" size={44}/>}</div>
     <div className="p-4"><h2 className="font-bold leading-7">{p.name}</h2>{p.summary&&<p className="mt-2 line-clamp-2 text-xs leading-6 text-neutral-500">{p.summary}</p>}<div className="mt-4 flex items-end justify-between gap-2"><div>{price!==null?<><p className="text-xs text-neutral-400">شروع قیمت</p><p className="mt-1 font-black tabular-nums">{price.toLocaleString("fa-IR")} <span className="text-xs font-normal">تومان</span></p></>:<p className="text-xs text-neutral-400">قیمت اعلام نشده</p>}<p className="mt-1 text-[11px] text-neutral-400">{available.length?"موجود":"ناموجود"}</p></div><span className="inline-flex items-center gap-1 text-xs font-bold text-red-700">جزئیات <ArrowLeft size={14}/></span></div></div>
    </article>
   })}</div>}
  </div>
 </main>;
}
