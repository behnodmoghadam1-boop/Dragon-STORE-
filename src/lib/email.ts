type OrderEmailInput = { to: string; orderId: string };

function escapeHtml(value: string) {
  return value.replace(/[&<>"\']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "\'": "&#39;",
  })[character] ?? character);
}

/** Best-effort receipt: provider failure must not roll back an order. */
export async function sendOrderConfirmationEmail({ to, orderId }: OrderEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from || !to) {
    console.info("Order email skipped: Resend API key, sender, or recipient is missing.");
    return;
  }
  const safeOrderId = escapeHtml(orderId);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [to], subject: "ثبت سفارش شما در DRAGON STORE",
        html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:2;color:#171717"><h2>سفارش شما ثبت شد</h2><p>سفارش شما با موفقیت در DRAGON STORE ثبت شده است.</p><p>شماره سفارش: <strong>${safeOrderId}</strong></p><p>وضعیت پرداخت: در انتظار پرداخت</p><p>ثبت سفارش به معنی پرداخت موفق نیست. پس از فعال‌شدن درگاه پرداخت، راهنمای پرداخت در حساب کاربری شما قرار می‌گیرد.</p><p><a href="${escapeHtml(process.env.NEXT_PUBLIC_SITE_URL ?? "https://silver-syrniki-0c6a9e.netlify.app")}/account/orders/${encodeURIComponent(orderId)}">مشاهده سفارش</a></p></div>`,
      }),
      cache: "no-store",
    });
    if (!response.ok) console.error("Resend order email failed:", response.status, (await response.text()).slice(0, 500));
  } catch (error) {
    console.error("Resend order email request failed:", error instanceof Error ? error.message : "Unknown error");
  }
}
