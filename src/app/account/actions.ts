"use server";

import {redirect} from "next/navigation";
import {z} from "zod";
import {createClient} from "@/lib/supabase/server";
import {isValidIranNationalCode,toAsciiDigits} from "@/lib/customer-validation";

const schema=z.object({
  fullName:z.string().trim().min(2).max(120),
  nationalCode:z.string().trim().optional().default("")
});

export async function saveAccountProfile(formData:FormData) {
  const fullName=String(formData.get("fullName")??"");
  const nationalCode=toAsciiDigits(String(formData.get("nationalCode")??"")).replace(/\D/g,"");
  const parsed=schema.safeParse({fullName,nationalCode});
  if(!parsed.success) redirect("/account?profileError=invalid");
  if(parsed.data.nationalCode&&!isValidIranNationalCode(parsed.data.nationalCode))
    redirect("/account?profileError=national");

  const supabase=await createClient();
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user) redirect("/login?next=/account");

  const {error}=await supabase.from("profiles").update({
    full_name:parsed.data.fullName,
    national_code:parsed.data.nationalCode||null,
    ...(user.phone_confirmed_at&&user.phone?{phone:user.phone}:{})
  }).eq("id",user.id);

  if(error) redirect("/account?profileError=save");
  redirect("/account?profileSaved=1");
}
