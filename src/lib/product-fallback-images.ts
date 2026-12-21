export type ProductFallbackImage = { src: string; alt: string; source: string };

const image = (file: string, alt: string): ProductFallbackImage => ({
  src: `/catalog/${file}.svg`,
  alt,
  source: "تصویر طراحی‌شده برای DRAGON STORE",
});

const CATEGORY_IMAGES: Record<string, ProductFallbackImage> = {
  "mobile-phones": image("smartphone", "تصویر نمایشی گوشی هوشمند"),
  "smartwatches": image("smartwatch", "تصویر نمایشی ساعت هوشمند"),
  "headphones": image("headphones", "تصویر نمایشی هدفون بی‌سیم"),
  "tablets": image("tablet", "تصویر نمایشی تبلت"),
  "speakers": image("speaker", "تصویر نمایشی اسپیکر"),
  "gaming-consoles": image("console", "تصویر نمایشی کنسول بازی"),
  "playstation-5": image("console", "تصویر نمایشی کنسول بازی"),
  "playstation-4": image("console", "تصویر نمایشی کنسول بازی"),
  "playstation-3": image("console", "تصویر نمایشی کنسول بازی"),
  "xbox-series-xs": image("console", "تصویر نمایشی کنسول بازی"),
  "xbox-one": image("console", "تصویر نمایشی کنسول بازی"),
  "xbox-360": image("console", "تصویر نمایشی کنسول بازی"),
  "console-accessories": image("game-controller", "تصویر نمایشی دسته بازی"),
  "laptops": image("laptop", "تصویر نمایشی لپ‌تاپ"),
  "gaming-laptops": image("laptop", "تصویر نمایشی لپ‌تاپ گیمینگ"),
  "student-laptops": image("laptop", "تصویر نمایشی لپ‌تاپ"),
  "business-laptops": image("laptop", "تصویر نمایشی لپ‌تاپ اداری"),
  "workstation-laptops": image("laptop", "تصویر نمایشی ورک‌استیشن"),
  "computer-components": image("pc-components", "تصویر نمایشی قطعات کامپیوتر"),
  "processors": image("pc-components", "تصویر نمایشی پردازنده"),
  "graphics-cards": image("pc-components", "تصویر نمایشی کارت گرافیک"),
  "motherboards": image("pc-components", "تصویر نمایشی مادربرد"),
  "computer-memory": image("pc-components", "تصویر نمایشی حافظه رم"),
  "storage-drives": image("pc-components", "تصویر نمایشی حافظه ذخیره‌سازی"),
  "power-supplies": image("pc-components", "تصویر نمایشی منبع تغذیه"),
  "pc-cases": image("pc-components", "تصویر نمایشی کیس کامپیوتر"),
  "pc-cooling": image("pc-components", "تصویر نمایشی خنک‌کننده کامپیوتر"),
  "monitors": image("tv", "تصویر نمایشی مانیتور"),
  "keyboards-mice": image("pc-components", "تصویر نمایشی لوازم کامپیوتر"),
  "televisions": image("tv", "تصویر نمایشی تلویزیون"),
  "chargers": image("charger", "تصویر نمایشی شارژر"),
  "cables": image("charger", "تصویر نمایشی کابل و شارژر"),
  "power-banks": image("charger", "تصویر نمایشی پاوربانک"),
  "holders": image("charger", "تصویر نمایشی پایه و هولدر"),
  "accessories": image("charger", "تصویر نمایشی لوازم جانبی"),
  "phone-cases": image("smartphone", "تصویر نمایشی قاب گوشی"),
  "screen-protectors": image("smartphone", "تصویر نمایشی محافظ صفحه"),
  "hair-dryers": image("hairdryer", "تصویر نمایشی سشوار"),
  "mixers": image("mixer", "تصویر نمایشی همزن"),
  "home-appliances": image("hairdryer", "تصویر نمایشی لوازم خانگی برقی"),
};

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

function inferCategory(slug: string): string | null {
  const s = slug.toLowerCase();
  if (/watch|smartwatch/.test(s)) return "smartwatches";
  if (/headphone|airpods|galaxy-buds|soundcore-q/.test(s)) return "headphones";
  if (/ipad|galaxy-tab|redmi-pad|xiaomi-pad|lenovo-tab/.test(s)) return "tablets";
  if (/speaker|sound-outdoor|charge-5|srs-xb|motion-plus/.test(s)) return "speakers";
  if (/dualsense|controller|g29|switch-pro/.test(s)) return "console-accessories";
  if (/playstation|xbox|nintendo-switch/.test(s)) return "gaming-consoles";
  if (/iphone|galaxy-[a-z0-9]|redmi-note|poco-|pixel-|oneplus-|oppo-|honor-/.test(s)) return "mobile-phones";
  if (/laptop|vivobook|thinkpad|ideapad|victus|tuf-gaming|lenovo-v/.test(s)) return "laptops";
  if (/monitor|odyssey|ultragear|s2722/.test(s)) return "monitors";
  if (/tv-|television|qled|oled|mini-led/.test(s)) return "televisions";
  if (/hair-dryer|supersonic|s5000-hair/.test(s)) return "hair-dryers";
  if (/mixer|mfq|hmp30/.test(s)) return "mixers";
  if (/liquid-air|rugged-armor|phone-case|case-iphone|case-galaxy/.test(s)) return "phone-cases";
  if (/ultraglass|glas-tr|screen-protector|tempered-glass/.test(s)) return "screen-protectors";
  if (/prime-20000|blade-100w|power-bank|powerbank/.test(s)) return "power-banks";
  if (/mx-master|blackwidow|rival-5/.test(s)) return "keyboards-mice";
  if (/charger|gan|nexode|cable|usb-c|holder/.test(s)) return "chargers";
  if (/rtx|radeon|ryzen|core-|cpu|motherboard|ram|ddr[45]|ssd|sn850|990-pro|ak620|hyper-212/.test(s)) return "computer-components";
  return null;
}

export function getProductFallbackImage(slug: string, categorySlug?: string | null): ProductFallbackImage | null {
  const exact = PRODUCT_FALLBACK_IMAGES[slug];
  if (exact) return exact;
  const category = categorySlug || inferCategory(slug);
  return category ? CATEGORY_IMAGES[category] ?? null : null;
}

export function getCategoryFallbackImage(categorySlug: string): ProductFallbackImage | null {
  return CATEGORY_IMAGES[categorySlug] ?? null;
}
