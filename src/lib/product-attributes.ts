export type ProductAttributeField = { key: string; label: string; group: string; placeholder?: string };
export const PRODUCT_ATTRIBUTE_FIELDS: Record<string, ProductAttributeField[]> = {
 processors: [
  {key:"cpu_brand",label:"سازنده",group:"پردازنده",placeholder:"Intel / AMD"},
  {key:"cpu_socket",label:"سوکت",group:"پردازنده",placeholder:"AM5 / LGA 1851"},
  {key:"cpu_generation",label:"نسل",group:"پردازنده",placeholder:"نسل 15"},
  {key:"cpu_cores",label:"تعداد هسته",group:"پردازنده",placeholder:"8"},
  {key:"cpu_threads",label:"تعداد رشته",group:"پردازنده",placeholder:"16"},
  {key:"cpu_frequency",label:"فرکانس",group:"پردازنده",placeholder:"3.8 تا 5.2 GHz"},
  {key:"cpu_tdp",label:"توان حرارتی",group:"پردازنده",placeholder:"120W"}
 ],
 "graphics-cards":[
  {key:"gpu_model",label:"مدل تراشه گرافیکی",group:"کارت گرافیک",placeholder:"GeForce RTX 5070"},
  {key:"gpu_memory",label:"حافظه گرافیک",group:"کارت گرافیک",placeholder:"12GB"},
  {key:"gpu_memory_type",label:"نوع حافظه",group:"کارت گرافیک",placeholder:"GDDR7"},
  {key:"gpu_interface",label:"رابط اتصال",group:"کارت گرافیک",placeholder:"PCIe 5.0"},
  {key:"gpu_power",label:"توان مصرفی",group:"کارت گرافیک",placeholder:"250W"}
 ],
 motherboards:[
  {key:"motherboard_socket",label:"سوکت پردازنده",group:"مادربرد",placeholder:"AM5"},
  {key:"motherboard_chipset",label:"چیپست",group:"مادربرد",placeholder:"X870"},
  {key:"motherboard_form_factor",label:"فرم فاکتور",group:"مادربرد",placeholder:"ATX"},
  {key:"ram_type",label:"نوع رم",group:"حافظه",placeholder:"DDR5"},
  {key:"motherboard_ram_slots",label:"تعداد اسلات رم",group:"حافظه",placeholder:"4"},
  {key:"motherboard_max_ram",label:"حداکثر رم",group:"حافظه",placeholder:"256GB"}
 ],
 "computer-memory":[
  {key:"ram_type",label:"نسل رم",group:"حافظه رم",placeholder:"DDR5"},
  {key:"ram_size",label:"ظرفیت",group:"حافظه رم",placeholder:"32GB"},
  {key:"ram_speed",label:"سرعت",group:"حافظه رم",placeholder:"6000MT/s"},
  {key:"ram_form_factor",label:"فرم فاکتور",group:"حافظه رم",placeholder:"DIMM / SO-DIMM"}
 ],
 "storage-drives":[
  {key:"storage_type",label:"نوع حافظه",group:"ذخیره‌سازی",placeholder:"NVMe SSD / SATA SSD / HDD"},
  {key:"storage_capacity",label:"ظرفیت",group:"ذخیره‌سازی",placeholder:"1TB"},
  {key:"storage_interface",label:"رابط",group:"ذخیره‌سازی",placeholder:"PCIe 4.0 / SATA"},
  {key:"storage_form_factor",label:"فرم فاکتور",group:"ذخیره‌سازی",placeholder:"M.2 2280"}
 ],
 "power-supplies":[
  {key:"psu_wattage",label:"توان خروجی",group:"پاور",placeholder:"850W"},
  {key:"psu_efficiency",label:"گواهی راندمان",group:"پاور",placeholder:"80+ Gold"},
  {key:"psu_modular",label:"نوع کابل‌کشی",group:"پاور",placeholder:"Full Modular"}
 ],
 "pc-cases":[
  {key:"case_form_factor",label:"ابعاد کیس",group:"کیس",placeholder:"Mid Tower"},
  {key:"case_motherboard_support",label:"پشتیبانی مادربرد",group:"کیس",placeholder:"ATX / mATX / ITX"},
  {key:"case_max_gpu_length",label:"حداکثر طول کارت گرافیک",group:"کیس",placeholder:"360mm"}
 ],
 "pc-cooling":[
  {key:"cooling_type",label:"نوع خنک‌کننده",group:"خنک‌کننده",placeholder:"بادی / مایع"},
  {key:"cooling_socket_support",label:"سوکت‌های پشتیبانی‌شده",group:"خنک‌کننده",placeholder:"AM5 / LGA 1700"},
  {key:"cooling_radiator_size",label:"اندازه رادیاتور",group:"خنک‌کننده",placeholder:"360mm"}
 ],
 monitors:[
  {key:"monitor_size",label:"اندازه",group:"نمایشگر",placeholder:"27 اینچ"},
  {key:"monitor_resolution",label:"رزولوشن",group:"نمایشگر",placeholder:"2560×1440"},
  {key:"monitor_refresh_rate",label:"نرخ نوسازی",group:"نمایشگر",placeholder:"165Hz"},
  {key:"monitor_panel",label:"نوع پنل",group:"نمایشگر",placeholder:"IPS / OLED"}
 ],
 "gaming-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Intel Core Ultra 7"},
  {key:"laptop_gpu",label:"کارت گرافیک",group:"سخت‌افزار لپ‌تاپ",placeholder:"RTX 5070"},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"32GB DDR5"},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"1TB NVMe"},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"16 اینچ"},
  {key:"laptop_resolution",label:"رزولوشن",group:"نمایشگر",placeholder:"2560×1600"},
  {key:"laptop_refresh_rate",label:"نرخ نوسازی",group:"نمایشگر",placeholder:"240Hz"},
  {key:"laptop_weight",label:"وزن",group:"بدنه",placeholder:"2.4kg"}
 ],
 "student-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Core i5 / Ryzen 5"},
  {key:"laptop_gpu",label:"گرافیک",group:"سخت‌افزار لپ‌تاپ",placeholder:"Integrated / RTX"},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"16GB"},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"512GB SSD"},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"14 اینچ"},
  {key:"laptop_weight",label:"وزن",group:"بدنه",placeholder:"1.4kg"},
  {key:"laptop_battery",label:"باتری",group:"باتری",placeholder:"70Wh"}
 ],
 "business-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Core Ultra 5"},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"16GB"},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"512GB SSD"},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"14 اینچ"},
  {key:"laptop_weight",label:"وزن",group:"بدنه",placeholder:"1.3kg"},
  {key:"laptop_os",label:"سیستم‌عامل",group:"نرم‌افزار",placeholder:"Windows 11 Pro"}
 ],
 "workstation-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Core Ultra 9 / Ryzen 9"},
  {key:"laptop_gpu",label:"کارت گرافیک",group:"سخت‌افزار لپ‌تاپ",placeholder:"RTX PRO"},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"64GB"},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"2TB NVMe"},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"16 اینچ"},
  {key:"laptop_resolution",label:"رزولوشن",group:"نمایشگر",placeholder:"4K"},
  {key:"laptop_os",label:"سیستم‌عامل",group:"نرم‌افزار",placeholder:"Windows 11 Pro"}
 ],
 "phone-cases":[
  {key:"case_phone_model",label:"مدل گوشی سازگار",group:"سازگاری",placeholder:"iPhone 16 Pro Max"},
  {key:"case_material",label:"جنس",group:"ساختار",placeholder:"TPU / Silicone"},
  {key:"case_protection",label:"سطح محافظت",group:"ساختار",placeholder:"ضد ضربه"}
 ],
 "screen-protectors":[
  {key:"glass_phone_model",label:"مدل گوشی سازگار",group:"سازگاری",placeholder:"Galaxy S26 Ultra"},
  {key:"glass_material",label:"جنس محافظ",group:"ساختار",placeholder:"Tempered Glass"},
  {key:"glass_finish",label:"پوشش",group:"ساختار",placeholder:"شفاف / مات / حریم خصوصی"}
 ],
 "playstation-5":[
  {key:"console_edition",label:"نسخه",group:"کنسول",placeholder:"Disc / Digital"},
  {key:"console_storage",label:"حافظه",group:"کنسول",placeholder:"1TB"},
  {key:"console_region",label:"ریجن",group:"کنسول",placeholder:"Region 2"}
 ],
 "playstation-4":[
  {key:"console_edition",label:"مدل",group:"کنسول",placeholder:"Slim / Pro"},
  {key:"console_storage",label:"حافظه",group:"کنسول",placeholder:"1TB"}
 ],
 "xbox-series-xs":[
  {key:"console_edition",label:"مدل",group:"کنسول",placeholder:"Series X / Series S"},
  {key:"console_storage",label:"حافظه",group:"کنسول",placeholder:"1TB"}
 ]
};
export const ALL_PRODUCT_ATTRIBUTE_FIELDS = Object.values(PRODUCT_ATTRIBUTE_FIELDS).flat();
