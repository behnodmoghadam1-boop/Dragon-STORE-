"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {ArrowLeft,Scale} from "lucide-react";
const STORAGE_KEY="dragon-store-compare";
export default function CompareButton({slug}:{slug:string}){
 const [selected,setSelected]=useState(false);
 const [message,setMessage]=useState("");
 const router=useRouter();
 useEffect(()=>{try{const saved=JSON.parse(window.localStorage.getItem(STORAGE_KEY)??"[]");setSelected(Array.isArray(saved)&&saved.includes(slug));}catch{setSelected(false);}},[slug]);
 function toggle(){
  let current:string[]=[];
  try{const saved=JSON.parse(window.localStorage.getItem(STORAGE_KEY)??"[]");if(Array.isArray(saved))current=saved.filter((x):x is string=>typeof x==="string");}catch{current=[];}
  const next=current.includes(slug)?current.filter(x=>x!==slug):current.length<4?[...current,slug]:current;
  if(current.length>=4&&!current.includes(slug)){setMessage("حداکثر ۴ محصول را می‌توان مقایسه کرد.");return;}
  window.localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setSelected(next.includes(slug));setMessage("");
  router.push(next.length?"/compare?ids="+encodeURIComponent(next.join(",")):"/compare");
 }
 return <div className="flex items-center justify-between gap-2"><button type="button" onClick={toggle} className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 hover:border-[#9ce5df] hover:text-[#078a8b]"><Scale size={14}/>{selected?"حذف از مقایسه":"افزودن به مقایسه"}</button>{selected&&<Link href="/compare" className="inline-flex items-center gap-1 text-xs font-bold text-[#078a8b]">مقایسه‌ها <ArrowLeft size={13}/></Link>}{message&&<span role="status" className="text-[11px] text-[#078a8b]">{message}</span>}</div>;
}
