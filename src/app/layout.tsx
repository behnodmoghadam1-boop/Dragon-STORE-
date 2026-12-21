import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "DRAGON STORE | فروشگاه تخصصی تکنولوژی",
    template: "%s | DRAGON STORE",
  },
  description: "بررسی و مقایسه گوشی موبایل، کنسول بازی، لپ‌تاپ و قطعات کامپیوتر در DRAGON STORE؛ همراه با مشخصات فنی و قیمت‌های مرجع بازار.",
  applicationName: "DRAGON STORE",
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}