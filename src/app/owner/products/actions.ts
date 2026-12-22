"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ALL_PRODUCT_ATTRIBUTE_FIELDS, PRODUCT_ATTRIBUTE_FIELDS } from "@/lib/product-attributes";

const productSchema = z.object({
 name:z.string().trim().min(2).max(180),
 slug:z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180),
 summary:z.string().trim().max(300),
 description:z.string().trim().max(10000),
 status:z.enum(["draft","active","archived"]),
 categoryId:z.string().uuid().optional().or(z.literal("")),
 brandId:z.string().uuid().optional().or(z.literal("")),
 sku:z.string().trim().min(1).max(80),
 variantTitle:z.string().trim().min(1).max(180),
 price:z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(9_000_000_000_000)),
 stock:z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(2_000_000_000)),
 color:z.string().trim().max(80),
 storage:z.string().trim().max(80)
});

export async function createProduct(formData:FormData) {
 const parsed=productSchema.safeParse({
  name:formData.get("name"),slug:formData.get("slug"),summary:formData.get("summary")??"",
  description:formData.get("description")??"",status:formData.get("status"),
  categoryId:String(formData.get("categoryId")??""),brandId:String(formData.get("brandId")??""),
  sku:formData.get("sku"),variantTitle:formData.get("variantTitle"),price:formData.get("price"),
  stock:formData.get("stock"),color:formData.get("color")??"",storage:formData.get("storage")??""
 });
 if(!parsed.success) redirect("/owner/products/new?error=invalid");
 const values=parsed.data;
 const definitions=new Map(ALL_PRODUCT_ATTRIBUTE_FIELDS.map(field=>[field.key,field]));
 const attributes:Array<{attribute_key:string;attribute_group:string;attribute_label:string;attribute_value:string}>=[];
 for(const [name,raw] of formData.entries()){
  if(!name.startsWith("attribute_")) continue;
  const key=name.slice("attribute_".length);const field=definitions.get(key);
  if(!field||typeof raw!=="string") redirect("/owner/products/new?error=invalid");
  const value=raw.trim();if(!value) continue;
  if(value.length>300||attributes.some(item=>item.attribute_key===key)) redirect("/owner/products/new?error=invalid");
  attributes.push({attribute_key:key,attribute_group:field.group,attribute_label:field.label,attribute_value:value});
 }
 if(attributes.length>100) redirect("/owner/products/new?error=invalid");
 const specifications=attributes.map(item=>({group:item.attribute_group,label:item.attribute_label,value:item.attribute_value}));
 let supabase;
 try{supabase=await createClient();}catch{redirect("/owner/products/new?error=connection");}
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/owner/products/new");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","product_manager"].includes(profile.role))redirect("/owner/products/new?error=forbidden");
 if(values.categoryId){
  const {data:category,error:categoryError}=await supabase.from("categories").select("slug").eq("id",values.categoryId).maybeSingle();
  if(categoryError||!category)redirect("/owner/products/new?error=connection");
  const requiredKeys=(PRODUCT_ATTRIBUTE_FIELDS[category.slug]??[]).filter(field=>field.required).map(field=>field.key);
  const providedKeys=new Set(attributes.map(item=>item.attribute_key));
  if(requiredKeys.some(key=>!providedKeys.has(key)))redirect("/owner/products/new?error=specsRequired");
 }
 const {error}=await supabase.rpc("create_product_with_variants",{
  p_product:{name:values.name,slug:values.slug,summary:values.summary,description:values.description,status:values.status,
   category_id:values.categoryId||null,brand_id:values.brandId||null,specifications,attributes},
  p_variants:[{sku:values.sku,title:values.variantTitle,price_toman:values.price,stock_quantity:values.stock,
   attributes:{...(values.color?{color:values.color}:{}),...(values.storage?{storage:values.storage}:{})}}]
 });
 if(error) redirect("/owner/products/new?error="+(error.code==="23505"?"duplicate":"save"));
 redirect("/owner/products?created=1");
}
