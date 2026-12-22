"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, ShieldCheck, ExternalLink, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
    ? value
    : "/account";
}

export default function LoginPage() {
  const [email, setEmail] = useState("behnodmoghadam1@gmail.com");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code === "invalid-link") setError("لینک ورود ناقص یا منقضی شده است. دوباره درخواست لینک بده.");
    if (code === "verification-failed") setError("تأیید ایمیل انجام نشد یا لینک قبلاً استفاده شده است. یک لینک تازه بگیر.");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setSent(false);
    setMessage("");
    setError("");

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const supabase = createClient();

      // Keep the callback on the same origin so the Supabase PKCE verifier cookie is available.
      const callback = new URL("/auth/confirm", window.location.origin);
      callback.searchParams.set("next", safeNext(new URLSearchParams(window.location.search).get("next")));

      const { error: authError } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: callback.toString(),
        },
      });

      if (authError) throw authError;
      setSent(true);
      setMessage("درخواست ارسال ایمیل با موفقیت ثبت شد. صندوق ورودی و پوشه Spam را برای ایمیلی از noreply@mail.app.supabase.io بررسی کن. برای ورود، روی لینک داخل همان ایمیل بزن؛ در این روش کد شش‌رقمی جداگانه وارد نمی‌شود.");
    } catch (e) {
      const raw = e instanceof Error ? e.message : "";
      if (/rate.?limit|too many requests/i.test(raw)) {
        setError("درخواست‌های زیادی در فاصله کوتاه ارسال شده است. کمی بعد دوباره تلاش کن.");
      } else if (/email address not authorized/i.test(raw)) {
        setError("سرویس ایمیل پیش‌فرض Supabase فقط نشانی‌های مجاز تیم را می‌پذیرد. برای ورود پایدار باید SMTP اختصاصی پیکربندی شود.");
      } else {
        setError(raw || "ارسال درخواست ورود ناموفق بود. تنظیمات ایمیل را بررسی کن.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main dir="rtl" className="grid min-h-[calc(100vh-150px)] place-items-center bg-[#f3f8f8] px-4 py-8 sm:px-5 sm:py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#dce9e8] bg-white p-6 shadow-[0_20px_60px_rgba(4,29,33,.08)] sm:p-9">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 transition hover:text-[#078a8b]"><ArrowRight size={16}/> بازگشت به فروشگاه</Link>
        <div className="mt-8 grid size-12 place-items-center rounded-2xl bg-[#e6fbf9] text-[#078a8b]"><ShieldCheck size={23}/></div>
        <p className="mt-5 text-[10px] font-black tracking-[.2em] text-[#078a8b]">DRAGON STORE / SECURE ACCESS</p>
        <h1 className="mt-2 text-2xl font-black text-[#10191d]">ورود به حساب کاربری</h1>
        <p className="mt-2 text-sm leading-7 text-neutral-500">برای ورود امن، لینک یک‌بارمصرف به ایمیل شما ارسال می‌شود.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold text-[#253238]" htmlFor="email">آدرس ایمیل</label>
          <div className="flex items-center gap-3 rounded-xl border border-[#dce6e5] px-4 transition focus-within:border-[#0da9a5] focus-within:ring-4 focus-within:ring-[#0da9a5]/10">
            <Mail size={18} className="text-[#829397]"/>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" className="min-w-0 flex-1 bg-transparent py-3.5 text-left text-sm text-[#162328] outline-none" dir="ltr"/>
          </div>
          <button disabled={busy} className="w-full rounded-xl bg-[#079b9a] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#087f82] disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? "در حال ارسال..." : sent ? "ارسال دوباره لینک ورود" : "ارسال لینک ورود"}
          </button>
        </form>

        {sent && <div role="status" className="mt-5 rounded-2xl border border-[#bfece8] bg-[#edfbf9] p-4 text-sm leading-7 text-[#145b5a]">
          <div className="mb-1 flex items-center gap-2 font-bold"><CheckCircle2 size={17}/> درخواست ثبت شد</div>
          {message}
          <p className="mt-2 text-xs text-[#347c79]">بعد از لمس لینک، برای پنل اونر مستقیماً به صفحه مدیریت برمی‌گردی.</p>
        </div>}
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-800">{error}</p>}

        <div className="mt-6 rounded-xl bg-[#f3f8f8] p-4 text-xs leading-6 text-[#66777b]">
          <b className="text-[#26383c]">نکته ورود:</b> این صفحه از روش Magic Link استفاده می‌کند؛ بنابراین مرحله وارد کردن کد ندارد. لینک ایمیل را باز کن تا ورود تأیید شود.
          <Link href="/owner" className="mt-2 inline-flex items-center gap-1 font-bold text-[#078a8b]">بازگشت به پنل مدیریت <ExternalLink size={12}/></Link>
        </div>
      </section>
    </main>
  );
}
