import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {LogOut,ShieldCheck,UserRound,MapPin,MessageSquare,Package,Heart} from "lucide-react";
export const dynamic="force-dynamic";
export const metadata={title:"حساب کاربری"};
export default async function AccountPage(){
 const supabase=await createClient();const {data:{user},error}=await supabase.auth.getUser();if(error||!user)redirect("/login");
 const [{count:orderCount},{count:addressCount},{count:ticketCount},{count:wishlistCount}]=await Promise.all([
  supabase.from("orders").select("id",{count:"exact",head:true}).eq("user_id",user.id),
  supabase.from("addresses").select("id",{count:"exact",head:true}).eq("user_id",user.id),
  supabase.from("support_tickets").select("id",{count:"exact",head:true}).eq("user_id",user.id),
  supabase.from("wishlists").select("id",{count:"exact",head:true}).eq("user_id",user.id)
 ]);
 async function signOut(){"use server";const client=await createClient();await client.auth.signOut();redirect("/");}
 return <main dir="rtl" className="min-h-screen bg-[#f7f7f5] px-5 py-12"><div className="mx-auto max-w-3xl"><Link href="/" className="text-sm text-neutral-500 hover:text-red-700">DRAGON STORE ← بازگشت به فروشگاه</Link><section className="mt-8 rounded-3xl border border-neutral-200 bg-white p-7"><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-neutral-100"><UserRound/></span><div><h1 className="text-xl font-black">حساب کاربری</h1><p className="mt-1 text-xs text-neutral-500">اطلاعات نشست تأییدشده</p></div></div><div className="mt-7 rounded-xl bg-neutral-50 p-4 text-sm"><span className="text-neutral-500">ایمیل:</span> <b dir="ltr" className="mr-2">{user.email}</b></div>
  <div className="mt-6 grid gap-3 sm:grid-cols-3"><Link href="/account/orders" className="rounded-xl border border-neutral-200 p-4 hover:border-red-300"><Package className="text-red-700"/><b className="mt-3 block text-sm">سفارش‌های من</b><span className="mt-1 block text-xs text-neutral-500">{orderCount??0} سفارش</span></Link><Link href="/account/addresses" className="rounded-xl border border-neutral-200 p-4 hover:border-red-300"><MapPin className="text-red-700"/><b className="mt-3 block text-sm">نشانی‌ها</b><span className="mt-1 block text-xs text-neutral-500">{addressCount??0} نشانی</span></Link><Link href="/account/support" className="rounded-xl border border-neutral-200 p-4 hover:border-red-300"><MessageSquare className="text-red-700"/><b className="mt-3 block text-sm">پشتیبانی</b><span className="mt-1 block text-xs text-neutral-500">{ticketCount??0} درخواست</span></Link><Link href="/account/wishlist" className="rounded-xl border border-neutral-200 p-4 hover:border-red-300"><Heart className="text-red-700"/><b className="mt-3 block text-sm">علاقه‌مندی‌ها</b><span className="mt-1 block text-xs text-neutral-500">{wishlistCount??0} کالا</span></Link></div>
  <p className="mt-6 flex items-center gap-2 text-xs leading-6 text-neutral-500"><ShieldCheck size={16}/> اطلاعات نشانی، سفارش و پشتیبانی فقط بر اساس نشست کاربر و سیاست‌های دسترسی Supabase خوانده می‌شوند.</p><form action={signOut}><button className="mt-7 inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-4 py-3 text-sm hover:border-red-300 hover:text-red-700"><LogOut size={16}/> خروج از حساب</button></form></section></div></main>;
}
