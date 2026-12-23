import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Tags, Home, Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createBrand, updateBrandVisibility } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت برندها | DRAGON STORE" };

const errors: Record<string, string> = {
  invalid: "نام، شناسه یا ترتیب نمایش برند معتبر نیست.",
  forbidden: "اجازه مدیریت برندها را نداری.",
  duplicate: "این نام یا شناسه قبلاً ثبت شده است.",
  save: "ذخیره تغییرات برند ناموفق بود.",
};

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; created?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/brands");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;

  const { data: brands, error } = await supabase.from("brands")
    .select("id,name,slug,is_active,show_on_home,sort_order").order("sort_order").order("name");

  return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 md:p-10">
    <div className="mx-auto max-w-5xl">
      <Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> داشبورد</Link>
      <header className="mt-7 flex items-center gap-3"><Tags className="text-[#078a8b]"/><div><h1 className="text-2xl font-black">مدیریت برندها</h1><p className="mt-1 text-sm leading-6 text-neutral-500">برندهای قابل‌نمایش در صفحه اول، وضعیت انتشار و ترتیب نمایش را کنترل کن.</p></div></header>
      {params.error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{errors[params.error] ?? errors.save}</p>}
      {params.created === "1" && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">برند ثبت شد؛ برای افزودنش به صفحه اول، نمایش در خانه را فعال کن.</p>}
      {params.updated === "1" && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">تنظیمات برند ذخیره شد.</p>}

      <form action={createBrand} className="mt-7 grid gap-3 rounded-2xl border border-neutral-200 bg-white p-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <label className="grid gap-2 text-sm font-medium">نام برند<input required name="name" minLength={2} maxLength={100} placeholder="ASUS" className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
        <label className="grid gap-2 text-sm font-medium">شناسه یکتا<input required name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" dir="ltr" placeholder="asus" className="rounded-xl border border-neutral-300 px-3 py-3 text-left"/></label>
        <button className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">افزودن برند</button>
      </form>

      <section className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-neutral-100 p-4"><div><h2 className="font-black">فهرست برندها</h2><p className="mt-1 text-[10px] text-slate-400">برندهای فعال می‌توانند صفحه اختصاصی و لینک خرید داشته باشند.</p></div><span className="rounded-full bg-[#e8f8f6] px-3 py-1.5 text-[10px] font-bold text-[#087f82]">{(brands ?? []).length.toLocaleString("fa-IR")} برند</span></div>
        {error ? <p className="p-5 text-sm text-[#078a8b]">دریافت برندها ناموفق بود.</p> : !brands?.length ? <p className="p-6 text-sm text-neutral-500">هنوز برندی ثبت نشده است.</p> :
          <div className="divide-y divide-neutral-100">{brands.map((brand) => <form key={brand.id} action={updateBrandVisibility} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center">
            <input type="hidden" name="brandId" value={brand.id}/>
            <div className="min-w-0"><b className="text-sm">{brand.name}</b><p dir="ltr" className="mt-1 text-[10px] text-neutral-400">{brand.slug}</p></div>
            <label className="flex items-center gap-2 text-[10px] font-bold text-slate-600"><Eye size={14} className="text-[#078a8b]"/> وضعیت<select name="isActive" defaultValue={brand.is_active ? "true" : "false"} className="rounded-lg border border-slate-200 bg-white px-2 py-2"><option value="true">فعال</option><option value="false">غیرفعال</option></select></label>
            <label className="flex items-center gap-2 text-[10px] font-bold text-slate-600"><Home size={14} className="text-[#078a8b]"/> صفحه اول<select name="showOnHome" defaultValue={brand.show_on_home ? "true" : "false"} className="rounded-lg border border-slate-200 bg-white px-2 py-2"><option value="true">نمایش بده</option><option value="false">نمایش نده</option></select></label>
            <div className="flex items-end gap-2"><label className="grid gap-1 text-[9px] font-bold text-slate-500">ترتیب<input name="sortOrder" type="number" min="0" max="9999" defaultValue={brand.sort_order} className="w-20 rounded-lg border border-slate-200 px-2 py-2 text-xs"/></label><button className="rounded-lg bg-[#0b2428] px-3 py-2.5 text-[10px] font-bold text-white">ذخیره</button></div>
          </form>)}</div>}
      </section>
    </div>
  </main>;
}
