import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, PackageOpen } from "lucide-react";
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
function embed(url:string){
 try{const u=new URL(url);if(u.protocol!=="https:")return null;
  if(u.hostname==="youtu.be")return "https://www.youtube-nocookie.com/embed/"+u.pathname.slice(1);
  if(["youtube.com","www.youtube.com","www.youtube-nocookie.com"].includes(u.hostname)){const id=u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).at(-1);return id?"https://www.youtube-nocookie.com/embed/"+id:null;}
  if(["vimeo.com","www.vimeo.com"].includes(u.hostname)){const id=u.pathname.split("/").filter(Boolean).at(-1);return id&&/^\d+$/.test(id)?"https://player.vimeo.com/video/"+id:null;}
  if(u.hostname==="player.vimeo.com"&&u.pathname.startsWith("/video/"))return url;
 }catch{} return null;
}
export default async function ProductPublicPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const supabase=await createClient();
 const {data:p}=await supabase.from("products").select("id,name,slug,summary,description,specifications,category_id").eq("slug",slug).eq("status","active").maybeSingle();
 if(!p)notFound();
 const [{data:variants},{data:images},{data:videos},{data:category}]=await Promise.all([
  supabase.from("product_variants").select("id,title,sku,attributes,price_toman,stock_quantity,price_source_url,price_checked_at").eq("product_id",p.id).eq("is_active",true).order("price_toman"),
  supabase.from("product_images").select("id,storage_path,alt_text,is_primary,sort_order").eq("product_id",p.id).order("is_primary",{ascending:false}).order("sort_order"),
  supabase.from("product_videos").select("id,title,storage_path,video_url").eq("product_id",p.id).order("created_at"),
  p.category_id?supabase.from("categories").select("name,slug").eq("id",p.category_id).maybeSingle():Promise.resolve({data:null})
 ]);
 const specs=specRows(p.specifications);
 const grouped=specs.reduce<Record<string,SpecRow[]>>((acc,s)=>{(acc[s.group]??=[]).push(s);return acc;},{});
 const photos=images??[];
 const fallbackImage=getProductFallbackImage(p.slug,category?.slug);
 const hasStock=(variants??[]).some(v=>v.stock_quantity>0);
 const {data:{user}}=await supabase.auth.getUser();
 const {data:wishlistEntry}=user?await supabase.from("wishlists").select("id").eq("user_id",user.id).eq("product_id",p.id).maybeSingle():{data:null};
 return <main dir="rtl" className="min-h-screen bg-[#f5f4f0] text-neutral-900">
  <header className="border-b border-neutral-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><Link href="/" className="font-black tracking-wide">DRAGON STORE</Link><Link href={category?"/category/"+category.slug:"/products"} className="flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به دسته</Link></div></header>
  <div className="mx-auto max-w-7xl px-5 py-9">
   <nav className="text-xs text-neutral-400"><Link href="/">خانه</Link>{category&&<> / <Link href={"/category/"+category.slug}>{category.name}</Link></>} / <span className="text-neutral-700">{p.name}</span></nav>
   <div className="mt-7 grid gap-8 lg:grid-cols-2">
    <div className="grid gap-3 sm:grid-cols-2">{photos.length?photos.map(img=><div key={img.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><Image src={supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl} alt={img.alt_text||p.name} width={700} height={700} className="aspect-square w-full object-contain p-4"/></div>):fallbackImage?<div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><Image src={fallbackImage.src} alt={fallbackImage.alt} width={700} height={700} unoptimized className="aspect-square w-full object-contain p-4"/></div>:<div className="grid aspect-square place-items-center rounded-2xl bg-white text-neutral-300"><div className="flex flex-col items-center gap-2"><PackageOpen size={56}/><span className="text-xs text-neutral-400">تصویر این کالا هنوز ثبت نشده</span></div></div>}</div>
    <div><p className="text-xs font-bold tracking-widest text-red-700">DRAGON STORE / PRODUCT</p><h1 className="mt-3 text-3xl font-black leading-relaxed">{p.name}</h1>{p.summary&&<p className="mt-4 leading-8 text-neutral-600">{p.summary}</p>}<div className="mt-4 flex flex-wrap items-center gap-3"><CompareButton slug={p.slug}/>{user?<form action={toggleWishlist}><input type="hidden" name="productId" value={p.id}/><input type="hidden" name="slug" value={p.slug}/><button className="rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-700 hover:border-red-300 hover:text-red-700">{wishlistEntry?"حذف از علاقه‌مندی‌ها":"افزودن به علاقه‌مندی‌ها"}</button></form>:<Link href={"/login?next="+encodeURIComponent("/products/"+p.slug)} className="rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-700">ورود برای ذخیره علاقه‌مندی</Link>}</div>
     <section className="mt-7 rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">مدل‌ها، قیمت و وضعیت موجودی</h2><p className="mt-2 text-xs leading-6 text-neutral-500">قیمت دارای لینک منبع، قیمت مرجع بازار است و قیمت قطعی فروشگاه نیست. قیمت فروش فقط پس از تأیید فروشگاه معتبر است.</p>{!!variants?.length&&!hasStock&&<p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">برای این محصول فعلاً موجودی قابل فروش ثبت نشده است؛ افزودن به سبد تا ثبت موجودی واقعی غیرفعال است.</p>}{!variants?.length?<p className="mt-3 rounded-xl bg-[#fff7ed] p-3 text-xs leading-6 text-[#8e5c25]">این کالا به کاتالوگ اضافه شده؛ قیمت فروش و موجودی آن هنوز توسط فروشگاه تأیید نشده است. امکان ثبت سفارش پس از تکمیل این اطلاعات فعال می‌شود.</p>:<div className="mt-3 divide-y divide-neutral-100">{variants.map(v=><div key={v.id} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold">{v.title}</p><p className="mt-1 text-xs text-neutral-400">{Object.values(v.attributes??{}).map(String).join(" · ")}</p></div><div className="flex flex-col items-end gap-2"><span className="text-[10px] text-neutral-400">{v.price_source_url?"قیمت مرجع بازار":"قیمت فروش"}</span><p className="font-black tabular-nums">{Number(v.price_toman).toLocaleString("fa-IR")} تومان</p><p className={v.stock_quantity>0?"text-xs text-emerald-700":"text-xs text-red-600"}>{v.stock_quantity>0?"موجود":"ناموجود"}</p>{v.price_source_url&&<a href={v.price_source_url} target="_blank" rel="noreferrer" className="text-[11px] text-neutral-500 underline underline-offset-4">منبع قیمت بازار{v.price_checked_at?` · ${new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeZone:"Asia/Tehran"}).format(new Date(v.price_checked_at))}`:""}</a>}<form action={addToCart} className="flex items-center gap-2"><input type="hidden" name="variantId" value={v.id}/><input aria-label="تعداد" name="quantity" type="number" min="1" max={Math.min(50,v.stock_quantity)} defaultValue="1" className="w-14 rounded-lg border border-neutral-200 px-2 py-1 text-center text-xs"/><button disabled={v.stock_quantity<1} className="rounded-lg bg-red-700 px-3 py-2 text-xs font-bold text-white disabled:bg-neutral-300">افزودن به سبد</button></form></div></div>)}</div>}</section>
     {p.description&&<section className="mt-6"><h2 className="font-black">معرفی محصول</h2><p className="mt-3 whitespace-pre-line text-sm leading-8 text-neutral-600">{p.description}</p></section>}
    </div>
   </div>
   {!!Object.keys(grouped).length&&<section className="mt-12"><h2 className="text-xl font-black">مشخصات فنی</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{Object.entries(grouped).map(([group,rows])=><div key={group} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><h3 className="bg-neutral-50 px-5 py-3 font-bold">{group}</h3>{rows.map((s,i)=><div key={i} className="grid grid-cols-2 gap-3 border-t border-neutral-100 px-5 py-3 text-sm"><span className="text-neutral-500">{s.label}</span><span className="font-medium">{String(s.value)}</span></div>)}</div>)}</div></section>}
   {!!videos?.length&&<section className="mt-12"><h2 className="text-xl font-black">ویدیوی تست و بررسی</h2><div className="mt-5 grid gap-5 md:grid-cols-2">{videos.map(v=>{const src=v.storage_path?supabase.storage.from("product-videos").getPublicUrl(v.storage_path).data.publicUrl:embed(v.video_url??"");return <article key={v.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><div className="aspect-video bg-neutral-950">{v.storage_path?<video src={src ?? undefined} controls preload="metadata" className="h-full w-full"/>:src?<iframe src={src} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="h-full w-full"/>:<p className="p-4 text-sm text-white">ویدیو قابل نمایش نیست.</p>}</div><h3 className="p-4 font-bold">{v.title}</h3></article>})}</div></section>}
  </div>
 </main>;
}
