"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

export default function CatalogImage({ src, fallbackSrc, alt, className = "", imageClassName = "", priority = false }: {
  src?: string | null;
  fallbackSrc?: string | null;
  alt: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [usingFallback, setUsingFallback] = useState(!src && Boolean(fallbackSrc));
  const activeSrc = usingFallback ? fallbackSrc : src;
  const usable = Boolean(activeSrc) && !failed;

  return (
    <div className={"relative grid min-h-0 min-w-0 place-items-center overflow-hidden bg-[#f7f7f7] " + className}>
      {usable ? (
        <Image
          src={activeSrc as string}
          alt={alt}
          fill
          sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 260px"
          unoptimized
          priority={priority}
          onError={() => {
            if (!usingFallback && fallbackSrc && fallbackSrc !== src) setUsingFallback(true);
            else setFailed(true);
          }}
          className={"object-contain p-3 " + imageClassName}
        />
      ) : (
        <div className="flex h-full min-h-0 w-full flex-col items-center justify-center gap-2 px-3 text-center text-[#9aa0a8]">
          <span className="grid size-10 place-items-center rounded-full bg-white text-[#aeb4bc]"><ImageOff size={19}/></span>
          <span className="max-w-[13rem] text-[10px] leading-5">تصویر رسمی این مدل هنوز در دسترس نیست</span>
        </div>
      )}
    </div>
  );
}
