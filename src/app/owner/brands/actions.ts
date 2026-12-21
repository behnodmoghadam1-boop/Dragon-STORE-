"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
const schema=z.object({name:z.string().trim().min(2).max(100),slug:z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120)});
export async function createBrand(formData:FormData){
 const parsed=schema.safeParse({name:formData.get("name"),slug:formData.get("slug")});
 if(!parsed.success)redirect("/owner/brands?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/owner/brands");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","product_manager"].includes(profile.role))redirect("/owner/brands?error=forbidden");
 const {error}=await supabase.from("brands").insert({name:parsed.data.name,slug:parsed.data.slug,is_active:true});
 if(error)redirect("/owner/brands?error="+(error.code==="23505"?"duplicate":"save"));
 redirect("/owner/brands?created=1");
}
