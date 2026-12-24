import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,MapPin,Trash2} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {deleteAddress,saveAddress} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"نشانی‌های من"};
export default async function AddressesPage({searchParams}:{searchParams:Promise<{error?:string;created?:string;deleted?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/addresses");
 const {data:addresses,error}=await supabase.from("addresses").select("id,recipient_name,phone,province,city,postal_code,address_line,unit,is_default,created_at").eq("user_id",user.id).order("is_default",{ascending:false}).order("created_at",{ascending:false});
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] px-5 py-10"><div className="mx-auto max-w-4xl"><Link href="/account" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> حساب کاربری</Link><header className="mt-7 flex items-center gap-3"><MapPin className="text-[#078a8b]"/><div><h1 className="text-2xl font-black">نشانی‌های من</h1><p className="mt-1 text-sm text-neutral-500">برای تحویل سفارش، استان، شهر، نشانی کامل و کد پستی ده‌رقمی را دقیق وارد کن.</p></div></header>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{params.error==="invalid"?"اطلاعات نشانی یا شماره همراه معتبر نیست.":"تغییر نشانی ذخیره نشد. دوباره امتحان کن."}</p>}{params.created==="1"&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">نشانی ذخیره شد.</p>}{params.deleted==="1"&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">نشانی حذف شد.</p>}
  <form action={saveAddress} className="mt-7 grid gap-4 rounded-2xl border border-neutral-200 bg-white p-5 md:grid-cols-2">
   <h2 className="font-bold md:col-span-2">افزودن نشانی جدید</h2>
   <label className="grid gap-1 text-sm">نام تحویل‌گیرنده<input required name="recipientName" maxLength={120} className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label>
   <label className="grid gap-1 text-sm">شماره همراه<input required name="phone" inputMode="tel" placeholder="09123456789" defaultValue={user.phone_confirmed_at?user.phone??"":""} readOnly={Boolean(user.phone_confirmed_at)} dir="ltr" className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label>
   <label className="grid gap-1 text-sm">استان<input required name="province" maxLength={80} className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label>
   <label className="grid gap-1 text-sm">شهر<input required name="city" maxLength={80} className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label>
   <label className="grid gap-1 text-sm">کد پستی ده‌رقمی<input required name="postalCode" minLength={10} maxLength={10} inputMode="numeric" dir="ltr" className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label>
   <label className="grid gap-1 text-sm">واحد / پلاک<input name="unit" maxLength={80} className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label>
   <label className="grid gap-1 text-sm md:col-span-2">نشانی کامل<textarea required name="addressLine" minLength={8} maxLength={1000} rows={3} className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label>
   <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="isDefault"/> نشانی پیش‌فرض من باشد</label>
   <div className="md:col-span-2"><button className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">ذخیره نشانی</button></div>
  </form>
  <section className="mt-7 space-y-3">{error?<p className="rounded-xl bg-red-50 p-4 text-sm text-[#078a8b]">نتوانستیم نشانی‌هایت را بارگذاری کنیم. کمی بعد دوباره امتحان کن.</p>:!addresses?.length?<p className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-sm text-neutral-500">هنوز نشانی‌ای برای تحویل سفارش‌ها ذخیره نکرده‌ای.</p>:addresses.map(a=><article key={a.id} className="rounded-2xl border border-neutral-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><b>{a.recipient_name}</b>{a.is_default&&<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-700">پیش‌فرض</span>}</div><p className="mt-2 text-sm text-neutral-600">{a.province}، {a.city} — {a.address_line}{a.unit?" · "+a.unit:""}</p><p dir="ltr" className="mt-2 text-xs text-neutral-400">{a.phone} {a.postal_code?"· "+a.postal_code:""}</p></div><form action={deleteAddress}><input type="hidden" name="addressId" value={a.id}/><button aria-label="حذف نشانی" className="rounded-lg border border-neutral-200 p-2 text-neutral-500 hover:text-[#078a8b]"><Trash2 size={17}/></button></form></div></article>)}</section>
 </div></main>;
}
