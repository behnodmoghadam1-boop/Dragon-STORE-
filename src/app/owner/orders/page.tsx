import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,ClipboardList} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export const metadata={title:"مدیریت سفارش‌ها | DRAGO STORE"};
const labels:Record<string,string>={pending_payment:"در انتظار پرداخت",paid:"پرداخت‌شده",processing:"در حال آماده‌سازی",shipped:"ارسال‌شده",delivered:"تحویل‌شده",cancelled:"لغوشده",refunded:"مرجوع‌شده"};
export default async function OwnerOrdersPage({searchParams}:{searchParams:Promise<{error?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/orders");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(!profile||!["owner","admin","order_manager"].includes(profile.role))return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const {data:orders,error}=await supabase.from("orders").select("id,order_number,user_id,status,payment_status,total_toman,created_at").order("created_at",{ascending:false}).limit(200);
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 md:p-10"><div className="mx-auto max-w-6xl"><Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> داشبورد</Link><header className="mt-7"><ClipboardList className="text-[#078a8b]"/><h1 className="mt-2 text-2xl font-black">مدیریت سفارش‌ها</h1><p className="mt-2 text-sm text-neutral-500">سفارش‌های مشتری، وضعیت پرداخت و آماده‌سازی را پیگیری کن.</p></header>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">دریافت سفارش‌ها یا انجام عملیات ناموفق بود.</p>}
  <section className="mt-7 overflow-hidden rounded-2xl border border-neutral-200 bg-white">{error?<p className="p-5 text-sm text-[#078a8b]">دریافت سفارش‌ها ناموفق بود.</p>:!orders?.length?<div className="p-10 text-center"><p className="font-bold">هنوز سفارشی ثبت نشده است</p><p className="mt-2 text-sm text-neutral-500">پس از ثبت اولین سفارش مشتری، اینجا نمایش داده می‌شود.</p></div>:<div className="divide-y divide-neutral-100">{orders.map(o=><Link key={o.id} href={"/owner/orders/"+o.id} className="flex flex-wrap items-center justify-between gap-4 p-4 hover:bg-neutral-50"><div><b dir="ltr" className="text-sm">{o.order_number}</b><p className="mt-1 text-xs text-neutral-400" dir="ltr">{o.user_id}</p><p className="mt-1 text-xs text-neutral-500">{new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(o.created_at))}</p></div><div className="text-left"><p className="font-bold tabular-nums">{Number(o.total_toman).toLocaleString("fa-IR")} تومان</p><p className="mt-1 text-xs text-neutral-500">{labels[o.status]??o.status} · {o.payment_status}</p></div></Link>)}</div>}</section>
 </div></main>;
}
