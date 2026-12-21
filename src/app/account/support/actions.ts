"use server";
import {redirect} from "next/navigation";
import {z} from "zod";
import {createClient} from "@/lib/supabase/server";
const bodySchema=z.string().trim().min(2).max(10000);
export async function createTicket(formData:FormData){
 const subject=String(formData.get("subject")??"").trim();const body=String(formData.get("body")??"").trim();
 if(subject.length<3||subject.length>180||!bodySchema.safeParse(body).success)redirect("/account/support?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/support");
 const {data,error}=await supabase.rpc("create_support_ticket",{p_subject:subject,p_body:body});
 if(error||!data)redirect("/account/support?error=save");redirect("/account/support/"+data);
}
export async function replyTicket(formData:FormData){
 const ticketId=String(formData.get("ticketId")??"");const body=String(formData.get("body")??"").trim();
 if(!/^[0-9a-f-]{36}$/i.test(ticketId)||!bodySchema.safeParse(body).success)redirect("/account/support?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/support");
 const {error}=await supabase.rpc("reply_to_support_ticket",{p_ticket_id:ticketId,p_body:body});
 if(error)redirect("/account/support/"+ticketId+"?error=save");redirect("/account/support/"+ticketId+"?sent=1");
}
