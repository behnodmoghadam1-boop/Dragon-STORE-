import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, PackagePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت محصولات" };

export default async function OwnerProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const params = await searchParams;
  let supabase;
  try { supabase = await createClient(); } catch {
    return <main dir="rtl" className="p-8">امکان دریافت اطلاعات فروشگاه وجود ندارد. دوباره تلاش کنید.</main>;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/products");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) {
    return <main dir="rtl" className="mx-auto max-w-xl p-8"><h1 className="text-xl font-black">دسترسی مجاز نیست</h1><Link className="mt-4 inline-block text-[#078a8b]" href="/">بازگشت</Link></main>;
  }
  const { data, error } = await supabase.from("products").select("id,name,slug,status,created_at").order("created_at", { ascending: false }).limit(100);
  return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 text-neutral-900 md:p-10">
    <div className="mx-auto max-w-5xl"><Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به داشبورد</Link>
      <header className="mt-7 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-semibold text-[#078a8b]">DRAGO STORE</p><h1 className="mt-2 text-2xl font-black">مدیریت محصولات</h1></div><Link href="/owner/products/new" className="inline-flex items-center gap-2 rounded-xl bg-[#079b9a] px-4 py-3 text-sm font-bold text-white hover:bg-[#076f73]"><PackagePlus size={17}/> ثبت محصول جدید</Link></header>
      {params.created === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">محصول با موفقیت ثبت شد.</p>}
      <section className="mt-7 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {error ? <p className="p-6 text-sm text-[#078a8b]">خطا در دریافت محصولات: {error.message}</p> : !data?.length ? <div className="p-8 text-center"><PackagePlus className="mx-auto text-neutral-400" size={30}/><h2 className="mt-3 font-bold">هنوز محصولی ثبت نشده</h2><p className="mt-2 text-sm text-neutral-500">برای شروع، اولین محصول و تنوع آن را ثبت کنید.</p></div> : <div className="divide-y divide-neutral-100">{data.map(p=><Link key={p.id} href={`/owner/products/${p.id}`} className="flex items-center justify-between gap-4 p-4 transition hover:bg-neutral-50"><div><b className="text-sm">{p.name}</b><p className="mt-1 text-xs text-neutral-400">{p.slug}</p></div><span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">{p.status}</span></Link>)}</div>}
      </section>
    </div>
  </main>;
}
