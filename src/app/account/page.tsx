import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";

export const metadata = { title: "حساب کاربری" };

export default async function AccountPage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7f7f5] px-5"><div className="max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center"><h1 className="text-xl font-black">حساب کاربری</h1><p className="mt-3 text-sm leading-7 text-neutral-500">برای فعال شدن حساب کاربری، اتصال Supabase هنوز باید پیکربندی شود.</p><Link href="/login" className="mt-5 inline-block rounded-xl bg-neutral-950 px-5 py-3 text-sm text-white">ورود</Link></div></main>;

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  async function signOut() {
    "use server";
    const client = await createClient();
    await client.auth.signOut();
    redirect("/");
  }

  return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] px-5 py-12"><div className="mx-auto max-w-3xl"><Link href="/" className="text-sm text-neutral-500 hover:text-red-700">DRAGON STORE ← بازگشت به فروشگاه</Link><section className="mt-8 rounded-3xl border border-neutral-200 bg-white p-7"><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-neutral-100"><UserRound/></span><div><h1 className="text-xl font-black">حساب کاربری</h1><p className="mt-1 text-xs text-neutral-500">اطلاعات نشست تأییدشده</p></div></div><div className="mt-7 rounded-xl bg-neutral-50 p-4 text-sm"><span className="text-neutral-500">ایمیل:</span> <b dir="ltr" className="mr-2">{user.email}</b></div><p className="mt-5 flex items-center gap-2 text-xs leading-6 text-neutral-500"><ShieldCheck size={16}/> اطلاعات سفارش و نشانی پس از ایجاد جداول و سیاست‌های دسترسی اضافه می‌شوند.</p><form action={signOut}><button className="mt-7 inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-4 py-3 text-sm hover:border-red-300 hover:text-red-700"><LogOut size={16}/> خروج از حساب</button></form></section></div></main>;
}
