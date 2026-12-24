import Link from "next/link";
import { redirect } from "next/navigation";
import CatalogImage from "@/components/catalog-image";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";
import { ArrowRight, PackageOpen, Trash2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductFallbackImage } from "@/lib/product-fallback-images";
import { removeCartItem, updateCartItem } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "سبد خرید | DRAGON STORE" };

type CartVariant = {
  id: string;
  sku: string;
  title: string;
  price_toman: number;
  price_source_url: string | null;
  stock_quantity: number;
  is_active: boolean;
  products: { id: string; name: string; slug: string; status: string } | { id: string; name: string; slug: string; status: string }[] | null;
};

export default async function CartPage({ searchParams }: { searchParams: Promise<{ added?: string; updated?: string; removed?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/cart");

  const { data: cart } = await supabase.from("carts").select("id").eq("user_id", user.id).maybeSingle();
  const { data: items, error } = cart
    ? await supabase.from("cart_items").select("id,quantity,created_at,product_variants(id,sku,title,price_toman,price_source_url,stock_quantity,is_active,products(id,name,slug,status))").eq("cart_id", cart.id).order("created_at")
    : { data: [], error: null };

  const rows = (items ?? []).map((item) => {
    const variant = (Array.isArray(item.product_variants) ? item.product_variants[0] : item.product_variants) as CartVariant | null;
    const product = variant?.products ? (Array.isArray(variant.products) ? variant.products[0] : variant.products) : null;
    return { id: item.id, quantity: item.quantity, variant, product };
  });
  const total = rows.reduce((sum, row) => sum + (row.variant ? Number(row.variant.price_toman) * row.quantity : 0), 0);
  const invalid = rows.some((row) => !row.variant?.is_active || !row.product || row.product.status !== "active" || row.variant.stock_quantity < row.quantity || Number(row.variant.price_toman) <= 0 || Boolean(row.variant.price_source_url));
  const productIds = rows.flatMap((row) => row.product ? [row.product.id] : []);
  const { data: images } = productIds.length
    ? await supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id", productIds).order("is_primary", { ascending: false }).order("sort_order")
    : { data: [] };

  return (
    <main dir="rtl" className="min-h-screen bg-[#f7f7f7] px-4 pb-24 pt-6 text-[#202124] sm:px-6 sm:py-8 md:pb-10">
      <StoreHeader/>
      <div className="mx-auto max-w-6xl">

        <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-[9px] font-black tracking-[.22em] text-[#078a8b]">YOUR BAG</p><h1 className="mt-1.5 text-2xl font-black">سبد خرید</h1><p className="mt-1 text-xs text-[#818993]">قبل از ادامه، تعداد و موجودی کالاها را بررسی کن.</p></div>
          <span className="rounded-full border border-[#e6e3dd] bg-white px-3 py-1.5 text-[10px] font-bold text-[#6e7680]">{rows.length.toLocaleString("fa-IR")} قلم کالا</span>
        </div>

        {params.added === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">کالا به سبد خرید اضافه شد.</p>}
        {params.updated === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">تعداد کالا به‌روزرسانی شد.</p>}
        {params.removed === "1" && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">کالا از سبد حذف شد.</p>}
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{params.error === "stock" ? "موجودی کافی نیست؛ تعداد را کم کن." : params.error === "reference" ? "این مبلغ فقط برای مقایسه با بازار است؛ هنوز قیمت فروش این کالا مشخص نشده." : "سبد خرید به‌روزرسانی نشد. یک بار دیگر امتحان کن."}</p>}

        {error ? <p className="mt-7 rounded-xl bg-red-50 p-5 text-sm text-[#078a8b]">نتوانستیم سبد خریدت را بارگذاری کنیم. کمی بعد دوباره امتحان کن.</p> : !rows.length ? (
          <div className="mt-6 rounded-[24px] border border-dashed border-[#dce8e7] bg-white px-6 py-14 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#e8f8f6] text-[#078a8b]"><PackageOpen size={30} /></span>
            <h2 className="mt-5 text-lg font-black">سبد خریدت هنوز خالی است</h2>
            <p className="mt-2 text-sm text-[#858d96]">از کاتالوگ دیدن کن و مدل موردنظرت را انتخاب کن.</p>
            <Link href="/products" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#078a8b] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#087f82]">مشاهده محصولات <ArrowRight size={15} /></Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
            <section className="space-y-3">
              {rows.map((row) => {
                const img = row.product && (images ?? []).find((image) => image.product_id === row.product?.id);
                const databaseSrc = img ? supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl : null;
                const fallback = row.product ? getProductFallbackImage(row.product.slug) : null;
                const src = databaseSrc || fallback?.src || null;
                return (
                  <article key={row.id} className="rounded-2xl border border-[#e3eceb] bg-white p-4 sm:p-5">
                    <div className="flex gap-4">
                      <CatalogImage src={src} fallbackSrc={fallback?.src} alt={row.product?.name??"محصول"} className="size-24 shrink-0 rounded-xl sm:size-28" imageClassName="p-2"/>
                      <div className="min-w-0 flex-1">
                        <Link href={row.product ? "/products/" + row.product.slug : "/products"} className="font-bold leading-7 transition hover:text-[#078a8b]">{row.product?.name ?? "محصول ناموجود"}</Link>
                        <p className="mt-1 text-xs text-[#7b838d]">{row.variant?.title ?? "تنوع حذف شده"}</p>
                        <p dir="ltr" className="mt-1 text-[10px] text-[#a0a5ac]">{row.variant?.sku}</p>
                        <p className="mt-3 text-sm font-black tabular-nums">{Number(row.variant?.price_toman ?? 0).toLocaleString("fa-IR")} <span className="text-[10px] font-medium text-[#7b838d]">تومان</span></p>
                        {row.variant && row.variant.stock_quantity < row.quantity && <p className="mt-2 text-xs text-[#078a8b]">موجودی فعلی: {row.variant.stock_quantity.toLocaleString("fa-IR")}</p>}
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf3f2] pt-3">
                      <form action={updateCartItem} className="flex items-center gap-2">
                        <input type="hidden" name="cartItemId" value={row.id} />
                        <label className="text-xs text-[#7f8790]" htmlFor={"qty-" + row.id}>تعداد</label>
                        <input id={"qty-" + row.id} name="quantity" type="number" min="1" max={Math.min(50, row.variant?.stock_quantity ?? 50)} defaultValue={row.quantity} className="w-20 rounded-lg border border-[#dce8e7] px-2 py-2 text-center text-sm" />
                        <button className="rounded-lg border border-[#dce8e7] px-3 py-2 text-xs font-bold transition hover:border-[#078a8b] hover:text-[#078a8b]">به‌روزرسانی</button>
                      </form>
                      <form action={removeCartItem}><input type="hidden" name="cartItemId" value={row.id} /><button className="inline-flex items-center gap-1 text-xs font-bold text-[#078a8b]"><Trash2 size={14} /> حذف کالا</button></form>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="h-fit rounded-2xl border border-[#e3eceb] bg-white p-5 lg:sticky lg:top-28">
              <h2 className="font-black">خلاصه سفارش</h2>
              <div className="mt-5 flex justify-between text-sm"><span className="text-[#7f8790]">جمع کالاها</span><b className="tabular-nums">{total.toLocaleString("fa-IR")} تومان</b></div>
              <div className="mt-3 flex justify-between text-xs"><span className="text-[#9298a0]">هزینه ارسال</span><span className="text-[#9298a0]">در مرحله بعد محاسبه می‌شود</span></div>
              {invalid && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-6 text-red-800">موجودی یا وضعیت یکی از کالاها تغییر کرده است. پیش از ادامه، سبد را اصلاح کن.</p>}
              <Link aria-disabled={invalid} href={invalid ? "/cart" : "/checkout"} className={"mt-5 block rounded-xl px-4 py-3.5 text-center text-sm font-bold text-white transition " + (invalid ? "pointer-events-none bg-[#b8b8b8]" : "bg-[#078a8b] hover:bg-[#087f82]")}>ادامه و ثبت سفارش</Link>
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#f0f8f7] p-3 text-[10px] leading-6 text-[#7e858e]"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#078a8b]" /> موجودی کالا هنگام ثبت نهایی سفارش دوباره بررسی می‌شود.</div>
              <Link href="/products" className="mt-4 block text-center text-xs font-bold text-[#717984] hover:text-[#078a8b]">بازگشت به فروشگاه</Link>
            </aside>
          </div>
        )}
      </div>
    <MobileDock/>
    </main>
  );
}
