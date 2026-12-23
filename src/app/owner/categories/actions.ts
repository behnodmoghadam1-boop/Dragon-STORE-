"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validVideoUrl(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !/\.(mp4|webm|mov)$/i.test(url.pathname)) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

async function requireCatalogManager(next = "/owner/categories") {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=" + encodeURIComponent(next));
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) redirect("/owner");
  return supabase;
}

export async function createCategory(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const description = String(formData.get("description") ?? "").trim();
  const parentId = String(formData.get("parentId") ?? "").trim() || null;
  const videoInput = String(formData.get("heroVideoUrl") ?? "").trim();
  const heroVideoUrl = validVideoUrl(videoInput);

  if (name.length < 2 || name.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    || slug.length > 120 || description.length > 500 || (videoInput && !heroVideoUrl)) {
    redirect("/owner/categories?error=invalid");
  }

  const supabase = await requireCatalogManager();
  if (parentId) {
    if (!uuidPattern.test(parentId)) redirect("/owner/categories?error=parent");
    const { data: parent } = await supabase.from("categories").select("id,parent_id,is_active").eq("id", parentId).maybeSingle();
    if (!parent || !parent.is_active || parent.parent_id) redirect("/owner/categories?error=parent");
  }

  const { error } = await supabase.from("categories").insert({
    name, slug, description: description || null, parent_id: parentId,
    is_active: true, sort_order: 100, hero_video_url: heroVideoUrl,
  });
  if (error) redirect("/owner/categories?error=" + (error.code === "23505" ? "duplicate" : "save"));
  redirect("/owner/categories?created=1");
}

export async function updateCategoryVideo(formData: FormData) {
  const id = String(formData.get("categoryId") ?? "");
  const videoInput = String(formData.get("heroVideoUrl") ?? "").trim();
  const heroVideoUrl = validVideoUrl(videoInput);
  if (!uuidPattern.test(id) || (videoInput && !heroVideoUrl)) redirect("/owner/categories?error=video");
  const supabase = await requireCatalogManager();
  const { error } = await supabase.from("categories").update({ hero_video_url: heroVideoUrl }).eq("id", id);
  if (error) redirect("/owner/categories?error=save");
  redirect("/owner/categories?videoSaved=1");
}


export async function updateCategory(formData: FormData) {
  const id = String(formData.get("categoryId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const description = String(formData.get("description") ?? "").trim();
  const parentId = String(formData.get("parentId") ?? "").trim() || null;
  const sortOrder = Number(formData.get("sortOrder") ?? 100);
  const isActive = String(formData.get("isActive") ?? "") === "true";

  if (!uuidPattern.test(id) || name.length < 2 || name.length > 100
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120
    || description.length > 500 || !Number.isInteger(sortOrder)
    || sortOrder < 0 || sortOrder > 9999
    || (parentId && (!uuidPattern.test(parentId) || parentId === id))) {
    redirect("/owner/categories?error=invalid");
  }

  const supabase = await requireCatalogManager();
  const { data: current } = await supabase.from("categories")
    .select("id,parent_id").eq("id", id).maybeSingle();
  if (!current) redirect("/owner/categories?error=save");

  if (parentId) {
    const { data: parent } = await supabase.from("categories")
      .select("id,parent_id,is_active").eq("id", parentId).maybeSingle();
    if (!parent || !parent.is_active || parent.parent_id) redirect("/owner/categories?error=parent");
    if (!current.parent_id) {
      const { count: childCount } = await supabase.from("categories")
        .select("id", { count: "exact", head: true }).eq("parent_id", id);
      if ((childCount ?? 0) > 0) redirect("/owner/categories?error=parent");
    }
  }

  const { error } = await supabase.from("categories").update({
    name, slug, description: description || null, parent_id: parentId,
    is_active: isActive, sort_order: sortOrder,
  }).eq("id", id);

  if (error) redirect("/owner/categories?error=" + (error.code === "23505" ? "duplicate" : "save"));

  // Turning off a parent also hides its children from the public catalog.
  if (!isActive && !current.parent_id) {
    const { error: childrenError } = await supabase.from("categories")
      .update({ is_active: false }).eq("parent_id", id);
    if (childrenError) redirect("/owner/categories?error=save");
  }
  redirect("/owner/categories?updated=1");
}
