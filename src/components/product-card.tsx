import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CatalogImage from "@/components/catalog-image";

export default function ProductCard({product,src,fallbackSrc,price,priceLabel,stock,brandName,discountPercent=0,originalPrice}: {
  product:{id:string;name:string;slug:string;summary?:string|null};
  src?:string|null;
  fallbackSrc?:string|null;
  price?:number|null;
  priceLabel?:string;
  stock:number;
  brandName?:string|null;
  discountPercent?:number;
  originalPrice?:number|null;
}) {
  const referenceOnly=priceLabel==="قیمت مرجع بازار";
  const status=stock>0&&!referenceOnly?"قابل سفارش":stock>0?"قیمت مرجع":price!==null&&price!==undefined?"ناموجود":"در حال تکمیل";
  const statusClass=stock>0&&!referenceOnly?"bg-emerald-50 text-emerald-700":stock>0?"bg-amber-50 text-amber-800":price!==null&&price!==undefined?"bg-rose-50 text-rose-700":"bg-amber-50 text-amber-800";
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e3eceb] bg-white shadow-[0_5px_20px_-17px_rgba(15,66,68,.4)] transition duration-300 hover:-translate-y-1 hover:border-[#9ce5df] hover:shadow-[0_18px_36px_-23px_rgba(7,138,139,.32)]">
      <Link href={"/products/"+product.slug} className="flex h-full flex-col">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#eef7f6] via-[#f9fbfb] to-[#edf5f4]">
          <CatalogImage src={src} fallbackSrc={fallbackSrc} alt={product.name} className="aspect-[4/3] w-full sm:aspect-[5/4]" imageClassName="p-3 sm:p-4 transition-transform duration-500 group-hover:scale-[1.06]"/>
          <span className={"absolute right-2.5 top-2.5 rounded-full px-2.5 py-1 text-[9px] font-black shadow-sm "+statusClass}>{status}</span>
          {discountPercent>0&&<span className="absolute left-2.5 top-2.5 rounded-full bg-[#e3314d] px-2.5 py-1 text-[9px] font-black text-white shadow-sm">{discountPercent.toLocaleString("fa-IR")}٪ تخفیف</span>}
        </div>
        <div className="flex flex-1 flex-col px-3 pb-3.5 pt-3 sm:px-4 sm:pb-4">
          {brandName && <p className="mb-1 text-[9px] font-bold text-[#078a8b] sm:text-[10px]">{brandName}</p>}
          <h3 className="line-clamp-2 min-h-[42px] text-[11px] font-black leading-5 text-[#24363a] sm:text-sm">{product.name}</h3>
          {product.summary && <p className="mt-1 hidden min-h-[36px] line-clamp-2 text-[10px] leading-[18px] text-[#879397] sm:block">{product.summary}</p>}
          <div className="mt-auto pt-3">
            <div className="rounded-xl border border-[#e3eeee] bg-gradient-to-l from-[#f2faf9] to-[#fbfdfd] px-3 py-2.5">
              <span className="block text-[9px] font-semibold text-[#829295]">{price!==null&&price!==undefined?priceLabel||"قیمت فروش":"قیمت"}</span>
              {price!==null&&price!==undefined
                ? <><b className="mt-1 block text-[13px] font-black tabular-nums text-[#17383c] sm:text-[15px]">{price.toLocaleString("fa-IR")} <small className="text-[9px] font-semibold text-[#718286]">تومان</small></b>{discountPercent>0&&originalPrice!==null&&originalPrice!==undefined&&<span className="mt-1 block text-[10px] text-slate-400 line-through">{originalPrice.toLocaleString("fa-IR")} تومان</span>}</>
                : <span className="mt-1 block text-[10px] font-bold text-[#987049]">قیمت پس از تأیید فروشگاه</span>}
            </div>
            <span className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#e9f8f6] px-3 py-2.5 text-[10px] font-black text-[#087f82] transition group-hover:bg-[#d8f4f1]">
              مشاهده مشخصات <span className="grid size-6 place-items-center rounded-full bg-white"><ArrowLeft size={13}/></span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
