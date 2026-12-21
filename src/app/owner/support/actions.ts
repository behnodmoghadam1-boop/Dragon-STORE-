"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function updateTicketStatus(formData:FormData){
 const id=String(formData.get("ticketId")??"");const status=String(formData.get("status")??"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["open","in_progress","waiting_customer","closed"].includes(status))redirect("/owner/support?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/support");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","support_agent"].includes(profile.role))redirect("/owner/support?error=forbidden");
 const {error}=await supabase.from("support_tickets").update({status,assigned_to:user.id,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)redirect("/owner/support/"+id+"?error=status");redirect("/owner/support/"+id+"?updated=1");
}
export async function replyAsStaff(formData:FormData){
 const id=String(formData.get("ticketId")??"");const body=String(formData.get("body")??"").trim();
 if(!/^[0-9a-f-]{36}$/i.test(id)||body.length<2||body.length>10000)redirect("/owner/support?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/owner/support");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["owner","admin","support_agent"].includes(profile.role))redirect("/owner/support?error=forbidden");
 const {error}=await supabase.rpc("reply_to_support_ticket",{p_ticket_id:id,p_body:body});
 if(error)redirect("/owner/support/"+id+"?error=reply");redirect("/owner/support/"+id+"?sent=1");
}
