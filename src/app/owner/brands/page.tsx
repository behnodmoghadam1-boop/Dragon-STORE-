import Link from "next/link";
import {redirect} from "next/navigation";
import {ArrowRight,Tags} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {createBrand} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"مدیریت برندها | DRAGO STORE"};
const errors:Record<string,string>={invalid:"نام یا شناسه برند معتبر نیست.",forbidden:"اجازه مدیریت برندها را نداری.",duplicate:"این نام یا شناسه قبلاً ثبت شده است.",save:"ثبت برند ناموفق بود."};
export default async function BrandsPage({searchParams}:{searchParams:Promise<{error?:string;created?:string}>}){
 const params=await searchParams;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/owner/brands");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","product_manager"].includes(profile.role))return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const {data:brands,error}=await supabase.from("brands").select("id,name,slug,is_active").order("name");
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 md:p-10"><div className="mx-auto max-w-4xl">
  <Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> داشبورد</Link>
  <header className="mt-7 flex items-center gap-3"><Tags className="text-[#078a8b]"/><div><h1 className="text-2xl font-black">مدیریت برندها</h1><p className="mt-1 text-sm text-neutral-500">برندهای فعال در فیلتر دسته‌بندی و ثبت محصول نمایش داده می‌شوند.</p></div></header>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{errors[params.error]??errors.save}</p>}
  {params.created==="1"&&<p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">برند ثبت شد.</p>}
  <form action={createBrand} className="mt-7 grid gap-3 rounded-2xl border border-neutral-200 bg-white p-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
   <label className="grid gap-2 text-sm font-medium">نام برند<input required name="name" minLength={2} maxLength={100} placeholder="ASUS" className="rounded-xl border border-neutral-300 px-3 py-3"/></label>
   <label className="grid gap-2 text-sm font-medium">شناسه یکتا<input required name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" dir="ltr" placeholder="asus" className="rounded-xl border border-neutral-300 px-3 py-3 text-left"/></label>
   <button className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">افزودن برند</button>
  </form>
  <section className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
   {error?<p className="p-5 text-sm text-[#078a8b]">دریافت برندها ناموفق بود.</p>:!brands?.length?<p className="p-6 text-sm text-neutral-500">هنوز برندی ثبت نشده است.</p>:<div className="divide-y divide-neutral-100">{brands.map(brand=><div key={brand.id} className="flex items-center justify-between p-4"><div><b>{brand.name}</b><p dir="ltr" className="mt-1 text-xs text-neutral-400">{brand.slug}</p></div><span className="text-xs text-neutral-500">{brand.is_active?"فعال":"غیرفعال"}</span></div>)}</div>}
  </section>
 </div></main>;
}
