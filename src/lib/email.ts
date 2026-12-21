type OrderEmailInput = { to: string; orderId: string };

function escapeHtml(value: string) {
  return value.replace(/[&<>"\']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"' : "&quot;", "\'": "&#39;",
  })[character] ?? character);
}

/** Best-effort receipt: provider failure must not roll back an order. */
export async function sendOrderConfirmationEmail({ to, orderId }: OrderEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const testRecipient = process.env.RESEND_TEST_RECIPIENT?.trim();
  const sandboxSender = Boolean(from && from.toLowerCase().includes("onboarding@resend.dev"));

  // Never send sandbox-domain mail to arbitrary customers.
  if (sandboxSender && !testRecipient) {
    console.info("Order email skipped: sandbox sender requires RESEND_TEST_RECIPIENT.");
    return;
  }
  const recipient = testRecipient || to.trim();
  if (!apiKey || !from || !recipient) {
    console.info("Order email skipped: Resend API key, sender, or recipient is missing.");
    return;
  }

  const safeOrderId = escapeHtml(orderId);
  const siteUrl = escapeHtml(process.env.NEXT_PUBLIC_SITE_URL ?? "https://silver-syrniki-0c6a9e.netlify.app");
  const testNotice = testRecipient
    ? '<p style="padding:12px;background:#fff7e6;border:1px solid #f1d39a;border-radius:8px">این پیام در حالت آزمایشی است و به گیرنده آزمایشی فروشگاه ارسال شده است.</p>'
    : "";
  const html = '<div dir="rtl" style="font-family:Arial,sans-serif;line-height:2;color:#171717">' +
    testNotice +
    '<h2>سفارش شما ثبت شد</h2><p>سفارش شما با موفقیت در DRAGON STORE ثبت شده است.</p>' +
    '<p>شماره سفارش: <strong>' + safeOrderId + '</strong></p>' +
    '<p>وضعیت پرداخت: در انتظار پرداخت</p>' +
    '<p>ثبت سفارش به معنی پرداخت موفق نیست. پس از فعال‌شدن درگاه پرداخت، راهنمای پرداخت در حساب کاربری شما قرار می‌گیرد.</p>' +
    '<p><a href="' + siteUrl + '/account/orders/' + encodeURIComponent(orderId) + '">مشاهده سفارش</a></p></div>';
  const subject = testRecipient
    ? "آزمایش ایمیل سفارش در DRAGON STORE"
    : "ثبت سفارش شما در DRAGON STORE";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [recipient], subject, html }),
      cache: "no-store",
    });
    if (!response.ok) console.error("Resend order email failed:", response.status, (await response.text()).slice(0, 500));
  } catch (error) {
    console.error("Resend order email request failed:", error instanceof Error ? error.message : "Unknown error");
  }
}