"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function toggleWishlist(formData:FormData){
 const productId=String(formData.get("productId")??"");
 const slug=String(formData.get("slug")??"");
 if(!/^[0-9a-f-]{36}$/i.test(productId)||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))redirect("/products");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login?next="+encodeURIComponent("/products/"+slug));
 const {data:existing,error:readError}=await supabase.from("wishlists").select("id").eq("user_id",user.id).eq("product_id",productId).maybeSingle();
 if(readError)redirect("/products/"+slug+"?wishlistError=1");
 const result=existing?await supabase.from("wishlists").delete().eq("id",existing.id).eq("user_id",user.id):await supabase.from("wishlists").insert({user_id:user.id,product_id:productId});
 if(result.error)redirect("/products/"+slug+"?wishlistError=1");
 redirect("/products/"+slug+"?wishlisted="+(existing?"0":"1"));
}
export async function removeWishlistItem(formData:FormData){
 const id=String(formData.get("wishlistId")??"");
 if(!/^[0-9a-f-]{36}$/i.test(id))redirect("/account/wishlist?error=invalid");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login?next=/account/wishlist");
 const {error}=await supabase.from("wishlists").delete().eq("id",id).eq("user_id",user.id);
 if(error)redirect("/account/wishlist?error=remove");redirect("/account/wishlist?removed=1");
}
