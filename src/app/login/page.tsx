"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setError("");
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { shouldCreateUser: true, emailRedirectTo: window.location.origin + "/auth/confirm" },
      });
      if (authError) throw authError;
      setMessage("اگر تنظیمات ایمیل Supabase کامل باشد، لینک ورود برای این نشانی ارسال می‌شود. صندوق ورودی و پوشه هرزنامه را بررسی کن.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "ارسال درخواست ورود ناموفق بود.");
    } finally { setBusy(false); }
  }

  return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7f7f5] px-5 py-12">
    <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-7 shadow-xl shadow-neutral-200/50 sm:p-9">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-red-700"><ArrowRight size={16}/> بازگشت به فروشگاه</Link>
      <div className="mt-9 grid size-12 place-items-center rounded-2xl bg-red-50 text-red-700"><ShieldCheck size={23}/></div>
      <h1 className="mt-5 text-2xl font-black">ورود به حساب کاربری</h1><p className="mt-2 text-sm leading-7 text-neutral-500">برای ورود امن، لینک یک‌بارمصرف به ایمیل شما ارسال می‌شود.</p>
      <form onSubmit={submit} className="mt-7 space-y-4"><label className="block text-sm font-semibold" htmlFor="email">آدرس ایمیل</label><div className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 focus-within:border-red-600"><Mail size={18} className="text-neutral-400"/><input id="email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" className="min-w-0 flex-1 bg-transparent py-3.5 text-left text-sm outline-none" dir="ltr"/></div><button disabled={busy} className="w-full rounded-xl bg-red-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "در حال ارسال..." : "ارسال لینک ورود"}</button></form>
      {message && <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-sm leading-7 text-green-800">{message}</p>}
      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-800">{error}</p>}
      <p className="mt-6 text-xs leading-6 text-neutral-400">ورود تا زمان پیکربندی متغیرهای محیطی و سرویس ایمیل Supabase فعال نخواهد شد.</p>
    </div>
  </main>;
}
