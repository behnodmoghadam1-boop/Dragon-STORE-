"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { VAULT_TRANSFER_STEPS } from "@/lib/vault/constants";
import {
  clearVaultSession,
  getVaultOwner,
  isVaultSecureTransport,
  setVaultSession,
  verifyVaultAccessPassword,
  requireUnlockedVault,
  isVaultPasswordConfigured,
  isVaultEnabled,
} from "@/lib/vault/security";

const VAULT_PATH = "/owner/vault";
const loginAttempts = new Map<string, { count: number; resetAt: number; lockedUntil: number }>();

function tooManyAttempts(key: string) {
  const now = Date.now();
  const current = loginAttempts.get(key);
  if (!current) return false;
  if (current.lockedUntil > now) return true;
  if (current.resetAt <= now) {
    loginAttempts.delete(key);
    return false;
  }
  return false;
}

function recordFailedAttempt(key: string) {
  const now = Date.now();
  const current = loginAttempts.get(key);
  const next = !current || current.resetAt <= now
    ? { count: 1, resetAt: now + 15 * 60 * 1000, lockedUntil: 0 }
    : { ...current, count: current.count + 1 };
  if (next.count >= 5) next.lockedUntil = now + 15 * 60 * 1000;
  loginAttempts.set(key, next);
}

function containsCredentialLikeValue(value: string) {
  return [
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/i,
    /(?:sb_secret_|gh[pousr]_|github_pat_|sk_(?:live|test)_|xox[baprs]-|whsec_)[A-Za-z0-9_-]{12,}/i,
    /\b(?:password|passwd|secret|api[_ -]?key|access[_ -]?token)\b\s*[:=]\s*["']?[^\s"']{8,}/i,
  ].some((pattern) => pattern.test(value));
}

async function recordEvent(
  supabase: Awaited<ReturnType<typeof getVaultOwner>>["supabase"],
  eventType: string,
  summary: string,
  metadata: Record<string, string> = {}
) {
  await supabase.from("owner_vault_events").insert({
    event_type: eventType,
    summary,
    metadata,
  });
}

export async function unlockVault(_previousState: { error?: string | null }, formData: FormData): Promise<{ error?: string | null }> {
  if (!isVaultEnabled()) notFound();
  if (!(await isVaultSecureTransport())) redirect(VAULT_PATH + "?error=https");
  if (!isVaultPasswordConfigured()) redirect(VAULT_PATH + "?error=setup");
  let context: Awaited<ReturnType<typeof getVaultOwner>>;
  try {
    context = await getVaultOwner();
  } catch {
    redirect("/login?next=%2Fowner%2Fvault");
  }
  const { supabase, user } = context;
  const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assurance?.currentLevel !== "aal2") redirect(VAULT_PATH + "?error=mfa");
  const attemptKey = user.id;
  if (tooManyAttempts(attemptKey)) redirect(VAULT_PATH + "?error=locked");
  const password = String(formData.get("accessPassword") ?? "");
  if (!verifyVaultAccessPassword(password)) {
    recordFailedAttempt(attemptKey);
    redirect(VAULT_PATH + "?error=wrong");
  }
  loginAttempts.delete(attemptKey);
  try {
    await setVaultSession(user.id);
  } catch {
    redirect(VAULT_PATH + "?error=https");
  }
  await recordEvent(supabase, "vault_unlocked", "مخزن امن توسط مالک باز شد.");
  revalidatePath(VAULT_PATH);
  redirect(VAULT_PATH);
  return {};
}

export async function lockVault() {
  await clearVaultSession();
  revalidatePath(VAULT_PATH);
  redirect(VAULT_PATH + "?notice=locked");
}

const assetSchema = z.object({
  label: z.string().trim().min(2).max(120),
  provider: z.string().trim().min(2).max(120),
  category: z.enum(["source","database","hosting","domain","email","payments","messaging","backup","operations","other"]),
  dashboardUrl: z.string().trim().max(400).optional(),
  publicIdentifier: z.string().trim().max(240).optional(),
  transferNotes: z.string().trim().max(1200).optional(),
});
export async function createVaultAsset(formData: FormData) {
  const parsed = assetSchema.safeParse({
    label: formData.get("label"),
    provider: formData.get("provider"),
    category: formData.get("category"),
    dashboardUrl: formData.get("dashboardUrl") ?? "",
    publicIdentifier: formData.get("publicIdentifier") ?? "",
    transferNotes: formData.get("transferNotes") ?? "",
  });
  if (!parsed.success) redirect(VAULT_PATH + "?error=asset_invalid");
  const values = parsed.data;
  const rawText = [values.label, values.provider, values.publicIdentifier ?? "", values.transferNotes ?? ""].join("\n");
  if (containsCredentialLikeValue(rawText)) redirect(VAULT_PATH + "?error=no_secrets");
  let dashboardUrl: string | null = null;
  if (values.dashboardUrl) {
    try {
      const parsedUrl = new URL(values.dashboardUrl);
      if (parsedUrl.protocol !== "https:" || parsedUrl.username || parsedUrl.password || parsedUrl.search || parsedUrl.hash) {
        redirect(VAULT_PATH + "?error=url_invalid");
      }
      dashboardUrl = parsedUrl.toString();
    } catch {
      redirect(VAULT_PATH + "?error=url_invalid");
    }
  }
  const { supabase } = await requireUnlockedVault();
  const { data, error } = await supabase.from("owner_vault_assets").insert({
    label: values.label,
    provider: values.provider,
    category: values.category,
    dashboard_url: dashboardUrl,
    public_identifier: values.publicIdentifier || null,
    transfer_notes: values.transferNotes || null,
    sort_order: 100,
  }).select("id").single();
  if (error || !data) redirect(VAULT_PATH + "?error=asset_save");
  await recordEvent(supabase, "asset_created", "یک دارایی غیرمحرمانه به فهرست Vault اضافه شد.", { assetId: data.id });
  revalidatePath(VAULT_PATH);
  redirect(VAULT_PATH + "?notice=asset_created");
}

export async function updateVaultAssetStatus(formData: FormData) {
  const id = String(formData.get("assetId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["connected","pending","not_configured","retired"].includes(status)) {
    redirect(VAULT_PATH + "?error=asset_invalid");
  }
  const { supabase } = await requireUnlockedVault();
  const { error } = await supabase.from("owner_vault_assets").update({
    status,
    updated_at: new Date().toISOString(),
  }).eq("id", id);
  if (error) redirect(VAULT_PATH + "?error=asset_save");
  await recordEvent(supabase, "asset_updated", "وضعیت یک دارایی تغییر کرد.", { assetId: id });
  revalidatePath(VAULT_PATH);
  redirect(VAULT_PATH + "?notice=asset_updated");
}

const transferSchema = z.object({
  buyerName: z.string().trim().min(2).max(120),
  buyerEmail: z.string().trim().email().max(254),
});
export async function createVaultTransfer(formData: FormData) {
  const parsed = transferSchema.safeParse({
    buyerName: formData.get("buyerName"),
    buyerEmail: formData.get("buyerEmail"),
  });
  if (!parsed.success || containsCredentialLikeValue(String(formData.get("buyerName") ?? ""))) {
    redirect(VAULT_PATH + "?error=transfer_invalid");
  }
  const { supabase } = await requireUnlockedVault();
  const checklist = VAULT_TRANSFER_STEPS.map((step) => ({
    key: step.key,
    label: step.label,
    done: false,
  }));
  const { data, error } = await supabase.from("owner_vault_transfers").insert({
    buyer_name: parsed.data.buyerName,
    buyer_email: parsed.data.buyerEmail.toLowerCase(),
    status: "draft",
    checklist,
  }).select("id").single();
  if (error || !data) redirect(VAULT_PATH + "?error=transfer_save");
  await recordEvent(supabase, "transfer_created", "پرونده تحویل جدید ایجاد شد.", { transferId: data.id });
  revalidatePath(VAULT_PATH);
  redirect(VAULT_PATH + "?notice=transfer_created");
}

export async function updateTransferChecklistItem(formData: FormData) {
  const transferId = String(formData.get("transferId") ?? "");
  const stepKey = String(formData.get("stepKey") ?? "");
  const done = String(formData.get("done") ?? "") === "true";
  if (!/^[0-9a-f-]{36}$/i.test(transferId) || !VAULT_TRANSFER_STEPS.some((step) => step.key === stepKey)) {
    redirect(VAULT_PATH + "?error=transfer_invalid");
  }
  const { supabase } = await requireUnlockedVault();
  const { data: transfer, error: readError } = await supabase.from("owner_vault_transfers")
    .select("checklist,status").eq("id", transferId).maybeSingle();
  if (readError || !transfer || ["completed","cancelled"].includes(transfer.status)) {
    redirect(VAULT_PATH + "?error=transfer_save");
  }
  const current = Array.isArray(transfer.checklist)
    ? transfer.checklist as Array<{key:string;label:string;done:boolean}>
    : [];
  const updated = current.map((step) => step.key === stepKey ? { ...step, done } : step);
  if (!updated.some((step) => step.key === stepKey)) redirect(VAULT_PATH + "?error=transfer_invalid");
  const allDone = updated.length > 0 && updated.every((step) => step.done);
  const { error } = await supabase.from("owner_vault_transfers").update({
    checklist: updated,
    status: allDone ? "ready_for_handover" : "in_progress",
    updated_at: new Date().toISOString(),
  }).eq("id", transferId);
  if (error) redirect(VAULT_PATH + "?error=transfer_save");
  await recordEvent(supabase, "transfer_checklist_updated", "یک مرحله از چک‌لیست تحویل به‌روزرسانی شد.", { transferId });
  revalidatePath(VAULT_PATH);
  redirect(VAULT_PATH + "?notice=checklist_updated");
}

export async function completeVaultTransfer(formData: FormData) {
  const transferId = String(formData.get("transferId") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(transferId) || confirmation !== "تحویل انجام شد") {
    redirect(VAULT_PATH + "?error=transfer_confirmation");
  }
  const { supabase } = await requireUnlockedVault();
  const { data: transfer, error: readError } = await supabase.from("owner_vault_transfers")
    .select("checklist,status").eq("id", transferId).maybeSingle();
  if (readError || !transfer || transfer.status !== "ready_for_handover") {
    redirect(VAULT_PATH + "?error=transfer_incomplete");
  }
  const checklist = Array.isArray(transfer.checklist)
    ? transfer.checklist as Array<{key:string;label:string;done:boolean}>
    : [];
  if (!checklist.length || !checklist.every((step) => step.done)) redirect(VAULT_PATH + "?error=transfer_incomplete");
  const { error } = await supabase.from("owner_vault_transfers").update({
    status: "completed",
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", transferId);
  if (error) redirect(VAULT_PATH + "?error=transfer_save");
  await recordEvent(supabase, "transfer_completed", "تحویل نهایی توسط مالک ثبت شد.", { transferId });
  revalidatePath(VAULT_PATH);
  redirect(VAULT_PATH + "?notice=transfer_completed");
}

