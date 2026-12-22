"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function HorizontalRail({
  children,
  label = "موارد بیشتر",
  className = "",
  autoPlay = false,
  intervalMs = 3600,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
  autoPlay?: boolean;
  intervalMs?: number;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const nextIndexRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const itemCount = Children.count(children);

  useEffect(() => {
    if (!autoPlay || paused || itemCount < 2) return;
    const timer = window.setInterval(() => {
      const rail = railRef.current;
      if (!rail) return;
      const items = Array.from(rail.children) as HTMLElement[];
      if (items.length < 2) return;
      const next = (nextIndexRef.current + 1) % items.length;
      nextIndexRef.current = next;
      items[next]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "start",
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlay, paused, itemCount, intervalMs]);

  const move = (direction: "left" | "right") => {
    const rail = railRef.current;
    if (!rail) return;
    const distance = Math.max(240, Math.round(rail.clientWidth * 0.72));
    rail.scrollBy({ left: direction === "left" ? -distance : distance, behavior: "smooth" });
    const items = Array.from(rail.children) as HTMLElement[];
    if (items.length) {
      nextIndexRef.current = Math.min(items.length - 1, Math.max(0, nextIndexRef.current + (direction === "left" ? 1 : -1)));
    }
  };

  return (
    <section
      className={className}
      aria-label={label}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        {autoPlay && itemCount > 1 ? (
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#078a8b]">
            <span className="size-1.5 animate-pulse rounded-full bg-[#12b8b2]" />
            حرکت خودکار
          </span>
        ) : <span />}
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => move("right")} aria-label="حرکت به راست" className="grid size-9 place-items-center rounded-full border border-[#dce8e7] bg-white text-[#31565a] shadow-sm transition hover:border-[#12b8b2] hover:bg-[#effbfa] hover:text-[#078a8b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078a8b]"><ChevronRight size={17}/></button>
          <button type="button" onClick={() => move("left")} aria-label="حرکت به چپ" className="grid size-9 place-items-center rounded-full border border-[#dce8e7] bg-white text-[#31565a] shadow-sm transition hover:border-[#12b8b2] hover:bg-[#effbfa] hover:text-[#078a8b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078a8b]"><ChevronLeft size={17}/></button>
        </div>
      </div>
      <div ref={railRef} dir="rtl" className="flex items-stretch gap-3 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory touch-pan-x">
        {children}
      </div>
    </section>
  );
}
