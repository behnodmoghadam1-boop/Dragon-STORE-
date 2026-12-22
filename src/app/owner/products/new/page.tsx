import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { createProduct } from "../actions";
import { createClient } from "@/lib/supabase/server";
import ProductTaxonomyFields from "./technical-fields";

export const metadata={title:"ثبت محصول جدید | DRAGO STORE"};
const errors:Record<string,string>={invalid:"اطلاعات واردشده معتبر نیست؛ فیلدها، قیمت و موجودی را بررسی کن.",specsRequired:"مشخصات فنی ضروری این دسته کامل نشده است؛ فیلدهای ستاره‌دار را تکمیل کن.",connection:"اتصال به پایگاه داده برقرار نشد.",forbidden:"حساب شما مجوز ثبت محصول ندارد.",duplicate:"این شناسه کالا یا آدرس محصول قبلاً ثبت شده است.",save:"ثبت محصول انجام نشد. اطلاعات و اتصال را بررسی کن."};
export default async function NewProductPage({searchParams}:{searchParams:Promise<{error?:string}>}) {
 const params=await searchParams;const error=params.error?errors[params.error]:null;
 let categories:{id:string;name:string;slug:string;parent_id:string|null}[]=[];
 let brands:{id:string;name:string}[]=[];
 try{const supabase=await createClient();const [{data:c},{data:b}]=await Promise.all([
  supabase.from("categories").select("id,name,slug,parent_id").eq("is_active",true).order("sort_order").order("name"),
  supabase.from("brands").select("id,name").eq("is_active",true).order("name")
 ]);categories=c??[];brands=b??[];}catch{}
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] px-4 py-8 text-neutral-900"><div className="mx-auto max-w-4xl">
  <Link href="/owner/products" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به محصولات</Link>
  <header className="mt-7"><p className="text-xs font-semibold text-[#078a8b]">DRAGO STORE / INVENTORY</p><h1 className="mt-2 text-2xl font-black">ثبت محصول جدید</h1><p className="mt-2 text-sm text-neutral-500">مشخصات متناسب با دسته انتخابی نمایش داده می‌شود. ثبت محصول، تنوع اولیه و ویژگی‌های فنی در یک تراکنش انجام می‌شود.</p></header>
  {error&&<div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
  <form action={createProduct} className="mt-6 space-y-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
   <section><h2 className="font-bold">اطلاعات محصول</h2><div className="mt-4 grid gap-4 md:grid-cols-2">
    <label className="grid gap-2 text-sm font-medium">نام محصول<input name="name" required minLength={2} maxLength={180} placeholder="مثلاً AMD Ryzen 7 9800X3D" className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
    <label className="grid gap-2 text-sm font-medium">آدرس یکتا<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="amd-ryzen-7-9800x3d" dir="ltr" className="rounded-xl border border-neutral-300 px-3 py-3 text-left"/></label>
   </div><div className="mt-5"><ProductTaxonomyFields categories={categories} brands={brands}/></div>
    <label className="mt-4 grid gap-2 text-sm font-medium">خلاصه<input name="summary" maxLength={300} className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
    <label className="mt-4 grid gap-2 text-sm font-medium">توضیحات<textarea name="description" rows={4} maxLength={10000} className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
    <label className="mt-4 grid gap-2 text-sm font-medium">وضعیت انتشار<select name="status" defaultValue="draft" className="rounded-xl border border-neutral-300 bg-white px-3 py-3"><option value="draft">پیش‌نویس</option><option value="active">فعال و قابل نمایش</option><option value="archived">بایگانی</option></select></label>
   </section>
   <section className="border-t border-neutral-100 pt-5"><h2 className="font-bold">تنوع اولیه و موجودی</h2><div className="mt-4 grid gap-4 md:grid-cols-2">
    <label className="grid gap-2 text-sm font-medium">شناسه کالا (SKU)<input name="sku" required maxLength={80} dir="ltr" placeholder="CPU-R7-9800X3D" className="rounded-xl border border-neutral-300 px-3 py-3 text-left"/></label>
    <label className="grid gap-2 text-sm font-medium">عنوان تنوع<input name="variantTitle" required maxLength={180} placeholder="نسخه جعبه‌ای" className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
    <label className="grid gap-2 text-sm font-medium">قیمت (تومان)<input name="price" type="number" inputMode="numeric" min="0" step="1" required className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
    <label className="grid gap-2 text-sm font-medium">موجودی اولیه<input name="stock" type="number" inputMode="numeric" min="0" step="1" required className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
    <label className="grid gap-2 text-sm font-medium">رنگ (در صورت وجود)<input name="color" maxLength={80} className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
    <label className="grid gap-2 text-sm font-medium">حافظه/نسخه<input name="storage" maxLength={80} className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
   </div></section>
   <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5"><p className="max-w-xl text-xs leading-6 text-neutral-500">موجودی اولیه به‌صورت گردش انبار ثبت می‌شود. اگر هر بخش شکست بخورد، تراکنش کامل برمی‌گردد.</p><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white"><Save size={17}/> ثبت محصول</button></div>
  </form>
 </div></main>;
}
