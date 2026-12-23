"use client";

import { useState } from "react";
import { CheckCircle2, LoaderCircle, Trash2, Upload, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 100 * 1024 * 1024;
const MIME_TO_EXTENSION: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

function ownedCategoryVideoPath(url: string, categoryId: string): string | null {
  const marker = "/storage/v1/object/public/product-videos/";
  const markerIndex = url.indexOf(marker);
  if (markerIndex < 0) return null;
  const encodedPath = url.slice(markerIndex + marker.length).split("?")[0];
  try {
    const path = encodedPath.split("/").map((part) => decodeURIComponent(part)).join("/");
    return path.startsWith(categoryId + "/") ? path : null;
  } catch {
    return null;
  }
}

function validExternalVideoUrl(value: string): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /\.(mp4|webm|mov)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export default function CategoryVideoUploader({
  categoryId,
  initialVideoUrl,
}: {
  categoryId: string;
  initialVideoUrl: string | null;
}) {
  const [videoUrl, setVideoUrl] = useState(initialVideoUrl ?? "");
  const [savedVideoUrl, setSavedVideoUrl] = useState(initialVideoUrl ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [inputKey, setInputKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function saveVideo() {
    setBusy(true);
    setMessage("");
    setIsError(false);
    let uploadedPath: string | null = null;

    try {
      if (!file && !validExternalVideoUrl(videoUrl.trim())) {
        throw new Error("لینک ویدیو باید HTTPS و فایل مستقیم MP4، WebM یا MOV باشد.");
      }
      if (file && !MIME_TO_EXTENSION[file.type]) {
        throw new Error("فرمت فایل باید MP4، WebM یا MOV باشد.");
      }
      if (file && file.size > MAX_BYTES) {
        throw new Error("حجم ویدیو نباید بیشتر از ۱۰۰ مگابایت باشد.");
      }

      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("برای ویرایش ویدیوی دسته باید وارد پنل مالک شده باشی.");

      const { data: profile } = await supabase.from("profiles")
        .select("role").eq("id", user.id).maybeSingle();
      if (!profile || !["owner", "admin", "product_manager"].includes(profile.role)) {
        throw new Error("حساب شما اجازه مدیریت ویدیوی دسته را ندارد.");
      }

      let nextUrl: string | null = file ? null : (videoUrl.trim() || null);
      if (file) {
        const extension = MIME_TO_EXTENSION[file.type];
        const token = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
        uploadedPath = categoryId + "/category-intro-" + token + "." + extension;
        const { error: uploadError } = await supabase.storage.from("product-videos").upload(uploadedPath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });
        if (uploadError) throw new Error("آپلود ویدیو ناموفق بود: " + uploadError.message);
        nextUrl = supabase.storage.from("product-videos").getPublicUrl(uploadedPath).data.publicUrl;
      }

      const { error: updateError } = await supabase.from("categories")
        .update({ hero_video_url: nextUrl }).eq("id", categoryId);
      if (updateError) {
        if (uploadedPath) await supabase.storage.from("product-videos").remove([uploadedPath]);
        uploadedPath = null;
        throw new Error("ذخیره ویدیوی دسته انجام نشد: " + updateError.message);
      }

      const oldPath = savedVideoUrl ? ownedCategoryVideoPath(savedVideoUrl, categoryId) : null;
      let cleanupWarning = false;
      if (oldPath && oldPath !== uploadedPath) {
        const { error: removeError } = await supabase.storage.from("product-videos").remove([oldPath]);
        cleanupWarning = Boolean(removeError);
      }

      setVideoUrl(nextUrl ?? "");
      setSavedVideoUrl(nextUrl ?? "");
      setFile(null);
      setInputKey((value) => value + 1);
      setMessage(cleanupWarning ? "ویدیو ذخیره شد؛ پاکسازی فایل قبلی کامل نشد." : nextUrl ? "ویدیوی معرفی دسته ذخیره شد." : "ویدیوی اختصاصی دسته حذف شد؛ ویدیوی محصول یا تصویر پیش‌فرض نمایش داده می‌شود.");
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "ذخیره ویدیو ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-3 rounded-xl bg-slate-50 p-3">
      <div className="mb-2 flex items-center gap-2 text-[10px] font-black text-slate-700"><Video size={14} className="text-[#087f82]"/> ویدیوی معرفی دسته</div>
      <label className="grid gap-1 text-[10px] font-bold text-slate-600">
        لینک مستقیم ویدیوی HTTPS (اختیاری)
        <input value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} type="url" dir="ltr"
          placeholder="https://.../category-intro.mp4"
          className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-xs font-normal"/>
      </label>
      <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#b8dfdc] bg-white px-3 py-3 text-[10px] font-bold text-[#087f82]">
        <Upload size={15}/>
        <span className="min-w-0 flex-1 truncate">{file ? file.name : "یا انتخاب ویدیو از گوشی برای آپلود مستقیم"}</span>
        <input key={inputKey} type="file" accept="video/mp4,video/webm,video/quicktime" className="sr-only"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}/>
      </label>
      <p className="mt-1 text-[9px] leading-5 text-slate-400">MP4، WebM یا MOV · حداکثر ۱۰۰ مگابایت · پخش خودکار بی‌صدا و تکرارشونده در صفحه دسته</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={saveVideo} disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#087f82] px-3 py-2.5 text-[10px] font-bold text-white disabled:opacity-60">
          {busy ? <LoaderCircle size={13} className="animate-spin"/> : <CheckCircle2 size={13}/>}
          ذخیره ویدیوی دسته
        </button>
        {(videoUrl || file) && <button type="button" onClick={() => {setVideoUrl("");setFile(null);setInputKey((value)=>value+1);setMessage("");}}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[10px] font-bold text-rose-600">
          <Trash2 size={12}/> پاک‌کردن انتخاب
        </button>}
      </div>
      {message && <p role={isError ? "alert" : "status"} className={"mt-2 text-[10px] leading-5 " + (isError ? "text-rose-700" : "text-emerald-700")}>{message}</p>}
    </section>
  );
}
