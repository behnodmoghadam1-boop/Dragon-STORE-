"use client";

import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function HorizontalRail({ children, label = "موارد بیشتر", className = "" }: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const move = (direction: "left" | "right") => {
    const rail = railRef.current;
    if (!rail) return;
    const distance = Math.max(240, Math.round(rail.clientWidth * 0.72));
    rail.scrollBy({ left: direction === "left" ? -distance : distance, behavior: "smooth" });
  };

  return (
    <section className={className} aria-label={label}>
      <div className="mb-2 flex items-center justify-end gap-2">
        <button type="button" onClick={() => move("right")} aria-label="حرکت به راست" className="grid size-8 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition hover:border-[#c5164c] hover:text-[#c5164c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5164c]"><ChevronRight size={17}/></button>
        <button type="button" onClick={() => move("left")} aria-label="حرکت به چپ" className="grid size-8 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition hover:border-[#c5164c] hover:text-[#c5164c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5164c]"><ChevronLeft size={17}/></button>
      </div>
      <div ref={railRef} dir="rtl" className="flex items-stretch gap-3 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory touch-pan-x">
        {children}
      </div>
    </section>
  );
}
