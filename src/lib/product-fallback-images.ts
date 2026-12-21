export type ProductFallbackImage = { src: string; alt: string; source: string };

export const PRODUCT_FALLBACK_IMAGES: Record<string, ProductFallbackImage> = {
  "samsung-galaxy-a17-4g-128-4": {
    src: "https://pimcdn.sharafdg.com/cdn-cgi/image/width%3D600%2Cheight%3D600%2Cfit%3Dpad%2Cformat%3Dwebp%2Cquality%3D70/images/S500940360_1?1779449805%3Fg=0",
    alt: "Samsung Galaxy A17 4G front and rear",
    source: "Sharaf DG",
  },
  "apple-iphone-17-256": {
    src: "https://img-prd-pim.poorvika.com/cdn-cgi/image/width%3D500%2Cheight%3D500%2Cquality%3D75/product/Apple-iphone-17-lavender-256gb-Front-Back-View.png",
    alt: "Apple iPhone 17 front and rear",
    source: "Poorvika",
  },
  "playstation-5-slim-digital-cfi21": {
    src: "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_164931757?align=center&ex=697&ey=523&format=webp&quality=60&resizesource=&sp=yes&strip=yes&trim=yes&unsharp=0.5x0.5&x=697&y=523",
    alt: "PlayStation 5 Slim Digital console and controller",
    source: "MediaMarkt",
  },
  "gigabyte-rtx-5070-windforce-oc-sff-12gb": {
    src: "https://www.ultrapc.ma/49287/gigabyte-geforce-rtx-5070-windforce-oc-sff-12go-gddr7.jpg",
    alt: "Gigabyte GeForce RTX 5070 Windforce OC SFF graphics card",
    source: "UltraPC",
  },
  "samsung-galaxy-a36-5g-128-8": {
    src: "https://mobileplanet.ua/uploads/product/2025-05-05/samsung-galaxy-a36-5g-8-256gb-awesome-white-sm-a36-338699.webp",
    alt: "Samsung Galaxy A36 5G front and rear",
    source: "MobilePlanet",
  },
  "samsung-galaxy-a57-128-8": {
    src: "https://www.costco.com.au/medias/sys_master/images/h93/hff/449114992082974.jpg",
    alt: "Samsung Galaxy A57 front and rear",
    source: "Costco",
  },
};

export function getProductFallbackImage(slug: string): ProductFallbackImage | null {
  return PRODUCT_FALLBACK_IMAGES[slug] ?? null;
}
