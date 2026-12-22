import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Boxes, History } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { adjustInventory } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت موجودی | DRAGO STORE" };

const messages: Record<string, string> = {
  invalid: "اطلاعات گردش موجودی معتبر نیست.",
  connection: "اتصال به پایگاه داده برقرار نشد.",
  forbidden: "حساب شما مجوز مدیریت موجودی ندارد.",
  stock: "موجودی کافی نیست؛ این تغییر باعث منفی شدن موجودی می‌شود.",
  save: "ثبت تغییر موجودی انجام نشد. دسترسی و اطلاعات را بررسی کنید.",
};

const reasonLabels: Record<string, string> = {
  restock: "ورود کالا",
  correction: "اصلاح شمارش",
  damaged: "کالای آسیب‌دیده",
  return: "مرجوعی سالم",
};

export default async function OwnerInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const params = await searchParams;
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return <main dir="rtl" className="p-8">امکان دریافت اطلاعات فروشگاه وجود ندارد. دوباره تلاش کنید.</main>;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/inventory");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) {
    return <main dir="rtl" className="mx-auto max-w-xl p-8"><h1 className="text-xl font-black">دسترسی مجاز نیست</h1><Link className="mt-4 inline-block text-[#078a8b]" href="/owner">بازگشت</Link></main>;
  }

  const { data: variants, error } = await supabase
    .from("product_variants")
    .select("id,sku,title,stock_quantity,price_toman,products(name)")
    .order("created_at", { ascending: false })
    .limit(200);

  const { data: movements } = await supabase
    .from("inventory_movements")
    .select("id,delta,reason,reference,created_at,product_variants(sku,title,products(name))")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 text-neutral-900 md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به داشبورد</Link>
        <header className="mt-7 flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl bg-white text-[#078a8b]"><Boxes size={22}/></span>
          <div><p className="text-xs font-semibold text-[#078a8b]">DRAGO STORE / STOCK</p><h1 className="mt-1 text-2xl font-black">مدیریت موجودی</h1><p className="mt-1 text-sm text-neutral-500">هر تغییر به‌صورت گردش مستقل ثبت می‌شود و موجودی در همان تراکنش به‌روزرسانی می‌شود.</p></div>
        </header>

        {params.updated === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">گردش موجودی ثبت شد و موجودی به‌روزرسانی شد.</p>}
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{messages[params.error] ?? messages.save}</p>}
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">خطا در دریافت تنوع‌ها: {error.message}</p>}

        <section className="mt-7 space-y-4">
          {!variants?.length && !error ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center"><History className="mx-auto text-neutral-400" size={30}/><h2 className="mt-3 font-bold">تنوعی برای مدیریت موجودی وجود ندارد</h2><p className="mt-2 text-sm text-neutral-500">ابتدا یک محصول و تنوع آن را ثبت کنید.</p><Link href="/owner/products/new" className="mt-4 inline-block text-sm font-bold text-[#078a8b]">ثبت محصول جدید</Link></div>
          ) : variants?.map((variant) => {
            const product = Array.isArray(variant.products) ? variant.products[0] : variant.products;
            return (
              <article key={variant.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-xs text-neutral-400">{product?.name ?? "محصول"}</p><h2 className="mt-1 font-bold">{variant.title}</h2><p dir="ltr" className="mt-1 text-xs text-neutral-500">{variant.sku}</p></div>
                  <div className="rounded-xl bg-neutral-50 px-4 py-2 text-left"><p className="text-xs text-neutral-500">موجودی فعلی</p><p className="text-2xl font-black tabular-nums">{variant.stock_quantity.toLocaleString("fa-IR")} <span className="text-xs font-medium">عدد</span></p></div>
                </div>
                <form action={adjustInventory} className="mt-5 grid gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input type="hidden" name="variantId" value={variant.id}/>
                  <label className="grid gap-1 text-xs font-medium text-neutral-600">تغییر تعداد (+ ورود / − خروج)
                    <input name="delta" type="number" step="1" required placeholder="مثلاً 10 یا -2" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm" dir="ltr"/>
                  </label>
                  <label className="grid gap-1 text-xs font-medium text-neutral-600">علت تغییر
                    <select name="reason" defaultValue="restock" className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm">{Object.entries(reasonLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>
                  </label>
                  <label className="grid gap-1 text-xs font-medium text-neutral-600">شماره رسید / توضیح
                    <input name="reference" maxLength={120} placeholder="اختیاری" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm"/>
                  </label>
                  <div className="flex items-end"><button type="submit" className="w-full rounded-lg bg-[#079b9a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#076f73]">ثبت گردش موجودی</button></div>
                </form>
              </article>
            );
          })}
        </section>
        <section className="mt-10">
          <div className="flex items-center gap-2"><History size={18} className="text-[#078a8b]"/><h2 className="text-lg font-black">تاریخچه گردش موجودی</h2></div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            {!movements?.length ? <p className="p-6 text-sm text-neutral-500">هنوز گردش موجودی ثبت نشده است.</p> : <div className="divide-y divide-neutral-100">
              {movements.map((movement) => {
                const variant = Array.isArray(movement.product_variants) ? movement.product_variants[0] : movement.product_variants;
                const product = variant && (Array.isArray(variant.products) ? variant.products[0] : variant.products);
                const reason = movement.reason === "initial_stock" ? "موجودی اولیه" : reasonLabels[movement.reason] ?? movement.reason;
                return <div key={movement.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div><p className="text-sm font-bold">{product?.name ?? "محصول"} · {variant?.title ?? "تنوع"}</p><p dir="ltr" className="mt-1 text-xs text-neutral-400">{variant?.sku ?? ""}</p><p className="mt-1 text-xs text-neutral-500">{reason}{movement.reference ? " · " + movement.reference : ""}</p></div>
                  <div className="text-left"><p dir="ltr" className={`text-lg font-black tabular-nums ${movement.delta > 0 ? "text-emerald-700" : "text-[#078a8b]"}`}>{movement.delta > 0 ? "+" : ""}{movement.delta.toLocaleString("fa-IR")}</p><time className="text-xs text-neutral-400">{new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" }).format(new Date(movement.created_at))}</time></div>
                </div>;
              })}
            </div>}
          </div>
        </section>
        <p className="mt-6 text-xs leading-6 text-neutral-500">سوابق گردش فقط از طریق درج رکورد جدید نگهداری می‌شوند؛ ویرایش یا حذف مستقیم تاریخچه برای کاربران API بسته است.</p>
      </div>
    </main>
  );
}
