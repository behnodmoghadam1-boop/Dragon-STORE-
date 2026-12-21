import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Layers3, PackagePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { addVariants } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "تنوع‌های محصول | DRAGO STORE" };

const errors: Record<string,string> = {
 invalid:"فرمت اطلاعات تنوع‌ها صحیح نیست؛ هر تنوع باید در یک خط و با جداکننده | وارد شود.",
 connection:"اتصال پایگاه داده برقرار نشد.",
 forbidden:"مجوز مدیریت این محصول را ندارید.",
 duplicate:"SKU یکی از تنوع‌ها تکراری است.",
 save:"ثبت تنوع‌ها انجام نشد؛ اطلاعات و دسترسی را بررسی کنید.",
};

export default async function ProductDetail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;added?:string}>}) {
 const {id}=await params;
 const query=await searchParams;
 let supabase;
 try { supabase=await createClient(); } catch { return <main dir="rtl" className="p-8">اتصال Supabase تنظیم نشده است.</main>; }
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?next=/owner/products");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile || !["owner","admin","product_manager"].includes(profile.role)) return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const {data:product,error}=await supabase.from("products").select("id,name,slug,status,summary,description,created_at").eq("id",id).maybeSingle();
 if(error || !product) notFound();
 const {data:variants}=await supabase.from("product_variants").select("id,sku,title,attributes,price_toman,stock_quantity,is_active").eq("product_id",id).order("created_at");
 const {data:images}=await supabase.from("product_images").select("id,storage_path,alt_text,sort_order,is_primary").eq("product_id",id).order("sort_order");
 return <main dir="rtl" className="min-h-screen bg-[#f5f6f8] p-5 text-neutral-900 md:p-10">
  <div className="mx-auto max-w-5xl">
   <Link href="/owner/products" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به محصولات</Link>
   <header className="mt-7"><p className="text-xs font-semibold text-red-700">DRAGO STORE / PRODUCT</p><h1 className="mt-2 text-2xl font-black">{product.name}</h1><p dir="ltr" className="mt-1 text-sm text-neutral-500">{product.slug}</p><p className="mt-2 text-sm text-neutral-500">وضعیت: {product.status}</p></header>
   {query.added && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{query.added} تنوع جدید ثبت شد.</p>}
   {query.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{errors[query.error]??errors.save}</p>}
   <section className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <div className="flex items-center gap-2"><Layers3 className="text-red-700"/><h2 className="text-lg font-black">تنوع‌ها و قیمت‌ها</h2></div>
    {!variants?.length ? <p className="mt-4 text-sm text-neutral-500">هنوز تنوعی برای این محصول ثبت نشده است.</p> : <div className="mt-4 divide-y divide-neutral-100">{variants.map(v=><div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-bold">{v.title}</p><p dir="ltr" className="mt-1 text-xs text-neutral-500">{v.sku}</p><p className="mt-1 text-xs text-neutral-400">{Object.entries(v.attributes??{}).map(([k,val])=>String(val)).join(" · ")}</p></div><div className="text-left"><p className="font-black tabular-nums">{Number(v.price_toman).toLocaleString("fa-IR")} تومان</p><p className="mt-1 text-xs text-neutral-500">موجودی: {v.stock_quantity.toLocaleString("fa-IR")}</p></div></div>)}</div>}
   </section>
   <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <div className="flex items-center gap-2"><PackagePlus className="text-red-700"/><h2 className="text-lg font-black">افزودن چند تنوع</h2></div>
    <p className="mt-2 text-sm leading-6 text-neutral-500">هر خط یک تنوع است. قالب هر خط: SKU | عنوان | قیمت تومان | موجودی | رنگ | حافظه. چهار فیلد اول الزامی‌اند. حداکثر ۵۰ تنوع در هر ثبت.</p>
    <form action={addVariants} className="mt-5 space-y-4">
     <input type="hidden" name="productId" value={product.id}/>
     <textarea name="rows" required rows={6} dir="ltr" placeholder={"S26-256-BLK | مشکی ۲۵۶ گیگ | 85000000 | 5 | مشکی | 256GB\nS26-512-WHT | سفید ۵۱۲ گیگ | 92000000 | 3 | سفید | 512GB"} className="w-full rounded-xl border border-neutral-300 p-3 font-mono text-sm outline-none focus:border-red-600"/>
     <button type="submit" className="rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white hover:bg-red-800">ثبت تنوع‌ها</button>
    </form>
   </section>
   <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <h2 className="font-black">تصاویر محصول</h2>
    {!images?.length ? <p className="mt-2 text-sm text-neutral-500">هنوز تصویری ثبت نشده است. بارگذاری امن تصویر در مرحله بعد تکمیل می‌شود.</p> : <ul className="mt-3 space-y-2">{images.map(img=><li key={img.id} className="text-sm text-neutral-600">{img.alt_text || img.storage_path}{img.is_primary ? " · تصویر اصلی" : ""}</li>)}</ul>}
   </section>
  </div>
 </main>;
}
