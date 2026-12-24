import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,MapPin,ShieldCheck,AlertCircle,CheckCircle2} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {checkoutFromCart} from "../cart/actions";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";

export const dynamic="force-dynamic";
export const metadata={title:"تسویه‌حساب | DRAGON STORE"};

const errorMessages:Record<string,string>={
 shipping:"هزینه ارسال هنوز توسط فروشگاه تنظیم نشده است.",
 create:"ثبت سفارش انجام نشد؛ موجودی کالا، نشانی و سبد خرید را دوباره بررسی کن.",
 invalid:"اطلاعات تسویه‌حساب معتبر نیست.",
 phone:"برای ثبت سفارش، ابتدا شماره موبایل خود را با کد پیامکی تأیید کن.",
 national:"کد ملی معتبر نیست یا ذخیره نشده است.",
 address:"نشانی انتخابی کامل نیست یا شماره آن با شماره تأییدشده حساب یکسان نیست.",
 coupon:"کد تخفیف معتبر نیست یا به حساب شما اختصاص داده نشده است.",
 couponLimit:"ظرفیت استفاده از این کد تکمیل شده است.",
 couponMinimum:"مبلغ سفارش به حداقل خرید این کد تخفیف نرسیده است.",
};

export default async function CheckoutPage({searchParams}:{searchParams:Promise<{error?:string}>}) {
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)redirect("/login?next=/checkout");

 const [{data:addresses,error:addressError},{data:settings},{data:cart},{data:profile}] = await Promise.all([
  supabase.from("addresses").select("id,recipient_name,phone,province,city,postal_code,address_line,unit,is_default").eq("user_id",user.id).order("is_default",{ascending:false}).order("created_at",{ascending:false}),
  supabase.from("store_settings").select("shipping_fee_toman,shipping_configured").eq("id",true).maybeSingle(),
  supabase.from("carts").select("id").eq("user_id",user.id).maybeSingle(),
  supabase.from("profiles").select("full_name,national_code").eq("id",user.id).maybeSingle()
 ]);
 if(!cart)redirect("/cart");
 const {data:items, error:itemsError}=await supabase.from("cart_items")
  .select("id,quantity,product_variants(price_toman,price_source_url,is_active,stock_quantity,products(status,name))")
  .eq("cart_id",cart.id);
 const subtotal=(items??[]).reduce((sum,item)=>{
  const v=Array.isArray(item.product_variants)?item.product_variants[0]:item.product_variants;
  return sum+(v?Number(v.price_toman)*item.quantity:0);
 },0);
 const unavailable=(items??[]).some(item=>{
  const v=Array.isArray(item.product_variants)?item.product_variants[0]:item.product_variants;
  const p=v?.products?(Array.isArray(v.products)?v.products[0]:v.products):null;
  return !v?.is_active||!p||p.status!=="active"||v.stock_quantity<item.quantity||Number(v.price_toman)<=0||Boolean(v.price_source_url);
 });
 const shippingConfigured=Boolean(settings?.shipping_configured);
 const verifiedPhone=Boolean(user.phone_confirmed_at&&user.phone);
 const defaultAddress=addresses?.find(a=>a.is_default)?.id??addresses?.[0]?.id;

 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] px-4 pb-24 pt-6 text-[#172326] sm:px-6 sm:py-8 md:pb-10">
  <StoreHeader/>
  <div className="mx-auto max-w-4xl">
   <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به سبد خرید</Link>
   <header className="mt-7"><MapPin className="text-[#078a8b]"/><h1 className="mt-2 text-2xl font-black">تسویه‌حساب</h1><p className="mt-2 text-sm text-neutral-500">اطلاعات هویتی و نشانی تحویل را بررسی و سفارش را نهایی کن.</p></header>

   {params.error&&<p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-800"><AlertCircle className="mt-1 shrink-0" size={17}/>{errorMessages[params.error]??errorMessages.invalid}</p>}
   {itemsError&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">خواندن سبد خرید انجام نشد؛ دوباره تلاش کن.</p>}
   {addressError&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">دریافت نشانی‌ها انجام نشد.</p>}

   <form action={checkoutFromCart} className="mt-6 space-y-5">
    <section className="rounded-2xl border border-[#dce8e7] bg-white p-5">
     <h2 className="font-bold">احراز هویت خریدار</h2>
     <div className={"mt-3 flex items-start gap-2 rounded-xl p-3 text-xs leading-6 "+(verifiedPhone?"bg-emerald-50 text-emerald-800":"bg-amber-50 text-amber-900")}>
      {verifiedPhone?<CheckCircle2 size={17} className="mt-1 shrink-0"/>:<AlertCircle size={17} className="mt-1 shrink-0"/>}
      <div>{verifiedPhone?<>شماره همراه تأیید شده: <b dir="ltr">{user.phone}</b></>:<>برای ثبت سفارش باید شماره همراه را با کد پیامکی تأیید کنی. <Link href="/account" className="font-bold underline underline-offset-4">رفتن به حساب کاربری و تأیید شماره</Link></>}</div>
     </div>
     <label className="mt-4 grid max-w-sm gap-1.5 text-xs font-semibold text-neutral-600">کد ملی ده‌رقمی
      <input name="nationalCode" required minLength={10} maxLength={10} inputMode="numeric" dir="ltr" defaultValue={profile?.national_code??""} placeholder="۰۰۱۲۳۴۵۶۷۸" className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-left text-sm outline-none focus:border-[#079b9a]"/>
     </label>
     <p className="mt-2 text-[10px] leading-5 text-neutral-400">کد ملی پیش از ثبت سفارش اعتبارسنجی می‌شود و به همان سفارش متصل خواهد شد.</p>
    </section>

    <section className="rounded-2xl border border-[#dce8e7] bg-white p-5">
     <h2 className="font-bold">نشانی تحویل</h2>
     {!addresses?.length?<div className="mt-4 rounded-xl border border-dashed border-neutral-300 p-5 text-sm text-neutral-600">برای ارسال سفارش، اول یک نشانی تحویل به حسابت اضافه کن. <Link href="/account/addresses" className="font-bold text-[#078a8b] underline underline-offset-4">ثبت نشانی و کد پستی</Link></div>:
      <div className="mt-4 space-y-3">{addresses.map((a)=><label key={a.id} className="flex cursor-pointer gap-3 rounded-xl border border-neutral-200 p-4 transition has-[:checked]:border-[#079b9a] has-[:checked]:bg-[#f0fbfa]">
       <input type="radio" name="addressId" value={a.id} required defaultChecked={a.id===defaultAddress} className="mt-1"/>
       <span className="min-w-0"><b className="text-sm">{a.recipient_name} · {a.phone}</b>{a.is_default&&<span className="mr-2 text-xs text-emerald-700">پیش‌فرض</span>}<span className="mt-1 block text-xs leading-6 text-neutral-500">{a.province}، {a.city}، {a.address_line}{a.unit?" · "+a.unit:""}</span><span className="mt-1 block text-[10px] text-neutral-400">کد پستی: {a.postal_code||"ثبت نشده"}</span></span>
      </label>)}</div>}
     <Link href="/account/addresses" className="mt-4 inline-block text-xs font-bold text-[#078a8b]">مدیریت یا افزودن نشانی</Link>
    </section>

    <section className="rounded-2xl border border-[#dce8e7] bg-white p-5">
     <h2 className="font-bold">خلاصه سفارش</h2>
     <div className="mt-4 flex justify-between text-sm"><span className="text-neutral-500">جمع کالاها</span><b>{subtotal.toLocaleString("fa-IR")} تومان</b></div>
     <div className="mt-2 flex justify-between text-sm"><span className="text-neutral-500">هزینه ارسال</span><b>{shippingConfigured?Number(settings?.shipping_fee_toman??0).toLocaleString("fa-IR")+" تومان":"تنظیم نشده"}</b></div>
     {shippingConfigured&&<div className="mt-4 flex justify-between border-t border-neutral-100 pt-4 font-black"><span>مبلغ قبل از اعمال تخفیف</span><span>{(subtotal+Number(settings?.shipping_fee_toman??0)).toLocaleString("fa-IR")} تومان</span></div>}
     <p className="mt-2 text-[10px] leading-6 text-neutral-500">تخفیف فعال جشنواره و کد اختصاصی شما هنگام ثبت سفارش در سرور اعتبارسنجی و از مبلغ نهایی کم می‌شود.</p>
     <label className="mt-5 grid gap-2 text-sm">کد تخفیف اختصاصی (اختیاری)<input name="couponCode" maxLength={32} dir="ltr" autoComplete="off" placeholder="DGR-XXXXXXXX" className="rounded-xl border border-neutral-300 px-3 py-3 text-left text-sm uppercase"/></label>
     <label className="mt-5 grid gap-2 text-sm">یادداشت سفارش (اختیاری)<textarea name="customerNote" rows={3} maxLength={1000} className="rounded-xl border border-neutral-300 p-3"/></label>
    </section>

    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900"><ShieldCheck className="mb-2" size={18}/> ثبت سفارش، موجودی کالا را رزرو می‌کند. پرداخت آنلاین پس از اتصال درگاه فعال خواهد شد.</div>
    <button disabled={!shippingConfigured||unavailable||!items?.length||!verifiedPhone||!addresses?.length} className="w-full rounded-xl bg-[#079b9a] px-5 py-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-neutral-400">ثبت سفارش و رزرو موجودی</button>
    {!verifiedPhone&&<p className="text-xs text-neutral-500">ابتدا شماره همراه را از بخش حساب کاربری تأیید کن.</p>}
    {!shippingConfigured&&<p className="text-xs text-neutral-500">تا زمانی که هزینه ارسال در پنل فروشگاه ثبت نشود، سفارش پذیرفته نمی‌شود.</p>}
    {unavailable&&<p className="text-xs leading-6 text-neutral-600">موجودی، قیمت فروش یا وضعیت یکی از کالاها کامل نیست. قیمت مرجع بازار قابل پرداخت نیست؛ به سبد خرید برگرد و کالا را اصلاح کن.</p>}
   </form>
  </div>
  <MobileDock/>
 </main>;
}
