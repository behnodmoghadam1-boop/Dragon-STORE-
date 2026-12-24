import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,MessageSquare} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {createTicket} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"پشتیبانی من"};
const statuses:Record<string,string>={open:"باز",in_progress:"در حال بررسی",waiting_customer:"منتظر پاسخ شما",closed:"بسته"};
export default async function SupportPage({searchParams}:{searchParams:Promise<{error?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/support");
 const {data:tickets,error}=await supabase.from("support_tickets").select("id,subject,status,priority,created_at,updated_at").eq("user_id",user.id).order("created_at",{ascending:false});
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] px-5 py-10"><div className="mx-auto max-w-4xl"><Link href="/account" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> حساب کاربری</Link><header className="mt-7"><MessageSquare className="text-[#078a8b]"/><h1 className="mt-2 text-2xl font-black">درخواست‌های پشتیبانی</h1><p className="mt-2 text-sm text-neutral-500">درخواست را ثبت کن و ادامه گفتگو را در همین حساب پیگیری کن.</p></header>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{params.error==="invalid"?"عنوان یا متن درخواست معتبر نیست.":"درخواستت ارسال نشد. لطفاً دوباره امتحان کن."}</p>}
  <form action={createTicket} className="mt-7 grid gap-3 rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">ثبت درخواست جدید</h2><label className="grid gap-1 text-sm">موضوع<input required name="subject" minLength={3} maxLength={180} className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label><label className="grid gap-1 text-sm">شرح درخواست<textarea required name="body" minLength={2} maxLength={10000} rows={4} className="rounded-lg border border-neutral-300 px-3 py-2.5"/></label><div><button className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">ارسال به پشتیبانی</button></div></form>
  <section className="mt-7 overflow-hidden rounded-2xl border border-neutral-200 bg-white">{error?<p className="p-5 text-sm text-[#078a8b]">نتوانستیم درخواست‌هایت را بارگذاری کنیم. کمی بعد دوباره امتحان کن.</p>:!tickets?.length?<p className="p-6 text-sm text-neutral-500">هنوز پیامی برای پشتیبانی نفرستاده‌ای.</p>:<div className="divide-y divide-neutral-100">{tickets.map(t=><Link key={t.id} href={"/account/support/"+t.id} className="flex items-center justify-between gap-3 p-4 hover:bg-neutral-50"><div><b className="text-sm">{t.subject}</b><p className="mt-1 text-xs text-neutral-400">{new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium"}).format(new Date(t.created_at))}</p></div><span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">{statuses[t.status]??t.status}</span></Link>)}</div>}</section>
 </div></main>;
}
