"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Scale } from "lucide-react";

const STORAGE_KEY = "dragon-store-compare";

export default function CompareButton({
  slug,
  appearance = "default",
}: {
  slug: string;
  appearance?: "default" | "hero";
}) {
  const [selected, setSelected] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const isHero = appearance === "hero";

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
      setSelected(Array.isArray(saved) && saved.includes(slug));
    } catch {
      setSelected(false);
    }
  }, [slug]);

  function toggle() {
    let current: string[] = [];
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) current = saved.filter((value): value is string => typeof value === "string");
    } catch {
      current = [];
    }
    const next = current.includes(slug)
      ? current.filter((value) => value !== slug)
      : current.length < 4
        ? [...current, slug]
        : current;

    if (current.length >= 4 && !current.includes(slug)) {
      setMessage("حداکثر ۴ محصول را می‌توان مقایسه کرد.");
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setMessage("ذخیره مقایسه در این مرورگر در دسترس نیست.");
      return;
    }
    setSelected(next.includes(slug));
    setMessage("");
    router.push(next.length ? "/compare?ids=" + encodeURIComponent(next.join(",")) : "/compare");
  }

  const buttonClass = isHero
    ? "inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#a5fff6] bg-[#e8fffc] px-4 py-2.5 text-xs font-black text-[#073b40] shadow-[0_8px_22px_-12px_rgba(87,255,239,.8)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg " + (selected ? "ring-2 ring-[#6df1e7] ring-offset-2 ring-offset-[#10282c]" : "")
    : "inline-flex min-h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:border-[#9ce5df] hover:bg-[#effbfa] hover:text-[#078a8b]";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={toggle} aria-pressed={selected} className={buttonClass}>
        <Scale size={15}/>
        {selected ? "حذف از مقایسه" : "افزودن به مقایسه"}
      </button>
      {selected && (
        <Link href="/compare" className={"inline-flex items-center gap-1 text-xs font-bold " + (isHero ? "text-[#b8fff8]" : "text-[#078a8b]")}>
          مقایسه‌ها <ArrowLeft size={13}/>
        </Link>
      )}
      {message && <span role="status" className={"basis-full text-[11px] " + (isHero ? "text-[#b8fff8]" : "text-[#078a8b]")}>{message}</span>}
    </div>
  );
}
