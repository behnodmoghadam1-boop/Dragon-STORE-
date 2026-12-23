import "server-only";

import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { cookies, headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

const VAULT_COOKIE = "__Secure-dragon-vault";
const VAULT_COOKIE_PATH = "/owner/vault";
const VAULT_SESSION_SECONDS = 15 * 60;

type StoredHash = { salt: Buffer; hash: Buffer };

export function isVaultEnabled(): boolean {
  if (process.env.DRAGON_VAULT_ENABLED !== "true") return false;
  const configuredOrigin = process.env.DRAGON_VAULT_PUBLIC_ORIGIN?.trim();
  if (!configuredOrigin) return false;

  try {
    const origin = new URL(configuredOrigin);
    return origin.protocol === "https:"
      && !origin.username
      && !origin.password
      && !origin.search
      && !origin.hash
      && origin.pathname === "/"
      && isIP(origin.hostname) === 0
      && origin.hostname !== "localhost";
  } catch {
    return false;
  }
}

function getStoredHash(): StoredHash | null {
  const value = process.env.DRAGON_VAULT_ACCESS_HASH;
  if (!value) return null;
  const [scheme, saltHex, hashHex] = value.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex || !/^[a-f0-9]{32}$/i.test(saltHex) || !/^[a-f0-9]{128}$/i.test(hashHex)) return null;
  return { salt: Buffer.from(saltHex, "hex"), hash: Buffer.from(hashHex, "hex") };
}

export async function isVaultSecureTransport(): Promise<boolean> {
  if (!isVaultEnabled()) return false;
  const headerStore = await headers();
  const configuredOrigin = process.env.DRAGON_VAULT_PUBLIC_ORIGIN!;
  const expectedHost = new URL(configuredOrigin).host.toLowerCase();
  const requestHost = (headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "")
    .split(",")[0].trim().toLowerCase();
  const proto = (headerStore.get("x-forwarded-proto") ?? "").split(",")[0].trim().toLowerCase();
  if (proto === "https" && requestHost === expectedHost) return true;
  if (process.env.NODE_ENV !== "production") {
    const host = (headerStore.get("host") ?? "").toLowerCase();
    return host.startsWith("localhost") || host.startsWith("127.0.0.1");
  }
  return false;
}

export async function getVaultOwner() {
  if (!isVaultEnabled()) throw new Error("vault_disabled");
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("vault_auth_required");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "owner") throw new Error("vault_owner_only");
  return { supabase, user };
}

export function verifyVaultAccessPassword(password: string): boolean {
  const stored = getStoredHash();
  if (!stored || typeof password !== "string" || password.length < 20 || password.length > 200) return false;
  const candidate = scryptSync(password, stored.salt, stored.hash.length);
  return timingSafeEqual(candidate, stored.hash);
}

function sessionSignature(userId: string, expiresAt: number, storedHash: Buffer): string {
  return createHmac("sha256", storedHash).update(userId + ":" + String(expiresAt)).digest("hex");
}

export async function setVaultSession(userId: string): Promise<void> {
  if (!isVaultEnabled()) throw new Error("vault_disabled");
  const stored = getStoredHash();
  if (!stored || !(await isVaultSecureTransport())) throw new Error("vault_not_configured_or_insecure");
  const expiresAt = Date.now() + VAULT_SESSION_SECONDS * 1000;
  const value = expiresAt + "." + sessionSignature(userId, expiresAt, stored.hash);
  const cookieStore = await cookies();
  cookieStore.set(VAULT_COOKIE, value, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: VAULT_COOKIE_PATH,
    maxAge: VAULT_SESSION_SECONDS,
    priority: "high",
  });
}

export async function clearVaultSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(VAULT_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: VAULT_COOKIE_PATH,
    maxAge: 0,
    priority: "high",
  });
}

export async function hasVaultSession(userId: string): Promise<boolean> {
  if (!isVaultEnabled()) return false;
  const stored = getStoredHash();
  if (!stored || !(await isVaultSecureTransport())) return false;
  const cookieStore = await cookies();
  const value = cookieStore.get(VAULT_COOKIE)?.value ?? "";
  const [expiryText, signature] = value.split(".");
  const expiresAt = Number(expiryText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now() || !/^[a-f0-9]{64}$/i.test(signature ?? "")) return false;
  const expected = sessionSignature(userId, expiresAt, stored.hash);
  const receivedBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

export async function requireUnlockedVault() {
  if (!isVaultEnabled()) throw new Error("vault_disabled");
  if (!(await isVaultSecureTransport())) throw new Error("vault_https_required");
  const { supabase, user } = await getVaultOwner();
  const { data: assurance, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error || assurance?.currentLevel !== "aal2") throw new Error("vault_mfa_required");
  if (!(await hasVaultSession(user.id))) throw new Error("vault_locked");
  return { supabase, user };
}

export function isVaultPasswordConfigured(): boolean {
  return isVaultEnabled() && getStoredHash() !== null;
}

