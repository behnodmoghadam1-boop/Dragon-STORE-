import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,Truck} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {saveShippingFee} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"تنظیمات ارسال | DRAGO STORE"};
export default async function ShippingSettings({searchParams}:{searchParams:Promise<{error?:string;saved?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/settings/shipping");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(!profile||!["owner","admin"].includes(profile.role))return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const {data:settings}=await supabase.from("store_settings").select("shipping_fee_toman,shipping_configured,updated_at").eq("id",true).maybeSingle();
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 md:p-10"><div className="mx-auto max-w-2xl"><Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> داشبورد</Link><header className="mt-7"><Truck className="text-[#078a8b]"/><h1 className="mt-2 text-2xl font-black">تنظیم هزینه ارسال</h1><p className="mt-2 text-sm text-neutral-500">هزینه ارسال در سرور ذخیره می‌شود و مشتری امکان دستکاری آن را ندارد.</p></header>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">مبلغ ارسال معتبر نیست یا ذخیره نشد.</p>}{params.saved==="1"&&<p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">هزینه ارسال ذخیره شد؛ از این پس امکان ثبت سفارش فعال است.</p>}
  <form action={saveShippingFee} className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5"><label className="grid gap-2 text-sm font-medium">هزینه ارسال (تومان)<input required name="shippingFee" type="number" min="0" step="1" defaultValue={settings?.shipping_configured?settings.shipping_fee_toman:""} placeholder="مثلاً 85000" className="rounded-xl border border-neutral-300 px-3 py-3"/></label><p className="mt-3 text-xs text-neutral-500">وضعیت فعلی: {settings?.shipping_configured?"تنظیم‌شده":"هنوز تنظیم نشده"}</p><button className="mt-5 rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">ذخیره هزینه ارسال</button></form>
 </div></main>;
}
