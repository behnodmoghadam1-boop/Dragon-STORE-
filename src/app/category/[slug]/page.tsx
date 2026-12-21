import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, PackageOpen, SlidersHorizontal, Search, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductFallbackImage, getCategoryFallbackImage } from "@/lib/product-fallback-images";

export const dynamic = "force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const {slug} = await params;
  const supabase = await createClient();
  const {data} = await supabase.from("categories").select("name,description").eq("slug",slug).eq("is_active",true).maybeSingle();
  return {title:data ? data.name+" | DRAGON STORE" : "دسته‌بندی فروشگاه",description:data?.description ?? undefined};
}

type Filters = { q?:string; brand?:string; minPrice?:string; maxPrice?:string; inStock?:string; attributeKey?:string; attributeValue?:string; sort?:string };

export default async function CategoryPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<Filters>}) {
  const {slug} = await params;
  const filters = await searchParams;
  const supabase = await createClient();
  const {data:category} = await supabase.from("categories").select("id,name,slug,description,parent_id").eq("slug",slug).eq("is_active",true).maybeSingle();
  if (!category) notFound();

  const [{data:children},{data:brands},{data:parent}] = await Promise.all([
    supabase.from("categories").select("id,name,slug").eq("parent_id",category.id).eq("is_active",true).order("sort_order"),
    supabase.from("brands").select("id,name").eq("is_active",true).order("name"),
    category.parent_id ? supabase.from("categories").select("slug,name").eq("id",category.parent_id).maybeSingle() : Promise.resolve({data:null}),
  ]);
  const rootSlug = parent?.slug ?? category.slug;
  const technicalKeys = rootSlug === "laptops"
    ? [["laptop_cpu","پردازنده"],["laptop_ram","رم"],["laptop_gpu","کارت گرافیک"],["laptop_storage","حافظه"],["laptop_screen_size","اندازه نمایشگر"]]
    : rootSlug === "computer-components"
      ? [["cpu_socket","سوکت پردازنده"],["ram_type","نوع رم"],["motherboard_chipset","چیپست مادربرد"],["gpu_model","مدل کارت گرافیک"],["gpu_memory","حافظه گرافیک"]]
      : [];

  const categoryIds = [category.id,...(children ?? []).map(c=>c.id)];
  const {data:allProducts,error} = await supabase.from("products")
    .select("id,name,slug,summary,brand_id,category_id,created_at")
    .in("category_id",categoryIds).eq("status","active")
    .order("created_at",{ascending:false}).limit(250);
  let products = allProducts ?? [];

  if (filters.q) {
    const term = filters.q.trim().toLocaleLowerCase("fa").slice(0,100);
    products = products.filter(p=>p.name.toLocaleLowerCase("fa").includes(term)||(p.summary ?? "").toLocaleLowerCase("fa").includes(term));
  }
  if (filters.brand) products = products.filter(p=>p.brand_id === filters.brand);

  let allowed = new Set(products.map(p=>p.id));
  if (filters.attributeKey && filters.attributeValue && technicalKeys.some(([key])=>key===filters.attributeKey)) {
    const {data} = await supabase.from("product_attributes").select("product_id")
      .eq("attribute_key",filters.attributeKey)
      .ilike("attribute_value","%"+filters.attributeValue.replace(/[%_,]/g," ")+"%");
    const matched = new Set((data ?? []).map(x=>x.product_id));
    allowed = new Set([...allowed].filter(id=>matched.has(id)));
  }
  const min = filters.minPrice && /^\d+$/.test(filters.minPrice) ? Number(filters.minPrice) : null;
  const max = filters.maxPrice && /^\d+$/.test(filters.maxPrice) ? Number(filters.maxPrice) : null;
  if ((min !== null || max !== null || filters.inStock === "1") && allowed.size) {
    let q = supabase.from("product_variants").select("product_id").in("product_id",[...allowed]).eq("is_active",true);
    if (min !== null) q = q.gte("price_toman",min);
    if (max !== null) q = q.lte("price_toman",max);
    if (filters.inStock === "1") q = q.gt("stock_quantity",0);
    const {data} = await q;
    const matched = new Set((data ?? []).map(x=>x.product_id));
    allowed = new Set([...allowed].filter(id=>matched.has(id)));
  }
  products = products.filter(p=>allowed.has(p.id));

  const ids = products.map(p=>p.id);
  const [{data:variants},{data:images}] = ids.length ? await Promise.all([
    supabase.from("product_variants").select("product_id,price_toman,stock_quantity,price_source_url,price_checked_at").in("product_id",ids).eq("is_active",true),
    supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",ids).order("is_primary",{ascending:false}).order("sort_order"),
  ]) : [{data:[]},{data:[]}];

  const categorySlugById = new Map<string,string>([[category.id,category.slug],...(children ?? []).map(child=>[child.id,child.slug] as [string,string])]);
  const categoryVisual = getCategoryFallbackImage(category.slug);
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f7f7f7] text-[#202124]">
      <header className="border-b border-[#e9e9e9] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 sm:px-7">
          <Link href="/" className="text-sm font-black tracking-[.12em]">DRAGON STORE</Link>
          <div className="flex items-center gap-3 text-xs text-[#737982]">
            {parent && <Link href={"/category/"+parent.slug} className="hover:text-[#b41445]">{parent.name}</Link>}
            <Link href="/products" className="flex items-center gap-1.5 hover:text-[#b41445]"><ArrowRight size={14}/> همه محصولات</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-9">
        <nav className="text-[11px] text-[#9a9fa6]"><Link href="/">خانه</Link> / <span className="text-[#343a42]">{category.name}</span></nav>

        <section className="relative mt-4 flex min-h-[150px] items-center overflow-hidden rounded-[22px] border border-[#ececec] bg-white p-5 sm:min-h-[185px] sm:px-8">
          <div className="relative z-10 max-w-[72%]">
            <p className="text-[9px] font-black tracking-[.2em] text-[#bd1749]">DRAGON STORE / CATEGORY</p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">{category.name}</h1>
            <p className="mt-2 max-w-2xl text-[11px] leading-7 text-[#858b94] sm:text-sm">
              {category.description || "مدل‌های این گروه را ببین، مشخصات را مقایسه کن و گزینه مناسب را پیدا کن."}
            </p>
          </div>
          {categoryVisual && <Image src={categoryVisual.src} alt={categoryVisual.alt} width={220} height={180} unoptimized className="absolute left-3 top-1/2 h-[95%] w-[28%] -translate-y-1/2 object-contain sm:left-8 sm:w-[22%]"/>}
        </section>

        {!!children?.length && (
          <section className="mt-6">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-extrabold">دسته‌های مرتبط</h2><span className="text-[10px] text-[#969ba3]">انتخاب مستقیم زیر‌دسته</span></div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {children.map(child=>{
                const visual = getCategoryFallbackImage(child.slug);
                return <Link key={child.id} href={"/category/"+child.slug} className="group flex items-center gap-3 rounded-xl border border-[#ececec] bg-white p-3 transition hover:-translate-y-0.5 hover:border-[#e6b7c5] hover:shadow-sm">
                  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#f7f7f7]">
                    {visual && <Image src={visual.src} alt="" width={48} height={48} unoptimized className="h-full w-full object-contain p-1"/>}
                  </span>
                  <span className="text-[10px] font-bold leading-5 text-[#3d424a] group-hover:text-[#bd1749]">{child.name}</span>
                  <ArrowLeft size={13} className="mr-auto text-[#bd1749]"/>
                </Link>;
              })}
            </div>
          </section>
        )}

        <section className="mt-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e8e8] pb-3">
            <div><h2 className="text-base font-black">{category.name}؛ محصولات</h2><p className="mt-1 text-[10px] text-[#9298a0]">{products.length.toLocaleString("fa-IR")} محصول در این دسته</p></div>
            <details className="relative z-20">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-[#e4e4e4] bg-white px-3 py-2.5 text-[10px] font-bold text-[#454b55] hover:border-[#c5164c]">
                <SlidersHorizontal size={15}/> فیلتر و مرتب‌سازی
              </summary>
              <form method="get" className="absolute left-0 top-full mt-2 w-[min(88vw,360px)] rounded-2xl border border-[#e7e7e7] bg-white p-4 shadow-xl">
                <div className="mb-3 flex items-center justify-between"><b className="text-sm">فیلتر محصولات</b><span className="text-[10px] text-[#999]">دلخواه</span></div>
                <div className="grid gap-3">
                  <label className="grid gap-1 text-[10px] text-[#818791]">نام یا مدل محصول<input name="q" defaultValue={filters.q} placeholder="جست‌وجو..." className="rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-xs text-[#272b32]"/></label>
                  <label className="grid gap-1 text-[10px] text-[#818791]">برند<select name="brand" defaultValue={filters.brand ?? ""} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs text-[#272b32]"><option value="">همه برندها</option>{(brands ?? []).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="grid gap-1 text-[10px] text-[#818791]">حداقل قیمت<input name="minPrice" inputMode="numeric" defaultValue={filters.minPrice} className="min-w-0 rounded-lg border border-[#e5e5e5] px-2 py-2.5 text-xs"/></label>
                    <label className="grid gap-1 text-[10px] text-[#818791]">حداکثر قیمت<input name="maxPrice" inputMode="numeric" defaultValue={filters.maxPrice} className="min-w-0 rounded-lg border border-[#e5e5e5] px-2 py-2.5 text-xs"/></label>
                  </div>
                  {technicalKeys.length>0 && <>
                    <label className="grid gap-1 text-[10px] text-[#818791]">ویژگی فنی<select name="attributeKey" defaultValue={filters.attributeKey ?? ""} className="rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-xs"><option value="">انتخاب ویژگی</option>{technicalKeys.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
                    <label className="grid gap-1 text-[10px] text-[#818791]">مقدار ویژگی<input name="attributeValue" defaultValue={filters.attributeValue} placeholder="مثلاً DDR5" className="rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-xs"/></label>
                  </>}
                  <label className="flex items-center gap-2 rounded-lg border border-[#e8e8e8] px-3 py-2.5 text-xs"><input type="checkbox" name="inStock" value="1" defaultChecked={filters.inStock==="1"}/> فقط کالاهای موجود</label>
                </div>
                <div className="mt-4 flex gap-2"><button className="flex-1 rounded-lg bg-[#252525] py-2.5 text-xs font-bold text-white">اعمال فیلتر</button><Link href={"/category/"+category.slug} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs text-[#818791]"><X size={13}/> پاک کردن</Link></div>
              </form>
            </details>
          </div>

          {error ? <p className="mt-7 rounded-xl bg-red-50 p-5 text-sm text-red-700">دریافت محصولات با خطا مواجه شد.</p> : !products.length ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#d6d6d6] bg-white p-10 text-center">
              <PackageOpen className="mx-auto text-[#b8bcc2]" size={38}/>
              <h3 className="mt-4 font-bold">{hasFilters ? "محصولی با این فیلترها پیدا نشد" : "در حال تکمیل این دسته هستیم"}</h3>
              <p className="mt-2 text-xs leading-6 text-[#868d96]">{hasFilters ? "فیلترها را تغییر بده یا پاک کن." : "به‌زودی محصولات بیشتری به این بخش اضافه می‌شود."}</p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map(p=>{
                const rows=(variants ?? []).filter(v=>v.product_id===p.id);
                const best=rows.length?[...rows].sort((a,b)=>Number(a.price_toman)-Number(b.price_toman))[0]:null;
                const available=rows.some(v=>v.stock_quantity>0);
                const img=(images ?? []).find(v=>v.product_id===p.id);
                const databaseSrc=img ? supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl : null;
                const fallback=getProductFallbackImage(p.slug,categorySlugById.get(p.category_id ?? ""));
                const src=databaseSrc || fallback?.src || null;
                return <Link key={p.id} href={"/products/"+p.slug} className="group overflow-hidden rounded-xl border border-[#e9e9e9] bg-white transition hover:-translate-y-0.5 hover:border-[#e6b7c5] hover:shadow-[0_12px_30px_rgba(0,0,0,.07)]">
                  <div className="relative grid aspect-square place-items-center overflow-hidden bg-[#fafafa]">
                    {src ? <Image src={src} alt={fallback?.alt || p.name} width={420} height={420} unoptimized={!databaseSrc} className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-105"/> : <PackageOpen size={42} className="text-[#c7c7c7]"/>}
                    <span className={"absolute right-2 top-2 rounded-full px-2 py-1 text-[8px] font-bold "+(available?"bg-emerald-50 text-emerald-700":rows.length?"bg-[#f3f3f3] text-[#777]":"bg-[#fff4e7] text-[#9b6122]")}>{available?"موجود":rows.length?"ناموجود":"در حال تکمیل"}</span>
                  </div>
                  <div className="p-3">
                    <h3 className="line-clamp-2 min-h-10 text-[10px] font-extrabold leading-5 text-[#30343a] sm:text-[11px]">{p.name}</h3>
                    <div className="mt-2 border-t border-[#f0f0f0] pt-2">
                      {best ? <><span className="text-[8px] text-[#999]">{best.price_source_url?"قیمت مرجع بازار":"قیمت فروش"}</span><b className="mt-1 block text-[12px] font-black sm:text-sm">{Number(best.price_toman).toLocaleString("fa-IR")} <small className="text-[8px] font-normal">تومان</small></b></> : <span className="text-[9px] font-semibold text-[#9a6b45]">قیمت پس از تأیید فروشگاه</span>}
                    </div>
                  </div>
                </Link>;
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
