import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard, Boxes, Warehouse, FolderTree, Tags, ClipboardList,
  MessageSquare, Truck, CreditCard, ShieldCheck, Store, LockKeyhole
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const staffRoles = ["owner","admin","product_manager","order_manager","support_agent"] as const;
const roleLabels: Record<string,string> = {
  owner: "مالک اصلی",
  admin: "مدیر کل",
  product_manager: "مدیر محصولات",
  order_manager: "مدیر سفارش‌ها",
  support_agent: "کارشناس پشتیبانی",
};

export default async function OwnerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=%2Fowner");
  const { data: profile } = await supabase.from("profiles").select("role,full_name").eq("id", user.id).maybeSingle();

  if (!profile || !staffRoles.includes(profile.role as (typeof staffRoles)[number])) {
    return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f2f7f7] p-5">
      <section className="max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl shadow-slate-900/5">
        <ShieldCheck className="mx-auto text-[#079b9a]" size={38}/>
        <h1 className="mt-4 text-xl font-black text-[#172326]">دسترسی مجاز نیست</h1>
        <p className="mt-2 text-sm leading-7 text-slate-500">این ناحیه فقط برای اعضای مجاز تیم مدیریت فروشگاه است.</p>
        <Link href="/" className="mt-5 inline-flex rounded-xl bg-[#0b1418] px-5 py-3 text-sm font-bold text-white">بازگشت به فروشگاه</Link>
      </section>
    </main>;
  }

  const role = profile.role;
  const allItems = [
    { href:"/owner", label:"داشبورد", Icon:LayoutDashboard, roles:["owner","admin"] },
    { href:"/owner/products", label:"محصولات", Icon:Boxes, roles:["owner","admin","product_manager"] },
    { href:"/owner/inventory", label:"موجودی انبار", Icon:Warehouse, roles:["owner","admin","product_manager","order_manager"] },
    { href:"/owner/categories", label:"دسته‌بندی‌ها", Icon:FolderTree, roles:["owner","admin","product_manager"] },
    { href:"/owner/brands", label:"برندها", Icon:Tags, roles:["owner","admin","product_manager"] },
    { href:"/owner/orders", label:"سفارش‌ها", Icon:ClipboardList, roles:["owner","admin","order_manager"] },
    { href:"/owner/support", label:"پشتیبانی", Icon:MessageSquare, roles:["owner","admin","support_agent"] },
    { href:"/owner/settings/shipping", label:"ارسال", Icon:Truck, roles:["owner","admin"] },
    { href:"/owner/settings/payment", label:"درگاه پرداخت", Icon:CreditCard, roles:["owner","admin"] },
    { href:"/owner/vault", label:"DRAGON VAULT", Icon:LockKeyhole, roles:["owner"] },
  ];
  const items = allItems.filter((item) => item.roles.includes(role));

  return <div dir="rtl" className="min-h-screen bg-[#f2f7f7] text-[#172326]">
    <aside className="fixed inset-y-0 right-0 z-40 hidden w-64 flex-col border-l border-white/10 bg-[#0b1418] px-4 py-6 text-white lg:flex">
      <Link href="/owner" className="flex items-center gap-3 rounded-2xl px-3 py-2">
        <span className="grid size-11 place-items-center rounded-2xl border border-[#26d7cc]/30 bg-[#0c2428] text-[#69e9e1]"><Store size={21}/></span>
        <span><b className="block text-sm font-black tracking-[.13em]">DRAGON STORE</b><small className="mt-1 block text-[9px] font-bold tracking-[.2em] text-[#70dcd5]">OWNER CONSOLE</small></span>
      </Link>
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[.04] p-3">
        <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-xl bg-[#12383b] text-[#78eee6]"><ShieldCheck size={16}/></span><div className="min-w-0"><b className="block truncate text-xs">{profile.full_name || user.email || "مدیر"}</b><small className="text-[10px] text-white/50">{roleLabels[role] ?? role}</small></div></div>
      </div>
      <p className="mb-3 mt-8 px-3 text-[9px] font-black tracking-[.2em] text-white/35">مدیریت فروشگاه</p>
      <nav className="flex-1 space-y-1">
        {items.map(({href,label,Icon})=><Link key={href} href={href} className={"flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold transition-colors hover:bg-white/[.08] hover:text-[#83f2ea] "+(href==="/owner/vault"?"border border-[#24bdb5]/20 bg-[#0f2d31] text-[#91f5ed]":"text-white/70")}>
          <Icon size={17}/><span>{label}</span>{href==="/owner/vault"&&<span className="mr-auto rounded-full bg-[#14aaa3]/15 px-2 py-1 text-[8px] text-[#8af0e8]">PRIVATE</span>}
        </Link>)}
      </nav>
      <Link href="/" className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-3 text-xs font-semibold text-white/60 transition hover:border-[#21bdb5]/40 hover:text-white"><Store size={15}/> مشاهده فروشگاه</Link>
      <p className="mt-4 text-center text-[9px] text-white/25">DRAGON STORE · SECURE STAFF AREA</p>
    </aside>

    <div className="min-h-screen lg:pr-64">
      <header className="sticky top-0 z-30 border-b border-[#dce8e7] bg-white/95 shadow-[0_3px_18px_rgba(11,35,38,.04)] backdrop-blur-md">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 lg:hidden"><span className="grid size-9 place-items-center rounded-xl bg-[#0b1418] text-[#73e8df]"><Store size={17}/></span><b className="text-xs font-black tracking-wider">DRAGON OWNER</b></div>
          <div className="hidden text-xs font-bold text-slate-500 lg:block">مرکز مدیریت فروشگاه <span className="mx-2 text-slate-300">/</span><span className="text-[#078a8b]">{roleLabels[role] ?? role}</span></div>
          <div className="mr-auto flex items-center gap-2 text-[10px] text-slate-500"><span className="size-2 rounded-full bg-emerald-500"/><span>اتصال مدیریتی فعال</span></div>
          <Link href="/" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 transition hover:border-[#12b8b2] hover:text-[#078a8b]">فروشگاه</Link>
        </div>
        <nav aria-label="ناوبری پنل مدیریت" className="flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden">
          {items.map(({href,label,Icon})=><Link key={href} href={href} className={"inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-[10px] font-bold "+(href==="/owner/vault"?"border-[#0d7775] bg-[#0b2428] text-[#8bf0e8]":"border-slate-200 bg-white text-slate-600")}>
            <Icon size={13}/>{label}
          </Link>)}
        </nav>
      </header>
      {children}
    </div>
  </div>;
}
