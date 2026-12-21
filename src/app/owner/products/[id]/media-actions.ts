"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const staffRoles = ["owner", "admin", "product_manager"];

async function authorized(productId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/products");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !staffRoles.includes(profile.role)) redirect(`/owner/products/${productId}?error=forbidden`);
  return supabase;
}

export async function saveSpecifications(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const raw = String(formData.get("specifications") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(productId) || raw.length > 30000) redirect("/owner/products?error=invalid");
  const specifications: Array<{ group: string; label: string; value: string }> = [];
  for (const line of raw.split("\\n").map((v) => v.trim()).filter(Boolean)) {
    const [group, label, ...rest] = line.split("|").map((v) => v.trim());
    const value = rest.join(" | ").trim();
    if (!group || !label || !value || group.length > 80 || label.length > 100 || value.length > 500 || specifications.length >= 100) {
      redirect(`/owner/products/${productId}?specError=invalid`);
    }
    specifications.push({ group, label, value });
  }
  const supabase = await authorized(productId);
  const { error } = await supabase.from("products").update({ specifications }).eq("id", productId);
  if (error) redirect(`/owner/products/${productId}?specError=save`);
  redirect(`/owner/products/${productId}?specSaved=1`);
}

export async function addProductVideoUrl(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 180);
  const rawUrl = String(formData.get("videoUrl") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !title || title.length > 180) redirect("/owner/products?videoError=invalid");
  let url: URL;
  try { url = new URL(rawUrl); } catch { redirect(`/owner/products/${productId}?videoError=invalid`); }
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" || !["youtube.com", "www.youtube.com", "youtu.be", "www.youtube-nocookie.com", "vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(host)) {
    redirect(`/owner/products/${productId}?videoError=invalid`);
  }
  const supabase = await authorized(productId);
  const { error } = await supabase.from("product_videos").insert({ product_id: productId, title, video_url: url.toString() });
  if (error) redirect(`/owner/products/${productId}?videoError=save`);
  redirect(`/owner/products/${productId}?videoSaved=1`);
}

export async function registerUploadedProductVideo(productId: string, title: string, storagePath: string) {
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !title.trim() || title.length > 180 || !storagePath.startsWith(`${productId}/`) || storagePath.includes("..")) {
    return { ok: false, error: "invalid" };
  }
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "auth" };
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (!profile || !staffRoles.includes(profile.role)) return { ok: false, error: "forbidden" };
    const { error } = await supabase.from("product_videos").insert({ product_id: productId, title: title.trim(), storage_path: storagePath });
    if (error) return { ok: false, error: "save" };
    return { ok: true };
  } catch {
    return { ok: false, error: "connection" };
  }
}
