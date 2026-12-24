import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, PackagePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت محصولات" };

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  status: string;
  specifications: unknown;
};

function hasSpecifications(value: unknown) {
  if (Array.isArray(value)) {
    return value.some((item) => item && typeof item === "object" && "value" in item && "label" in item);
  }
  return Boolean(value && typeof value === "object" && Object.keys(value).length);
}

function countByProduct(rows: Array<{ product_id: string }> | null) {
  const counts = new Map<string, number>();
  for (const row of rows ?? []) counts.set(row.product_id, (counts.get(row.product_id) ?? 0) + 1);
  return counts;
}

function statusClass(ok: boolean) {
  return ok
    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
    : "border-amber-200 bg-amber-50 text-amber-800";
}

export default async function OwnerProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const params = await searchParams;
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return <main dir="rtl" className="p-8">امکان دریافت اطلاعات فروشگاه وجود ندارد. دوباره تلاش کنید.</main>;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/products");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) {
    return <main dir="rtl" className="mx-auto max-w-xl p-8"><h1 className="text-xl font-black">دسترسی مجاز نیست</h1><Link className="mt-4 inline-block text-[#078a8b]" href="/">بازگشت</Link></main>;
  }

  // Load the full current catalog, not just the first 100 products.
  const { data, error } = await supabase
    .from("products")
    .select("id,name,slug,status,specifications")
    .order("created_at", { ascending: false })
    .limit(250);
  const products = (data ?? []) as ProductRow[];
  const productIds = products.map((product) => product.id);

  const [attributeResult, videoResult, variantResult, imageResult] = productIds.length
    ? await Promise.all([
        supabase.from("product_attributes").select("product_id").in("product_id", productIds),
        supabase.from("product_videos").select("product_id,storage_path,video_url").in("product_id", productIds),
        supabase.from("product_variants").select("product_id,stock_quantity,is_active,price_toman,price_source_url").in("product_id", productIds),
        supabase.from("product_images").select("product_id").in("product_id", productIds),
      ])
    : [
        { data: [], error: null },
        { data: [], error: null },
        { data: [], error: null },
        { data: [], error: null },
      ];

  const auditError = attributeResult.error || videoResult.error || variantResult.error || imageResult.error;
  const attributeCounts = countByProduct(attributeResult.data);
  const videoCounts = countByProduct(videoResult.data);
  const imageCounts = countByProduct(imageResult.data);
  const uploadedVideoProducts = new Set((videoResult.data ?? []).filter((video) => Boolean(video.storage_path)).map((video) => video.product_id));
  const externalVideoProducts = new Set((videoResult.data ?? []).filter((video) => Boolean(video.video_url) && !video.storage_path).map((video) => video.product_id));
  const activeVariants = (variantResult.data ?? []).filter((variant) => variant.is_active);
  const activeVariantCounts = countByProduct(activeVariants);
  const finalPriceCounts = countByProduct(
    activeVariants.filter((variant) => Number(variant.price_toman) > 0 && !variant.price_source_url)
  );
  const activeStock = new Set(
    activeVariants
      .filter((variant) => Number(variant.stock_quantity) > 0)
      .map((variant) => variant.product_id)
  );

  const specsReady = (product: ProductRow) => hasSpecifications(product.specifications) || (attributeCounts.get(product.id) ?? 0) > 0;
  const videosReady = (product: ProductRow) => (videoCounts.get(product.id) ?? 0) > 0;
  const stockReady = (product: ProductRow) => activeStock.has(product.id);
  const missingSpecs = products.filter((product) => !specsReady(product)).length;
  const missingVideos = products.filter((product) => !videosReady(product)).length;
  const missingImages = products.filter((product) => (imageCounts.get(product.id) ?? 0) === 0).length;
  const missingStock = products.filter((product) => !stockReady(product)).length;
  const missingFinalPrice = products.filter((product) => {
    const total = activeVariantCounts.get(product.id) ?? 0;
    return total === 0 || (finalPriceCounts.get(product.id) ?? 0) !== total;
  }).length;

  return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 text-neutral-900 md:p-10">
    <div className="mx-auto max-w-6xl">
      <Link href="/owner" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به داشبورد</Link>
      <header className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-semibold text-[#078a8b]">DRAGON STORE</p><h1 className="mt-2 text-2xl font-black">مدیریت محصولات</h1><p className="mt-2 text-sm text-neutral-500">وضعیت مشخصات، تصاویر، ویدیو و موجودی هر کالا را از همین‌جا پیگیری کن.</p></div>
        <Link href="/owner/products/new" className="inline-flex items-center gap-2 rounded-xl bg-[#079b9a] px-4 py-3 text-sm font-bold text-white hover:bg-[#076f73]"><PackagePlus size={17}/> ثبت محصول جدید</Link>
      </header>

      {params.created === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">محصول با موفقیت ثبت شد.</p>}
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">خطا در دریافت محصولات: {error.message}</p>}

      {!error && <section aria-label="خلاصه کامل بودن کاتالوگ" className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-xl border border-neutral-200 bg-white p-4"><p className="text-xs text-neutral-500">کل کالاها</p><b className="mt-2 block text-2xl tabular-nums">{products.length.toLocaleString("fa-IR")}</b></div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4"><p className="text-xs text-neutral-500">بدون تصویر</p><b className="mt-2 block text-2xl tabular-nums">{missingImages.toLocaleString("fa-IR")}</b></div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4"><p className="text-xs text-neutral-500">بدون مشخصات</p><b className="mt-2 block text-2xl tabular-nums">{missingSpecs.toLocaleString("fa-IR")}</b></div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4"><p className="text-xs text-neutral-500">فاقد رکورد ویدیو</p><b className="mt-2 block text-2xl tabular-nums">{missingVideos.toLocaleString("fa-IR")}</b></div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4"><p className="text-xs text-neutral-500">بدون قیمت نهایی</p><b className="mt-2 block text-2xl tabular-nums">{missingFinalPrice.toLocaleString("fa-IR")}</b></div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4"><p className="text-xs text-neutral-500">بدون موجودی فروش</p><b className="mt-2 block text-2xl tabular-nums">{missingStock.toLocaleString("fa-IR")}</b></div>
      </section>}

      {auditError && <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">وضعیت رسانه یا موجودی برای همه کالاها قابل خواندن نبود؛ برچسب‌های تکمیل محتوا را قطعی در نظر نگیر و دسترسی دیتابیس را بررسی کن.</p>}

      <section className="mt-7 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {error ? null : !products.length ? <div className="p-8 text-center"><PackagePlus className="mx-auto text-neutral-400" size={30}/><h2 className="mt-3 font-bold">هنوز محصولی ثبت نشده</h2><p className="mt-2 text-sm text-neutral-500">برای شروع، اولین محصول و تنوع آن را ثبت کنید.</p></div> : <div className="divide-y divide-neutral-100">
          {products.map((product) => {
            const specReady = specsReady(product);
            const videoReady = videosReady(product);
            const stockReadyForSale = stockReady(product);
            return <Link key={product.id} href={`/owner/products/${product.id}`} className="block p-4 transition hover:bg-neutral-50">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0"><b className="text-sm">{product.name}</b><p className="mt-1 text-xs text-neutral-400">{product.slug}</p></div>
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">{product.status}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-semibold">
                <span className={`rounded-full border px-2.5 py-1 ${statusClass((imageCounts.get(product.id) ?? 0) > 0)}`}>{(imageCounts.get(product.id) ?? 0) > 0 ? `تصویر ثبت شده · ${imageCounts.get(product.id)}` : "نیازمند تصویر"}</span>
                <span className={`rounded-full border px-2.5 py-1 ${statusClass(specReady)}`}>{specReady ? "مشخصات ثبت شده" : "نیازمند مشخصات"}</span>
                <span className={`rounded-full border px-2.5 py-1 ${statusClass((activeVariantCounts.get(product.id) ?? 0) > 0 && (finalPriceCounts.get(product.id) ?? 0) === (activeVariantCounts.get(product.id) ?? 0))}`}>{(activeVariantCounts.get(product.id) ?? 0) > 0 && (finalPriceCounts.get(product.id) ?? 0) === (activeVariantCounts.get(product.id) ?? 0) ? "قیمت نهایی ثبت شده" : "نیازمند قیمت نهایی"}</span>
                
                <span className={`rounded-full border px-2.5 py-1 ${statusClass(videoReady)}`}>{uploadedVideoProducts.has(product.id) ? `فایل ویدیو ثبت شده · ${videoCounts.get(product.id) ?? 0} (بازبینی مدت لازم)` : externalVideoProducts.has(product.id) ? "لینک بیرونی · مدت تأییدنشده" : videoReady ? `ویدیو: ${videoCounts.get(product.id) ?? 0} · بررسی لازم` : "نیازمند ویدیوی معرفی"}</span>
                <span className={`rounded-full border px-2.5 py-1 ${statusClass(stockReadyForSale)}`}>{stockReadyForSale ? "موجودی قابل فروش" : "بدون موجودی قابل فروش"}</span>
              </div>
            </Link>;
          })}
        </div>}
      </section>
    </div>
  </main>;
}
