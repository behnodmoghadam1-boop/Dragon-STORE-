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
