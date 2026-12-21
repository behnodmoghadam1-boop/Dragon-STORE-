"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid2X2, ShoppingBag, UserRound } from "lucide-react";

const items = [
  { href: "/", label: "خانه", Icon: Home, match: (p: string) => p === "/" },
  { href: "/products", label: "فروشگاه", Icon: Grid2X2, match: (p: string) => p.startsWith("/products") || p.startsWith("/category") },
  { href: "/cart", label: "سبد خرید", Icon: ShoppingBag, match: (p: string) => p.startsWith("/cart") },
  { href: "/account", label: "حساب من", Icon: UserRound, match: (p: string) => p.startsWith("/account") || p.startsWith("/login") },
];

export default function MobileDock() {
  const pathname = usePathname();
  return (
    <nav aria-label="دسترسی سریع" className="fixed inset-x-0 bottom-0 z-[60] border-t border-[#e9e9e9] bg-white/95 px-2 pt-2 shadow-[0_-8px_24px_rgba(20,25,32,.08)] backdrop-blur-md md:hidden" style={{paddingBottom:"max(env(safe-area-inset-bottom), 8px)"}}>
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {items.map(({href,label,Icon,match})=>{
          const active=match(pathname);
          return <Link key={href} href={href} aria-current={active?"page":undefined} className={"flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition "+(active?"bg-[#fff0f3] text-[#c5164c]":"text-[#727983] hover:bg-neutral-50")}>
            <Icon size={18} strokeWidth={active?2.4:1.8}/>
            <span>{label}</span>
          </Link>;
        })}
      </div>
    </nav>
  );
}
