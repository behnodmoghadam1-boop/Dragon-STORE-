import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,MapPin,ShieldCheck} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {checkoutFromCart} from "../cart/actions";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";
export const dynamic="force-dynamic";
export const metadata={title:"تسویه‌حساب | DRAGON STORE"};
export default async function CheckoutPage({searchParams}:{searchParams:Promise<{error?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/checkout");
 const [{data:addresses,error:addressError},{data:settings},{data:cart}]=await Promise.all([
  supabase.from("addresses").select("id,recipient_name,phone,province,city,postal_code,address_line,unit,is_default").eq("user_id",user.id).order("is_default",{ascending:false}),
  supabase.from("store_settings").select("shipping_fee_toman,shipping_configured").eq("id",true).maybeSingle(),
  supabase.from("carts").select("id").eq("user_id",user.id).maybeSingle()
 ]);
 if(!cart)redirect("/cart");
 const {data:items,error}=await supabase.from("cart_items").select("id,quantity,product_variants(price_toman,is_active,stock_quantity,products(status,name))").eq("cart_id",cart.id);
 const subtotal=(items??[]).reduce((sum,item)=>{const v=Array.isArray(item.product_variants)?item.product_variants[0]:item.product_variants;return sum+(v?Number(v.price_toman)*item.quantity:0);},0);
 const unavailable=(items??[]).some(item=>{const v=Array.isArray(item.product_variants)?item.product_variants[0]:item.product_variants;const p=v?.products?(Array.isArray(v.products)?v.products[0]:v.products):null;return !v?.is_active||!p||p.status!=="active"||v.stock_quantity<item.quantity;});
 const shippingConfigured=Boolean(settings?.shipping_configured);
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f7] px-4 pb-24 pt-6 text-[#202124] sm:px-6 sm:py-8 md:pb-10"><StoreHeader/><div className="mx-auto max-w-3xl"><Link href="/cart" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به سبد</Link><header className="mt-7"><MapPin className="text-[#078a8b]"/><h1 className="mt-2 text-2xl font-black">تسویه‌حساب</h1><p className="mt-2 text-sm text-neutral-500">نشانی تحویل را انتخاب کن و سفارش را ثبت کن.</p></header>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{params.error==="shipping"?"مدیر فروشگاه هنوز هزینه ارسال را پیکربندی نکرده است.":params.error==="create"?"ثبت سفارش انجام نشد؛ موجودی، نشانی و سبد خرید را دوباره بررسی کن.":"اطلاعات تسویه‌حساب معتبر نیست."}</p>}
  {addressError?<p className="mt-5 text-sm text-[#078a8b]">دریافت نشانی‌ها ناموفق بود.</p>:!addresses?.length?<div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6"><p className="text-sm">برای ثبت سفارش ابتدا یک نشانی اضافه کن.</p><Link href="/account/addresses" className="mt-4 inline-block text-sm font-bold text-[#078a8b]">ثبت نشانی</Link></div>:null}
  {error&&<p className="mt-5 text-sm text-[#078a8b]">دریافت سبد خرید ناموفق بود.</p>}
  {!!addresses?.length&&<form action={checkoutFromCart} className="mt-6 space-y-5">
   <section className="rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">نشانی تحویل</h2><div className="mt-4 space-y-3">{addresses.map(a=><label key={a.id} className="flex cursor-pointer gap-3 rounded-xl border border-neutral-200 p-4"><input type="radio" name="addressId" value={a.id} required defaultChecked={a.is_default} className="mt-1"/><span><b className="text-sm">{a.recipient_name} · {a.phone}</b>{a.is_default&&<span className="mr-2 text-xs text-emerald-700">پیش‌فرض</span>}<span className="mt-1 block text-xs leading-6 text-neutral-500">{a.province}، {a.city}، {a.address_line} {a.unit??""}</span></span></label>)}</div><Link href="/account/addresses" className="mt-4 inline-block text-xs text-[#078a8b]">مدیریت نشانی‌ها</Link></section>
   <section className="rounded-2xl border border-neutral-200 bg-white p-5"><h2 className="font-bold">خلاصه سفارش</h2><div className="mt-4 flex justify-between text-sm"><span className="text-neutral-500">جمع کالاها</span><b>{subtotal.toLocaleString("fa-IR")} تومان</b></div><div className="mt-2 flex justify-between text-sm"><span className="text-neutral-500">هزینه ارسال</span><b>{shippingConfigured?Number(settings?.shipping_fee_toman??0).toLocaleString("fa-IR")+" تومان":"تنظیم نشده"}</b></div>{shippingConfigured&&<div className="mt-4 flex justify-between border-t border-neutral-100 pt-4 font-black"><span>مبلغ کل</span><span>{(subtotal+Number(settings?.shipping_fee_toman??0)).toLocaleString("fa-IR")} تومان</span></div>}<label className="mt-5 grid gap-2 text-sm">یادداشت سفارش (اختیاری)<textarea name="customerNote" rows={3} maxLength={1000} className="rounded-xl border border-neutral-300 p-3"/></label></section>
   <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900"><ShieldCheck className="mb-2" size={18}/> ثبت سفارش، موجودی کالا را رزرو می‌کند. درگاه پرداخت آنلاین هنوز به اطلاعات و تأییدیه ارائه‌دهنده نیاز دارد؛ پس ثبت سفارش به معنی پرداخت موفق نیست.</div>
   <button disabled={!shippingConfigured||unavailable||!items?.length} className="w-full rounded-xl bg-[#079b9a] px-5 py-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-neutral-400">ثبت سفارش و رزرو موجودی</button>
   {!shippingConfigured&&<p className="text-xs text-neutral-500">تا زمانی که مدیر هزینه ارسال را در پنل وارد نکند، ثبت سفارش امکان‌پذیر نیست.</p>}
   {unavailable&&<p className="text-xs text-[#078a8b]">موجودی بعضی کالاها تغییر کرده؛ به سبد خرید برگرد.</p>}
  </form>}
 </div><MobileDock/></main>;
}
