"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { LockKeyhole, Smartphone, ShieldCheck } from "lucide-react";

type Mode = "idle" | "enroll" | "verify";

export default function OwnerVaultMfaGate({ hasVerifiedFactor }: { hasVerifiedFactor: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("idle");
  const [factorId, setFactorId] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [manualSecret, setManualSecret] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function begin() {
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
      if (factorsError) throw factorsError;
      const verified = factors.totp.find((factor) => factor.status === "verified");
      let selectedId = verified?.id ?? "";

      if (selectedId) {
        setMode("verify");
      } else {
        const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: "DRAGON VAULT",
        });
        if (enrollError) throw enrollError;
        selectedId = enrolled.id;
        setQrCode(enrolled.totp.qr_code);
        setManualSecret(enrolled.totp.secret);
        setMode("enroll");
      }

      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: selectedId });
      if (challengeError) throw challengeError;
      setFactorId(selectedId);
      setChallengeId(challenge.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "راه‌اندازی تأیید دومرحله‌ای انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (!factorId || !challengeId || !/^\d{6,8}$/.test(code.trim())) {
      setError("کد ۶ تا ۸ رقمی برنامه Authenticator را وارد کن.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code: code.trim(),
      });
      if (verifyError) throw verifyError;
      setQrCode("");
      setManualSecret("");
      setCode("");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "کد تأیید نشد؛ ساعت دستگاه و کد را بررسی کن.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="mx-auto mt-8 max-w-2xl overflow-hidden rounded-3xl border border-[#d5e7e5] bg-white shadow-xl shadow-slate-900/5">
    <div className="bg-gradient-to-l from-[#0a1a1e] via-[#0c383d] to-[#075f62] p-6 text-white sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#91f6ed]"><ShieldCheck size={24}/></span>
      <p className="mt-5 text-[10px] font-black tracking-[.2em] text-[#98f6ec]">DRAGON VAULT / MFA REQUIRED</p>
      <h2 className="mt-2 text-xl font-black sm:text-2xl">تأیید هویت دومرحله‌ای</h2>
      <p className="mt-2 text-sm leading-7 text-white/75">برای ورود به Vault باید حساب مالک با برنامهٔ Authenticator به سطح امنیتی دوم (AAL2) برسد. کد یک‌بارمصرف فقط در همین مرحله بررسی می‌شود.</p>
    </div>
    <div className="p-6 sm:p-8">
      <div className="flex items-start gap-3 rounded-2xl border border-[#dcecea] bg-[#f3faf9] p-4 text-xs leading-6 text-[#446164]">
        <Smartphone className="mt-0.5 shrink-0 text-[#078a8b]" size={19}/>
        <p>یک برنامه TOTP مانند Aegis، 2FAS یا Google Authenticator لازم است. عبارت بازیابی یا QR را با هیچ‌کس به اشتراک نگذار.</p>
      </div>
      {mode === "idle" && <button type="button" disabled={busy} onClick={begin} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0b2428] px-5 py-3 text-sm font-black text-white transition hover:bg-[#0e5558] disabled:opacity-50">
        <LockKeyhole size={17}/>{busy ? "در حال آماده‌سازی..." : hasVerifiedFactor ? "ارسال چالش به Authenticator" : "راه‌اندازی Authenticator"}
      </button>}
      {mode === "enroll" && <div className="mt-5 rounded-2xl border border-slate-200 p-4">
        <h3 className="font-bold">۱. اسکن کد در برنامه Authenticator</h3>
        {qrCode && <div className="mx-auto mt-4 grid max-w-[260px] place-items-center rounded-2xl border bg-white p-4"><Image src={qrCode} alt="کد QR فعال‌سازی DRAGON VAULT" width={220} height={220} unoptimized className="h-auto w-full"/></div>}
        {manualSecret && <div className="mt-4"><p className="text-xs text-slate-500">در صورت ناموفق‌بودن اسکن، کلید دستی را داخل برنامه وارد کن:</p><code dir="ltr" className="mt-2 block break-all rounded-lg bg-slate-100 p-3 text-center text-xs font-bold">{manualSecret}</code></div>}
      </div>}
      {(mode === "enroll" || mode === "verify") && <div className="mt-5">
        <label className="grid gap-2 text-sm font-bold">۲. کد برنامه را وارد کن
          <input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g,"").slice(0,8))} inputMode="numeric" autoComplete="one-time-code" dir="ltr" placeholder="000000" className="h-14 rounded-xl border border-slate-300 px-4 text-center text-xl font-black tracking-[.35em] outline-none focus:border-[#078a8b]"/>
        </label>
        <button type="button" disabled={busy || code.trim().length < 6} onClick={verify} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-black text-white transition hover:bg-[#087f82] disabled:opacity-50">
          <ShieldCheck size={17}/>{busy ? "در حال بررسی..." : "تأیید و ادامه"}
        </button>
      </div>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-6 text-red-800">{error}</p>}
      <p className="mt-5 text-[10px] leading-6 text-slate-400">این کد با کد ورود ایمیل متفاوت است. Vault فقط پس از تأیید موفق Authenticator و سپس رمز مستقل Vault باز می‌شود.</p>
    </div>
  </section>;
}
