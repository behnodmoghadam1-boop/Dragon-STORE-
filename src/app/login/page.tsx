"use client";

import {FormEvent,useEffect,useState} from "react";
import Link from "next/link";
import {ArrowRight,Mail,ShieldCheck,CheckCircle2,Smartphone} from "lucide-react";
import {createClient} from "@/lib/supabase/client";
import PhoneOtpPanel from "@/components/phone-otp-panel";

function safeNext(value:string|null) {
  return value&&value.startsWith("/")&&!value.startsWith("//")&&!value.includes("\\")?value:"/account";
}

export default function LoginPage() {
  const [method,setMethod]=useState<"email"|"phone">("phone");
  const [next,setNext]=useState("/account");
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");
  const [message,setMessage]=useState("");

  useEffect(()=>{
    const requestedNext=safeNext(new URLSearchParams(window.location.search).get("next"));
    setNext(requestedNext);
    if(requestedNext.startsWith("/owner")) setMethod("email");
    const code=new URLSearchParams(window.location.search).get("error");
    if(code==="invalid-link")setError("لینک ورود ناقص یا منقضی شده است. دوباره درخواست لینک بده.");
    if(code==="verification-failed")setError("تأیید ایمیل انجام نشد یا لینک قبلاً استفاده شده است. یک لینک تازه بگیر.");
  },[]);

  async function sendEmailLink(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setSent(false);setError("");setMessage("");
    try {
      const next=safeNext(new URLSearchParams(window.location.search).get("next"));
      const callback=new URL("/auth/confirm",window.location.origin);
      callback.searchParams.set("next",next);
      const {error:authError}=await createClient().auth.signInWithOtp({
        email:email.trim().toLowerCase(),
        options:{shouldCreateUser:true,emailRedirectTo:callback.toString()}
      });
      if(authError)throw authError;
      setSent(true);
      setMessage("درخواست ورود ثبت شد. ایمیل را باز کن و روی لینک یک‌بارمصرف بزن تا وارد حساب شوی.");
    } catch(e) {
      const raw=e instanceof Error?e.message:"";
      if(/rate.?limit|too many requests/i.test(raw))setError("درخواست‌های زیادی ارسال شده؛ کمی بعد دوباره تلاش کن.");
      else if(/email address not authorized/i.test(raw))setError("ارسال ایمیل برای این نشانی هنوز از سمت سرویس ایمیل مجاز نشده است.");
      else setError("ارسال لینک ورود انجام نشد. نشانی ایمیل را بررسی کن یا بعداً دوباره تلاش کن.");
    } finally {setBusy(false);}
  }

  return <main dir="rtl" className="grid min-h-[calc(100vh-150px)] place-items-center bg-[#f3f8f8] px-4 py-8 sm:px-5 sm:py-12">
    <section className="w-full max-w-md rounded-3xl border border-[#dce9e8] bg-white p-6 shadow-[0_20px_60px_rgba(4,29,33,.08)] sm:p-9">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 transition hover:text-[#078a8b]"><ArrowRight size={16}/> بازگشت به فروشگاه</Link>
      <div className="mt-7 grid size-12 place-items-center rounded-2xl bg-[#e6fbf9] text-[#078a8b]"><ShieldCheck size={23}/></div>
      <p className="mt-5 text-[10px] font-black tracking-[.2em] text-[#078a8b]">DRAGON STORE / SECURE ACCESS</p>
      <h1 className="mt-2 text-2xl font-black text-[#10191d]">ورود یا ساخت حساب</h1>
      <p className="mt-2 text-sm leading-7 text-neutral-500">روش ورودت را انتخاب کن. شماره موبایل با کد پیامکی تأیید می‌شود.</p>
      <p className="mt-3 rounded-xl border border-[#dce9e8] bg-[#f7fbfb] p-3 text-xs leading-6 text-neutral-600">اگر قبلاً با ایمیل حساب ساخته‌ای، ابتدا با همان ایمیل وارد شو و از بخش حساب کاربری شماره را به همان حساب متصل کن. ورود با شماره‌ای که هنوز به حساب قبلی متصل نشده ممکن است حساب جداگانه بسازد.</p>

      <div role="tablist" aria-label="روش ورود" className="mt-6 grid grid-cols-2 rounded-xl bg-[#edf4f4] p-1">
        <button type="button" role="tab" aria-selected={method==="phone"} onClick={()=>{setMethod("phone");setError("");setSent(false);}} className={"inline-flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold transition "+(method==="phone"?"bg-[#10191d] text-white shadow-sm":"text-neutral-600")}><Smartphone size={16}/> شماره موبایل</button>
        <button type="button" role="tab" aria-selected={method==="email"} onClick={()=>{setMethod("email");setError("");setSent(false);}} className={"inline-flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold transition "+(method==="email"?"bg-[#10191d] text-white shadow-sm":"text-neutral-600")}><Mail size={16}/> ایمیل</button>
      </div>

      {method==="phone" ? <div className="mt-5"><PhoneOtpPanel mode="sign-in" redirectTo={next}/></div> :
      <form onSubmit={sendEmailLink} className="mt-5 space-y-4">
        <label htmlFor="email" className="block text-sm font-semibold text-[#253238]">آدرس ایمیل</label>
        <div className="flex items-center gap-3 rounded-xl border border-[#dce6e5] px-4 transition focus-within:border-[#0da9a5] focus-within:ring-4 focus-within:ring-[#0da9a5]/10"><Mail size={18} className="text-[#829397]"/><input id="email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" className="min-w-0 flex-1 bg-transparent py-3.5 text-left text-sm text-[#162328] outline-none" dir="ltr"/></div>
        <button disabled={busy} className="w-full rounded-xl bg-[#079b9a] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#087f82] disabled:cursor-not-allowed disabled:opacity-50">{busy?"در حال ارسال...":"ارسال لینک ورود به ایمیل"}</button>
        {sent&&<p role="status" className="flex items-start gap-2 rounded-xl border border-[#bfece8] bg-[#edfbf9] p-4 text-sm leading-7 text-[#145b5a]"><CheckCircle2 size={17} className="mt-1 shrink-0"/>{message}</p>}
        {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-800">{error}</p>}
      </form>}
      <p className="mt-6 rounded-xl bg-[#f3f8f8] p-4 text-xs leading-6 text-[#66777b]">برای خرید، لازم است شماره همراه تأییدشده و اطلاعات هویتی و نشانی تحویل را تکمیل کنی.</p>
    </section>
  </main>;
}
