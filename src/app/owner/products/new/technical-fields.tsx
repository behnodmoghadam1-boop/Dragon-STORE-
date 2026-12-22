"use client";

import { useMemo, useState } from "react";
import { PRODUCT_ATTRIBUTE_FIELDS } from "@/lib/product-attributes";

type Category={id:string;name:string;slug:string;parent_id:string|null};
type Brand={id:string;name:string};
export default function ProductTaxonomyFields({categories,brands}:{categories:Category[];brands:Brand[]}) {
 const [categoryId,setCategoryId]=useState("");
 const selected=categories.find(c=>c.id===categoryId);
 const fields=useMemo(()=>selected?PRODUCT_ATTRIBUTE_FIELDS[selected.slug]??[]:[],[selected]);
 const parents=categories.filter(c=>!c.parent_id);
 return <section className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
  <h2 className="font-bold">دسته، برند و مشخصات تخصصی</h2>
  <div className="grid gap-4 md:grid-cols-2">
   <label className="grid gap-2 text-sm font-medium">دسته‌بندی
    <select name="categoryId" value={categoryId} onChange={e=>setCategoryId(e.target.value)} className="rounded-xl border border-neutral-300 bg-white px-3 py-3"><option value="">بدون دسته‌بندی</option>{parents.map(parent=><optgroup key={parent.id} label={parent.name}><option value={parent.id}>{parent.name} (اصلی)</option>{categories.filter(c=>c.parent_id===parent.id).map(child=><option key={child.id} value={child.id}>{child.name}</option>)}</optgroup>)}</select>
   </label>
   <label className="grid gap-2 text-sm font-medium">برند
    <select name="brandId" defaultValue="" className="rounded-xl border border-neutral-300 bg-white px-3 py-3"><option value="">بدون برند</option>{brands.map(brand=><option key={brand.id} value={brand.id}>{brand.name}</option>)}</select>
   </label>
  </div>
  {selected&&<p className="text-xs text-neutral-500">دسته انتخاب‌شده: {selected.name}{fields.length?" — فیلدهای متناسب با این دسته نمایش داده شدند.":" — برای این دسته فعلاً فیلد تخصصی از پیش‌تعریف‌شده نداریم."}</p>}
  {!!fields.length&&<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{fields.map(field=><label key={field.key} className="grid gap-1 text-xs font-medium text-neutral-600">{field.label}{field.required&&<span className="text-red-600"> *</span>}<input name={"attribute_"+field.key} required={field.required??false} maxLength={300} placeholder={field.placeholder??field.label} className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900"/></label>)}</div>}
 </section>;
}
