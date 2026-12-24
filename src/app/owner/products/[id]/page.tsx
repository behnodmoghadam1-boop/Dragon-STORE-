import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Layers3, PackagePlus, SlidersHorizontal, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { addVariants, saveVariantPrice } from "./actions";
import { uploadProductImage } from "./image-actions";
import { addProductVideoUrl, saveSpecifications } from "./media-actions";
import ProductVideoUploader from "./video-uploader";

type SpecRow = { group: string; label: string; value: string };
function isRecord(value: unknown): value is Record<string, unknown> {
 return typeof value === "object" && value !== null && !Array.isArray(value);
}
function specRows(input: unknown): SpecRow[] {
 const rows: SpecRow[] = [];
 if (Array.isArray(input)) {
  for (const item of input) if (isRecord(item)) {
   const group=String(item.group??"مشخصات");
   const label=String(item.label??item.name??"");
   const value=item.value;
   if(label&&value!==undefined&&value!==null) rows.push({group,label,value:String(value)});
  }
 } else if (isRecord(input)) {
  for (const [group,items] of Object.entries(input)) {
   if (Array.isArray(items)) {
    for (const item of items) if (isRecord(item)) {
     const label=String(item.label??item.name??"");
     const value=item.value;
     if(label&&value!==undefined&&value!==null) rows.push({group,label,value:String(value)});
    }
   } else if (isRecord(items)) {
    for (const [label,value] of Object.entries(items)) if(value!==undefined&&value!==null) rows.push({group,label,value:String(value)});
   }
  }
 }
 return rows;
}

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت محصول | DRAGO STORE" };

const errors: Record<string,string> = {
 invalid:"فرمت اطلاعات تنوع‌ها صحیح نیست؛ هر تنوع باید در یک خط و با جداکننده | وارد شود.",
 connection:"امکان دریافت اطلاعات فروشگاه وجود ندارد.",
 forbidden:"مجوز مدیریت این محصول را ندارید.",
 duplicate:"SKU یکی از تنوع‌ها تکراری است.",
 save:"ثبت تنوع‌ها انجام نشد؛ اطلاعات و دسترسی را بررسی کنید.",
};

function videoEmbed(raw: string) {
 try {
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  if (host === "youtu.be" || ["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"].includes(host)) {
   let id = "";
   if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] ?? "";
   else if (url.pathname === "/watch") id = url.searchParams.get("v") ?? "";
   else id = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1] ?? "";
   return /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?start=0&end=60&rel=0` : null;
  }
  if (["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(host)) {
   const id = url.pathname.match(/^(?:\/video)?\/(\d+)\/?$/)?.[1] ?? "";
   return /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
  }
 } catch {}
 return null;
}

export default async function ProductDetail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;added?:string;imageError?:string;imageUploaded?:string;specError?:string;specSaved?:string;videoError?:string;videoSaved?:string;priceSaved?:string}>}) {
 const {id}=await params;
 const query=await searchParams;
 let supabase;
 try { supabase=await createClient(); } catch { return <main dir="rtl" className="p-8">امکان دریافت اطلاعات فروشگاه وجود ندارد. دوباره تلاش کنید.</main>; }
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?next=/owner/products");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile || !["owner","admin","product_manager"].includes(profile.role)) return <main dir="rtl" className="p-8">دسترسی مجاز نیست.</main>;
 const {data:product,error}=await supabase.from("products").select("id,name,slug,status,summary,description,specifications,created_at").eq("id",id).maybeSingle();
 if(error || !product) notFound();
 const [{data:variants},{data:images},{data:videos},{data:priceHistory}]=await Promise.all([
  supabase.from("product_variants").select("id,sku,title,attributes,price_toman,stock_quantity,is_active,price_source_url,price_checked_at").eq("product_id",id).order("created_at"),
  supabase.from("product_images").select("id,storage_path,alt_text,sort_order,is_primary").eq("product_id",id).order("sort_order"),
  supabase.from("product_videos").select("id,title,storage_path,video_url,created_at").eq("product_id",id).order("created_at"),
  supabase.from("product_price_history").select("id,old_price_toman,new_price_toman,source_url,changed_at").eq("product_id",id).order("changed_at",{ascending:false}).limit(10),
 ]);
 const specLines=specRows(product.specifications).map(s=>[s.group,s.label,s.value].join(" | ")).join("\n");
 return <main dir="rtl" className="min-h-screen bg-[#f3f8f8] p-5 text-neutral-900 md:p-10">
  <div className="mx-auto max-w-5xl">
   <Link href="/owner/products" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> بازگشت به محصولات</Link>
   <header className="mt-7"><p className="text-xs font-semibold text-[#078a8b]">DRAGO STORE / PRODUCT</p><h1 className="mt-2 text-2xl font-black">{product.name}</h1><p dir="ltr" className="mt-1 text-sm text-neutral-500">{product.slug}</p><p className="mt-2 text-sm text-neutral-500">وضعیت: {product.status}</p></header>
   {query.added && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{query.added} تنوع جدید ثبت شد.</p>}
   {query.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{errors[query.error]??errors.save}</p>}
   {query.imageUploaded && <p role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">تصویر محصول بارگذاری شد.</p>}
   {query.imageError && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{({invalid:"فایل باید تصویر JPEG، PNG، WebP یا AVIF و حداکثر ۵ مگابایت باشد.",connection:"امکان دریافت اطلاعات فروشگاه وجود ندارد.",forbidden:"مجوز بارگذاری تصویر ندارید.",notfound:"محصول پیدا نشد.",upload:"بارگذاری فایل انجام نشد.",save:"ثبت اطلاعات تصویر انجام نشد."} as Record<string,string>)[query.imageError]??"بارگذاری تصویر ناموفق بود."}</p>}
   {query.specSaved && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">مشخصات فنی ذخیره شد.</p>}
   {query.specError && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">اطلاعات ویژگی‌ها معتبر نیست یا ذخیره نشد.</p>}
   {query.videoSaved && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">ویدیو ثبت شد.</p>}
   {query.videoError && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">لینک ویدیو معتبر نیست یا ذخیره آن انجام نشد. فقط لینک HTTPS یوتیوب و ویمئو پذیرفته می‌شود.</p>}
   {query.priceSaved && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">قیمت و منبع آن ذخیره شد؛ سابقه تغییر قیمت نیز ثبت شد.</p>}
   {(query.error==="priceInvalid" || query.error==="priceSave") && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">قیمت یا لینک منبع معتبر نیست، یا ذخیره قیمت انجام نشد.</p>}
   <section className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <div className="flex items-center gap-2"><SlidersHorizontal className="text-[#078a8b]"/><h2 className="text-lg font-black">ویژگی‌ها و مشخصات فنی</h2></div>
    <p className="mt-2 text-sm leading-6 text-neutral-500">قالب معمولی: گروه | ویژگی | مقدار. برای فیلترهای تخصصی از قالب چهارستونه استفاده کن: گروه | کلید انگلیسی | عنوان ویژگی | مقدار. کلیدهای پشتیبانی‌شده شامل cpu_socket، ram_type، gpu_model، laptop_cpu، laptop_ram، laptop_gpu و laptop_screen_size هستند.</p>
    <form action={saveSpecifications} className="mt-4 space-y-3">
     <input type="hidden" name="productId" value={product.id}/>
     <textarea name="specifications" rows={10} dir="rtl" defaultValue={specLines} placeholder={"سخت‌افزار | cpu_socket | سوکت پردازنده | AM5\nحافظه | ram_type | نوع رم | DDR5\nگرافیک | gpu_model | کارت گرافیک | RTX 5070\nلپ‌تاپ | laptop_ram | حافظه رم | 32GB\nنمایشگر | laptop_screen_size | اندازه نمایشگر | 16 اینچ"} className="w-full rounded-xl border border-neutral-300 p-3 text-sm leading-7 outline-none focus:border-[#079b9a]"/>
     <button className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white">ذخیره مشخصات فنی</button>
    </form>
   </section>
   <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <div className="flex items-center gap-2"><Layers3 className="text-[#078a8b]"/><h2 className="text-lg font-black">تنوع‌ها و قیمت‌ها</h2></div>
    {!variants?.length ? <p className="mt-4 text-sm text-neutral-500">هنوز تنوعی برای این محصول ثبت نشده است.</p> : <div className="mt-4 divide-y divide-neutral-100">{variants.map(v=><div key={v.id} className="grid gap-3 py-4 md:grid-cols-[1fr_1.3fr]"><div><p className="font-bold">{v.title}</p><p dir="ltr" className="mt-1 text-xs text-neutral-500">{v.sku}</p><p className="mt-1 text-xs text-neutral-400">{Object.values(v.attributes??{}).map(String).join(" · ")}</p><p className="mt-2 text-xs text-neutral-500">موجودی: {v.stock_quantity.toLocaleString("fa-IR")} عدد (از بخش انبار مدیریت می‌شود)</p></div><div><form action={saveVariantPrice} className="grid gap-2"><input type="hidden" name="productId" value={product.id}/><input type="hidden" name="variantId" value={v.id}/><label className="grid gap-1 text-xs text-neutral-500">قیمت فروش (تومان)<input name="price" type="number" min="0" step="1" required defaultValue={v.price_toman} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-bold tabular-nums"/></label><label className="grid gap-1 text-xs text-neutral-500">لینک منبع قیمت مرجع (اختیاری، HTTPS)<input name="sourceUrl" type="url" maxLength={1000} defaultValue={v.price_source_url??""} placeholder="https://..." dir="ltr" className="rounded-lg border border-neutral-300 px-3 py-2 text-left text-xs"/></label><p className="text-[11px] leading-6 text-amber-800">نکته مهم: تا وقتی لینک قیمت مرجع ثبت باشد، این تنوع از افزودن به سبد و ثبت سفارش مسدود می‌ماند. برای فروش واقعی، قیمت قطعی فروش را وارد کن و فیلد لینک مرجع را خالی بگذار.</p><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[11px] text-neutral-400">{v.price_checked_at?`آخرین بررسی: ${new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeZone:"Asia/Tehran"}).format(new Date(v.price_checked_at))}`:"قیمت دستی / بدون منبع"}</span><button className="rounded-lg bg-neutral-900 px-3 py-2 text-xs font-bold text-white">ذخیره قیمت</button></div></form>{v.price_source_url&&<a href={v.price_source_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[11px] text-[#078a8b] underline">بازکردن منبع قیمت</a>}</div></div>)}</div>}
   </section>
   <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7"><h2 className="font-black">تاریخچه قیمت</h2>{!priceHistory?.length?<p className="mt-3 text-sm text-neutral-500">هنوز تغییر قیمتی پس از ثبت اولیه انجام نشده است.</p>:<div className="mt-3 divide-y divide-neutral-100">{priceHistory.map(h=><div key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span className="text-neutral-500">{new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Tehran"}).format(new Date(h.changed_at))}</span><b className="tabular-nums">{h.old_price_toman===null?"—":Number(h.old_price_toman).toLocaleString("fa-IR")} ← {Number(h.new_price_toman).toLocaleString("fa-IR")} تومان</b>{h.source_url&&<a href={h.source_url} target="_blank" rel="noreferrer" className="text-xs text-[#078a8b] underline">منبع</a>}</div>)}</div>}</section>
   <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <div className="flex items-center gap-2"><PackagePlus className="text-[#078a8b]"/><h2 className="text-lg font-black">افزودن چند تنوع</h2></div>
    <p className="mt-2 text-sm leading-6 text-neutral-500">هر خط یک تنوع است. قالب هر خط: SKU | عنوان | قیمت تومان | موجودی | رنگ | حافظه. چهار فیلد اول الزامی‌اند. حداکثر ۵۰ تنوع در هر ثبت.</p>
    <form action={addVariants} className="mt-5 space-y-4">
     <input type="hidden" name="productId" value={product.id}/>
     <textarea name="rows" required rows={6} dir="ltr" placeholder={"S26-256-BLK | مشکی ۲۵۶ گیگ | 85000000 | 5 | مشکی | 256GB\nS26-512-WHT | سفید ۵۱۲ گیگ | 92000000 | 3 | سفید | 512GB"} className="w-full rounded-xl border border-neutral-300 p-3 font-mono text-sm outline-none focus:border-[#079b9a]"/>
     <button type="submit" className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white hover:bg-[#076f73]">ثبت تنوع‌ها</button>
    </form>
   </section>
   <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <h2 className="font-black">تصاویر محصول</h2>
    <form action={uploadProductImage} encType="multipart/form-data" className="mt-4 grid gap-3 md:grid-cols-2">
     <input type="hidden" name="productId" value={product.id}/>
     <label className="grid gap-2 text-sm font-medium">انتخاب تصویر (حداکثر ۵ مگابایت)<input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/avif" required className="rounded-xl border border-neutral-300 p-3 text-sm"/></label>
     <label className="grid gap-2 text-sm font-medium">متن جایگزین تصویر<input name="altText" maxLength={180} placeholder={product.name} className="rounded-xl border border-neutral-300 p-3 text-sm"/></label>
     <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isPrimary"/> تصویر اصلی محصول</label>
     <div><button type="submit" className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white hover:bg-[#076f73]">بارگذاری تصویر</button></div>
    </form>
    {!images?.length ? <p className="mt-5 text-sm text-neutral-500">هنوز تصویری برای این محصول ثبت نشده است.</p> : <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{images.map(img=>{const url=supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl;return <div key={img.id} className="overflow-hidden rounded-xl border border-neutral-200"><Image src={url} alt={img.alt_text||product.name} width={480} height={480} className="aspect-square w-full object-cover"/><p className="p-2 text-xs text-neutral-600">{img.is_primary?"تصویر اصلی":img.alt_text||"تصویر محصول"}</p></div>})}</div>}
   </section>
   <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7">
    <div className="flex items-center gap-2"><Video className="text-[#078a8b]"/><h2 className="text-lg font-black">ویدیوی تست دستگاه</h2></div>
    <p className="mt-2 text-sm leading-6 text-neutral-500">فایل MP4، WebM یا MOV تا سقف ۱۰۰ مگابایت بارگذاری می‌شود و مدت آن هنگام انتخاب فایل حداکثر ۶۰ ثانیه کنترل می‌شود. در لینک یوتیوب، صفحه محصول فقط ۶۰ ثانیهٔ اول را پخش می‌کند؛ با این حال مرتبط بودن لینک با مدل دقیق کالا باید بازبینی شود.</p>
    <ProductVideoUploader productId={product.id}/>
    <div className="my-5 border-t border-neutral-100"/>
    <form action={addProductVideoUrl} className="grid gap-3 md:grid-cols-2">
     <input type="hidden" name="productId" value={product.id}/>
     <label className="grid gap-2 text-sm font-medium">عنوان ویدیو<input name="title" required maxLength={180} placeholder="تست دوربین و عملکرد دستگاه" className="rounded-xl border border-neutral-300 p-3"/></label>
     <label className="grid gap-2 text-sm font-medium">لینک یوتیوب یا ویمئو<input name="videoUrl" type="url" required placeholder="https://youtu.be/..." className="rounded-xl border border-neutral-300 p-3" dir="ltr"/></label>
     <div><button className="rounded-xl border border-neutral-300 px-5 py-3 text-sm font-bold">ثبت لینک ویدیو</button></div>
    </form>
    {!videos?.length ? <p className="mt-5 text-sm text-neutral-500">هنوز ویدیویی برای این محصول ثبت نشده است.</p> : <div className="mt-6 grid gap-5 md:grid-cols-2">{videos.map(v=>{const src=v.storage_path?supabase.storage.from("product-videos").getPublicUrl(v.storage_path).data.publicUrl:videoEmbed(v.video_url??"");return <article key={v.id} className="overflow-hidden rounded-xl border border-neutral-200"><div className="aspect-video bg-neutral-950">{v.storage_path?<video src={src ?? undefined} controls preload="metadata" className="h-full w-full"/>:src?<iframe src={src} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="h-full w-full"/>:<p className="p-4 text-sm text-white">لینک ویدیو قابل نمایش نیست.</p>}</div><p className="p-3 text-sm font-semibold">{v.title}</p></article>})}</div>}
   </section>
  </div>
 </main>;
}
