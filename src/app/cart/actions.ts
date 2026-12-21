"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {sendOrderConfirmationEmail} from "@/lib/email";

export async function addToCart(formData:FormData){
 const variantId=String(formData.get("variantId")??"");
 const quantity=Number(formData.get("quantity")??1);
 if(!/^[0-9a-f-]{36}$/i.test(variantId)||!Number.isInteger(quantity)||quantity<1||quantity>50)redirect("/cart?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/cart");
 const {error}=await supabase.rpc("add_cart_item",{p_variant_id:variantId,p_quantity:quantity});
 if(error)redirect("/cart?error=stock");
 redirect("/cart?added=1");
}
export async function updateCartItem(formData:FormData){
 const id=String(formData.get("cartItemId")??"");const quantity=Number(formData.get("quantity")??0);
 if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isInteger(quantity)||quantity<1||quantity>50)redirect("/cart?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/cart");
 const {error}=await supabase.rpc("update_cart_item",{p_cart_item_id:id,p_quantity:quantity});
 if(error)redirect("/cart?error=stock");redirect("/cart?updated=1");
}
export async function removeCartItem(formData:FormData){
 const id=String(formData.get("cartItemId")??"");if(!/^[0-9a-f-]{36}$/i.test(id))redirect("/cart?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/cart");
 const {error}=await supabase.rpc("remove_cart_item",{p_cart_item_id:id});
 if(error)redirect("/cart?error=remove");redirect("/cart?removed=1");
}
export async function checkoutFromCart(formData:FormData){
 const addressId=String(formData.get("addressId")??"");const note=String(formData.get("customerNote")??"").trim();
 if(!/^[0-9a-f-]{36}$/i.test(addressId)||note.length>1000)redirect("/checkout?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/checkout");
 const {data:orderId,error}=await supabase.rpc("create_order_from_cart",{p_address_id:addressId,p_customer_note:note||null});
 if(error)redirect("/checkout?error="+(error.message.includes("shipping is not configured")?"shipping":"create"));
 if (orderId && user.email) await sendOrderConfirmationEmail({to:user.email,orderId:String(orderId)});
 redirect("/account/orders/"+orderId+"?created=1");
}
