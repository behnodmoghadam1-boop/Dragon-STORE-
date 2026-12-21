import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {ArrowRight,PackageCheck,Printer} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {cancelMyOrder} from "./actions";
export const dynamic="force-dynamic";
const statusLabels:Record<string,string>={pending_payment:"در انتظار پرداخت",paid:"پرداخت‌شده",processing:"در حال آماده‌سازی",shipped:"ارسال‌شده",delivered:"تحویل‌شده",cancelled:"لغوشده",refunded:"مرجوع‌شده"};
const paymentLabels:Record<string,string>={unpaid:"پرداخت‌نشده",pending:"در حال پرداخت",paid:"پرداخت‌شده",failed:"ناموفق",refunded:"بازپرداخت‌شده"};
export default async function OrderDetail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;created?:string;cancelled?:string}>}){
 const {id}=await params;const query=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/orders");
 const [{data:order,error},{data:items}]=await Promise.all([
  supabase.from("orders").select("id,order_number,status,payment_status,subtotal_toman,discount_toman,shipping_toman,total_toman,shipping_snapshot,customer_note,created_at").eq("id",id).eq("user_id",user.id).maybeSingle(),
  supabase.from("order_items").select("id,product_name_snapshot,variant_name_snapshot,sku_snapshot,unit_price_toman,quantity,line_total_toman").eq("order_id",id)
 ]);
 if(error||!order)notFound();
 const address=order.shipping_snapshot as Record<string,string>;
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] px-5 py-10"><div className="mx-auto max-w-4xl">
  <Link href="/account/orders" className="print:hidden inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> سفارش‌های من</Link>
  {query.created==="1"&&<p className="print:hidden mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">سفارش ثبت شد و در انتظار پرداخت است. تا اتصال درگاه، هیچ پرداختی انجام نشده است.</p>}
  {query.cancelled==="1"&&<p className="print:hidden mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">سفارش لغو شد و موجودی رزروشده آزاد شد.</p>}
  {query.error&&<p className="print:hidden mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">لغو سفارش انجام نشد؛ فقط سفارش پرداخت‌نشده و در انتظار پرداخت قابل لغو است.</p>}
  <header className="mt-7 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-widest text-red-700">DRAGON STORE / ORDER</p><h1 className="mt-2 text-2xl font-black">سفارش {order.order_number}</h1><p className="mt-2 text-sm text-neutral-500">{statusLabels[order.status]??order.status} · {paymentLabels[order.payment_status]??order.payment_status}</p></div><button onClick={undefined} className="hidden"></button><span className="print:hidden rounded-xl bg-neutral-100 p-3 text-neutral-700"><PackageCheck/></span></header>
  <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">اقلام سفارش</h2><div className="mt-3 divide-y divide-neutral-100">{(items??[]).map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><b className="text-sm">{item.product_name_snapshot}</b><p className="mt-1 text-xs text-neutral-500">{item.variant_name_snapshot} · {item.sku_snapshot} · تعداد {item.quantity.toLocaleString("fa-IR")}</p></div><b className="text-sm tabular-nums">{Number(item.line_total_toman).toLocaleString("fa-IR")} تومان</b></div>)}</div></section>
  <section className="mt-5 grid gap-5 md:grid-cols-2"><article className="rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">نشانی تحویل</h2><p className="mt-3 text-sm leading-7 text-neutral-600">{address?.recipient_name} · {address?.phone}<br/>{address?.province}، {address?.city}<br/>{address?.address_line} {address?.unit? " · "+address.unit:""}<br/>کد پستی: {address?.postal_code||"ثبت نشده"}</p></article><article className="rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">خلاصه مالی</h2><div className="mt-3 space-y-2 text-sm"><div className="flex justify-between"><span className="text-neutral-500">جمع کالاها</span><b>{Number(order.subtotal_toman).toLocaleString("fa-IR")}</b></div><div className="flex justify-between"><span className="text-neutral-500">تخفیف</span><b>{Number(order.discount_toman).toLocaleString("fa-IR")}</b></div><div className="flex justify-between"><span className="text-neutral-500">ارسال</span><b>{Number(order.shipping_toman).toLocaleString("fa-IR")}</b></div><div className="flex justify-between border-t border-neutral-100 pt-3 font-black"><span>مبلغ کل (تومان)</span><span>{Number(order.total_toman).toLocaleString("fa-IR")}</span></div></div></article></section>
  {order.customer_note&&<p className="mt-5 rounded-xl bg-white p-4 text-sm text-neutral-600">یادداشت: {order.customer_note}</p>}
  <div className="print:hidden mt-6 flex flex-wrap gap-3"><Link href={"/account/orders/"+id+"/invoice"} className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm"><Printer size={16}/> فاکتور قابل چاپ</Link>{order.status==="pending_payment"&&order.payment_status==="unpaid"&&<form action={cancelMyOrder}><input type="hidden" name="orderId" value={order.id}/><button className="rounded-xl border border-red-200 bg-white px-4 py-3 text-sm text-red-700">لغو سفارش پرداخت‌نشده</button></form>}</div>
 </div></main>;
}
