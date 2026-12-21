import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {ArrowRight,ClipboardList,PackageCheck} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {advanceOrder,cancelOrder} from "../actions";
export const dynamic="force-dynamic";
const labels:Record<string,string>={pending_payment:"در انتظار پرداخت",paid:"پرداخت‌شده",processing:"در حال آماده‌سازی",shipped:"ارسال‌شده",delivered:"تحویل‌شده",cancelled:"لغوشده",refunded:"مرجوع‌شده"};
export default async function OwnerOrderDetail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;updated?:string;cancelled?:string}>}){
 const {id}=await params;const query=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/orders");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(!profile||!["owner","admin","order_manager"].includes(profile.role))return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const [{data:order},{data:items}]=await Promise.all([
  supabase.from("orders").select("id,order_number,user_id,status,payment_status,subtotal_toman,discount_toman,shipping_toman,total_toman,shipping_snapshot,customer_note,created_at").eq("id",id).maybeSingle(),
  supabase.from("order_items").select("id,product_name_snapshot,variant_name_snapshot,sku_snapshot,unit_price_toman,quantity,line_total_toman").eq("order_id",id)
 ]);
 if(!order)notFound();const address=order.shipping_snapshot as Record<string,string>;
 const {data:customer}=await supabase.from("profiles").select("full_name,phone").eq("id",order.user_id).maybeSingle();
 return <main dir="rtl" className="min-h-screen bg-[#f5f6f8] p-5 md:p-10"><div className="mx-auto max-w-5xl"><Link href="/owner/orders" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> سفارش‌ها</Link>
  <header className="mt-7"><p className="text-xs font-bold tracking-widest text-red-700">DRAGO STORE / ORDER</p><h1 className="mt-2 text-2xl font-black">{order.order_number}</h1><p className="mt-2 text-sm text-neutral-500">{labels[order.status]??order.status} · {order.payment_status}</p></header>
  {query.updated==="1"&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">وضعیت سفارش به‌روزرسانی شد.</p>}{query.cancelled==="1"&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">سفارش لغو و موجودی آزاد شد.</p>}{query.error&&<p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">این تغییر وضعیت مجاز نیست یا عملیات ناموفق بود.</p>}
  <div className="mt-6 grid gap-5 md:grid-cols-2"><article className="rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">اطلاعات مشتری</h2><p dir="ltr" className="mt-3 text-xs text-neutral-500">{order.user_id}</p><p className="mt-2 text-sm">{customer?.full_name||"نام ثبت نشده"} · {customer?.phone||address?.phone||"—"}</p><p className="mt-3 text-sm leading-7 text-neutral-600">{address?.recipient_name}<br/>{address?.province}، {address?.city}<br/>{address?.address_line} {address?.unit??""}<br/>کد پستی: {address?.postal_code||"—"}</p></article>
   <article className="rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">خلاصه مالی</h2><div className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><span>جمع کالا</span><b>{Number(order.subtotal_toman).toLocaleString("fa-IR")}</b></div><div className="flex justify-between"><span>تخفیف</span><b>{Number(order.discount_toman).toLocaleString("fa-IR")}</b></div><div className="flex justify-between"><span>ارسال</span><b>{Number(order.shipping_toman).toLocaleString("fa-IR")}</b></div><div className="flex justify-between border-t pt-3 font-black"><span>مجموع (تومان)</span><span>{Number(order.total_toman).toLocaleString("fa-IR")}</span></div></div></article>
  </div>
  <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">اقلام سفارش</h2><div className="mt-3 divide-y divide-neutral-100">{(items??[]).map(i=><div key={i.id} className="flex flex-wrap justify-between gap-3 py-3"><div><b className="text-sm">{i.product_name_snapshot}</b><p className="mt-1 text-xs text-neutral-500">{i.variant_name_snapshot} · {i.sku_snapshot} · تعداد {i.quantity}</p></div><b>{Number(i.line_total_toman).toLocaleString("fa-IR")} تومان</b></div>)}</div></section>
  <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5"><div className="flex items-center gap-2"><PackageCheck className="text-red-700"/><h2 className="font-bold">عملیات سفارش</h2></div>
   {order.status==="paid"&&<form action={advanceOrder} className="mt-4 flex flex-wrap items-center gap-3"><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value="processing"/><button className="rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white">شروع آماده‌سازی</button></form>}
   {order.status==="processing"&&<form action={advanceOrder} className="mt-4 flex flex-wrap items-center gap-3"><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value="shipped"/><button className="rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white">ثبت ارسال</button></form>}
   {order.status==="shipped"&&<form action={advanceOrder} className="mt-4 flex flex-wrap items-center gap-3"><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value="delivered"/><button className="rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white">ثبت تحویل</button></form>}
   {order.status==="pending_payment"&&<><p className="mt-3 text-sm leading-7 text-neutral-500">سفارش هنوز پرداخت نشده است. وضعیت پرداخت از این پنل قابل تغییر دستی نیست. در صورت لغو، موجودی رزروشده آزاد می‌شود.</p><form action={cancelOrder} className="mt-3"><input type="hidden" name="orderId" value={order.id}/><button className="rounded-xl border border-red-200 px-5 py-3 text-sm text-red-700">لغو سفارش پرداخت‌نشده</button></form></>}
   {["paid","processing","shipped"].includes(order.status)&&<p className="mt-3 text-xs text-neutral-500">انتقال وضعیت فقط در ترتیب مجاز انجام می‌شود و ثبت پرداخت دستی غیرفعال است.</p>}
  </section>
 </div></main>;
}
