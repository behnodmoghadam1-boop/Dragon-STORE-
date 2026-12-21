"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function cancelMyOrder(formData:FormData){
 const id=String(formData.get("orderId")??"");if(!/^[0-9a-f-]{36}$/i.test(id))redirect("/account/orders?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/orders");
 const {error}=await supabase.rpc("cancel_pending_order",{p_order_id:id});
 if(error)redirect("/account/orders/"+id+"?error=cancel");redirect("/account/orders/"+id+"?cancelled=1");
}
