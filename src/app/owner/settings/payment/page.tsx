import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,CreditCard,ShieldCheck,Webhook,KeyRound,CircleAlert,CheckCircle2} from "lucide-react";
import {createClient} from "@/lib/supabase/server";

export const dynamic="force-dynamic";
export const metadata={title:"وضعیت درگاه پرداخت | پنل مالک DRAGO STORE"};

export default async function PaymentSettingsPage() {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?next=/owner/settings/payment");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin"].includes(profile.role)) {
  return <main dir="rtl" className="mx-auto max-w-xl p-8"><div className="rounded-2xl border border-red-200 bg-white p-7"><ShieldCheck size={28} className="text-[#078a8b]"/><h1 className="mt-4 text-xl font-black">دسترسی مجاز نیست</h1><p className="mt-2 text-sm leading-7 text-neutral-600">این تنظیم فقط برای مالک و مدیر کل فروشگاه است.</p><Link className="mt-5 inline-block text-sm text-[#078a8b]" href="/">بازگشت به فروشگاه</Link></div></main>;
 }
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] px-4 py-7 text-[#202124] sm:px-7">
  <div className="mx-auto max-w-4xl">
   <Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-[#078a8b]"><ArrowRight size={16}/> بازگشت به داشبورد</Link>
   <header className="mt-7 flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-white text-[#078a8b] shadow-sm"><CreditCard size={24}/></span><div><p className="text-[10px] font-bold tracking-widest text-[#078a8b]">DRAGO STORE / PAYMENTS</p><h1 className="mt-1 text-2xl font-black">آماده‌سازی درگاه پرداخت</h1></div></header>
   <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
    <div className="flex items-center gap-2 font-bold text-amber-900"><CircleAlert size={18}/> درگاه هنوز متصل نشده است</div>
    <p className="mt-2 text-sm leading-7 text-amber-900">هیچ درخواست پرداخت آنلاین از مشتری دریافت نمی‌شود. این بخش برای ثبت مراحل اتصال آماده شده؛ تا زمان انتخاب ارائه‌دهنده، دریافت شناسه پذیرنده و راه‌اندازی بازگشت امن، پرداخت را فعال نمی‌کنیم.</p>
   </section>
   <section className="mt-5 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
    <h2 className="font-bold">موارد لازم برای اتصال</h2>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
     <div className="flex gap-3 rounded-xl bg-neutral-50 p-4"><CreditCard className="mt-0.5 shrink-0 text-neutral-600"/><div><b className="text-sm">۱. انتخاب درگاه</b><p className="mt-1 text-xs leading-6 text-neutral-500">ارائه‌دهنده پرداخت و نوع پذیرندگی فروشگاه باید مشخص شود.</p></div></div>
     <div className="flex gap-3 rounded-xl bg-neutral-50 p-4"><KeyRound className="mt-0.5 shrink-0 text-neutral-600"/><div><b className="text-sm">۲. شناسه پذیرنده و کلیدها</b><p className="mt-1 text-xs leading-6 text-neutral-500">اطلاعات محرمانه باید فقط در تنظیمات امن سرور ثبت شوند، نه در کد مرورگر یا گفتگو.</p></div></div>
     <div className="flex gap-3 rounded-xl bg-neutral-50 p-4"><Webhook className="mt-0.5 shrink-0 text-neutral-600"/><div><b className="text-sm">۳. callback و تأیید تراکنش</b><p className="mt-1 text-xs leading-6 text-neutral-500">پرداخت فقط پس از تأیید سرور به سرور و تطبیق مبلغ سفارش موفق محسوب می‌شود.</p></div></div>
     <div className="flex gap-3 rounded-xl bg-neutral-50 p-4"><ShieldCheck className="mt-0.5 shrink-0 text-neutral-600"/><div><b className="text-sm">۴. تست و تسویه</b><p className="mt-1 text-xs leading-6 text-neutral-500">پرداخت موفق، ناموفق، انصراف، callback تکراری و تطبیق تسویه باید آزمایش شوند.</p></div></div>
    </div>
   </section>
   <section className="mt-5 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
    <h2 className="font-bold">وضعیت زیرساخت سفارش</h2>
    <ul className="mt-4 space-y-3 text-sm">
     <li className="flex items-center gap-2"><CheckCircle2 className="text-emerald-600" size={17}/> ثبت سفارش و ایجاد سفارش با وضعیت پرداخت در انتظار در دیتابیس وجود دارد.</li>
     <li className="flex items-center gap-2"><CheckCircle2 className="text-emerald-600" size={17}/> صفحه جزئیات سفارش و تاریخچه سفارش مشتری وجود دارد.</li>
     <li className="flex items-center gap-2"><CircleAlert className="text-amber-600" size={17}/> اتصال به شرکت پرداخت و تأیید تراکنش هنوز پیاده‌سازی نشده است.</li>
     <li className="flex items-center gap-2"><CircleAlert className="text-amber-600" size={17}/> هزینه ارسال و موجودی کالا باید پیش از پذیرش سفارش واقعی تکمیل شوند.</li>
    </ul>
   </section>
   <p className="mt-5 text-xs leading-6 text-neutral-500">برای جلوگیری از دریافت پول بدون ثبت صحیح سفارش، هیچ درگاه آزمایشی یا پرداخت ساختگی فعال نشده است.</p>
  </div>
 </main>;
}
