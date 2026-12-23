import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FolderTree, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createCategory, updateCategory, updateCategoryVideo } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت دسته‌بندی‌ها | DRAGON STORE" };

export default async function CategoriesAdmin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; created?: string; videoSaved?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/categories");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) redirect("/owner");

  const { data: categories, error } = await supabase.from("categories")
    .select("id,name,slug,description,parent_id,is_active,sort_order,hero_video_url")
    .order("sort_order").order("name");
  const rows = categories ?? [];
  const roots = rows.filter((category) => !category.parent_id);
  const errors: Record<string, string> = {
    invalid: "نام، نشانی انگلیسی، توضیحات یا لینک ویدیو معتبر نیست.",
    forbidden: "اجازه مدیریت دسته‌بندی‌ها را ندارید.",
    parent: "زیر‌دسته باید به یک دسته اصلی فعال متصل باشد و ساختار نباید بیش از دو سطح شود.",
    duplicate: "این نشانی قبلاً استفاده شده است.",
    save: "ذخیره دسته‌بندی انجام نشد.",
    video: "لینک ویدیو باید HTTPS و فایل مستقیم MP4، WebM یا MOV باشد.",
  };

  function CategoryEditor({ category }: { category: (typeof rows)[number] }) {
    return <details className="mt-3 rounded-xl border border-slate-200 bg-white">
      <summary className="cursor-pointer px-3 py-3 text-[11px] font-black text-[#087f82]">ویرایش نام، وضعیت، دسته مادر و ترتیب نمایش</summary>
      <form action={updateCategory} className="grid gap-3 border-t border-slate-100 p-3 sm:grid-cols-2">
        <input type="hidden" name="categoryId" value={category.id}/>
        <label className="grid gap-1 text-[10px] font-bold text-slate-600">نام دسته
          <input name="name" required minLength={2} maxLength={100} defaultValue={category.name} className="rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal"/>
        </label>
        <label className="grid gap-1 text-[10px] font-bold text-slate-600">شناسه انگلیسی
          <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" dir="ltr" defaultValue={category.slug} className="rounded-lg border border-slate-200 px-3 py-2.5 text-left text-xs font-normal"/>
        </label>
        <label className="grid gap-1 text-[10px] font-bold text-slate-600">دسته مادر
          <select name="parentId" defaultValue={category.parent_id ?? ""} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-normal">
            <option value="">دسته اصلی (بدون مادر)</option>
            {roots.filter((root) => root.id !== category.id && (category.parent_id || !rows.some((child) => child.parent_id === category.id))).map((root) => <option key={root.id} value={root.id}>{root.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-[10px] font-bold text-slate-600">ترتیب نمایش
          <input name="sortOrder" type="number" min="0" max="9999" defaultValue={category.sort_order} className="rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal"/>
        </label>
        <label className="grid gap-1 text-[10px] font-bold text-slate-600 sm:col-span-2">توضیحات
          <input name="description" maxLength={500} defaultValue={category.description ?? ""} className="rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal"/>
        </label>
        <label className="flex items-center gap-2 text-[10px] font-bold text-slate-600">وضعیت دسته
          <select name="isActive" defaultValue={category.is_active ? "true" : "false"} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-normal">
            <option value="true">فعال</option><option value="false">غیرفعال</option>
          </select>
        </label>
        <div className="flex items-end"><button className="rounded-lg bg-[#0b2428] px-4 py-2.5 text-[10px] font-bold text-white">ذخیره تغییرات دسته</button></div>
      </form>
    </details>;
  }

  function VideoEditor({ category }: { category: (typeof rows)[number] }) {
    return <form action={updateCategoryVideo} className="mt-3 flex flex-wrap items-end gap-2 rounded-xl bg-slate-50 p-3">
      <input type="hidden" name="categoryId" value={category.id}/>
      <label className="grid min-w-0 flex-1 gap-1 text-[10px] font-bold text-slate-600">
        ویدیوی معرفی این دسته
        <input name="heroVideoUrl" type="url" defaultValue={category.hero_video_url ?? ""} placeholder="لینک مستقیم https://...mp4" dir="ltr" className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-xs font-normal"/>
      </label>
      <button className="inline-flex items-center gap-1 rounded-lg bg-[#087f82] px-3 py-2.5 text-[10px] font-bold text-white"><Video size={13}/> ذخیره ویدیو</button>
    </form>;
  }

  return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 text-neutral-900 md:p-10">
    <div className="mx-auto max-w-5xl">
      <Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> داشبورد</Link>
      <header className="mt-7"><p className="text-xs font-bold text-[#078a8b]">DRAGON STORE / CATALOG</p><h1 className="mt-2 text-2xl font-black">مدیریت دسته‌بندی‌ها</h1><p className="mt-2 text-sm leading-7 text-neutral-500">دسته‌های اصلی و زیر‌دسته‌ها را مدیریت کن و برای هر صفحه، ویدیوی معرفی متحرک قرار بده.</p></header>
      {params.created && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">دسته‌بندی ایجاد شد.</p>}
      {params.videoSaved && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">ویدیوی دسته ذخیره شد.</p>}
      {params.updated && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">تنظیمات دسته‌بندی ذخیره شد.</p>}
      {params.error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{errors[params.error] ?? errors.save}</p>}

      <section className="mt-7 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
        <h2 className="font-black">افزودن دسته یا زیر‌دسته</h2>
        <form action={createCategory} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium">نام دسته<input name="name" required minLength={2} maxLength={100} placeholder="مثلاً قاب آیفون" className="rounded-xl border border-neutral-300 p-3"/></label>
          <label className="grid gap-2 text-sm font-medium">نشانی انگلیسی<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" dir="ltr" placeholder="iphone-cases" className="rounded-xl border border-neutral-300 p-3 text-left"/></label>
          <label className="grid gap-2 text-sm font-medium">دسته مادر<select name="parentId" defaultValue="" className="rounded-xl border border-neutral-300 bg-white p-3"><option value="">دسته اصلی (بدون مادر)</option>{roots.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label className="grid gap-2 text-sm font-medium">توضیحات<input name="description" maxLength={500} placeholder="توضیح کوتاه درباره دسته" className="rounded-xl border border-neutral-300 p-3"/></label>
          <label className="grid gap-2 text-sm font-medium md:col-span-2">لینک مستقیم ویدیوی معرفی (اختیاری)<input name="heroVideoUrl" type="url" placeholder="https://.../category-intro.mp4" dir="ltr" className="rounded-xl border border-neutral-300 p-3 text-left"/><span className="text-[10px] text-slate-400">فرمت‌های MP4، WebM و MOV با HTTPS پشتیبانی می‌شوند. در صورت خالی بودن، ویدیوی محصول این دسته به‌عنوان جایگزین استفاده می‌شود.</span></label>
          <div><button className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">ایجاد دسته‌بندی</button></div>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
        <div className="flex items-center gap-2"><FolderTree className="text-[#078a8b]"/><h2 className="font-black">ساختار دسته‌بندی فروشگاه</h2></div>
        {error ? <p className="mt-4 text-sm text-[#078a8b]">دریافت دسته‌ها ناموفق بود.</p> : <div className="mt-4 divide-y divide-neutral-100">
          {roots.map((root) => <div key={root.id} className="py-4">
            <div className="flex items-center justify-between gap-3"><div><p className="font-bold">{root.name}</p><p dir="ltr" className="mt-1 text-xs text-neutral-400">{root.slug}</p></div><span className="text-xs text-neutral-500">{root.is_active ? "فعال" : "غیرفعال"}</span></div>
            <CategoryEditor category={root}/>
            <VideoEditor category={root}/>
            {rows.filter((category) => category.parent_id === root.id).map((child) => <div key={child.id} className="mr-5 mt-4 border-r-2 border-neutral-100 pr-4">
              <div><p className="text-sm font-bold">{child.name}</p><p dir="ltr" className="mt-1 text-xs text-neutral-400">{child.slug}</p></div>
              <CategoryEditor category={child}/>
              <VideoEditor category={child}/>
            </div>)}
          </div>)}
          {!roots.length && <p className="py-5 text-sm text-slate-500">هنوز دسته‌ای ثبت نشده است.</p>}
        </div>}
      </section>
    </div>
  </main>;
}
