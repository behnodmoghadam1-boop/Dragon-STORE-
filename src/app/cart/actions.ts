"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {sendOrderConfirmationEmail} from "@/lib/email";
import {isValidIranNationalCode,normalizeIranPhone,toAsciiDigits} from "@/lib/customer-validation";

export async function addToCart(formData:FormData){
 const variantId=String(formData.get("variantId")??"");
 const quantity=Number(formData.get("quantity")??1);
 if(!/^[0-9a-f-]{36}$/i.test(variantId)||!Number.isInteger(quantity)||quantity<1||quantity>50)redirect("/cart?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next=/cart");
 const {data:variant}=await supabase.from("product_variants").select("id,price_toman,price_source_url,stock_quantity,is_active").eq("id",variantId).maybeSingle();
 if(!variant||!variant.is_active||variant.stock_quantity<quantity)redirect("/cart?error=stock");
 if(Number(variant.price_toman)<=0||variant.price_source_url)redirect("/cart?error=reference");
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
 const addressId=String(formData.get("addressId")??"");
 const note=String(formData.get("customerNote")??"").trim();
 const couponCode=String(formData.get("couponCode")??"").trim().toUpperCase();
 const nationalCode=toAsciiDigits(String(formData.get("nationalCode")??"")).replace(/\D/g,"");
 if(!/^[0-9a-f-]{36}$/i.test(addressId)||note.length>1000||couponCode.length>32)redirect("/checkout?error=invalid");
 if(!isValidIranNationalCode(nationalCode))redirect("/checkout?error=national");

 const supabase=await createClient();
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)redirect("/login?next=/checkout");
 if(!user.phone_confirmed_at||!user.phone||!normalizeIranPhone(user.phone))
   redirect("/checkout?error=phone");

 const {error:profileError}=await supabase.from("profiles").update({
   national_code:nationalCode,
   phone:user.phone
 }).eq("id",user.id);
 if(profileError)redirect("/checkout?error=national");

 const {data:address,error:addressError}=await supabase.from("addresses")
  .select("id,phone,postal_code,province,city,address_line")
  .eq("id",addressId).eq("user_id",user.id).maybeSingle();
 if(addressError||!address
   ||normalizeIranPhone(address.phone)!==normalizeIranPhone(user.phone)
   ||!/^\d{10}$/.test(address.postal_code??"")
   ||!address.province||!address.city||(address.address_line??"").trim().length<8)
   redirect("/checkout?error=address");

 const {data:orderId,error}=await supabase.rpc("create_order_from_cart_with_coupon",{
   p_address_id:addressId,
   p_customer_note:note||null,
   p_coupon_code:couponCode||null
 });
 if(error){
  if(error.message.includes("shipping is not configured"))redirect("/checkout?error=shipping");
  if(error.message.includes("verified phone"))redirect("/checkout?error=phone");
  if(error.message.includes("national code"))redirect("/checkout?error=national");
  if(error.message.includes("delivery phone")||error.message.includes("delivery address"))redirect("/checkout?error=address");
  if(error.message.includes("coupon_invalid_or_not_assigned"))redirect("/checkout?error=coupon");
  if(error.message.includes("coupon_limit_reached"))redirect("/checkout?error=couponLimit");
  if(error.message.includes("coupon_minimum_not_met"))redirect("/checkout?error=couponMinimum");
  redirect("/checkout?error=create");
 }
 if(orderId&&user.email) await sendOrderConfirmationEmail({to:user.email,orderId:String(orderId)});
 redirect("/account/orders/"+orderId+"?created=1");
}
