import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,Package} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export const metadata={title:"سفارش‌های من"};
const statusLabels:Record<string,string>={pending_payment:"در انتظار پرداخت",paid:"پرداخت‌شده",processing:"در حال آماده‌سازی",shipped:"ارسال‌شده",delivered:"تحویل‌شده",cancelled:"لغوشده",refunded:"مرجوع‌شده"};
const paymentLabels:Record<string,string>={unpaid:"پرداخت‌نشده",pending:"در حال پرداخت",paid:"پرداخت‌شده",failed:"ناموفق",refunded:"بازپرداخت‌شده"};
export default async function MyOrdersPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/orders");
 const {data:orders,error}=await supabase.from("orders").select("id,order_number,status,payment_status,total_toman,created_at").eq("user_id",user.id).order("created_at",{ascending:false});
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] px-5 py-10"><div className="mx-auto max-w-4xl"><Link href="/account" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> حساب کاربری</Link><header className="mt-7"><Package className="text-red-700"/><h1 className="mt-2 text-2xl font-black">سفارش‌های من</h1></header>
  {error?<p className="mt-6 rounded-xl bg-red-50 p-5 text-sm text-red-700">فعلاً نتوانستیم سفارش‌هایت را نمایش بدهیم. کمی بعد دوباره امتحان کن.</p>:!orders?.length?<div className="mt-7 rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center"><h2 className="font-bold">هنوز خریدی انجام نداده‌ای</h2><Link href="/products" className="mt-4 inline-block text-sm font-bold text-red-700">رفتن به فروشگاه</Link></div>:<section className="mt-7 overflow-hidden rounded-2xl border border-neutral-200 bg-white"><div className="divide-y divide-neutral-100">{orders.map(order=><Link key={order.id} href={"/account/orders/"+order.id} className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-neutral-50"><div><b dir="ltr" className="text-sm">{order.order_number}</b><p className="mt-2 text-xs text-neutral-500">{new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(order.created_at))}</p><p className="mt-1 text-xs text-neutral-500">{statusLabels[order.status]??order.status} · {paymentLabels[order.payment_status]??order.payment_status}</p></div><b className="text-sm tabular-nums">{Number(order.total_toman).toLocaleString("fa-IR")} تومان</b></Link>)}</div></section>}
 </div></main>;
}
