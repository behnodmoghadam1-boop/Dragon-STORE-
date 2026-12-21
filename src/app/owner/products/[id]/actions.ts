"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  productId: z.string().uuid(),
  rows: z.string().min(1).max(20000),
});

export async function addVariants(formData: FormData) {
  const parsed = schema.safeParse({ productId: formData.get("productId"), rows: formData.get("rows") });
  if (!parsed.success) redirect("/owner/products?error=invalid");

  const rows = parsed.data.rows.split("\n").map((line) => line.trim()).filter(Boolean);
  if (!rows.length || rows.length > 50) redirect(`/owner/products/${parsed.data.productId}?error=invalid`);

  const variants = [];
  for (const row of rows) {
    const [sku, title, price, stock, color = "", storage = ""] = row.split("|").map((v) => v.trim());
    if (!sku || !title || !/^\d+$/.test(price ?? "") || !/^\d+$/.test(stock ?? "") || row.split("|").length > 6) {
      redirect(`/owner/products/${parsed.data.productId}?error=invalid`);
    }
    const priceValue = Number(price);
    const stockValue = Number(stock);
    if (!Number.isSafeInteger(priceValue) || priceValue > 9_000_000_000_000 || !Number.isSafeInteger(stockValue) || stockValue > 2_000_000_000) {
      redirect(`/owner/products/${parsed.data.productId}?error=invalid`);
    }
    variants.push({
      sku, title, price_toman: priceValue, stock_quantity: stockValue,
      attributes: { ...(color ? { color } : {}), ...(storage ? { storage } : {}) },
    });
  }

  let supabase;
  try { supabase = await createClient(); } catch { redirect(`/owner/products/${parsed.data.productId}?error=connection`); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/products");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) redirect(`/owner/products/${parsed.data.productId}?error=forbidden`);

  const { error } = await supabase.rpc("add_product_variants", {
    p_product_id: parsed.data.productId,
    p_variants: variants,
  });
  if (error) redirect(`/owner/products/${parsed.data.productId}?error=${error.code === "23505" ? "duplicate" : "save"}`);
  redirect(`/owner/products/${parsed.data.productId}?added=${variants.length}`);
}


export async function saveVariantPrice(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const variantId = String(formData.get("variantId") ?? "");
  const priceText = String(formData.get("price") ?? "");
  const sourceText = String(formData.get("sourceUrl") ?? "").trim();
  const path = `/owner/products/${productId}`;
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !/^[0-9a-f-]{36}$/i.test(variantId) || !/^[0-9]+$/.test(priceText)) redirect(`${path}?error=priceInvalid`);
  const price = Number(priceText);
  if (!Number.isSafeInteger(price) || price < 0 || price > 9_000_000_000_000) redirect(`${path}?error=priceInvalid`);
  let sourceUrl: string | null = null;
  if (sourceText) {
    try { const parsed = new URL(sourceText); if (parsed.protocol !== "https:" || sourceText.length > 1000) throw new Error("invalid"); sourceUrl = parsed.toString(); }
    catch { redirect(`${path}?error=priceInvalid`); }
  }
  let supabase;
  try { supabase = await createClient(); } catch { redirect(`${path}?error=connection`); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/products");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) redirect(`${path}?error=forbidden`);
  const { data, error } = await supabase.from("product_variants")
    .update({ price_toman: price, price_source_url: sourceUrl, price_checked_at: sourceUrl ? new Date().toISOString() : null })
    .eq("id", variantId).eq("product_id", productId).select("id").maybeSingle();
  if (error || !data) redirect(`${path}?error=priceSave`);
  redirect(`${path}?priceSaved=1`);
}
