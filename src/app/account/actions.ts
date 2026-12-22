"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "نام باید حداقل دو حرف باشد.").max(120),
  phone: z.union([
    z.string().trim().regex(/^(?:\+98|0098|0)?9\d{9}$/),
    z.literal(""),
  ]),
});

export async function saveAccountProfile(formData: FormData) {
  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone") ?? "",
  });

  if (!parsed.success) redirect("/account?profileError=invalid");

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login?next=/account");

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
    })
    .eq("id", user.id);

  if (error) redirect("/account?profileError=save");
  redirect("/account?profileSaved=1");
}
