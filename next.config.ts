import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "bfibekvzmnsfhzfmtvhf.supabase.co",
        pathname: "/storage/v1/object/public/product-images/**",
      },
      { protocol: "https", hostname: "pimcdn.sharafdg.com", pathname: "/cdn-cgi/image/**" },
      { protocol: "https", hostname: "img-prd-pim.poorvika.com", pathname: "/cdn-cgi/image/**" },
      { protocol: "https", hostname: "assets.mmsrg.com", pathname: "/isr/**" },
      { protocol: "https", hostname: "www.ultrapc.ma", pathname: "/49287/**" },
      { protocol: "https", hostname: "mobileplanet.ua", pathname: "/uploads/product/**" },
      { protocol: "https", hostname: "www.costco.com.au", pathname: "/medias/sys_master/images/**" },
    ],
  },
  reactStrictMode: true,
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
