"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const movementSchema = z.object({
  variantId: z.string().uuid(),
  delta: z.string().regex(/^-?\\d+$/).transform(Number).pipe(z.number().int().min(-2_000_000_000).max(2_000_000_000).refine((v) => v !== 0)),
  reason: z.enum(["restock", "correction", "damaged", "return"]),
  reference: z.string().trim().max(120),
});

export async function adjustInventory(formData: FormData) {
  const parsed = movementSchema.safeParse({
    variantId: formData.get("variantId"),
    delta: formData.get("delta"),
    reason: formData.get("reason"),
    reference: formData.get("reference") ?? "",
  });
  if (!parsed.success) redirect("/owner/inventory?error=invalid");

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/owner/inventory?error=connection");
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/inventory");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) {
    redirect("/owner/inventory?error=forbidden");
  }

  const { error } = await supabase.from("inventory_movements").insert({
    variant_id: parsed.data.variantId,
    delta: parsed.data.delta,
    reason: parsed.data.reason,
    reference: parsed.data.reference || null,
    actor_id: user.id,
  });

  if (error) {
    redirect(`/owner/inventory?error=${error.code === "23514" ? "stock" : "save"}`);
  }

  redirect("/owner/inventory?updated=1");
}
