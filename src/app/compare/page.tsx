import Link from "next/link";
import Image from "next/image";
import {notFound} from "next/navigation";
import {ArrowRight,Scale,PackageOpen} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
type SpecRow={group:string;label:string;value:string};
function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==="object"&&value!==null&&!Array.isArray(value);}
function rows(input:unknown):SpecRow[]{const output:SpecRow[]=[];if(Array.isArray(input)){for(const item of input)if(isRecord(item)){const label=String(item.label??item.name??"");if(label&&item.value!==undefined&&item.value!==null)output.push({group:String(item.group??"مشخصات"),label,value:String(item.value)});}}else if(isRecord(input)){for(const [group,items] of Object.entries(input)){if(Array.isArray(items)){for(const item of items)if(isRecord(item)){const label=String(item.label??item.name??"");if(label&&item.value!==undefined&&item.value!==null)output.push({group,label,value:String(item.value)});}}else if(isRecord(items)){for(const [label,value] of Object.entries(items))if(value!==undefined&&value!==null)output.push({group,label,value:String(value)});}}}return output;}
export const dynamic="force-dynamic";
export const metadata={title:"مقایسه محصولات | DRAGON STORE"};
export default async function ComparePage({searchParams}:{searchParams:Promise<{ids?:string}>}){
 const params=await searchParams;const slugs=[...new Set((params.ids??"").split(",").map(x=>x.trim()).filter(x=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)))].slice(0,4);
 const supabase=await createClient();
 const {data:products,error}=slugs.length?await supabase.from("products").select("id,name,slug,summary,specifications,brand_id,category_id").in("slug",slugs).eq("status","active"):{data:[],error:null};
 const ordered=slugs.map(slug=>(products??[]).find(p=>p.slug===slug)).filter((p):p is NonNullable<typeof p>=>Boolean(p));
 const ids=ordered.map(p=>p.id);
 const [{data:variants},{data:images},{data:brands},{data:categories}]=ids.length?await Promise.all([
  supabase.from("product_variants").select("product_id,price_toman,stock_quantity").in("product_id",ids).eq("is_active",true),
  supabase.from("product_images").select("product_id,storage_path,is_primary,sort_order").in("product_id",ids).order("is_primary",{ascending:false}).order("sort_order"),
  supabase.from("brands").select("id,name"),
  supabase.from("categories").select("id,name")
 ]):[{data:[]},{data:[]},{data:[]},{data:[]}];
 const specMaps=ordered.map(p=>new Map(rows(p.specifications).map(s=>[s.group+"::"+s.label,s.value])));
 const specKeys=[...new Set(ordered.flatMap(p=>rows(p.specifications).map(s=>s.group+"::"+s.label)))];
 const labelFor=(key:string)=>{const [group,label]=key.split("::");return {group,label};};
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] text-neutral-900"><header className="border-b border-neutral-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><Link href="/" className="font-black">DRAGON STORE</Link><Link href="/products" className="flex items-center gap-2 text-sm text-neutral-500"><ArrowRight size={16}/> کاتالوگ</Link></div></header>
  <div className="mx-auto max-w-7xl px-5 py-10"><div className="flex items-center gap-3"><Scale className="text-red-700"/><div><p className="text-xs font-bold tracking-widest text-red-700">STORE / COMPARE</p><h1 className="mt-1 text-2xl font-black">مقایسه محصولات</h1></div></div>
  {error?<p className="mt-7 rounded-xl bg-red-50 p-5 text-sm text-red-700">دریافت اطلاعات محصولات ناموفق بود.</p>:!ordered.length?<div className="mt-7 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center"><PackageOpen className="mx-auto text-neutral-400" size={40}/><h2 className="mt-4 font-bold">هنوز محصولی برای مقایسه انتخاب نشده</h2><p className="mt-2 text-sm text-neutral-500">از کارت هر محصول گزینه «افزودن به مقایسه» را بزن؛ حداکثر چهار محصول قابل مقایسه است.</p><Link href="/products" className="mt-5 inline-block rounded-xl bg-neutral-950 px-5 py-3 text-sm text-white">انتخاب محصولات</Link></div>:<div className="mt-7 overflow-x-auto rounded-2xl border border-neutral-200 bg-white"><table className="min-w-[760px] w-full border-collapse text-sm"><thead><tr className="border-b border-neutral-200"><th className="w-44 bg-neutral-50 p-4 text-right">مشخصات</th>{ordered.map(p=>{const img=(images??[]).find(i=>i.product_id===p.id);const src=img?supabase.storage.from("product-images").getPublicUrl(img.storage_path).data.publicUrl:null;return <th key={p.id} className="min-w-52 p-4 align-top text-right"><Link href={"/products/"+p.slug} className="font-bold hover:text-red-700">{p.name}</Link><div className="mt-3 grid aspect-square max-h-40 place-items-center rounded-xl bg-neutral-50">{src?<Image src={src} alt={p.name} width={160} height={160} className="h-full w-full object-contain p-2"/>:<PackageOpen className="text-neutral-300"/>}</div><div className="mt-3 text-xs text-neutral-500">{(brands??[]).find(b=>b.id===p.brand_id)?.name??"برند ثبت نشده"}</div><div className="mt-1 text-xs text-neutral-500">{(categories??[]).find(c=>c.id===p.category_id)?.name??"دسته ثبت نشده"}</div></th>})}</tr></thead><tbody>
  <tr className="border-b border-neutral-100"><th className="bg-neutral-50 p-4 text-right">قیمت شروع</th>{ordered.map(p=>{const list=(variants??[]).filter(v=>v.product_id===p.id);const price=list.length?Math.min(...list.map(v=>Number(v.price_toman))):null;return <td key={p.id} className="p-4 font-bold">{price===null?"اعلام نشده":price.toLocaleString("fa-IR")+" تومان"}</td>})}</tr>
  <tr className="border-b border-neutral-100"><th className="bg-neutral-50 p-4 text-right">موجودی</th>{ordered.map(p=><td key={p.id} className="p-4">{(variants??[]).some(v=>v.product_id===p.id&&v.stock_quantity>0)?"موجود":"ناموجود"}</td>)}</tr>
  {specKeys.map(key=>{const {group,label}=labelFor(key);return <tr key={key} className="border-b border-neutral-100"><th className="bg-neutral-50 p-4 text-right"><span className="block text-xs text-neutral-400">{group}</span>{label}</th>{ordered.map((p,i)=><td key={p.id} className="p-4">{specMaps[i].get(key)??"—"}</td>)}</tr>})}
  </tbody></table></div>}
  <p className="mt-4 text-xs leading-6 text-neutral-500">مقایسه بر اساس اطلاعات و مشخصاتی انجام می‌شود که مدیر فروشگاه برای هر محصول ثبت کرده است. مشخصه خالی با خط تیره نمایش داده می‌شود.</p>
 </div></main>;
}
