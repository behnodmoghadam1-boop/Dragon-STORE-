import Link from "next/link";
import {redirect} from "next/navigation";
import Image from "next/image";
import {ArrowRight,Minus,PackageOpen,Plus,Trash2} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {removeCartItem,updateCartItem} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"سبد خرید | DRAGON STORE"};
type CartVariant={id:string;sku:string;title:string;price_toman:number;stock_quantity:number;is_active:boolean;products:{id:string;name:string;slug:string;status:string}|{id:string;name:string;slug:string;status:string}[]|null};
export default async function CartPage({searchParams}:{searchParams:Promise<{added?:string;updated?:string;removed?:string;error?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/cart");
 const {data:cart}=await supabase.from("carts").select("id").eq("user_id",user.id).maybeSingle();
 const {data:items,error}=cart?await supabase.from("cart_items").select("id,quantity,created_at,product_variants(id,sku,title,price_toman,stock_quantity,is_active,products(id,name,slug,status))").eq("cart_id",cart.id).order("created_at"):{data:[],error:null};
 const rows=(items??[]).map(item=>{const variant=(Array.isArray(item.product_variants)?item.product_variants[0]:item.product_variants) as CartVariant|null;const product=variant?.products?(Array.isArray(variant.products)?variant.products[0]:variant.products):null;return {id:item.id,quantity:item.quantity,variant,product};});
 const total=rows.reduce((sum,row)=>sum+(row.variant?Number(row.variant.price_toman)*row.quantity:0),0);
 const invalid=rows.some(row=>!row.variant?.is_active||!row.product||row.product.status!=="active"||row.variant.stock_quantity<row.quantity);
 const productIds=rows.flatMap(row=>row.product?[row.product.id]:[]);
 const {data:images}=productIds.length?await supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",productIds).order("is_primary",{ascending:false}).order("sort_order"):{data:[]};
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] px-5 py-10"><div className="mx-auto max-w-5xl">
  <Link href="/products" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> ادامه خرید</Link>
  <h1 className="mt-7 text-2xl font-black">سبد خرید</h1>
  {params.added==="1"&&<p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">کالا به سبد خرید اضافه شد.</p>}
  {params.updated==="1"&&<p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">تعداد کالا به‌روزرسانی شد.</p>}
  {params.removed==="1"&&<p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">کالا از سبد حذف شد.</p>}
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{params.error==="stock"?"موجودی کافی نیست؛ تعداد را کم کن.":"عملیات سبد خرید انجام نشد."}</p>}
  {error?<p className="mt-7 rounded-xl bg-red-50 p-5 text-sm text-red-700">دریافت سبد خرید ناموفق بود.</p>:!rows.length?<div className="mt-7 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center"><PackageOpen className="mx-auto text-neutral-400" size={40}/><h2 className="mt-4 font-bold">سبد خرید خالی است</h2><p className="mt-2 text-sm text-neutral-500">محصول موردنظرت را به سبد اضافه کن.</p><Link href="/products" className="mt-5 inline-block rounded-xl bg-neutral-950 px-5 py-3 text-sm text-white">مشاهده محصولات</Link></div>:<div className="mt-7 grid gap-5 lg:grid-cols-[1fr_320px]">
   <section className="space-y-3">{rows.map(row=>{const img=row.product&&(images??[]).find(x=>x.product_id===row.product?.id);const src=img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:null;return <article key={row.id} className="rounded-2xl border border-neutral-200 bg-white p-4"><div className="flex gap-4">
    <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-neutral-50">{src&&row.product?<Image src={src} alt={row.product.name} width={120} height={120} className="h-full w-full object-contain p-2"/>:<PackageOpen className="text-neutral-300"/>}</div>
    <div className="min-w-0 flex-1"><Link href={row.product?"/products/"+row.product.slug:"/products"} className="font-bold hover:text-red-700">{row.product?.name??"محصول ناموجود"}</Link><p className="mt-1 text-xs text-neutral-500">{row.variant?.title??"تنوع حذف شده"}</p><p dir="ltr" className="mt-1 text-xs text-neutral-400">{row.variant?.sku}</p><p className="mt-3 font-black tabular-nums">{Number(row.variant?.price_toman??0).toLocaleString("fa-IR")} تومان</p>
     {row.variant&&row.variant.stock_quantity<row.quantity&&<p className="mt-2 text-xs text-red-700">موجودی فعلی: {row.variant.stock_quantity.toLocaleString("fa-IR")}</p>}
    </div>
   </div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
    <form action={updateCartItem} className="flex items-center gap-2"><input type="hidden" name="cartItemId" value={row.id}/><label className="text-xs text-neutral-500" htmlFor={"qty-"+row.id}>تعداد</label><input id={"qty-"+row.id} name="quantity" type="number" min="1" max={Math.min(50,row.variant?.stock_quantity??50)} defaultValue={row.quantity} className="w-20 rounded-lg border border-neutral-300 px-2 py-2 text-center text-sm"/><button className="rounded-lg border border-neutral-200 px-3 py-2 text-xs">به‌روزرسانی</button></form>
    <form action={removeCartItem}><input type="hidden" name="cartItemId" value={row.id}/><button className="inline-flex items-center gap-1 text-xs text-red-700"><Trash2 size={14}/> حذف</button></form>
   </div></article>})}</section>
   <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">خلاصه سبد</h2><div className="mt-4 flex justify-between text-sm"><span className="text-neutral-500">جمع کالاها</span><b>{total.toLocaleString("fa-IR")} تومان</b></div><p className="mt-3 text-xs leading-6 text-neutral-500">هزینه ارسال در مرحله تسویه و بر اساس تنظیمات فروشگاه محاسبه می‌شود.</p>{invalid&&<p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">یکی از کالاها موجودی کافی ندارد یا از انتشار خارج شده است.</p>}<Link aria-disabled={invalid} href={invalid?"/cart":"/checkout"} className={"mt-5 block rounded-xl px-4 py-3 text-center text-sm font-bold text-white "+(invalid?"pointer-events-none bg-neutral-400":"bg-red-700 hover:bg-red-800")}>ادامه و ثبت سفارش</Link></aside>
  </div>}
 </div></main>;
}
