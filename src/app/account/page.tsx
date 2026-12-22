import Link from "next/link";
import {redirect} from "next/navigation";
import {LogOut,ShieldCheck,UserRound,MapPin,MessageSquare,Package,Heart,CheckCircle2,AlertCircle} from "lucide-react";
import PhoneOtpPanel from "@/components/phone-otp-panel";
import {createClient} from "@/lib/supabase/server";
import {saveAccountProfile} from "./actions";

export const dynamic="force-dynamic";
export const metadata={title:"حساب کاربری | DRAGON STORE"};

export default async function AccountPage({searchParams}:{searchParams:Promise<{profileSaved?:string;profileError?:string}>}) {
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user) redirect("/login?next=/account");

 const [{data:profile},{count:orderCount},{count:addressCount},{count:ticketCount},{count:wishlistCount}]=await Promise.all([
  supabase.from("profiles").select("full_name,phone,role,national_code").eq("id",user.id).maybeSingle(),
  supabase.from("orders").select("id",{count:"exact",head:true}).eq("user_id",user.id),
  supabase.from("addresses").select("id",{count:"exact",head:true}).eq("user_id",user.id),
  supabase.from("support_tickets").select("id",{count:"exact",head:true}).eq("user_id",user.id),
  supabase.from("wishlists").select("id",{count:"exact",head:true}).eq("user_id",user.id)
 ]);

 async function signOut() {
  "use server";
  const client=await createClient();
  await client.auth.signOut();
  redirect("/");
 }

 return <main dir="rtl" className="min-h-screen bg-[#f7f7f7] px-4 py-6 text-[#202124] sm:px-6 sm:py-10">
  <div className="mx-auto max-w-4xl">
   <Link href="/" className="text-sm text-neutral-500 hover:text-[#078a8b]">DRAGON STORE ← بازگشت به فروشگاه</Link>
   <section className="mt-6 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8">
    <div className="flex flex-wrap items-center justify-between gap-4">
     <div className="flex items-center gap-3">
      <span className="grid size-12 place-items-center rounded-2xl bg-[#e6fbf9] text-[#078a8b]"><UserRound size={23}/></span>
      <div><h1 className="text-xl font-black">حساب کاربری من</h1><p className="mt-1 text-xs text-neutral-500">اطلاعات تماس، نشانی‌ها و سفارش‌ها</p></div>
     </div>
     <span className={"rounded-full px-3 py-1.5 text-[10px] font-bold "+(user.email_confirmed_at?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-800")}>{user.phone_confirmed_at?"شماره همراه تأیید شده":user.email_confirmed_at?"ایمیل تأیید شده":"حساب کاربری"}</span>
    </div>

    {params.profileSaved==="1"&&<p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 size={17}/> اطلاعات حساب ذخیره شد.</p>}
    {params.profileError&&<p role="alert" className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800"><AlertCircle size={17}/>{params.profileError==="invalid"?"اطلاعات واردشده معتبر نیست.":params.profileError==="national"?"کد ملی معتبر نیست.":"ذخیره اطلاعات انجام نشد؛ دوباره تلاش کن."}</p>}

    <form action={saveAccountProfile} className="mt-6 grid gap-4 rounded-2xl border border-neutral-200 bg-[#fcfcfc] p-4 sm:grid-cols-2 sm:p-5">
     <div className="sm:col-span-2"><h2 className="font-bold">مشخصات شخصی</h2><p className="mt-1 text-xs leading-6 text-neutral-500">این اطلاعات برای تحویل سفارش و ارتباط با شما استفاده می‌شود.</p></div>
     <label className="grid gap-1.5 text-xs font-semibold text-neutral-600">نام و نام خانوادگی<input name="fullName" required minLength={2} maxLength={120} defaultValue={profile?.full_name??""} placeholder="نام کامل" className="rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm font-normal text-neutral-900 outline-none focus:border-[#079b9a]"/></label>
     <label className="grid gap-1.5 text-xs font-semibold text-neutral-600">کد ملی (برای ثبت سفارش)<input name="nationalCode" minLength={10} maxLength={10} inputMode="numeric" dir="ltr" defaultValue={profile?.national_code??""} placeholder="۰۰۱۲۳۴۵۶۷۸" className="rounded-xl border border-neutral-300 bg-white px-3 py-3 text-left text-sm font-normal text-neutral-900 outline-none focus:border-[#079b9a]"/><span className="text-[10px] font-normal text-neutral-400">برای تکمیل خرید، کد ملی معتبر لازم است.</span></label>
     <div className="grid gap-1.5 text-xs font-semibold text-neutral-600">
      شماره همراه تأییدشده
      {user.phone_confirmed_at&&user.phone?<div dir="ltr" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-left text-sm text-emerald-800">{user.phone} · تأیید شده</div>:<div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-6 text-amber-900">برای ثبت سفارش، شماره موبایل باید با کد پیامکی تأیید شود.</div>}
     </div>
     <div className="grid gap-1.5 text-xs font-semibold text-neutral-600 sm:col-span-2">ایمیل حساب<div dir="ltr" className="rounded-xl border border-neutral-200 bg-neutral-100 px-3 py-3 text-left text-sm font-normal text-neutral-600">{user.email}</div></div>
     <div className="sm:col-span-2"><button className="rounded-xl bg-[#242424] px-5 py-3 text-xs font-bold text-white transition hover:bg-black">ذخیره اطلاعات</button></div>
    </form>

    {!user.phone_confirmed_at&&<div className="mt-5"><PhoneOtpPanel mode="link" initialPhone={profile?.phone??""}/></div>}

    <div className="mt-6 grid gap-3 sm:grid-cols-2">
     <Link href="/account/orders" className="rounded-xl border border-neutral-200 p-4 transition hover:border-[#9ce5df]"><Package className="text-[#078a8b]"/><b className="mt-3 block text-sm">سفارش‌های من</b><span className="mt-1 block text-xs text-neutral-500">{(orderCount??0).toLocaleString("fa-IR")} سفارش</span></Link>
     <Link href="/account/addresses" className="rounded-xl border border-neutral-200 p-4 transition hover:border-[#9ce5df]"><MapPin className="text-[#078a8b]"/><b className="mt-3 block text-sm">نشانی‌های تحویل</b><span className="mt-1 block text-xs text-neutral-500">{(addressCount??0).toLocaleString("fa-IR")} نشانی ذخیره‌شده</span></Link>
     <Link href="/account/support" className="rounded-xl border border-neutral-200 p-4 transition hover:border-[#9ce5df]"><MessageSquare className="text-[#078a8b]"/><b className="mt-3 block text-sm">درخواست‌های پشتیبانی</b><span className="mt-1 block text-xs text-neutral-500">{(ticketCount??0).toLocaleString("fa-IR")} درخواست</span></Link>
     <Link href="/account/wishlist" className="rounded-xl border border-neutral-200 p-4 transition hover:border-[#9ce5df]"><Heart className="text-[#078a8b]"/><b className="mt-3 block text-sm">علاقه‌مندی‌ها</b><span className="mt-1 block text-xs text-neutral-500">{(wishlistCount??0).toLocaleString("fa-IR")} کالا</span></Link>
    </div>

    <p className="mt-6 flex items-start gap-2 rounded-xl bg-neutral-50 p-4 text-xs leading-6 text-neutral-500"><ShieldCheck size={17} className="mt-0.5 shrink-0"/> اطلاعات حساب و نشانی فقط برای کاربر واردشده قابل ویرایش است؛ سطح دسترسی مدیریتی از این فرم قابل تغییر نیست.</p>
    <form action={signOut}><button className="mt-6 inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-4 py-3 text-sm transition hover:border-[#9ce5df] hover:text-[#078a8b]"><LogOut size={16}/> خروج از حساب</button></form>
   </section>
  </div>
 </main>;
}
