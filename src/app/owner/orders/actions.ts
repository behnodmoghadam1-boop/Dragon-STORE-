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

export async function registerShipment(formData:FormData){
 const id=String(formData.get("orderId")??"");
 const carrier=String(formData.get("carrierName")??"").trim();
 const tracking=String(formData.get("trackingNumber")??"").trim();
 const url=String(formData.get("trackingUrl")??"").trim();
 if(!/^[0-9a-f-]{36}$/i.test(id)||carrier.length<2||carrier.length>120||tracking.length<2||tracking.length>160||(url&&!/^https:\/\//.test(url)))redirect("/owner/orders?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/orders");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","order_manager"].includes(profile.role))redirect("/owner/orders?error=forbidden");
 const {error}=await supabase.rpc("register_order_shipment",{p_order_id:id,p_carrier_name:carrier,p_tracking_number:tracking,p_tracking_url:url||null});
 if(error)redirect("/owner/orders/"+id+"?error=shipment");
 redirect("/owner/orders/"+id+"?shipped=1");
}

export async function cancelOrder(formData:FormData){
 const id=String(formData.get("orderId")??"");if(!/^[0-9a-f-]{36}$/i.test(id))redirect("/owner/orders?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/orders");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","order_manager"].includes(profile.role))redirect("/owner/orders?error=forbidden");
 const {error}=await supabase.rpc("cancel_pending_order",{p_order_id:id});
 if(error)redirect("/owner/orders/"+id+"?error=cancel");redirect("/owner/orders/"+id+"?cancelled=1");
}
