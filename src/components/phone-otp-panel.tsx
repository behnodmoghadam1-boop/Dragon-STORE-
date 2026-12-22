"use client";

import {FormEvent,useState} from "react";
import {useRouter} from "next/navigation";
import {Phone,ShieldCheck,CheckCircle2,ArrowRight,RefreshCw} from "lucide-react";
import {createClient} from "@/lib/supabase/client";
import {normalizeIranPhone,toAsciiDigits} from "@/lib/customer-validation";

export default function PhoneOtpPanel({mode="sign-in",redirectTo="/account",initialPhone=""}:{
  mode?:"sign-in"|"link";
  redirectTo?:string;
  initialPhone?:string;
}) {
  const router=useRouter();
  const [phone,setPhone]=useState(initialPhone);
  const [code,setCode]=useState("");
  const [step,setStep]=useState<"phone"|"code">("phone");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [sent,setSent]=useState(false);
  const [done,setDone]=useState(false);

  async function requestCode(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized=normalizeIranPhone(phone);
    if(!normalized){setError("شماره موبایل معتبر نیست. نمونه: 09123456789");return;}
    setBusy(true);setError("");setDone(false);setSent(false);
    try {
      const auth=createClient().auth;
      const result=mode==="link"
        ? await auth.updateUser({phone:normalized})
        : await auth.signInWithOtp({phone:normalized,options:{shouldCreateUser:true}});
      if(result.error) throw result.error;
      setPhone(normalized);setStep("code");setSent(true);
    } catch(e) {
      const raw=e instanceof Error?e.message:"";
      if(/phone provider is not enabled|phone.*disabled|sms.*not configured|sms provider/i.test(raw))
        setError("ارسال پیامک هنوز برای فروشگاه فعال نشده است. اتصال سرویس پیامکی باید توسط مدیر نهایی شود.");
      else if(/rate.?limit|too many requests/i.test(raw))
        setError("درخواست کد بیش از حد تکرار شده است؛ کمی بعد دوباره تلاش کن.");
      else if(/already.*phone|phone.*already/i.test(raw))
        setError("این شماره قبلاً به حساب دیگری متصل شده است.");
      else setError("ارسال کد انجام نشد. شماره را بررسی کن یا کمی بعد دوباره تلاش کن.");
    } finally {setBusy(false);}
  }

  async function verifyCode(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized=normalizeIranPhone(phone);
    const token=toAsciiDigits(code).replace(/\D/g,"");
    if(!normalized||!/^\d{6}$/.test(token)){setError("کد باید دقیقاً ۶ رقم باشد.");return;}
    setBusy(true);setError("");
    try {
      const {error:verifyError}=await createClient().auth.verifyOtp({
        phone:normalized,token,type:mode==="link"?"phone_change":"sms"
      });
      if(verifyError) throw verifyError;
      setSent(false);
      if(mode==="sign-in") {
        router.replace(redirectTo.startsWith("/")&&!redirectTo.startsWith("//")?redirectTo:"/account");
      } else {
        setDone(true);
        router.refresh();
      }
    } catch {
      setError("کد واردشده معتبر نیست یا زمان آن تمام شده است. دوباره درخواست کد بده.");
    } finally {setBusy(false);}
  }

  return <section className="rounded-2xl border border-[#dce9e8] bg-white p-4 sm:p-5">
    <div className="flex items-center gap-2 text-[#078a8b]"><Phone size={18}/><h2 className="font-bold text-[#142327]">{mode==="link"?"تأیید شماره همراه":"ورود با شماره موبایل"}</h2></div>
    <p className="mt-2 text-xs leading-6 text-neutral-500">{mode==="link"?"برای تکمیل اطلاعات خرید، شماره همراه را به حساب متصل و با کد پیامکی تأیید کن.":"کد یک‌بارمصرف شش‌رقمی برای شماره همراهت ارسال می‌شود."}</p>
    {done?<p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-[#edfbf9] p-3 text-sm text-[#145b5a]"><CheckCircle2 size={17}/> شماره همراه با موفقیت به حساب متصل و تأیید شد.</p>:step==="phone"?<form onSubmit={requestCode} className="mt-4 space-y-3">
      <label className="block text-xs font-semibold text-neutral-600" htmlFor={mode+"-phone"}>شماره موبایل</label>
      <input id={mode+"-phone"} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="09123456789" className="w-full rounded-xl border border-[#dce6e5] px-4 py-3 text-left text-sm outline-none focus:border-[#079b9a]"/>
      <button disabled={busy} className="w-full rounded-xl bg-[#079b9a] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busy?"در حال ارسال...":"ارسال کد تأیید"}</button>
    </form>:<form onSubmit={verifyCode} className="mt-4 space-y-3">
      <p className="text-xs text-neutral-600" dir="ltr">{phone}</p>
      <label className="block text-xs font-semibold text-neutral-600" htmlFor={mode+"-otp"}>کد ۶ رقمی پیامک‌شده</label>
      <input id={mode+"-otp"} type="text" inputMode="numeric" autoComplete="one-time-code" dir="ltr" maxLength={6} required value={code} onChange={e=>setCode(toAsciiDigits(e.target.value).replace(/\D/g,"").slice(0,6))} placeholder="۱۲۳۴۵۶" className="w-full rounded-xl border border-[#dce6e5] px-4 py-3 text-center text-xl tracking-[.45em] outline-none focus:border-[#079b9a]"/>
      <button disabled={busy||code.length!==6} className="w-full rounded-xl bg-[#079b9a] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busy?"در حال بررسی...":mode==="link"?"تأیید و اتصال شماره":"تأیید کد و ورود"}</button>
      <button type="button" disabled={busy} onClick={()=>{setStep("phone");setCode("");setError("");}} className="inline-flex items-center gap-2 text-xs font-semibold text-[#078a8b]"><RefreshCw size={13}/> تغییر شماره یا ارسال دوباره کد</button>
    </form>}
    {!done&&sent&&step==="code"&&<p role="status" className="mt-3 flex items-center gap-2 rounded-xl bg-[#edfbf9] p-3 text-xs leading-6 text-[#145b5a]"><CheckCircle2 size={16}/> کد ارسال شد. پیامک‌های مسدود یا تبلیغاتی را نیز بررسی کن.</p>}
    {!done&&error&&<p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-xs leading-6 text-red-800">{error}</p>}
    {!done&&<p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-neutral-400"><ShieldCheck size={14} className="mt-0.5 shrink-0"/> کد تأیید فقط برای ساخت نشست امن استفاده می‌شود و در فرم‌های عمومی نمایش داده نمی‌شود.</p>}
  </section>;
}
