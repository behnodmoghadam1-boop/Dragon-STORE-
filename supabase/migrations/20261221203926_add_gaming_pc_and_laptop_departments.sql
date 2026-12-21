insert into public.categories (name, slug, description, parent_id, sort_order, is_active)
values
('کنسول بازی','gaming-consoles','پلی‌استیشن، ایکس‌باکس و سایر کنسول‌های بازی',null,60,true),
('قطعات کامپیوتر','computer-components','پردازنده، کارت گرافیک، رم، مادربرد و قطعات اسمبل سیستم',null,70,true),
('لپ‌تاپ','laptops','لپ‌تاپ‌های گیمینگ، دانشجویی، اداری و حرفه‌ای',null,80,true)
on conflict (slug) do update set name=excluded.name, description=excluded.description, is_active=true;

with roots as (
 select id, slug from public.categories where slug in ('gaming-consoles','computer-components','laptops')
), children(name,slug,description,parent_slug,sort_order) as (
 values
 ('پلی‌استیشن ۵','playstation-5','تمام مدل‌های PS5 و نسخه‌های دیجیتال و دیسک‌خور','gaming-consoles',10),
 ('پلی‌استیشن ۴','playstation-4','کنسول‌ها و مدل‌های PS4','gaming-consoles',20),
 ('ایکس‌باکس سری X و S','xbox-series-xs','کنسول‌های Xbox Series X و Series S','gaming-consoles',30),
 ('ایکس‌باکس وان','xbox-one','مدل‌های Xbox One','gaming-consoles',40),
 ('کنسول و لوازم جانبی','console-accessories','دسته، هدست و تجهیزات کنسول','gaming-consoles',50),
 ('پردازنده (CPU)','processors','پردازنده‌های Intel و AMD','computer-components',10),
 ('کارت گرافیک (GPU)','graphics-cards','کارت گرافیک گیمینگ و حرفه‌ای','computer-components',20),
 ('مادربرد','motherboards','مادربردهای Intel و AMD','computer-components',30),
 ('حافظه رم (RAM)','computer-memory','رم دسکتاپ و لپ‌تاپ','computer-components',40),
 ('حافظه SSD و HDD','storage-drives','حافظه‌های ذخیره‌سازی','computer-components',50),
 ('منبع تغذیه (PSU)','power-supplies','پاور و منبع تغذیه کامپیوتر','computer-components',60),
 ('کیس کامپیوتر','pc-cases','کیس و تجهیزات اسمبل','computer-components',70),
 ('خنک‌کننده و فن','pc-cooling','خنک‌کننده بادی، مایع و فن','computer-components',80),
 ('مانیتور','monitors','مانیتور اداری، طراحی و گیمینگ','computer-components',90),
 ('کیبورد و ماوس','keyboards-mice','تجهیزات ورودی کامپیوتر','computer-components',100),
 ('لپ‌تاپ گیمینگ','gaming-laptops','لپ‌تاپ مخصوص بازی و پردازش سنگین','laptops',10),
 ('لپ‌تاپ دانشجویی و روزمره','student-laptops','لپ‌تاپ سبک برای درس و استفاده روزمره','laptops',20),
 ('لپ‌تاپ اداری و تجاری','business-laptops','لپ‌تاپ‌های کاری و سازمانی','laptops',30),
 ('لپ‌تاپ حرفه‌ای و ورک‌استیشن','workstation-laptops','لپ‌تاپ‌های طراحی، مهندسی و تولید محتوا','laptops',40)
)
insert into public.categories (name,slug,description,parent_id,sort_order,is_active)
select c.name,c.slug,c.description,r.id,c.sort_order,true
from children c join roots r on r.slug=c.parent_slug
on conflict (slug) do update set
 name=excluded.name, description=excluded.description, parent_id=excluded.parent_id,
 sort_order=excluded.sort_order, is_active=true;
