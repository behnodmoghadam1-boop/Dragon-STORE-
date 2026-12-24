import Link from "next/link";
import CatalogImage from "@/components/catalog-image";
import {getProductFallbackImage} from "@/lib/product-fallback-images";
import {redirect} from "next/navigation";
import {ArrowRight,Heart,Trash2} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {removeWishlistItem} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"علاقه‌مندی‌های من"};
export default async function WishlistPage({searchParams}:{searchParams:Promise<{error?:string;removed?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/wishlist");
 const {data:items,error}=await supabase.from("wishlists").select("id,created_at,products(id,name,slug,summary)").eq("user_id",user.id).order("created_at",{ascending:false});
 const ids=(items??[]).map(x=>{const p=Array.isArray(x.products)?x.products[0]:x.products;return p?.id}).filter((x):x is string=>Boolean(x));
 const {data:images}=ids.length?await supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",ids).order("is_primary",{ascending:false}):{data:[]};
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] px-5 py-10"><div className="mx-auto max-w-5xl"><Link href="/account" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> حساب کاربری</Link><header className="mt-7 flex items-center gap-3"><Heart className="text-[#078a8b]"/><div><h1 className="text-2xl font-black">علاقه‌مندی‌های من</h1><p className="mt-1 text-sm text-neutral-500">فهرست علاقه‌مندی‌ها فقط برای حساب خودت قابل مشاهده است.</p></div></header>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">حذف کالا انجام نشد.</p>}{params.removed==="1"&&<p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">کالا از علاقه‌مندی‌ها حذف شد.</p>}
  {error?<p className="mt-7 rounded-xl bg-red-50 p-5 text-sm text-[#078a8b]">نتوانستیم فهرست علاقه‌مندی‌هایت را بارگذاری کنیم. کمی بعد دوباره امتحان کن.</p>:!items?.length?<div className="mt-7 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center"><Heart className="mx-auto text-neutral-300" size={40}/><h2 className="mt-4 font-bold">هنوز کالایی به علاقه‌مندی‌هایت اضافه نکرده‌ای</h2><Link href="/products" className="mt-5 inline-block rounded-xl bg-neutral-950 px-5 py-3 text-sm text-white">مشاهده محصولات</Link></div>:<div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(item=>{const p=Array.isArray(item.products)?item.products[0]:item.products;if(!p)return null;const img=(images??[]).find(x=>x.product_id===p.id);const src=img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:getProductFallbackImage(p.slug)?.src??null;return <article key={item.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><Link href={"/products/"+p.slug}><CatalogImage src={src} fallbackSrc={getProductFallbackImage(p.slug)?.src} alt={p.name} className="aspect-square" imageClassName="p-5"/><div className="p-4"><h2 className="font-bold">{p.name}</h2>{p.summary&&<p className="mt-2 line-clamp-2 text-xs leading-6 text-neutral-500">{p.summary}</p>}</div></Link><form action={removeWishlistItem} className="border-t border-neutral-100 p-3"><input type="hidden" name="wishlistId" value={item.id}/><button className="inline-flex items-center gap-2 text-xs text-[#078a8b]"><Trash2 size={14}/> حذف از علاقه‌مندی‌ها</button></form></article>})}</div>}
 </div></main>;
}
