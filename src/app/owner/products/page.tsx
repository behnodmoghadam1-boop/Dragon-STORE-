import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, PackagePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت محصولات" };

export default async function OwnerProductsPage() {
  let supabase;
  try { supabase = await createClient(); } catch {
    return <main dir="rtl" className="p-8">اتصال Supabase تنظیم نشده است.</main>;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/products");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) {
    return <main dir="rtl" className="mx-auto max-w-xl p-8"><h1 className="text-xl font-black">دسترسی مجاز نیست</h1><Link className="mt-4 inline-block text-red-700" href="/">بازگشت</Link></main>;
  }
  const { data, error } = await supabase.from("products").select("id,name,slug,status,created_at").order("created_at", { ascending: false }).limit(100);
  return <main dir="rtl" className="min-h-screen bg-[#f5f6f8] p-5 text-neutral-900 md:p-10">
    <div className="mx-auto max-w-5xl"><Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به داشبورد</Link>
      <header className="mt-7 flex items-center justify-between"><div><p className="text-xs font-semibold text-red-700">DRAGO STORE</p><h1 className="mt-2 text-2xl font-black">مدیریت محصولات</h1></div><span className="grid size-11 place-items-center rounded-xl bg-white"><PackagePlus/></span></header>
      <section className="mt-7 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {error ? <p className="p-6 text-sm text-red-700">خطا در دریافت محصولات: {error.message}</p> : !data?.length ? <div className="p-8 text-center"><PackagePlus className="mx-auto text-neutral-400" size={30}/><h2 className="mt-3 font-bold">هنوز محصولی ثبت نشده</h2><p className="mt-2 text-sm text-neutral-500">پس از افزودن فرم ثبت محصول، می‌توانید کالاهای فروشگاه را از این بخش مدیریت کنید.</p></div> : <div className="divide-y divide-neutral-100">{data.map(p=><div key={p.id} className="flex items-center justify-between gap-4 p-4"><div><b className="text-sm">{p.name}</b><p className="mt-1 text-xs text-neutral-400">{p.slug}</p></div><span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">{p.status}</span></div>)}</div>}
      </section>
      <p className="mt-4 text-xs leading-6 text-neutral-500">در این نسخه مشاهده فهرست فعال است؛ ایجاد، ویرایش و تغییر موجودی پس از افزودن اعتبارسنجی سمت سرور و عملیات تراکنشی فعال خواهد شد.</p>
    </div>
  </main>;
}
