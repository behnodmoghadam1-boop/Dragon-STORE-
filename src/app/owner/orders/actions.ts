"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function advanceOrder(formData:FormData){
 const id=String(formData.get("orderId")??"");const status=String(formData.get("status")??"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["processing","shipped","delivered"].includes(status))redirect("/owner/orders?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/orders");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","order_manager"].includes(profile.role))redirect("/owner/orders?error=forbidden");
 const {error}=await supabase.rpc("advance_order_status",{p_order_id:id,p_status:status});
 if(error)redirect("/owner/orders/"+id+"?error=transition");redirect("/owner/orders/"+id+"?updated=1");
}
export async function cancelOrder(formData:FormData){
 const id=String(formData.get("orderId")??"");if(!/^[0-9a-f-]{36}$/i.test(id))redirect("/owner/orders?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/orders");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","order_manager"].includes(profile.role))redirect("/owner/orders?error=forbidden");
 const {error}=await supabase.rpc("cancel_pending_order",{p_order_id:id});
 if(error)redirect("/owner/orders/"+id+"?error=cancel");redirect("/owner/orders/"+id+"?cancelled=1");
}
