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
  const specs: Array<{group:string;label:string;value:string}> = [];
  const attrs: Array<{attribute_key:string;attribute_group:string;attribute_label:string;attribute_value:string}> = [];
  const aliases: Record<string,string> = {
    "سوکت پردازنده":"cpu_socket","سوکت":"cpu_socket","پردازنده":"cpu_model","سازنده پردازنده":"cpu_brand",
    "نوع رم":"ram_type","نسل رم":"ram_type","ظرفیت رم":"ram_size","چیپست مادربرد":"motherboard_chipset",
    "کارت گرافیک":"gpu_model","حافظه گرافیک":"gpu_memory","اندازه نمایشگر":"laptop_screen_size",
    "پردازنده لپ‌تاپ":"laptop_cpu","کارت گرافیک لپ‌تاپ":"laptop_gpu","رم لپ‌تاپ":"laptop_ram","حافظه لپ‌تاپ":"laptop_storage"
  };
  const seen=new Set<string>();
  for (const [i,line] of raw.split("\n").map(v=>v.trim()).filter(Boolean).entries()) {
    const parts=line.split("|").map(v=>v.trim());
    const group=parts[0]??"";
    const explicit=parts.length>=4;
    const key=explicit?parts[1]:(aliases[parts[1]??""]??"spec_"+String(i+1).padStart(2,"0"));
    const label=explicit?parts[2]:parts[1];
    const value=(explicit?parts.slice(3):parts.slice(2)).join(" | ").trim();
    if(!group||!key||!label||!value||!/^[a-z][a-z0-9_]{1,63}$/.test(key)||group.length>80||label.length>100||value.length>300||seen.has(key)||specs.length>=100) redirect("/owner/products/"+productId+"?specError=invalid");
    seen.add(key);specs.push({group,label,value});
    attrs.push({attribute_key:key,attribute_group:group,attribute_label:label,attribute_value:value});
  }
  const supabase=await authorized(productId);
  const {error}=await supabase.rpc("save_product_specifications",{p_product_id:productId,p_specifications:specs,p_attributes:attrs});
  if(error) redirect("/owner/products/"+productId+"?specError=save");
  redirect("/owner/products/"+productId+"?specSaved=1");
}

function isEmbeddableVideoUrl(rawUrl: string) {
  if (!rawUrl || rawUrl.length > 1000) return false;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    if (host === "youtu.be" || ["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(host)) {
      let id = "";
      if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] ?? "";
      else if (url.pathname === "/watch") id = url.searchParams.get("v") ?? "";
      else id = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1] ?? "";
      return /^[A-Za-z0-9_-]{11}$/.test(id);
    }
    if (["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(host)) {
      const id = url.pathname.match(/^(?:\/video)?\/(\d+)\/?$/)?.[1] ?? "";
      return /^\d+$/.test(id);
    }
    return false;
  } catch {
    return false;
  }
}

export async function addProductVideoUrl(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const rawUrl = String(formData.get("videoUrl") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !title || title.length > 180 || !isEmbeddableVideoUrl(rawUrl)) {
    redirect(`/owner/products/${productId}?videoError=invalid`);
  }
  const supabase = await authorized(productId);
  const { error } = await supabase.from("product_videos").insert({ product_id: productId, title, video_url: rawUrl });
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
