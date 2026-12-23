"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import CatalogImage from "@/components/catalog-image";

type HeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  imageSrc: string | null;
  imageAlt: string;
};

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const total = slides.length;
  const slide = slides[active] ?? slides[0];

  useEffect(() => {
    if (total < 2 || hovered || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % total);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [total, hovered, reduceMotion]);

  if (!slide) return null;

  return (
    <section
      aria-label="پیشنهادهای ویژه فروشگاه"
      className="relative isolate overflow-hidden rounded-[26px] border border-[#0b4245] bg-gradient-to-l from-[#09272c] via-[#087f82] to-[#06191f] text-white shadow-[0_22px_55px_-35px_rgba(2,59,61,.8)]"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_25%,rgba(116,255,239,.23),transparent_38%),radial-gradient(ellipse_at_10%_100%,rgba(255,255,255,.08),transparent_34%)]" />
      <div className="pointer-events-none absolute -left-20 -top-28 size-72 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -left-10 -top-20 size-52 rounded-full border border-white/10" />

      <div className="absolute inset-x-0 top-0 z-30 h-1 overflow-hidden bg-white/10" aria-hidden="true">
        <div key={slide.id} className="hero-progress h-full w-full bg-gradient-to-l from-[#8afff3] to-[#12b8b2]" style={{ animationPlayState: hovered ? "paused" : "running" }} />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={slide.id}
          initial={reduceMotion ? false : { opacity: 0, x: 22 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: -18 }}
          transition={{ duration: reduceMotion ? 0 : 0.48, ease: "easeOut" }}
          className="relative z-10 grid min-h-[258px] grid-cols-[minmax(0,1.08fr)_minmax(112px,.92fr)] items-center gap-1 px-4 py-6 sm:min-h-[330px] sm:px-10 lg:px-14"
        >
          <div className="min-w-0 max-w-xl py-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#69e4dc]/30 bg-white/10 px-3 py-1.5 text-[9px] font-black tracking-[.16em] text-[#c6fffa] sm:text-[11px]">
              <span className="size-1.5 rounded-full bg-[#6cf2e7] shadow-[0_0_10px_#6cf2e7]" />
              {slide.eyebrow}
            </span>
            <h1 className="mt-3 line-clamp-3 text-[19px] font-black leading-[1.65] sm:mt-4 sm:text-4xl sm:leading-[1.55]">
              {slide.title}
            </h1>
            <p className="mt-2 line-clamp-3 max-w-md text-[10px] leading-6 text-white/80 sm:mt-3 sm:text-sm sm:leading-7">
              {slide.description}
            </p>
            <Link
              href={slide.href}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#071b20] px-4 py-2.5 text-[10px] font-black text-white shadow-lg ring-1 ring-white/15 transition hover:-translate-y-0.5 hover:bg-black sm:mt-5 sm:px-5 sm:text-xs"
            >
              مشاهده محصول <ArrowLeft size={14} />
            </Link>
          </div>

          <motion.div
            className="relative mx-auto h-[178px] w-full max-w-[300px] sm:h-[270px]"
            animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <CatalogImage
              src={slide.imageSrc}
              alt={slide.imageAlt}
              priority={active === 0}
              className="h-full w-full bg-transparent"
              imageClassName="p-0 drop-shadow-[0_24px_28px_rgba(0,0,0,.35)]"
            />
            <div className="pointer-events-none absolute bottom-2 left-1/2 h-3 w-2/3 -translate-x-1/2 rounded-full bg-black/25 blur-xl" />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {total > 1 && (
        <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center" aria-label="وضعیت اسلایدها">
          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/15 px-3 py-2 backdrop-blur-sm">
            {slides.map((item, index) => (
              <span
                key={item.id}
                aria-hidden="true"
                className={"h-1.5 rounded-full transition-all duration-500 " + (index === active ? "w-7 bg-[#83fff3]" : "w-1.5 bg-white/40")}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
