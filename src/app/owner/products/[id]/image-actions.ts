"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const extensions: Record<string,string> = {
 "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp", "image/avif":"avif",
};

export async function uploadProductImage(formData: FormData) {
 const productId=String(formData.get("productId")??"");
 const file=formData.get("image");
 const altText=String(formData.get("altText")??"").trim().slice(0,180);
 const isPrimary=formData.get("isPrimary")==="on";
 if(!/^[0-9a-f-]{36}$/i.test(productId) || !(file instanceof File) || file.size<1 || file.size>5*1024*1024 || !extensions[file.type]) {
  redirect(`/owner/products/${productId}?imageError=invalid`);
 }
 let supabase;
 try { supabase=await createClient(); } catch { redirect(`/owner/products/${productId}?imageError=connection`); }
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?next=/owner/products");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile || !["owner","admin","product_manager"].includes(profile.role)) redirect(`/owner/products/${productId}?imageError=forbidden`);
 const {data:product}=await supabase.from("products").select("id").eq("id",productId).maybeSingle();
 if(!product) redirect("/owner/products?imageError=notfound");

 const path=`${productId}/${randomUUID()}.${extensions[file.type]}`;
 const {error:uploadError}=await supabase.storage.from("product-images").upload(path,file,{contentType:file.type,upsert:false,cacheControl:"31536000"});
 if(uploadError) redirect(`/owner/products/${productId}?imageError=upload`);

 if(isPrimary) await supabase.from("product_images").update({is_primary:false}).eq("product_id",productId);
 const {data:existing}=await supabase.from("product_images").select("sort_order").eq("product_id",productId).order("sort_order",{ascending:false}).limit(1).maybeSingle();
 const {error:insertError}=await supabase.from("product_images").insert({
  product_id:productId,storage_path:path,alt_text:altText||null,
  sort_order:(existing?.sort_order??-1)+1,is_primary:isPrimary||!existing,
 });
 if(insertError) {
  await supabase.storage.from("product-images").remove([path]);
  redirect(`/owner/products/${productId}?imageError=save`);
 }
 redirect(`/owner/products/${productId}?imageUploaded=1`);
}
