export type ProductAttributeField = { key: string; label: string; group: string; placeholder?: string; required?: boolean };
export const PRODUCT_ATTRIBUTE_FIELDS: Record<string, ProductAttributeField[]> = {
 processors: [
  {key:"cpu_brand",label:"سازنده",group:"پردازنده",placeholder:"Intel / AMD",required:true},
  {key:"cpu_socket",label:"سوکت",group:"پردازنده",placeholder:"AM5 / LGA 1851",required:true},
  {key:"cpu_generation",label:"نسل",group:"پردازنده",placeholder:"نسل 15"},
  {key:"cpu_cores",label:"تعداد هسته",group:"پردازنده",placeholder:"8",required:true},
  {key:"cpu_threads",label:"تعداد رشته",group:"پردازنده",placeholder:"16"},
  {key:"cpu_frequency",label:"فرکانس",group:"پردازنده",placeholder:"3.8 تا 5.2 GHz",required:true},
  {key:"cpu_tdp",label:"توان حرارتی",group:"پردازنده",placeholder:"120W"}
 ],
 "graphics-cards":[
  {key:"gpu_model",label:"مدل تراشه گرافیکی",group:"کارت گرافیک",placeholder:"GeForce RTX 5070",required:true},
  {key:"gpu_memory",label:"حافظه گرافیک",group:"کارت گرافیک",placeholder:"12GB",required:true},
  {key:"gpu_memory_type",label:"نوع حافظه",group:"کارت گرافیک",placeholder:"GDDR7"},
  {key:"gpu_interface",label:"رابط اتصال",group:"کارت گرافیک",placeholder:"PCIe 5.0"},
  {key:"gpu_power",label:"توان مصرفی",group:"کارت گرافیک",placeholder:"250W"}
 ],
 motherboards:[
  {key:"motherboard_socket",label:"سوکت پردازنده",group:"مادربرد",placeholder:"AM5",required:true},
  {key:"motherboard_chipset",label:"چیپست",group:"مادربرد",placeholder:"X870",required:true},
  {key:"motherboard_form_factor",label:"فرم فاکتور",group:"مادربرد",placeholder:"ATX",required:true},
  {key:"ram_type",label:"نوع رم",group:"حافظه",placeholder:"DDR5",required:true},
  {key:"motherboard_ram_slots",label:"تعداد اسلات رم",group:"حافظه",placeholder:"4"},
  {key:"motherboard_max_ram",label:"حداکثر رم",group:"حافظه",placeholder:"256GB"}
 ],
 "computer-memory":[
  {key:"ram_type",label:"نسل رم",group:"حافظه رم",placeholder:"DDR5",required:true},
  {key:"ram_size",label:"ظرفیت",group:"حافظه رم",placeholder:"32GB",required:true},
  {key:"ram_speed",label:"سرعت",group:"حافظه رم",placeholder:"6000MT/s",required:true},
  {key:"ram_form_factor",label:"فرم فاکتور",group:"حافظه رم",placeholder:"DIMM / SO-DIMM"}
 ],
 "storage-drives":[
  {key:"storage_type",label:"نوع حافظه",group:"ذخیره‌سازی",placeholder:"NVMe SSD / SATA SSD / HDD",required:true},
  {key:"storage_capacity",label:"ظرفیت",group:"ذخیره‌سازی",placeholder:"1TB",required:true},
  {key:"storage_interface",label:"رابط",group:"ذخیره‌سازی",placeholder:"PCIe 4.0 / SATA",required:true},
  {key:"storage_form_factor",label:"فرم فاکتور",group:"ذخیره‌سازی",placeholder:"M.2 2280"}
 ],
 "power-supplies":[
  {key:"psu_wattage",label:"توان خروجی",group:"پاور",placeholder:"850W",required:true},
  {key:"psu_efficiency",label:"گواهی راندمان",group:"پاور",placeholder:"80+ Gold",required:true},
  {key:"psu_modular",label:"نوع کابل‌کشی",group:"پاور",placeholder:"Full Modular"}
 ],
 "pc-cases":[
  {key:"case_form_factor",label:"ابعاد کیس",group:"کیس",placeholder:"Mid Tower",required:true},
  {key:"case_motherboard_support",label:"پشتیبانی مادربرد",group:"کیس",placeholder:"ATX / mATX / ITX",required:true},
  {key:"case_max_gpu_length",label:"حداکثر طول کارت گرافیک",group:"کیس",placeholder:"360mm"}
 ],
 "pc-cooling":[
  {key:"cooling_type",label:"نوع خنک‌کننده",group:"خنک‌کننده",placeholder:"بادی / مایع",required:true},
  {key:"cooling_socket_support",label:"سوکت‌های پشتیبانی‌شده",group:"خنک‌کننده",placeholder:"AM5 / LGA 1700",required:true},
  {key:"cooling_radiator_size",label:"اندازه رادیاتور",group:"خنک‌کننده",placeholder:"360mm"}
 ],
 monitors:[
  {key:"monitor_size",label:"اندازه",group:"نمایشگر",placeholder:"27 اینچ",required:true},
  {key:"monitor_resolution",label:"رزولوشن",group:"نمایشگر",placeholder:"2560×1440",required:true},
  {key:"monitor_refresh_rate",label:"نرخ نوسازی",group:"نمایشگر",placeholder:"165Hz",required:true},
  {key:"monitor_panel",label:"نوع پنل",group:"نمایشگر",placeholder:"IPS / OLED",required:true}
 ],
 "gaming-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Intel Core Ultra 7",required:true},
  {key:"laptop_gpu",label:"کارت گرافیک",group:"سخت‌افزار لپ‌تاپ",placeholder:"RTX 5070",required:true},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"32GB DDR5",required:true},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"1TB NVMe",required:true},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"16 اینچ",required:true},
  {key:"laptop_resolution",label:"رزولوشن",group:"نمایشگر",placeholder:"2560×1600"},
  {key:"laptop_refresh_rate",label:"نرخ نوسازی",group:"نمایشگر",placeholder:"240Hz"},
  {key:"laptop_weight",label:"وزن",group:"بدنه",placeholder:"2.4kg"}
 ],
 "student-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Core i5 / Ryzen 5",required:true},
  {key:"laptop_gpu",label:"گرافیک",group:"سخت‌افزار لپ‌تاپ",placeholder:"Integrated / RTX",required:true},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"16GB",required:true},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"512GB SSD",required:true},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"14 اینچ",required:true},
  {key:"laptop_weight",label:"وزن",group:"بدنه",placeholder:"1.4kg"},
  {key:"laptop_battery",label:"باتری",group:"باتری",placeholder:"70Wh"}
 ],
 "business-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Core Ultra 5",required:true},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"16GB",required:true},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"512GB SSD",required:true},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"14 اینچ",required:true},
  {key:"laptop_weight",label:"وزن",group:"بدنه",placeholder:"1.3kg"},
  {key:"laptop_os",label:"سیستم‌عامل",group:"نرم‌افزار",placeholder:"Windows 11 Pro"}
 ],
 "workstation-laptops":[
  {key:"laptop_cpu",label:"پردازنده",group:"سخت‌افزار لپ‌تاپ",placeholder:"Core Ultra 9 / Ryzen 9",required:true},
  {key:"laptop_gpu",label:"کارت گرافیک",group:"سخت‌افزار لپ‌تاپ",placeholder:"RTX PRO",required:true},
  {key:"laptop_ram",label:"رم",group:"حافظه",placeholder:"64GB",required:true},
  {key:"laptop_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"2TB NVMe",required:true},
  {key:"laptop_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"16 اینچ",required:true},
  {key:"laptop_resolution",label:"رزولوشن",group:"نمایشگر",placeholder:"4K"},
  {key:"laptop_os",label:"سیستم‌عامل",group:"نرم‌افزار",placeholder:"Windows 11 Pro"}
 ],
 "phone-cases":[
  {key:"case_phone_model",label:"مدل گوشی سازگار",group:"سازگاری",placeholder:"iPhone 16 Pro Max",required:true},
  {key:"case_material",label:"جنس",group:"ساختار",placeholder:"TPU / Silicone",required:true},
  {key:"case_protection",label:"سطح محافظت",group:"ساختار",placeholder:"ضد ضربه"}
 ],
 "screen-protectors":[
  {key:"glass_phone_model",label:"مدل گوشی سازگار",group:"سازگاری",placeholder:"Galaxy S26 Ultra",required:true},
  {key:"glass_material",label:"جنس محافظ",group:"ساختار",placeholder:"Tempered Glass",required:true},
  {key:"glass_finish",label:"پوشش",group:"ساختار",placeholder:"شفاف / مات / حریم خصوصی"}
 ],
 "playstation-5":[
  {key:"console_edition",label:"نسخه",group:"کنسول",placeholder:"Disc / Digital",required:true},
  {key:"console_storage",label:"حافظه",group:"کنسول",placeholder:"1TB",required:true},
  {key:"console_region",label:"ریجن",group:"کنسول",placeholder:"Region 2"}
 ],
 "playstation-4":[
  {key:"console_edition",label:"مدل",group:"کنسول",placeholder:"Slim / Pro",required:true},
  {key:"console_storage",label:"حافظه",group:"کنسول",placeholder:"1TB",required:true}
 ],
 "xbox-series-xs":[
  {key:"console_edition",label:"مدل",group:"کنسول",placeholder:"Series X / Series S",required:true},
  {key:"console_storage",label:"حافظه",group:"کنسول",placeholder:"1TB",required:true}
 ],

 "mobile-phones":[
  {key:"phone_model_code",label:"کد مدل دقیق",group:"مدل و شبکه",placeholder:"مثلاً 23129RA5FL"},
  {key:"phone_network",label:"شبکه و سیم‌کارت",group:"مدل و شبکه",placeholder:"4G / 5G، Nano-SIM / eSIM"},
  {key:"phone_chipset",label:"پردازنده / چیپست",group:"سخت‌افزار",placeholder:"Snapdragon 7s Gen 3",required:true},
  {key:"phone_gpu",label:"پردازنده گرافیکی",group:"سخت‌افزار",placeholder:"Adreno 710"},
  {key:"phone_ram",label:"حافظه رم",group:"حافظه",placeholder:"8GB LPDDR4X",required:true},
  {key:"phone_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"256GB UFS 2.2",required:true},
  {key:"phone_display",label:"نمایشگر",group:"نمایشگر",placeholder:"6.67 اینچ AMOLED",required:true},
  {key:"phone_refresh_rate",label:"نرخ نوسازی",group:"نمایشگر",placeholder:"120Hz"},
  {key:"phone_rear_camera",label:"دوربین اصلی",group:"دوربین",placeholder:"108MP + 8MP + 2MP"},
  {key:"phone_front_camera",label:"دوربین سلفی",group:"دوربین",placeholder:"20MP"},
  {key:"phone_battery",label:"ظرفیت باتری",group:"باتری",placeholder:"5500mAh",required:true},
  {key:"phone_charging",label:"توان شارژ",group:"باتری",placeholder:"33W"},
  {key:"phone_os",label:"سیستم‌عامل هنگام عرضه",group:"نرم‌افزار",placeholder:"Android 15"},
  {key:"phone_ip_rating",label:"استاندارد مقاومت",group:"بدنه",placeholder:"IP54"}
 ],
 "tablets":[
  {key:"tablet_chipset",label:"پردازنده / چیپست",group:"سخت‌افزار",placeholder:"Exynos 1580",required:true},
  {key:"tablet_ram",label:"حافظه رم",group:"حافظه",placeholder:"8GB",required:true},
  {key:"tablet_storage",label:"حافظه داخلی",group:"حافظه",placeholder:"128GB",required:true},
  {key:"tablet_display",label:"نمایشگر",group:"نمایشگر",placeholder:"10.9 اینچ LCD",required:true},
  {key:"tablet_resolution",label:"وضوح تصویر",group:"نمایشگر",placeholder:"2304 × 1440"},
  {key:"tablet_refresh_rate",label:"نرخ نوسازی",group:"نمایشگر",placeholder:"90Hz"},
  {key:"tablet_camera",label:"دوربین‌ها",group:"دوربین",placeholder:"13MP پشت / 12MP جلو"},
  {key:"tablet_battery",label:"باتری",group:"باتری",placeholder:"8000mAh"},
  {key:"tablet_connectivity",label:"اتصالات",group:"اتصالات",placeholder:"Wi-Fi / 5G"},
  {key:"tablet_os",label:"سیستم‌عامل",group:"نرم‌افزار",placeholder:"Android 15"}
 ],
 "headphones":[
  {key:"audio_type",label:"نوع محصول",group:"صدا",placeholder:"Over-ear / In-ear",required:true},
  {key:"audio_connection",label:"اتصال",group:"اتصالات",placeholder:"Bluetooth 5.3 / USB-C",required:true},
  {key:"audio_noise_cancellation",label:"حذف نویز فعال",group:"صدا",placeholder:"ANC"},
  {key:"audio_driver",label:"درایور",group:"صدا",placeholder:"40mm Dynamic"},
  {key:"audio_battery",label:"عمر باتری",group:"باتری",placeholder:"تا 60 ساعت"},
  {key:"audio_charging",label:"شارژ",group:"باتری",placeholder:"USB-C"},
  {key:"audio_microphones",label:"میکروفون",group:"مکالمه",placeholder:"تعداد و قابلیت حذف نویز"},
  {key:"audio_codecs",label:"کدک‌های صوتی",group:"صدا",placeholder:"AAC / SBC / LDAC"},
  {key:"audio_water_resistance",label:"مقاومت در برابر آب",group:"بدنه",placeholder:"IPX4"},
  {key:"audio_weight",label:"وزن",group:"بدنه",placeholder:"250g"}
 ],
 "smartwatches":[
  {key:"watch_display",label:"نمایشگر",group:"نمایشگر",placeholder:"AMOLED",required:true},
  {key:"watch_case_size",label:"اندازه بدنه",group:"بدنه",placeholder:"46mm",required:true},
  {key:"watch_material",label:"جنس بدنه",group:"بدنه",placeholder:"Stainless steel / Aluminum"},
  {key:"watch_gps",label:"موقعیت‌یابی",group:"اتصالات",placeholder:"GPS چندگانه"},
  {key:"watch_sensors",label:"حسگرها",group:"سلامت و فعالیت",placeholder:"ضربان قلب، اکسیژن خون، شتاب‌سنج"},
  {key:"watch_battery",label:"عمر باتری",group:"باتری",placeholder:"تا 14 روز"},
  {key:"watch_water_resistance",label:"مقاومت در برابر آب",group:"بدنه",placeholder:"5 ATM"},
  {key:"watch_os",label:"سیستم‌عامل",group:"نرم‌افزار",placeholder:"Wear OS"},
  {key:"watch_compatibility",label:"سازگاری",group:"نرم‌افزار",placeholder:"Android / iOS"}
 ],
 "speakers":[
  {key:"speaker_output",label:"توان خروجی",group:"صدا",placeholder:"40W",required:true},
  {key:"speaker_drivers",label:"بلندگوها",group:"صدا",placeholder:"Woofer / Tweeter"},
  {key:"speaker_battery",label:"عمر باتری",group:"باتری",placeholder:"تا 20 ساعت"},
  {key:"speaker_charging",label:"درگاه شارژ",group:"اتصالات",placeholder:"USB-C"},
  {key:"speaker_connectivity",label:"اتصالات",group:"اتصالات",placeholder:"Bluetooth 5.1 / AUX",required:true},
  {key:"speaker_water_resistance",label:"مقاومت در برابر آب",group:"بدنه",placeholder:"IP67"},
  {key:"speaker_frequency",label:"بازه فرکانسی",group:"صدا",placeholder:"60Hz–20kHz"}
 ],
 "televisions":[
  {key:"tv_screen_size",label:"اندازه نمایشگر",group:"نمایشگر",placeholder:"55 اینچ",required:true},
  {key:"tv_panel_type",label:"نوع پنل",group:"نمایشگر",placeholder:"QLED / Neo QLED"},
  {key:"tv_resolution",label:"وضوح تصویر",group:"نمایشگر",placeholder:"4K UHD",required:true},
  {key:"tv_refresh_rate",label:"نرخ نوسازی",group:"نمایشگر",placeholder:"100 / 120Hz"},
  {key:"tv_hdr",label:"فرمت HDR",group:"تصویر",placeholder:"HDR10+ / HLG"},
  {key:"tv_processor",label:"پردازنده تصویر",group:"تصویر",placeholder:"Quantum Processor 4K"},
  {key:"tv_os",label:"سیستم‌عامل",group:"نرم‌افزار",placeholder:"Tizen"},
  {key:"tv_ports",label:"درگاه‌ها",group:"اتصالات",placeholder:"HDMI 2.1 / USB"}
 ],
 "console-accessories":[
  {key:"accessory_compatibility",label:"دستگاه‌های سازگار",group:"سازگاری",placeholder:"PS5 / PS4 / PC",required:true},
  {key:"accessory_connection",label:"نوع اتصال",group:"اتصالات",placeholder:"Wireless / USB"},
  {key:"accessory_battery",label:"باتری / منبع تغذیه",group:"تغذیه",placeholder:"باتری داخلی / کابل USB-C"},
  {key:"accessory_features",label:"قابلیت‌ها",group:"ویژگی‌ها",placeholder:"Haptic feedback / Adaptive triggers"},
  {key:"accessory_dimensions",label:"ابعاد",group:"مشخصات فیزیکی",placeholder:"ابعاد دقیق"},
  {key:"accessory_weight",label:"وزن",group:"مشخصات فیزیکی",placeholder:"280g"},
  {key:"wheel_rotation",label:"زاویه چرخش فرمان",group:"فرمان بازی",placeholder:"900 درجه"},
  {key:"wheel_pedals",label:"پدال‌ها",group:"فرمان بازی",placeholder:"گاز، ترمز، کلاچ"}
 ],
 "cables":[
  {key:"cable_connector",label:"نوع کانکتور",group:"اتصالات",placeholder:"USB-C to USB-C",required:true},
  {key:"cable_power",label:"حداکثر توان",group:"عملکرد",placeholder:"100W / 240W",required:true},
  {key:"cable_data_speed",label:"سرعت انتقال داده",group:"عملکرد",placeholder:"USB 2.0 / 480Mbps"},
  {key:"cable_length",label:"طول کابل",group:"مشخصات فیزیکی",placeholder:"1.8m"},
  {key:"cable_material",label:"جنس روکش",group:"مشخصات فیزیکی",placeholder:"Nylon braided"},
  {key:"cable_standard",label:"استاندارد",group:"سازگاری",placeholder:"USB PD 3.1 / MFi"}
 ],
 "chargers":[
  {key:"charger_max_power",label:"حداکثر توان خروجی",group:"توان",placeholder:"65W",required:true},
  {key:"charger_ports",label:"تعداد و نوع درگاه",group:"اتصالات",placeholder:"2×USB-C + 1×USB-A",required:true},
  {key:"charger_protocols",label:"پروتکل‌های شارژ",group:"سازگاری",placeholder:"PD 3.0 / PPS / QC"},
  {key:"charger_output_profiles",label:"پروفایل خروجی",group:"توان",placeholder:"5V/3A, 9V/3A, 20V/3.25A"},
  {key:"charger_input",label:"ورودی",group:"توان",placeholder:"100–240V"},
  {key:"charger_plug",label:"نوع دوشاخه",group:"مشخصات فیزیکی",placeholder:"EU / UK / US"}
 ],
 "hair-dryers":[
  {key:"dryer_model",label:"شماره مدل",group:"مدل",placeholder:"HD16 / BHD510"},
  {key:"dryer_power",label:"توان مصرفی",group:"عملکرد",placeholder:"1600W",required:true},
  {key:"dryer_motor",label:"نوع موتور",group:"عملکرد",placeholder:"Digital motor"},
  {key:"dryer_heat_settings",label:"تنظیمات دما",group:"تنظیمات",placeholder:"3 حالت"},
  {key:"dryer_speed_settings",label:"تنظیمات سرعت",group:"تنظیمات",placeholder:"3 حالت"},
  {key:"dryer_technology",label:"فناوری",group:"عملکرد",placeholder:"کنترل هوشمند حرارت"},
  {key:"dryer_attachments",label:"سری‌ها و اقلام همراه",group:"اقلام همراه",placeholder:"Diffuser / Concentrator"},
  {key:"dryer_cable_length",label:"طول کابل",group:"مشخصات فیزیکی",placeholder:"2.8m"}
 ],
 "holders":[
  {key:"holder_mount",label:"نوع نصب",group:"نصب",placeholder:"رومیزی / دریچه کولر / داشبورد",required:true},
  {key:"holder_compatibility",label:"سازگاری",group:"سازگاری",placeholder:"MagSafe / گوشی 4 تا 7 اینچ"},
  {key:"holder_material",label:"جنس",group:"ساختار",placeholder:"Aluminum alloy / ABS"},
  {key:"holder_rotation",label:"قابلیت چرخش",group:"تنظیمات",placeholder:"360 درجه"},
  {key:"holder_adjustability",label:"قابلیت تنظیم",group:"تنظیمات",placeholder:"ارتفاع و زاویه"},
  {key:"holder_power",label:"شارژ بی‌سیم",group:"قابلیت‌ها",placeholder:"15W / ندارد"}
 ],
 "mixers":[
  {key:"mixer_power",label:"توان موتور",group:"عملکرد",placeholder:"500W",required:true},
  {key:"mixer_speeds",label:"تنظیمات سرعت",group:"تنظیمات",placeholder:"5 سرعت + Turbo"},
  {key:"mixer_attachments",label:"سری‌ها",group:"اقلام همراه",placeholder:"همزن و خمیرزن"},
  {key:"mixer_bowl",label:"کاسه",group:"مشخصات فیزیکی",placeholder:"بدون کاسه / 3.5L"},
  {key:"mixer_capacity",label:"ظرفیت",group:"مشخصات فیزیکی",placeholder:"3.5 لیتر"},
  {key:"mixer_body_material",label:"جنس بدنه",group:"ساختار",placeholder:"ABS"}
 ],
 "power-banks":[
  {key:"powerbank_capacity",label:"ظرفیت اسمی",group:"باتری",placeholder:"20000mAh",required:true},
  {key:"powerbank_energy",label:"انرژی",group:"باتری",placeholder:"74Wh"},
  {key:"powerbank_max_output",label:"حداکثر توان خروجی",group:"توان",placeholder:"100W",required:true},
  {key:"powerbank_ports",label:"درگاه‌ها",group:"اتصالات",placeholder:"2×USB-C + 1×USB-A"},
  {key:"powerbank_input",label:"توان ورودی",group:"توان",placeholder:"65W"},
  {key:"powerbank_protocols",label:"پروتکل‌ها",group:"سازگاری",placeholder:"PD 3.0 / QC"},
  {key:"powerbank_weight",label:"وزن",group:"مشخصات فیزیکی",placeholder:"490g"}
 ],
};
export const ALL_PRODUCT_ATTRIBUTE_FIELDS = Object.values(PRODUCT_ATTRIBUTE_FIELDS).flat();
