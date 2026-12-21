"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function saveShippingFee(formData:FormData){
 const raw=String(formData.get("shippingFee")??"");
 if(!/^\d+$/.test(raw))redirect("/owner/settings/shipping?error=invalid");
 const amount=Number(raw);if(!Number.isSafeInteger(amount)||amount<0||amount>1000000000)redirect("/owner/settings/shipping?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/settings/shipping");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(!profile||!["owner","admin"].includes(profile.role))redirect("/owner/settings/shipping?error=forbidden");
 const {error}=await supabase.rpc("save_shipping_settings",{p_shipping_fee_toman:amount});
 if(error)redirect("/owner/settings/shipping?error=save");redirect("/owner/settings/shipping?saved=1");
}
