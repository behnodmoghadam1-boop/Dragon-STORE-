"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createCategory(formData: FormData) {
  const name=String(formData.get("name")??"").trim();
  const slug=String(formData.get("slug")??"").trim().toLowerCase();
  const description=String(formData.get("description")??"").trim();
  const parentId=String(formData.get("parentId")??"").trim()||null;
  if(name.length<2||name.length>100||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>120||description.length>500) redirect("/owner/categories?error=invalid");
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login?next=/owner/categories");
  const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(!profile||!["owner","admin","product_manager"].includes(profile.role)) redirect("/owner/categories?error=forbidden");
  if(parentId){
    const {data:parent}=await supabase.from("categories").select("id,parent_id,is_active").eq("id",parentId).maybeSingle();
    if(!parent||!parent.is_active||parent.parent_id) redirect("/owner/categories?error=parent");
  }
  const {error}=await supabase.from("categories").insert({name,slug,description:description||null,parent_id:parentId,is_active:true,sort_order:100});
  if(error) redirect(`/owner/categories?error=${error.code==="23505"?"duplicate":"save"}`);
  redirect("/owner/categories?created=1");
}
