"use client";

import { useActionState } from "react";
import { KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";
import { unlockVault } from "@/app/owner/vault/actions";

type State = { error?: string | null };
const initialState: State = {};

export default function OwnerVaultUnlockForm({ errorMessage }: { errorMessage?: string }) {
  const [state, formAction, pending] = useActionState(async (_state: State, formData: FormData) => {
    await unlockVault(formData);
    return {};
  }, initialState);

  return <section className="mx-auto mt-8 max-w-xl overflow-hidden rounded-3xl border border-[#d5e7e5] bg-white shadow-xl shadow-slate-900/5">
    <div className="bg-gradient-to-l from-[#08191d] via-[#0b3539] to-[#087d7b] p-6 text-white sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#8bf3e9]"><LockKeyhole size={24}/></span>
      <p className="mt-5 text-[10px] font-black tracking-[.2em] text-[#98f6ec]">PRIVATE OWNER STORAGE</p>
      <h2 className="mt-2 text-xl font-black sm:text-2xl">رمز مستقل DRAGON VAULT</h2>
      <p className="mt-2 text-sm leading-7 text-white/75">پس از ورود مالک و تأیید Authenticator، رمز جداگانه Vault را وارد کن. نشست Vault پس از ۱۵ دقیقه منقضی می‌شود.</p>
    </div>
    <form action={formAction} className="p-6 sm:p-8">
      <label className="grid gap-2 text-sm font-bold">رمز Vault
        <span className="relative">
          <KeyRound className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
          <input required name="accessPassword" type="password" autoComplete="current-password" minLength={20} maxLength={200} className="h-14 w-full rounded-xl border border-slate-300 bg-white pr-12 pl-4 text-sm outline-none transition focus:border-[#078a8b] focus:ring-4 focus:ring-[#12b8b2]/10"/>
        </span>
      </label>
      {(errorMessage || state.error) && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-6 text-red-800">{errorMessage || state.error}</p>}
      <button type="submit" disabled={pending} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0b2428] px-5 py-3 text-sm font-black text-white transition hover:bg-[#0e5558] disabled:opacity-50">
        <ShieldCheck size={17}/>{pending ? "در حال بررسی..." : "باز کردن DRAGON VAULT"}
      </button>
      <p className="mt-4 text-[10px] leading-6 text-slate-400">رمز هرگز در مرورگر ذخیره نمی‌شود؛ فقط هش آن در متغیر محیطی خصوصی سرور نگهداری می‌شود. در گفتگو یا GitHub قرارش نده.</p>
    </form>
  </section>;
}
