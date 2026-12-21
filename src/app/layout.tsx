import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "DRAGON STORE | فروشگاه تخصصی موبایل",
    template: "%s | DRAGON STORE",
  },
  description: "خرید و بررسی گوشی موبایل و لوازم جانبی از دراگون استور",
  applicationName: "DRAGON STORE",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
