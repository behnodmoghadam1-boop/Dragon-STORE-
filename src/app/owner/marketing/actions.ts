"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function getOwnerClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/owner/marketing");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin"].includes(profile.role)) redirect("/owner");
  return { supabase, user };
}

function getProductIds(formData: FormData) {
  return [...new Set(formData.getAll("productId").map(String).filter((id) => uuidPattern.test(id)))];
}

function safeHttpsUrl(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function optionalDate(value: string) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

export async function createCampaign(formData: FormData) {
  const { supabase, user } = await getOwnerClient();
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const type = String(formData.get("campaignType") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const imageInput = String(formData.get("imageUrl") ?? "").trim();
  const videoInput = String(formData.get("videoUrl") ?? "").trim();
  const imageUrl = safeHttpsUrl(imageInput);
  const videoUrl = safeHttpsUrl(videoInput);
  const discountPercent = Number(formData.get("discountPercent") ?? 0);
  const startsAt = optionalDate(String(formData.get("startsAt") ?? ""));
  const endsAt = optionalDate(String(formData.get("endsAt") ?? ""));
  const productIds = getProductIds(formData);

  if (title.length < 2 || title.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    || !["occasion", "sale"].includes(type) || description.length > 1000
    || (imageInput && !imageUrl) || (videoInput && !videoUrl)
    || !Number.isInteger(discountPercent) || discountPercent < (type === "sale" ? 1 : 0)
    || discountPercent > 90 || !productIds.length || startsAt === undefined || endsAt === undefined
    || (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt))) {
    redirect("/owner/marketing?error=campaign");
  }

  const { data: campaign, error } = await supabase.from("storefront_campaigns").insert({
    title, slug, campaign_type: type, description: description || null,
    image_url: imageUrl, video_url: videoUrl, default_discount_percent: discountPercent,
    is_active: false, starts_at: startsAt, ends_at: endsAt, created_by: user.id,
  }).select("id").single();

  if (error || !campaign) redirect("/owner/marketing?error=save");

  const { error: productsError } = await supabase.from("storefront_campaign_products").insert(
    productIds.map((productId, index) => ({
      campaign_id: campaign.id,
      product_id: productId,
      sort_order: index * 10,
      discount_percent: type === "sale" ? discountPercent : 0,
    }))
  );

  if (productsError) {
    await supabase.from("storefront_campaigns").delete().eq("id", campaign.id);
    redirect("/owner/marketing?error=products");
  }
  redirect("/owner/marketing?campaignCreated=1");
}

export async function toggleCampaign(formData: FormData) {
  const { supabase } = await getOwnerClient();
  const campaignId = String(formData.get("campaignId") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!uuidPattern.test(campaignId)) redirect("/owner/marketing?error=invalid");
  const { error } = await supabase.from("storefront_campaigns").update({ is_active: active }).eq("id", campaignId);
  if (error) redirect("/owner/marketing?error=save");
  redirect("/owner/marketing?updated=1");
}

export async function updateCampaignDiscount(formData: FormData) {
  const { supabase } = await getOwnerClient();
  const campaignId = String(formData.get("campaignId") ?? "");
  const percent = Number(formData.get("discountPercent") ?? 0);
  if (!uuidPattern.test(campaignId) || !Number.isInteger(percent) || percent < 1 || percent > 90) {
    redirect("/owner/marketing?error=discount");
  }
  const { error: campaignError } = await supabase.from("storefront_campaigns")
    .update({ default_discount_percent: percent }).eq("id", campaignId).eq("campaign_type", "sale");
  if (campaignError) redirect("/owner/marketing?error=save");
  const { error: productsError } = await supabase.from("storefront_campaign_products")
    .update({ discount_percent: percent }).eq("campaign_id", campaignId);
  if (productsError) redirect("/owner/marketing?error=save");
  redirect("/owner/marketing?updated=1");
}

export async function addCampaignProducts(formData: FormData) {
  const { supabase } = await getOwnerClient();
  const campaignId = String(formData.get("campaignId") ?? "");
  const percent = Number(formData.get("discountPercent") ?? 0);
  const productIds = getProductIds(formData);
  if (!uuidPattern.test(campaignId) || !productIds.length || !Number.isInteger(percent) || percent < 0 || percent > 90) {
    redirect("/owner/marketing?error=products");
  }
  const { data: campaign } = await supabase.from("storefront_campaigns")
    .select("campaign_type,default_discount_percent").eq("id", campaignId).maybeSingle();
  if (!campaign) redirect("/owner/marketing?error=invalid");
  const discount = campaign.campaign_type === "sale" ? (percent || campaign.default_discount_percent) : 0;
  const { error } = await supabase.from("storefront_campaign_products").upsert(
    productIds.map((productId, index) => ({
      campaign_id: campaignId, product_id: productId, discount_percent: discount, sort_order: 100 + index,
    })),
    { onConflict: "campaign_id,product_id", ignoreDuplicates: true }
  );
  if (error) redirect("/owner/marketing?error=products");
  redirect("/owner/marketing?updated=1");
}

export async function removeCampaignProduct(formData: FormData) {
  const { supabase } = await getOwnerClient();
  const campaignId = String(formData.get("campaignId") ?? "");
  const productId = String(formData.get("productId") ?? "");
  if (!uuidPattern.test(campaignId) || !uuidPattern.test(productId)) redirect("/owner/marketing?error=invalid");
  const { error } = await supabase.from("storefront_campaign_products")
    .delete().eq("campaign_id", campaignId).eq("product_id", productId);
  if (error) redirect("/owner/marketing?error=save");
  redirect("/owner/marketing?updated=1");
}

export async function createLoyaltyCoupon(formData: FormData) {
  const { supabase, user } = await getOwnerClient();
  const title = String(formData.get("title") ?? "هدیه مشتریان وفادار").trim().slice(0, 120);
  const percent = Number(formData.get("discountPercent") ?? 15);
  const cap = Number(formData.get("maxDiscount") ?? 500000);
  const minimum = Number(formData.get("minOrder") ?? 0);
  const minOrders = Number(formData.get("minOrders") ?? 2);
  const expiryDays = Number(formData.get("expiryDays") ?? 14);

  if (title.length < 2 || !Number.isInteger(percent) || percent < 1 || percent > 90
    || !Number.isSafeInteger(cap) || cap < 1 || cap > 9000000000000
    || !Number.isSafeInteger(minimum) || minimum < 0 || minimum > 9000000000000
    || !Number.isInteger(minOrders) || minOrders < 1 || minOrders > 30
    || !Number.isInteger(expiryDays) || expiryDays < 1 || expiryDays > 365) {
    redirect("/owner/marketing?error=coupon");
  }

  const [{ data: customers, error: customerError }, { data: paidOrders, error: ordersError }] = await Promise.all([
    supabase.from("profiles").select("id,phone").eq("role", "customer").not("phone", "is", null).limit(5000),
    supabase.from("orders").select("user_id").eq("payment_status", "paid").limit(20000),
  ]);
  if (customerError || ordersError) redirect("/owner/marketing?error=customers");

  const orderCounts = new Map<string, number>();
  for (const order of paidOrders ?? []) orderCounts.set(order.user_id, (orderCounts.get(order.user_id) ?? 0) + 1);
  const eligible = (customers ?? []).filter((customer) =>
    Boolean(customer.phone) && (orderCounts.get(customer.id) ?? 0) >= minOrders
  );
  if (!eligible.length) redirect("/owner/marketing?error=noCustomers");

  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiryDays * 86400000).toISOString();
  const code = "DGR-" + randomBytes(4).toString("hex").toUpperCase();
  const { data: coupon, error: couponError } = await supabase.from("discount_coupons").insert({
    code, title, discount_percent: percent, max_discount_toman: cap,
    min_order_toman: minimum, starts_at: now.toISOString(), expires_at: expiresAt,
    created_by: user.id, is_active: true,
  }).select("id").single();
  if (couponError || !coupon) redirect("/owner/marketing?error=couponSave");

  const assignments = eligible.map((customer) => ({
    coupon_id: coupon.id,
    customer_id: customer.id,
    phone_snapshot: customer.phone,
    status: "assigned",
    sms_status: "not_configured",
  }));
  const { error: assignError } = await supabase.from("customer_coupon_assignments").insert(assignments);
  if (assignError) {
    await supabase.from("discount_coupons").delete().eq("id", coupon.id);
    redirect("/owner/marketing?error=assign");
  }

  redirect("/owner/marketing?couponCreated=1&code=" + encodeURIComponent(code) + "&assigned=" + eligible.length);
}


export async function updateCampaignProductDiscount(formData: FormData) {
  const { supabase } = await getOwnerClient();
  const campaignId = String(formData.get("campaignId") ?? "");
  const productId = String(formData.get("productId") ?? "");
  const percent = Number(formData.get("discountPercent") ?? 0);
  if (!uuidPattern.test(campaignId) || !uuidPattern.test(productId)
    || !Number.isInteger(percent) || percent < 1 || percent > 90) {
    redirect("/owner/marketing?error=discount");
  }
  const { error } = await supabase.from("storefront_campaign_products")
    .update({ discount_percent: percent })
    .eq("campaign_id", campaignId).eq("product_id", productId);
  if (error) redirect("/owner/marketing?error=save");
  redirect("/owner/marketing?updated=1");
}

export async function deleteCampaign(formData: FormData) {
  const { supabase } = await getOwnerClient();
  const campaignId = String(formData.get("campaignId") ?? "");
  if (!uuidPattern.test(campaignId)) redirect("/owner/marketing?error=invalid");
  const { error } = await supabase.from("storefront_campaigns").delete().eq("id", campaignId);
  if (error) redirect("/owner/marketing?error=save");
  redirect("/owner/marketing?deleted=1");
}

export async function toggleCoupon(formData: FormData) {
  const { supabase } = await getOwnerClient();
  const couponId = String(formData.get("couponId") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!uuidPattern.test(couponId)) redirect("/owner/marketing?error=invalid");
  const { error } = await supabase.from("discount_coupons").update({ is_active: active }).eq("id", couponId);
  if (error) redirect("/owner/marketing?error=save");
  redirect("/owner/marketing?updated=1");
}
