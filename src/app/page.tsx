import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Headphones, PackageCheck, ShieldCheck, Smartphone, Truck, Layers3, Sparkles, Gamepad2, Cpu, Laptop, ShoppingCart, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";



export default async function HomePage() {
  let categories: {id:string;name:string;slug:string;description:string|null}[] = [];
  try { const supabase = await createClient(); const {data} = await supabase.from("categories").select("id,name,slug,description").eq("is_active",true).is("parent_id",null).order("sort_order").limit(12); categories = data ?? []; } catch {}
  const icons = [Smartphone, Layers3, ShieldCheck, Sparkles, Headphones, PackageCheck, Gamepad2, Cpu, Laptop, Gamepad2, Cpu, Laptop];
  return (
    <main className="min-h-screen">
      <div className="bg-neutral-950 px-4 py-2 text-center text-xs text-white/80">
        مقصد خرید گوشی، گیمینگ و دنیای کامپیوتر
      </div>
      <header className="sticky top-0 z-20 border-b border-neutral-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4">
          <Link href="/" className="flex items-center gap-2" aria-label="صفحه اصلی دراگون استور">
            <span className="grid size-10 place-items-center rounded-xl bg-red-700 text-white"><Smartphone size={21}/></span>
            <span>
              <strong className="block text-lg tracking-wide">DRAGON STORE</strong>
              <small className="text-[10px] text-neutral-500">SMARTER WAY TO BUY</small>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-neutral-600 md:flex">
            <Link href="#categories" className="transition hover:text-red-700">دسته‌بندی‌ها</Link>
            <Link href="#why-us" className="transition hover:text-red-700">چرا دراگون استور؟</Link>
            <Link href="#contact" className="transition hover:text-red-700">ارتباط با ما</Link>
          </nav>
          <div className="flex items-center gap-2"><Link href="/account" aria-label="حساب کاربری" className="rounded-xl border border-neutral-200 p-2.5 text-neutral-700 hover:border-red-300"><UserRound size={17}/></Link><Link href="/cart" aria-label="سبد خرید" className="rounded-xl border border-neutral-200 p-2.5 text-neutral-700 hover:border-red-300"><ShoppingCart size={17}/></Link><Link href="/login" className="hidden rounded-xl border border-neutral-200 px-4 py-2.5 text-sm text-neutral-700 hover:border-red-300 sm:block">ورود</Link><Link href="/products" className="flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm text-white transition hover:bg-red-700">
            مشاهده محصولات <ArrowLeft size={16}/>
          </Link>
        </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#111315] text-white">
        <div className="absolute -left-32 -top-40 size-[30rem] rounded-full border border-white/10"/>
        <div className="absolute -left-12 -top-20 size-80 rounded-full border border-white/10"/>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-[1.15fr_.85fr] md:py-28">
          <div className="relative">
            <span className="mb-6 inline-flex rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs text-red-200">انتخابی فراتر از انتظار</span>
            <h1 className="max-w-2xl text-4xl font-black leading-[1.5] md:text-6xl">دنیای تکنولوژی،<br/><span className="text-red-500">همه در یک فروشگاه.</span></h1>
            <p className="mt-6 max-w-xl text-sm leading-8 text-neutral-300 md:text-base">از جدیدترین گوشی‌ها و کنسول‌های بازی تا قطعات کامپیوتر و لپ‌تاپ؛ محصولات را بررسی و مقایسه کن و انتخاب مطمئنی داشته باش.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="#categories" className="inline-flex items-center gap-3 rounded-xl bg-red-700 px-6 py-3.5 text-sm font-bold transition hover:bg-red-600">شروع خرید <ArrowUpLeft size={18}/></Link>
              <Link href="#why-us" className="rounded-xl border border-white/20 px-6 py-3.5 text-sm text-white/80 transition hover:bg-white/10">آشنایی با ما</Link>
            </div>
          </div>
          <div className="relative mx-auto flex aspect-square w-full max-w-[390px] items-center justify-center">
            <div className="absolute inset-8 rounded-full bg-red-700/20 blur-3xl"/>
            <div className="relative flex h-[330px] w-[190px] rotate-[-9deg] items-center justify-center rounded-[2.7rem] border border-white/20 bg-gradient-to-br from-neutral-500 via-neutral-800 to-black p-2 shadow-2xl shadow-black/60">
              <div className="relative h-full w-full overflow-hidden rounded-[2.2rem] border border-white/10 bg-gradient-to-br from-[#252b32] via-[#11151c] to-[#6b171c]">
                <div className="absolute left-1/2 top-3 h-5 w-20 -translate-x-1/2 rounded-full bg-black"/>
                <div className="absolute inset-x-5 top-20 text-center"><span className="text-6xl font-black text-white/10">DS</span><p className="mt-3 text-xs tracking-[.3em] text-white/60">DRAGON</p></div>
                <div className="absolute bottom-8 left-0 right-0 text-center text-[10px] tracking-[.35em] text-white/40">DESIGNED FOR YOU</div>
              </div>
            </div>
            <div className="absolute bottom-12 right-0 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur"><span className="text-xs text-white/70">انتخابی با اطمینان</span><strong className="mt-1 block text-sm">از بررسی تا خرید</strong></div>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-9 flex items-end justify-between gap-4">
          <div><span className="text-xs font-bold tracking-widest text-red-700">EXPLORE</span><h2 className="mt-2 text-2xl font-black md:text-3xl">از کجا شروع کنیم؟</h2><p className="mt-2 text-sm text-neutral-500">دسته موردنظرت را انتخاب کن.</p></div>
          <span className="hidden text-sm text-neutral-400 sm:block">دنیای تکنولوژی در یک انتخاب</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category,i)=>{const Icon=icons[i%icons.length];return <Link key={category.id} href={`/category/${category.slug}`} className="group rounded-2xl border border-neutral-200 bg-white p-6 transition hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-neutral-200/50">
            <div className="mb-8 flex items-center justify-between"><span className="grid size-12 place-items-center rounded-xl bg-neutral-100 text-neutral-800 transition group-hover:bg-red-700 group-hover:text-white"><Icon size={22}/></span><span className="text-xs text-neutral-400">0{i+1}</span></div>
            <h3 className="font-bold">{category.name}</h3><p className="mt-2 text-sm text-neutral-500">{category.description||"مشاهده محصولات این دسته"}</p>
            <div className="mt-6 flex items-center gap-2 text-xs font-bold text-red-700">مشاهده دسته <ArrowLeft size={15}/></div>
          </Link>})}
          {!categories.length&&<p className="text-sm text-neutral-500">دسته‌بندی‌ها پس از اتصال پایگاه داده نمایش داده می‌شوند.</p>}
        </div>
      </section>

      <section id="why-us" className="border-y border-neutral-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {icon:ShieldCheck,title:"خرید مطمئن",desc:"شفافیت در اطلاعات و فرایند خرید"},
            {icon:PackageCheck,title:"اصالت کالا",desc:"اطلاعات روشن درباره محصولات"},
            {icon:Truck,title:"پیگیری سفارش",desc:"امکان پیگیری وضعیت سفارش"},
            {icon:Headphones,title:"پشتیبانی",desc:"پاسخ‌گویی به پرسش‌های شما"},
          ].map(({icon:Icon,title,desc})=><div key={title} className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-700"><Icon size={20}/></span><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-6 text-neutral-500">{desc}</p></div></div>)}
        </div>
      </section>
      <footer id="contact" className="bg-neutral-950 px-5 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div><strong className="tracking-wider">DRAGON STORE</strong><p className="mt-2 text-xs text-neutral-500">انتخاب هوشمندانه، خرید مطمئن.</p></div>
          <p className="text-xs text-neutral-500">© {new Date().getFullYear()} DRAGON STORE — تمامی حقوق محفوظ است.</p>
        </div>
      </footer>
    </main>
  );
}
