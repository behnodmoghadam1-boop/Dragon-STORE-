"use server";
import {redirect} from "next/navigation";
import {z} from "zod";
import {createClient} from "@/lib/supabase/server";
import {normalizeIranPhone,normalizeIranPostalCode} from "@/lib/customer-validation";
const schema=z.object({
 recipientName:z.string().trim().min(2).max(120),phone:z.string().trim().regex(/^(?:\+98|0098|0)?9\d{9}$/),
 province:z.string().trim().min(2).max(80),city:z.string().trim().min(2).max(80),
 postalCode:z.string().trim().min(1).max(20),addressLine:z.string().trim().min(8).max(1000),unit:z.string().trim().max(80),isDefault:z.boolean()
});
export async function saveAddress(formData:FormData){
 const parsed=schema.safeParse({recipientName:formData.get("recipientName"),phone:formData.get("phone"),province:formData.get("province"),city:formData.get("city"),postalCode:formData.get("postalCode")??"",addressLine:formData.get("addressLine"),unit:formData.get("unit")??"",isDefault:formData.get("isDefault")==="on"});
 if(!parsed.success)redirect("/account/addresses?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/addresses");
 const v=parsed.data;
 const phone=normalizeIranPhone(v.phone);
 const postal=normalizeIranPostalCode(v.postalCode);
 if(!phone||!postal) redirect("/account/addresses?error=invalid");
 const {data:{user:verifiedUser}}=await supabase.auth.getUser();
 const verifiedPhone=verifiedUser?.phone_confirmed_at&&verifiedUser.phone?normalizeIranPhone(verifiedUser.phone):null;
 if(verifiedPhone&&phone!==verifiedPhone) redirect("/account/addresses?error=phone");
 const {error}=await supabase.rpc("save_customer_address",{p_address_id:null,p_recipient_name:v.recipientName,p_phone:verifiedPhone??phone,p_province:v.province,p_city:v.city,p_postal_code:postal,p_address_line:v.addressLine,p_unit:v.unit,p_is_default:v.isDefault});
 if(error)redirect("/account/addresses?error=save");redirect("/account/addresses?created=1");
}
export async function deleteAddress(formData:FormData){
 const id=String(formData.get("addressId")??"");if(!/^[0-9a-f-]{36}$/i.test(id))redirect("/account/addresses?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/addresses");
 const {error}=await supabase.from("addresses").delete().eq("id",id).eq("user_id",user.id);
 if(error)redirect("/account/addresses?error=delete");redirect("/account/addresses?deleted=1");
}
