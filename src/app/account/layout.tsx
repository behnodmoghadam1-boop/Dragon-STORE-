import type { ReactNode } from "react";
import StoreHeader from "@/components/store-header";
import MobileDock from "@/components/mobile-dock";

export default function AccountLayout({children}:{children:ReactNode}) {
  return <div className="pb-24 md:pb-0"><StoreHeader/>{children}<MobileDock/></div>;
}
