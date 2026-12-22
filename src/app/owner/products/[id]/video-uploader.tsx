"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { registerUploadedProductVideo } from "./media-actions";

const accepted: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export default function ProductVideoUploader({ productId }: { productId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function videoDuration(file: File): Promise<number> {
    return await new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.preload = "metadata";
      const cleanup = () => {
        video.onloadedmetadata = null;
        video.onerror = null;
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(objectUrl);
      };
      video.onloadedmetadata = () => {
        const duration = video.duration;
        cleanup();
        resolve(duration);
      };
      video.onerror = () => {
        cleanup();
        reject(new Error("video_metadata"));
      };
      video.src = objectUrl;
    });
  }

  async function submit(formData: FormData) {
    const title = String(formData.get("title") ?? "").trim();
    const file = formData.get("video");
    if (!(file instanceof File) || !accepted[file.type] || file.size < 1 || file.size > 100 * 1024 * 1024 || !title) {
      setMessage("عنوان و فایل MP4، WebM یا MOV تا سقف ۱۰۰ مگابایت انتخاب کن.");
      return;
    }
    try {
      const duration = await videoDuration(file);
      if (!Number.isFinite(duration) || duration <= 0 || duration > 60) {
        setMessage("مدت ویدیوی معرفی باید حداکثر ۶۰ ثانیه باشد.");
        return;
      }
    } catch {
      setMessage("مدت ویدیو قابل تشخیص نیست. یک فایل ویدیویی استاندارد انتخاب کن.");
      return;
    }
    setBusy(true); setMessage("");
    let path = "";
    try {
      const supabase = createClient();
      path = `${productId}/${crypto.randomUUID()}.${accepted[file.type]}`;
      const { error } = await supabase.storage.from("product-videos").upload(path, file, {
        contentType: file.type, upsert: false, cacheControl: "31536000",
      });
      if (error) throw new Error("upload");
      const result = await registerUploadedProductVideo(productId, title, path);
      if (!result.ok) {
        await supabase.storage.from("product-videos").remove([path]);
        throw new Error(result.error);
      }
      setMessage("ویدیو با موفقیت ثبت شد.");
      (document.getElementById("product-video-form") as HTMLFormElement | null)?.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error && error.message === "forbidden" ? "دسترسی بارگذاری ویدیو ندارید." : "ثبت ویدیو انجام نشد؛ اتصال و نوع فایل را بررسی کن.");
    } finally { setBusy(false); }
  }
  return <form id="product-video-form" action={submit} className="mt-4 grid gap-3 md:grid-cols-2">
    <label className="grid gap-2 text-sm font-medium">عنوان ویدیو
      <input name="title" required maxLength={180} placeholder="تست دوربین و عملکرد دستگاه" className="rounded-xl border border-neutral-300 p-3"/>
    </label>
    <label className="grid gap-2 text-sm font-medium">فایل ویدیو (حداکثر ۶۰ ثانیه / ۱۰۰ مگابایت)
      <input name="video" type="file" required accept="video/mp4,video/webm,video/quicktime" className="rounded-xl border border-neutral-300 p-3 text-sm"/>
    </label>
    <div><button disabled={busy} className="rounded-xl bg-[#079b9a] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "در حال بارگذاری..." : "بارگذاری ویدیو"}</button></div>
    {message && <p role="status" className="text-sm text-neutral-600 md:col-span-2">{message}</p>}
  </form>;
}
