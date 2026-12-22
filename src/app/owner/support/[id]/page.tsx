import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {ArrowRight,MessageSquare} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {replyAsStaff,updateTicketStatus} from "../actions";
export const dynamic="force-dynamic";
const labels:Record<string,string>={open:"باز",in_progress:"در حال بررسی",waiting_customer:"منتظر مشتری",closed:"بسته"};
export default async function OwnerSupportDetail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;sent?:string;updated?:string}>}){
 const {id}=await params;const query=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/support");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(!profile||!["owner","admin","support_agent"].includes(profile.role))return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const [{data:ticket},{data:messages}]=await Promise.all([supabase.from("support_tickets").select("id,subject,status,priority,user_id,assigned_to,created_at").eq("id",id).maybeSingle(),supabase.from("support_messages").select("id,sender_id,body,created_at").eq("ticket_id",id).order("created_at")]);
 if(!ticket)notFound();
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 md:p-10"><div className="mx-auto max-w-4xl"><Link href="/owner/support" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> فهرست پشتیبانی</Link><header className="mt-7"><MessageSquare className="text-[#078a8b]"/><h1 className="mt-2 text-2xl font-black">{ticket.subject}</h1><p dir="ltr" className="mt-2 text-xs text-neutral-400">{ticket.user_id}</p></header>
  {query.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">عملیات انجام نشد؛ مجوز و وضعیت درخواست را بررسی کن.</p>}{query.sent==="1"&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">پاسخ ارسال شد.</p>}{query.updated==="1"&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">وضعیت درخواست تغییر کرد.</p>}
  <form action={updateTicketStatus} className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4"><input type="hidden" name="ticketId" value={ticket.id}/><label className="text-sm">وضعیت<select name="status" defaultValue={ticket.status} className="mr-3 rounded-lg border border-neutral-300 bg-white px-3 py-2">{Object.entries(labels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><button className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white">ذخیره وضعیت / تخصیص به من</button></form>
  <section className="mt-6 space-y-3">{(messages??[]).map(m=><article key={m.id} className={"max-w-[90%] rounded-2xl p-4 "+(m.sender_id===user.id?"mr-auto bg-red-50":"ml-auto border border-neutral-200 bg-white")}><p className="whitespace-pre-wrap text-sm leading-7">{m.body}</p><time className="mt-2 block text-[11px] text-neutral-400">{new Intl.DateTimeFormat("fa-IR",{dateStyle:"short",timeStyle:"short"}).format(new Date(m.created_at))}</time></article>)}</section>
  {ticket.status!=="closed"&&<form action={replyAsStaff} className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5"><input type="hidden" name="ticketId" value={ticket.id}/><label className="grid gap-2 text-sm font-medium">پاسخ پشتیبانی<textarea name="body" required minLength={2} maxLength={10000} rows={4} className="rounded-xl border border-neutral-300 p-3"/></label><button className="mt-3 rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">ارسال پاسخ</button></form>}
 </div></main>;
}
