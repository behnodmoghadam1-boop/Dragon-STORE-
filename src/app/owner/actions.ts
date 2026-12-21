"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const productSchema = z.object({
  name: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().max(300).optional(),
  description: z.string().trim().max(10000).optional(),
  status: z.enum(["draft", "active", "archived"]),
  sku: z.string().trim().min(2).max(80),
  variantTitle: z.string().trim().min(2).max(180),
  price: z.string().regex(/^\\d+$/),
  stock: z.string().regex(/^\\d+$/),
  color: z.string().trim().max(80).optional(),
  storage: z.string().trim().max(80).optional(),
});

export async function createProduct(formData: FormData) {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    summary: formData.get("summary") ?? "",
    description: formData.get("description") ?? "",
    status: formData.get("status"),
    sku: formData.get("sku"),
    variantTitle: formData.get("variantTitle"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    color: formData.get("color") ?? "",
    storage: formData.get("storage") ?? "",
  });

  if (!parsed.success) redirect("/owner/products/new?error=invalid");
  const values = parsed.data;
  const price = Number(values.price);
  const stock = Number(values.stock);
  if (!Number.isSafeInteger(price) || !Number.isSafeInteger(stock)) {
    redirect("/owner/products/new?error=invalid");
  }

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

  const { error } = await supabase.rpc("create_product_with_variants", {
    p_product: {
      name: values.name,
      slug: values.slug,
      summary: values.summary || null,
      description: values.description || null,
      status: values.status,
      specifications: {},
    },
    p_variants: [{
      sku: values.sku,
      title: values.variantTitle,
      price_toman: price,
      stock_quantity: stock,
      attributes: {
        ...(values.color ? { color: values.color } : {}),
        ...(values.storage ? { storage: values.storage } : {}),
      },
    }],
  });

  if (error) {
    const code = error.code === "23505" ? "duplicate" : "save";
    redirect(`/owner/products/new?error=${code}`);
  }

  redirect("/owner/products?created=1");
}
