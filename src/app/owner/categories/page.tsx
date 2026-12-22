import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FolderTree } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createCategory } from "./actions";

export const dynamic="force-dynamic";
export const metadata={title:"مدیریت دسته‌بندی‌ها | DRAGO STORE"};

export default async function CategoriesAdmin({searchParams}:{searchParams:Promise<{error?:string;created?:string}>}){
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?next=/owner/categories");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","product_manager"].includes(profile.role)) redirect("/owner");
 const {data:categories,error}=await supabase.from("categories").select("id,name,slug,description,parent_id,is_active,sort_order").order("sort_order").order("name");
 const roots=(categories??[]).filter(c=>!c.parent_id);
 const errors:Record<string,string>={invalid:"نام، نشانی انگلیسی یا توضیحات دسته‌بندی معتبر نیست.",forbidden:"اجازه مدیریت دسته‌بندی‌ها را ندارید.",parent:"زیر‌دسته باید به یک دسته اصلی فعال متصل باشد.",duplicate:"این نشانی قبلاً استفاده شده است.",save:"ذخیره دسته‌بندی انجام نشد."};
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 text-neutral-900 md:p-10"><div className="mx-auto max-w-5xl">
  <Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> داشبورد</Link>
  <header className="mt-7"><p className="text-xs font-bold text-[#078a8b]">DRAGO STORE / CATALOG</p><h1 className="mt-2 text-2xl font-black">مدیریت دسته‌بندی‌ها</h1><p className="mt-2 text-sm text-neutral-500">دسته‌های اصلی و زیر‌دسته‌ها را مدیریت کن؛ سپس هنگام ثبت محصول، دسته مناسب را انتخاب کن.</p></header>
  {params.created&&<p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">دسته‌بندی ایجاد شد.</p>}
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{errors[params.error]??errors.save}</p>}
  <section className="mt-7 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7"><h2 className="font-black">افزودن دسته یا زیر‌دسته</h2>
   <form action={createCategory} className="mt-4 grid gap-4 md:grid-cols-2">
    <label className="grid gap-2 text-sm font-medium">نام دسته<input name="name" required minLength={2} maxLength={100} placeholder="مثلاً قاب آیفون" className="rounded-xl border border-neutral-300 p-3"/></label>
    <label className="grid gap-2 text-sm font-medium">نشانی انگلیسی<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" dir="ltr" placeholder="iphone-cases" className="rounded-xl border border-neutral-300 p-3 text-left"/></label>
    <label className="grid gap-2 text-sm font-medium">دسته مادر<select name="parentId" defaultValue="" className="rounded-xl border border-neutral-300 bg-white p-3"><option value="">دسته اصلی (بدون مادر)</option>{roots.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <label className="grid gap-2 text-sm font-medium">توضیحات<input name="description" maxLength={500} placeholder="توضیح کوتاه درباره دسته" className="rounded-xl border border-neutral-300 p-3"/></label>
    <div><button className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">ایجاد دسته‌بندی</button></div>
   </form>
  </section>
  <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7"><div className="flex items-center gap-2"><FolderTree className="text-[#078a8b]"/><h2 className="font-black">ساختار دسته‌بندی فروشگاه</h2></div>
   {error?<p className="mt-4 text-sm text-[#078a8b]">دریافت دسته‌ها ناموفق بود.</p>:<div className="mt-4 divide-y divide-neutral-100">{roots.map(root=><div key={root.id} className="py-4"><div className="flex items-center justify-between gap-3"><div><p className="font-bold">{root.name}</p><p dir="ltr" className="mt-1 text-xs text-neutral-400">{root.slug}</p></div><span className="text-xs text-neutral-500">{root.is_active?"فعال":"غیرفعال"}</span></div>{(categories??[]).filter(c=>c.parent_id===root.id).map(child=><div key={child.id} className="mr-5 mt-3 border-r-2 border-neutral-100 pr-4"><p className="text-sm">{child.name}</p><p dir="ltr" className="mt-1 text-xs text-neutral-400">{child.slug}</p></div>)}</div>)}</div>}
  </section>
 </div></main>;
}
