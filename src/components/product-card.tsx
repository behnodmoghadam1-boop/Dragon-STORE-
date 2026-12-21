import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CatalogImage from "@/components/catalog-image";

export default function ProductCard({product,src,fallbackSrc,price,priceLabel,stock,brandName}: {
  product:{id:string;name:string;slug:string;summary?:string|null};
  src?:string|null;
  fallbackSrc?:string|null;
  price?:number|null;
  priceLabel?:string;
  stock:number;
  brandName?:string|null;
}) {
  const status=stock>0?"موجود":price!==null&&price!==undefined?"ناموجود":"در حال تکمیل";
  return (
    <article className="group min-w-0 overflow-hidden rounded-2xl border border-[#e9e9e9] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#e2a8b8] hover:shadow-[0_12px_30px_rgba(0,0,0,.07)]">
      <Link href={"/products/"+product.slug} className="block">
        <div className="relative">
          <CatalogImage src={src} fallbackSrc={fallbackSrc} alt={product.name} className="aspect-[4/3] sm:aspect-square" imageClassName="p-3 sm:p-4 transition-transform duration-300 group-hover:scale-[1.035]"/>
          <span className={"absolute right-2 top-2 rounded-full px-2 py-1 text-[9px] font-bold "+(stock>0?"bg-emerald-50 text-emerald-700":price!==null&&price!==undefined?"bg-neutral-100 text-neutral-600":"bg-amber-50 text-amber-800")}>{status}</span>
        </div>
        <div className="px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4">
          {brandName && <p className="mb-1 text-[9px] font-semibold text-[#bd1749] sm:text-[10px]">{brandName}</p>}
          <h3 className="line-clamp-2 min-h-[40px] text-[11px] font-extrabold leading-5 text-[#252a31] sm:text-xs">{product.name}</h3>
          {product.summary && <p className="mt-1 hidden line-clamp-2 text-[10px] leading-5 text-[#858c96] sm:block">{product.summary}</p>}
          <div className="mt-3 border-t border-[#f0f0f0] pt-2.5">
            {price!==null&&price!==undefined ? <>
              <span className="block text-[9px] text-[#9a9fa6]">{priceLabel || "قیمت فروش"}</span>
              <b className="mt-1 block text-[12px] font-black tabular-nums text-[#262a30] sm:text-sm">{price.toLocaleString("fa-IR")} <small className="text-[9px] font-normal text-[#777]">تومان</small></b>
            </> : <span className="text-[10px] font-semibold text-[#987049]">قیمت پس از تأیید فروشگاه</span>}
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[#bd1749]">مشاهده مشخصات <ArrowLeft size={13}/></span>
        </div>
      </Link>
    </article>
  );
}
