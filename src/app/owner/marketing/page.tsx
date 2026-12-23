import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BadgePercent, CalendarDays, Megaphone, TicketPercent } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  addCampaignProducts, createCampaign, createLoyaltyCoupon, deleteCampaign, removeCampaignProduct,
  toggleCampaign, toggleCoupon, updateCampaignDiscount, updateCampaignProductDiscount,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "بازاریابی و جشنواره‌ها | DRAGON STORE" };

type Product = { id: string; name: string; slug: string };
type CampaignProduct = { campaign_id: string; product_id: string; discount_percent: number; products: Product | Product[] | null };

const errors: Record<string, string> = {
  campaign: "اطلاعات جشنواره، زمان‌بندی، درصد تخفیف یا فهرست کالاها معتبر نیست.",
  save: "ذخیره تغییرات انجام نشد.",
  products: "افزودن یا ذخیره کالاهای جشنواره ناموفق بود.",
  discount: "درصد تخفیف باید بین ۱ تا ۹۰ باشد.",
  coupon: "اطلاعات کد تخفیف معتبر نیست.",
  customers: "دریافت فهرست مشتریان یا سفارش‌های پرداخت‌شده ناموفق بود.",
  noCustomers: "مشتری واجد شرایط با شماره تماس ثبت‌شده پیدا نشد.",
  couponSave: "ساخت کد تخفیف انجام نشد.",
  assign: "اختصاص کد به مشتریان انجام نشد؛ کد ساخته‌شده حذف شد.",
  invalid: "شناسه یا اطلاعات عملیات معتبر نیست.",
};

export default async function OwnerMarketingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; campaignCreated?: string; updated?: string; couponCreated?: string; code?: string; assigned?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/marketing");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin"].includes(profile.role)) redirect("/owner");

  const [{ data: campaigns, error: campaignError }, { data: products }, { data: coupons, error: couponError }] = await Promise.all([
    supabase.from("storefront_campaigns").select("id,title,slug,campaign_type,description,default_discount_percent,is_active,starts_at,ends_at,sort_order").order("created_at", { ascending: false }).limit(50),
    supabase.from("products").select("id,name,slug").eq("status", "active").order("name").limit(250),
    supabase.from("discount_coupons").select("id,code,title,discount_percent,max_discount_toman,min_order_toman,expires_at,is_active,redeemed_count,created_at").order("created_at", { ascending: false }).limit(30),
  ]);
  const campaignIds = (campaigns ?? []).map((campaign) => campaign.id);
  const couponIds = (coupons ?? []).map((coupon) => coupon.id);
  const [{ data: campaignProductRows }, { data: assignments }] = await Promise.all([
    campaignIds.length
      ? supabase.from("storefront_campaign_products").select("campaign_id,product_id,discount_percent,products(id,name,slug)").in("campaign_id", campaignIds).order("sort_order")
      : Promise.resolve({ data: [] as CampaignProduct[] }),
    couponIds.length
      ? supabase.from("customer_coupon_assignments").select("coupon_id,status,sms_status").in("coupon_id", couponIds)
      : Promise.resolve({ data: [] as { coupon_id: string; status: string; sms_status: string }[] }),
  ]);
  const campaignProducts = (campaignProductRows ?? []) as CampaignProduct[];
  const smsNotConfiguredCount = (assignments ?? []).filter((item) => item.sms_status === "not_configured").length;
  const assignmentCounts = new Map<string, { total: number; redeemed: number }>();
  for (const assignment of assignments ?? []) {
    const current = assignmentCounts.get(assignment.coupon_id) ?? { total: 0, redeemed: 0 };
    current.total += 1;
    if (assignment.status === "redeemed") current.redeemed += 1;
    assignmentCounts.set(assignment.coupon_id, current);
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f7] p-4 text-[#172326] sm:p-7">
      <div className="mx-auto max-w-7xl">
        <Link href="/owner" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#078a8b]"><ArrowRight size={15}/> بازگشت به داشبورد</Link>
        <header className="mt-6 overflow-hidden rounded-[26px] bg-gradient-to-l from-[#08191d] via-[#0b3439] to-[#087d7b] p-6 text-white shadow-xl sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-[#9bf6ed]"><Megaphone size={14}/> DRAGON STORE / GROWTH</p>
              <h1 className="mt-3 text-2xl font-black sm:text-3xl">مرکز ویترین، جشنواره و وفاداری مشتریان</h1>
              <p className="mt-2 max-w-2xl text-xs leading-7 text-white/70">جشنواره‌ها و پیشنهادهای مناسبتی را بساز، تخفیف فروش را کنترل کن و به مشتریان وفادار کد اختصاص بده.</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-[10px] leading-6 text-white/80">
              پیشنهادهای مناسبتی تا قبل از فعال‌سازی در سایت نمایش داده نمی‌شوند.
            </div>
          </div>
        </header>

        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{errors[params.error] ?? errors.save}</p>}
        {params.campaignCreated === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">جشنواره ساخته شد؛ برای نمایش در سایت آن را فعال کن.</p>}
        {params.updated === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">تغییرات ذخیره شد.</p>}
        {params.deleted === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">جشنواره حذف شد.</p>}
        {params.couponCreated === "1" && <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><b>کد تخفیف ساخته و به {Number(params.assigned ?? 0).toLocaleString("fa-IR")} مشتری وفادار اختصاص داده شد.</b><div className="mt-2 flex flex-wrap items-center gap-3"><code dir="ltr" className="rounded-lg bg-white px-3 py-2 font-black">{params.code}</code><span className="text-xs">این کد در حساب مشتریان هم نمایش داده می‌شود.</span></div></div>}

        <div className="mt-7 grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
          <section className="rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2"><CalendarDays className="text-[#078a8b]" size={20}/><div><h2 className="font-black">ساخت جشنواره و پیشنهاد مناسبتی</h2><p className="mt-1 text-[10px] text-slate-500">برای مثال: روز پدر، شب یلدا، بازگشت به مدرسه یا جشنواره فروش.</p></div></div>
            <form action={createCampaign} className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-bold">عنوان جشنواره<input name="title" required minLength={2} maxLength={120} placeholder="جشنواره ویژه روز پدر" className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              <label className="grid gap-1.5 text-xs font-bold">شناسه انگلیسی<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" dir="ltr" placeholder="fathers-day" className="rounded-xl border border-slate-200 px-3 py-3 text-left text-sm font-normal"/></label>
              <label className="grid gap-1.5 text-xs font-bold">نوع نمایش<select name="campaignType" defaultValue="occasion" className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal"><option value="occasion">پیشنهاد مناسبتی (بدون تخفیف اجباری)</option><option value="sale">جشنواره تخفیف‌دار</option></select></label>
              <label className="grid gap-1.5 text-xs font-bold">درصد تخفیف جشنواره<input name="discountPercent" type="number" min="0" max="90" defaultValue="15" className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              <label className="grid gap-1.5 text-xs font-bold sm:col-span-2">توضیح کوتاه<input name="description" maxLength={1000} placeholder="منتخب کالاها برای هدیه و خرید راحت‌تر" className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              <label className="grid gap-1.5 text-xs font-bold">لینک تصویر بنر (اختیاری)<input name="imageUrl" type="url" placeholder="https://..." dir="ltr" className="rounded-xl border border-slate-200 px-3 py-3 text-left text-sm font-normal"/></label>
              <label className="grid gap-1.5 text-xs font-bold">لینک ویدیوی بنر MP4/WebM (اختیاری)<input name="videoUrl" type="url" placeholder="https://..." dir="ltr" className="rounded-xl border border-slate-200 px-3 py-3 text-left text-sm font-normal"/></label>
              <label className="grid gap-1.5 text-xs font-bold">شروع نمایش<input name="startsAt" type="datetime-local" className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              <label className="grid gap-1.5 text-xs font-bold">پایان نمایش<input name="endsAt" type="datetime-local" className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs font-black">انتخاب کالاهای این جشنواره</p>
                <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-100 p-3 sm:grid-cols-2">
                  {(products ?? []).map((product) => <label key={product.id} className="flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 p-2 text-[11px]"><input type="checkbox" name="productId" value={product.id} className="size-4 accent-[#078a8b]"/><span className="min-w-0 truncate">{product.name}</span></label>)}
                  {!products?.length && <p className="p-3 text-xs text-slate-500">ابتدا کالاهای فعال را در بخش محصولات ثبت کن.</p>}
                </div>
              </div>
              <button className="rounded-xl bg-[#087f82] px-5 py-3 text-xs font-black text-white transition hover:bg-[#07696c] sm:col-span-2">ساخت جشنواره (فعلاً غیرفعال)</button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2"><TicketPercent className="text-[#078a8b]" size={20}/><div><h2 className="font-black">اختصاص کد تخفیف به مشتریان وفادار</h2><p className="mt-1 text-[10px] text-slate-500">کد اختصاصی بر اساس تعداد سفارش‌های پرداخت‌شده ساخته می‌شود.</p></div></div>
            <form action={createLoyaltyCoupon} className="mt-5 grid gap-3">
              <label className="grid gap-1.5 text-xs font-bold">عنوان کد<input name="title" defaultValue="هدیه مشتریان وفادار" maxLength={120} className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-xs font-bold">درصد تخفیف<input name="discountPercent" type="number" min="1" max="90" defaultValue="15" required className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
                <label className="grid gap-1.5 text-xs font-bold">سقف تخفیف (تومان)<input name="maxDiscount" type="number" min="1" defaultValue="500000" required className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
                <label className="grid gap-1.5 text-xs font-bold">حداقل خرید (تومان)<input name="minOrder" type="number" min="0" defaultValue="0" className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
                <label className="grid gap-1.5 text-xs font-bold">حداقل سفارش پرداخت‌شده<input name="minOrders" type="number" min="1" max="30" defaultValue="2" required className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              </div>
              <label className="grid gap-1.5 text-xs font-bold">اعتبار کد (روز)<input name="expiryDays" type="number" min="1" max="365" defaultValue="14" className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-6 text-amber-900">کدها به حساب مشتریان اختصاص داده می‌شوند و بخش پیامک حذف نشده است. ارسال پیامک واقعی پس از انتخاب ارائه‌دهنده و اتصال آداپتور API آن فعال می‌شود؛ تا آن زمان هیچ پیامکی به‌عنوان ارسال‌شده ثبت نمی‌شود. <a href="/owner/settings/communications" className="font-black underline underline-offset-2">مشاهده تنظیمات ایمیل و پیامک</a></div>
              <button className="rounded-xl bg-[#0b2428] px-5 py-3 text-xs font-black text-white transition hover:bg-black">ساخت و اختصاص کد به مشتریان واجد شرایط</button>
            </form>
          </section>
        </div>

        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.18em] text-[#078a8b]">LIVE STOREFRONT</p><h2 className="text-lg font-black">جشنواره‌های ساخته‌شده</h2></div><span className="text-[10px] text-slate-400">{(campaigns ?? []).length.toLocaleString("fa-IR")} مورد</span></div>
          {campaignError && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800">دریافت جشنواره‌ها ناموفق بود.</p>}
          {!campaigns?.length && !campaignError && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">هنوز جشنواره‌ای ساخته نشده است؛ پیشنهادهای مناسبتی فعلاً در سایت نمایش داده نمی‌شوند.</div>}
          <div className="grid gap-4 lg:grid-cols-2">
            {(campaigns ?? []).map((campaign) => {
              const rows = campaignProducts.filter((row) => row.campaign_id === campaign.id);
              const activeLabel = campaign.is_active ? "فعال" : "پیش‌نویس / غیرفعال";
              const toggleLabel = campaign.is_active ? "غیرفعال‌کردن و حذف از سایت" : "فعال‌کردن در صفحه اول";
              const typeLabel = campaign.campaign_type === "sale" ? "SALE EVENT" : "OCCASION";
              return <article key={campaign.id} className="rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><span className="text-[9px] font-black tracking-wider text-[#078a8b]">{typeLabel}</span><h3 className="mt-1 font-black">{campaign.title}</h3><p dir="ltr" className="mt-1 text-[10px] text-slate-400">{campaign.slug}</p></div>
                  <span className={"rounded-full px-3 py-1 text-[10px] font-bold " + (campaign.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500")}>{activeLabel}</span>
                </div>
                {campaign.description && <p className="mt-3 text-xs leading-6 text-slate-500">{campaign.description}</p>}
                <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-slate-500"><span>{rows.length.toLocaleString("fa-IR")} کالا</span>{campaign.campaign_type === "sale" && <span>· تخفیف {campaign.default_discount_percent.toLocaleString("fa-IR")}٪</span>}</div>
                <form action={toggleCampaign} className="mt-4"><input type="hidden" name="campaignId" value={campaign.id}/><input type="hidden" name="active" value={campaign.is_active ? "false" : "true"}/><button className={"rounded-lg px-4 py-2.5 text-[10px] font-black " + (campaign.is_active ? "border border-slate-200 text-slate-600" : "bg-[#087f82] text-white")}>{toggleLabel}</button></form>
                {campaign.campaign_type === "sale" && <form action={updateCampaignDiscount} className="mt-4 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-4"><input type="hidden" name="campaignId" value={campaign.id}/><label className="grid gap-1 text-[10px] font-bold">تغییر درصد همه کالاها<input name="discountPercent" type="number" min="1" max="90" defaultValue={campaign.default_discount_percent} className="w-28 rounded-lg border border-slate-200 px-2 py-2 text-xs"/></label><button className="rounded-lg bg-[#0b2428] px-3 py-2.5 text-[10px] font-bold text-white">ذخیره درصد همه</button></form>}
                {rows.length > 0 && <div className="mt-4 space-y-2 border-t border-slate-100 pt-3"><p className="text-[10px] font-black">کالاهای متصل</p>{rows.map((row) => {const product = Array.isArray(row.products) ? row.products[0] : row.products; return <div key={row.product_id} className="grid gap-2 rounded-lg bg-slate-50 p-2 text-[10px] sm:grid-cols-[1fr_auto] sm:items-center"><span className="min-w-0 truncate">{product?.name ?? row.product_id}</span><div className="flex flex-wrap items-center gap-2"><form action={updateCampaignProductDiscount} className="flex items-center gap-1"><input type="hidden" name="campaignId" value={campaign.id}/><input type="hidden" name="productId" value={row.product_id}/><input name="discountPercent" type="number" min="1" max="90" defaultValue={row.discount_percent} className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center text-[10px]"/><button className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-bold text-[#087f82]">درصد</button></form><form action={removeCampaignProduct}><input type="hidden" name="campaignId" value={campaign.id}/><input type="hidden" name="productId" value={row.product_id}/><button className="font-bold text-rose-600">حذف کالا</button></form></div></div>;})}</div>}
                <form action={deleteCampaign} className="mt-4 border-t border-slate-100 pt-3"><input type="hidden" name="campaignId" value={campaign.id}/><button className="text-[10px] font-bold text-rose-600">حذف کامل این جشنواره</button></form>
                <form action={addCampaignProducts} className="mt-4 border-t border-slate-100 pt-4">
                  <input type="hidden" name="campaignId" value={campaign.id}/>
                  <div className="grid gap-1.5 text-[10px] font-bold">افزودن کالای بیشتر
                    <div className="grid max-h-60 grid-cols-1 gap-1.5 overflow-y-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-2">
                      {(products ?? []).filter((product) => !rows.some((row) => row.product_id === product.id)).map((product) => <label key={product.id} className="flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 p-2 font-normal"><input type="checkbox" name="productId" value={product.id} className="size-4 shrink-0 accent-[#087f82]"/><span className="min-w-0 truncate">{product.name}</span></label>)}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2"><input type="hidden" name="discountPercent" value={campaign.default_discount_percent}/><button className="rounded-lg border border-[#b8dfdc] px-3 py-2.5 text-[10px] font-bold text-[#087f82]">افزودن کالاهای انتخاب‌شده</button></div>
                </form>
              </article>;
            })}
          </div>
        </section>

        <section className="mt-7 rounded-2xl border border-[#dce8e7] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2"><BadgePercent className="text-[#078a8b]" size={20}/><div><h2 className="font-black">کدهای تخفیف مشتریان</h2><p className="mt-1 text-[10px] text-slate-500">کد، سقف تخفیف، تعداد اختصاص‌یافته و وضعیت استفاده.</p></div></div>
          {couponError && <p className="mt-4 text-sm text-red-700">دریافت کدها ناموفق بود.</p>}
          {!coupons?.length && !couponError && <p className="mt-4 text-sm text-slate-500">هنوز کدی ساخته نشده است.</p>}
          <div className="mt-4 divide-y divide-slate-100">
            {(coupons ?? []).map((coupon) => {
              const counts = assignmentCounts.get(coupon.id) ?? { total: 0, redeemed: 0 };
              const smsText = smsNotConfiguredCount > 0 ? "ارسال پیامک نیازمند اتصال سرویس" : "وضعیت ارسال پیامک بررسی شود";
              return <article key={coupon.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div><b dir="ltr" className="text-sm">{coupon.code}</b><p className="mt-1 text-xs text-slate-500">{coupon.title} · {coupon.discount_percent.toLocaleString("fa-IR")}٪ تا سقف {Number(coupon.max_discount_toman).toLocaleString("fa-IR")} تومان</p><p className="mt-1 text-[10px] text-slate-400">{counts.total.toLocaleString("fa-IR")} اختصاص‌یافته · {counts.redeemed.toLocaleString("fa-IR")} استفاده‌شده · {smsText}</p></div>
                <form action={toggleCoupon}><input type="hidden" name="couponId" value={coupon.id}/><input type="hidden" name="active" value={coupon.is_active ? "false" : "true"}/><button className={"rounded-lg px-3 py-2 text-[10px] font-bold " + (coupon.is_active ? "border border-slate-200 text-slate-600" : "bg-[#087f82] text-white")}>{coupon.is_active ? "غیرفعال‌کردن کد" : "فعال‌کردن کد"}</button></form>
              </article>;
            })}
          </div>
        </section>

        <div className="mt-5 text-xs text-slate-500"><Link href="/owner/categories" className="font-bold text-[#078a8b]">مدیریت دسته‌ها و ویدیوی معرفی دسته ←</Link></div>
      </div>
    </main>
  );
}
