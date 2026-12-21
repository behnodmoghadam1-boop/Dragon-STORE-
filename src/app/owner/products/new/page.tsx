import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { createProduct } from "../actions";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "ثبت محصول جدید" };

const errors: Record<string, string> = {
  invalid: "اطلاعات واردشده معتبر نیست؛ قیمت و موجودی باید عدد صحیح و غیرمنفی باشند.",
  connection: "اتصال به پایگاه داده برقرار نشد.",
  forbidden: "حساب شما مجوز ثبت محصول ندارد.",
  duplicate: "این شناسه کالا یا آدرس محصول قبلاً ثبت شده است.",
  save: "ثبت محصول انجام نشد. اطلاعات را بررسی کنید و دوباره تلاش کنید.",
};

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const error = params.error ? errors[params.error] : null;
  let categories: {id:string;name:string;parent_id:string|null}[] = [];
  try { const supabase = await createClient(); const {data} = await supabase.from("categories").select("id,name,parent_id").eq("is_active",true).order("sort_order").order("name"); categories = data ?? []; } catch {}

  return (
    <main dir="rtl" className="min-h-screen bg-[#f5f6f8] px-4 py-8 text-neutral-900 md:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/owner/products" className="inline-flex items-center gap-2 text-sm text-neutral-500">
          <ArrowRight size={16} /> بازگشت به محصولات
        </Link>
        <header className="mt-7">
          <p className="text-xs font-semibold text-red-700">DRAGO STORE / INVENTORY</p>
          <h1 className="mt-2 text-2xl font-black">ثبت محصول جدید</h1>
          <p className="mt-2 text-sm text-neutral-500">محصول و اولین تنوع آن در یک تراکنش دیتابیس ذخیره می‌شوند.</p>
        </header>

        {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}

        <form action={createProduct} className="mt-6 space-y-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
          <section>
            <h2 className="font-bold">اطلاعات محصول</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium">نام محصول
                <input name="name" required minLength={2} maxLength={180} placeholder="مثلاً گوشی سامسونگ Galaxy S26" className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
              </label>
              <label className="grid gap-2 text-sm font-medium">آدرس یکتا (Slug)
                <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="samsung-galaxy-s26" dir="ltr" className="rounded-xl border border-neutral-300 px-3 py-3 text-left outline-none focus:border-red-600" />
              </label>
            </div>
            <label className="mt-4 grid gap-2 text-sm font-medium">دسته‌بندی محصول
              <select name="categoryId" defaultValue="" className="rounded-xl border border-neutral-300 bg-white px-3 py-3"><option value="">بدون دسته‌بندی</option>{categories.filter(c=>!c.parent_id).map(parent=><optgroup key={parent.id} label={parent.name}><option value={parent.id}>{parent.name} (اصلی)</option>{categories.filter(c=>c.parent_id===parent.id).map(child=><option key={child.id} value={child.id}>{child.name}</option>)}</optgroup>)}</select>
            </label>
            <label className="mt-4 grid gap-2 text-sm font-medium">خلاصه
              <input name="summary" maxLength={300} className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
            </label>
            <label className="mt-4 grid gap-2 text-sm font-medium">توضیحات
              <textarea name="description" rows={4} maxLength={10000} className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
            </label>
            <label className="mt-4 grid gap-2 text-sm font-medium">وضعیت انتشار
              <select name="status" defaultValue="draft" className="rounded-xl border border-neutral-300 bg-white px-3 py-3">
                <option value="draft">پیش‌نویس</option>
                <option value="active">فعال و قابل نمایش</option>
                <option value="archived">بایگانی</option>
              </select>
            </label>
          </section>

          <div className="h-px bg-neutral-100" />
          <section>
            <h2 className="font-bold">تنوع اولیه و موجودی</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium">شناسه کالا (SKU)
                <input name="sku" required maxLength={80} dir="ltr" placeholder="S26-256-BLK" className="rounded-xl border border-neutral-300 px-3 py-3 text-left outline-none focus:border-red-600" />
              </label>
              <label className="grid gap-2 text-sm font-medium">عنوان تنوع
                <input name="variantTitle" required maxLength={180} placeholder="مشکی، حافظه ۲۵۶ گیگابایت" className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
              </label>
              <label className="grid gap-2 text-sm font-medium">قیمت (تومان)
                <input name="price" type="number" inputMode="numeric" min="0" step="1" required className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
              </label>
              <label className="grid gap-2 text-sm font-medium">موجودی اولیه (عدد)
                <input name="stock" type="number" inputMode="numeric" min="0" step="1" required className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
              </label>
              <label className="grid gap-2 text-sm font-medium">رنگ
                <input name="color" maxLength={80} placeholder="مشکی" className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
              </label>
              <label className="grid gap-2 text-sm font-medium">حافظه
                <input name="storage" maxLength={80} placeholder="۲۵۶ گیگابایت" className="rounded-xl border border-neutral-300 px-3 py-3 outline-none focus:border-red-600" />
              </label>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5">
            <p className="max-w-md text-xs leading-6 text-neutral-500">ثبت محصول و تنوع اولیه اتمیک است؛ اگر یکی از مراحل خطا بدهد، هیچ‌کدام ذخیره نمی‌شوند.</p>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-800">
              <Save size={17} /> ثبت محصول
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
