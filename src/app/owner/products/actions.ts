"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const productSchema = z.object({
  name: z.string().trim().min(2).max(180),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180),
  summary: z.string().trim().max(300),
  description: z.string().trim().max(10000),
  status: z.enum(["draft", "active", "archived"]),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  sku: z.string().trim().min(1).max(80),
  variantTitle: z.string().trim().min(1).max(180),
  price: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(9_000_000_000_000)),
  stock: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(2_000_000_000)),
  color: z.string().trim().max(80),
  storage: z.string().trim().max(80),
});

export async function createProduct(formData: FormData) {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    summary: formData.get("summary") ?? "",
    description: formData.get("description") ?? "",
    status: formData.get("status"),
    categoryId: String(formData.get("categoryId") ?? ""),
    sku: formData.get("sku"),
    variantTitle: formData.get("variantTitle"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    color: formData.get("color") ?? "",
    storage: formData.get("storage") ?? "",
  });

  if (!parsed.success) redirect("/owner/products/new?error=invalid");

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/owner/products/new?error=connection");
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/products/new");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) {
    redirect("/owner/products/new?error=forbidden");
  }

  const value = parsed.data;
  const { error } = await supabase.rpc("create_product_with_variants", {
    p_product: {
      name: value.name,
      slug: value.slug,
      summary: value.summary,
      description: value.description,
      status: value.status,
      category_id: value.categoryId || null,
    },
    p_variants: [{
      sku: value.sku,
      title: value.variantTitle,
      price_toman: value.price,
      stock_quantity: value.stock,
      attributes: {
        ...(value.color ? { color: value.color } : {}),
        ...(value.storage ? { storage: value.storage } : {}),
      },
    }],
  });

  if (error) {
    const duplicate = error.code === "23505";
    redirect(`/owner/products/new?error=${duplicate ? "duplicate" : "save"}`);
  }

  redirect("/owner/products?created=1");
}
