import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LogOut, ShieldCheck, UserRound, MapPin, MessageSquare, Package, Heart,
  CheckCircle2, AlertCircle, ArrowLeft, Gift, TicketPercent, Clock3, ShoppingBag
} from "lucide-react";
import PhoneOtpPanel from "@/components/phone-otp-panel";
import MobileDock from "@/components/mobile-dock";
import { createClient } from "@/lib/supabase/server";
import { saveAccountProfile } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "حساب کاربری | DRAGON STORE" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "Asia/Tehran" }).format(new Date(value));
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ profileSaved?: string; profileError?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login?next=/account");

  const [
    { data: profile },
    { count: orderCount },
    { count: addressCount },
    { count: ticketCount },
    { count: wishlistCount },
    { data: couponAssignments },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name,phone,role,national_code").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("support_tickets").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("wishlists").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("customer_coupon_assignments").select("coupon_id,assigned_at")
      .eq("customer_id", user.id).eq("status", "assigned").order("assigned_at", { ascending: false }).limit(50),
  ]);

  const couponIds = [...new Set((couponAssignments ?? []).map((assignment) => assignment.coupon_id))];
  const { data: coupons } = couponIds.length
    ? await supabase.from("discount_coupons")
      .select("id,code,title,discount_percent,max_discount_toman,min_order_toman,expires_at,is_active")
      .in("id", couponIds).eq("is_active", true).order("expires_at")
    : { data: [] };
  const now = Date.now();
  const validCoupons = (coupons ?? []).filter((coupon) => new Date(coupon.expires_at).getTime() > now);

  async function signOut() {
    "use server";
    const client = await createClient();
    await client.auth.signOut();
    redirect("/");
  }

  const links = [
    { href: "/account/orders", title: "سفارش‌های من", detail: (orderCount ?? 0).toLocaleString("fa-IR") + " سفارش", Icon: Package },
    { href: "/account/addresses", title: "نشانی‌های تحویل", detail: (addressCount ?? 0).toLocaleString("fa-IR") + " نشانی ذخیره‌شده", Icon: MapPin },
    { href: "/account/support", title: "پشتیبانی و درخواست‌ها", detail: (ticketCount ?? 0).toLocaleString("fa-IR") + " درخواست", Icon: MessageSquare },
    { href: "/account/wishlist", title: "علاقه‌مندی‌ها", detail: (wishlistCount ?? 0).toLocaleString("fa-IR") + " کالا", Icon: Heart },
  ];

  return (
    <>
    <main dir="rtl" className="min-h-screen bg-[#f2f7f7] px-4 pb-24 pt-5 text-[#172326] sm:px-6 sm:py-8 md:pb-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-[#078a8b]">DRAGON STORE <ArrowLeft size={13}/> بازگشت به فروشگاه</Link>

        <header className="relative isolate mt-5 overflow-hidden rounded-[26px] bg-gradient-to-l from-[#08191d] via-[#0b3439] to-[#087d7b] p-5 text-white shadow-xl shadow-[#0b3439]/10 sm:p-8">
          <div className="pointer-events-none absolute -left-16 -top-20 size-60 rounded-full border border-white/10"/>
          <div className="pointer-events-none absolute -left-5 -top-10 size-40 rounded-full border border-white/10"/>
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-2xl border border-[#8af2e9]/20 bg-white/10 text-[#a6fff5]"><UserRound size={27}/></span>
              <div><p className="text-[9px] font-black tracking-[.2em] text-[#9bf6ed]">DRAGON STORE / ACCOUNT</p><h1 className="mt-1 text-xl font-black sm:text-2xl">سلام، {profile?.full_name || "دوست عزیز"} 👋</h1><p className="mt-1 text-[10px] text-white/65 sm:text-xs">همه اطلاعات، سفارش‌ها و هدیه‌های حساب تو یک‌جا</p></div>
            </div>
            <span className={"rounded-full border px-3 py-2 text-[10px] font-bold " + (user.phone_confirmed_at ? "border-emerald-200/30 bg-emerald-300/10 text-[#c8fffa]" : "border-amber-200/30 bg-amber-200/10 text-amber-100")}>
              {user.phone_confirmed_at ? "شماره همراه تأیید شده" : "تأیید شماره همراه لازم است"}
            </span>
          </div>
          <div className="relative z-10 mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "سفارش‌ها", value: orderCount ?? 0, icon: ShoppingBag },
              { label: "نشانی‌ها", value: addressCount ?? 0, icon: MapPin },
              { label: "علاقه‌مندی", value: wishlistCount ?? 0, icon: Heart },
              { label: "کدهای هدیه", value: validCoupons.length, icon: Gift },
            ].map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-white/10 bg-white/[.07] p-3 backdrop-blur"><div className="flex items-center gap-2 text-[10px] text-white/65"><Icon size={14}/>{label}</div><b className="mt-2 block text-xl font-black tabular-nums">{Number(value).toLocaleString("fa-IR")}</b></div>)}
          </div>
        </header>

        {params.profileSaved === "1" && <p role="status" className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 size={17}/> اطلاعات حساب ذخیره شد.</p>}
        {params.profileError && <p role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"><AlertCircle size={17}/>{params.profileError === "invalid" ? "اطلاعات واردشده معتبر نیست." : params.profileError === "national" ? "کد ملی معتبر نیست." : "ذخیره اطلاعات انجام نشد؛ دوباره تلاش کن."}</p>}

        <section className="mt-6">
          <div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.18em] text-[#078a8b]">YOUR SPACE</p><h2 className="mt-1 text-lg font-black">دسترسی سریع</h2></div><span className="text-[10px] text-slate-400">همه بخش‌ها به صفحات اصلی متصل‌اند</span></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {links.map(({ href, title, detail, Icon }) => <Link key={href} href={href} className="group rounded-2xl border border-[#dce8e7] bg-white p-4 shadow-[0_8px_24px_-22px_rgba(12,65,68,.4)] transition hover:-translate-y-0.5 hover:border-[#8bded8] hover:shadow-lg">
              <span className="grid size-11 place-items-center rounded-xl bg-[#e8f8f6] text-[#078a8b] transition group-hover:bg-[#0b2428] group-hover:text-[#8af2e9]"><Icon size={20}/></span>
              <b className="mt-3 block text-xs leading-5">{title}</b><span className="mt-1 block text-[10px] text-slate-400">{detail}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-[9px] font-black text-[#078a8b]">ورود به بخش <ArrowLeft size={11}/></span>
            </Link>)}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.18em] text-[#078a8b]">LOYALTY REWARDS</p><h2 className="mt-1 flex items-center gap-2 font-black"><TicketPercent size={19} className="text-[#078a8b]"/> کدهای تخفیف اختصاصی من</h2><p className="mt-1 text-[10px] leading-6 text-slate-500">کدهایی که فروشگاه به حساب تو اختصاص داده است.</p></div><span className="grid size-10 place-items-center rounded-xl bg-[#e8f8f6] text-[#078a8b]"><Gift size={19}/></span></div>
          {!validCoupons.length ? <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center"><Gift className="mx-auto text-slate-300" size={25}/><p className="mt-2 text-xs font-bold text-slate-600">فعلاً کد تخفیف فعالی نداری</p><p className="mt-1 text-[10px] text-slate-400">در صورت اختصاص هدیه از طرف فروشگاه، اینجا نمایش داده می‌شود.</p></div> :
            <div className="mt-4 grid gap-3 sm:grid-cols-2">{validCoupons.map((coupon) => <article key={coupon.id} className="rounded-xl border border-[#bfe7e2] bg-gradient-to-br from-[#f2fbfa] to-white p-4">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black">{coupon.title}</p><p className="mt-1 text-[10px] text-slate-500">اعتبار تا {formatDate(coupon.expires_at)}</p></div><span className="rounded-lg bg-[#0b2428] px-2.5 py-1.5 text-xs font-black text-[#a8fff5]">{coupon.discount_percent.toLocaleString("fa-IR")}٪</span></div>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#dcefeb] pt-3"><b dir="ltr" className="text-sm tracking-wider">{coupon.code}</b><span className="text-[9px] text-slate-500">سقف {Number(coupon.max_discount_toman).toLocaleString("fa-IR")} تومان</span></div>
              {Number(coupon.min_order_toman) > 0 && <p className="mt-2 text-[9px] text-slate-400">حداقل خرید: {Number(coupon.min_order_toman).toLocaleString("fa-IR")} تومان</p>}
              <p className="mt-3 flex items-center gap-1 text-[9px] font-bold text-[#087f82]"><Clock3 size={12}/> در تسویه‌حساب وارد کن</p>
            </article>)}</div>}
        </section>

        <section className="mt-6 rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4"><p className="text-[9px] font-black tracking-[.18em] text-[#078a8b]">PERSONAL DETAILS</p><h2 className="mt-1 font-black">اطلاعات حساب کاربری</h2><p className="mt-1 text-[10px] leading-6 text-slate-500">این اطلاعات برای احراز هویت، ارتباط با شما و تحویل سفارش استفاده می‌شود.</p></div>
          <form action={saveAccountProfile} className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold text-slate-600">نام و نام خانوادگی<input name="fullName" required minLength={2} maxLength={120} defaultValue={profile?.full_name ?? ""} placeholder="نام کامل" className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal text-[#172326]"/></label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-600">کد ملی (برای ثبت سفارش)<input name="nationalCode" minLength={10} maxLength={10} inputMode="numeric" dir="ltr" defaultValue={profile?.national_code ?? ""} placeholder="۰۰۱۲۳۴۵۶۷۸" className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-left text-sm font-normal text-[#172326]"/><span className="text-[10px] font-normal text-slate-400">برای تکمیل خرید، کد ملی معتبر لازم است.</span></label>
            <div className="grid gap-1.5 text-xs font-semibold text-slate-600">شماره همراه تأییدشده
              {user.phone_confirmed_at && user.phone ? <div dir="ltr" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-left text-sm text-emerald-800">{user.phone} · تأیید شده</div> : <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-6 text-amber-900">برای ثبت سفارش، شماره موبایل باید با کد پیامکی تأیید شود.</div>}
            </div>
            <div className="grid gap-1.5 text-xs font-semibold text-slate-600">ایمیل حساب<div dir="ltr" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-left text-sm font-normal text-slate-600">{user.email}</div></div>
            <div className="sm:col-span-2"><button className="rounded-xl bg-[#0b2428] px-5 py-3 text-xs font-bold text-white transition hover:bg-black">ذخیره اطلاعات حساب</button></div>
          </form>
          {!user.phone_confirmed_at && <div className="mt-5"><PhoneOtpPanel mode="link" initialPhone={profile?.phone ?? ""}/></div>}
          <p className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-4 text-[10px] leading-6 text-slate-500"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#078a8b]"/> اطلاعات حساب و نشانی فقط برای کاربر واردشده قابل ویرایش است؛ سطح دسترسی مدیریتی از این فرم قابل تغییر نیست.</p>
        </section>

        <form action={signOut} className="mt-5"><button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 transition hover:border-[#9ce5df] hover:text-[#078a8b]"><LogOut size={15}/> خروج از حساب</button></form>
      </div>
    </main>
    <MobileDock/>
    </>
  );
}
