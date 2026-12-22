import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,MessageSquare} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export const metadata={title:"پشتیبانی مشتریان | DRAGO STORE"};
const labels:Record<string,string>={open:"باز",in_progress:"در حال بررسی",waiting_customer:"منتظر مشتری",closed:"بسته"};
export default async function OwnerSupportPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/support");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","support_agent"].includes(profile.role))return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const {data:tickets,error}=await supabase.from("support_tickets").select("id,subject,status,priority,created_at,user_id").order("created_at",{ascending:false}).limit(100);
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 md:p-10"><div className="mx-auto max-w-5xl"><Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> داشبورد</Link><header className="mt-7"><MessageSquare className="text-[#078a8b]"/><h1 className="mt-2 text-2xl font-black">پشتیبانی مشتریان</h1></header><section className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">{error?<p className="p-5 text-sm text-[#078a8b]">دریافت درخواست‌ها ناموفق بود.</p>:!tickets?.length?<p className="p-6 text-sm text-neutral-500">درخواستی ثبت نشده است.</p>:<div className="divide-y divide-neutral-100">{tickets.map(t=><Link key={t.id} href={"/owner/support/"+t.id} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-neutral-50"><div><b className="text-sm">{t.subject}</b><p className="mt-1 text-xs text-neutral-400" dir="ltr">{t.user_id}</p></div><span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">{labels[t.status]??t.status}</span></Link>)}</div>}</section></div></main>;
}
