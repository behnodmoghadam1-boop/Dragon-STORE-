import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {ArrowRight,MessageSquare} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {replyTicket} from "../actions";
export const dynamic="force-dynamic";
const statuses:Record<string,string>={open:"باز",in_progress:"در حال بررسی",waiting_customer:"منتظر پاسخ شما",closed:"بسته"};
export default async function SupportTicketPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;sent?:string}>}){
 const {id}=await params;const query=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/support");
 const [{data:ticket},{data:messages}]=await Promise.all([
  supabase.from("support_tickets").select("id,subject,status,priority,created_at").eq("id",id).eq("user_id",user.id).maybeSingle(),
  supabase.from("support_messages").select("id,sender_id,body,created_at").eq("ticket_id",id).order("created_at")
 ]);
 if(!ticket)notFound();
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] px-5 py-10"><div className="mx-auto max-w-3xl"><Link href="/account/support" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> درخواست‌های پشتیبانی</Link><header className="mt-7"><MessageSquare className="text-red-700"/><h1 className="mt-2 text-2xl font-black">{ticket.subject}</h1><p className="mt-2 text-sm text-neutral-500">وضعیت: {statuses[ticket.status]??ticket.status}</p></header>
  {query.error&&<p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">ارسال پیام انجام نشد؛ وضعیت درخواست را بررسی کن.</p>}{query.sent==="1"&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">پیام ارسال شد.</p>}
  <section className="mt-7 space-y-3">{(messages??[]).map(m=><article key={m.id} className={"max-w-[90%] rounded-2xl p-4 "+(m.sender_id===user.id?"mr-auto bg-red-50":"ml-auto bg-white border border-neutral-200")}><p className="whitespace-pre-wrap text-sm leading-7">{m.body}</p><time className="mt-2 block text-[11px] text-neutral-400">{new Intl.DateTimeFormat("fa-IR",{dateStyle:"short",timeStyle:"short"}).format(new Date(m.created_at))}</time></article>)}</section>
  {ticket.status!=="closed"&&<form action={replyTicket} className="mt-7 rounded-2xl border border-neutral-200 bg-white p-5"><input type="hidden" name="ticketId" value={ticket.id}/><label className="grid gap-2 text-sm font-medium">پیام جدید<textarea required name="body" rows={4} maxLength={10000} className="rounded-xl border border-neutral-300 p-3"/></label><button className="mt-3 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white">ارسال پیام</button></form>}
 </div></main>;
}
