create extension if not exists pgcrypto;

do $$ begin create type public.account_role as enum ('customer','owner','admin','product_manager','order_manager','support_agent');
exception when duplicate_object then null; end $$;
do $$ begin create type public.product_status as enum ('draft','active','archived');
exception when duplicate_object then null; end $$;
do $$ begin create type public.order_status as enum ('pending_payment','paid','processing','shipped','delivered','cancelled','refunded');
exception when duplicate_object then null; end $$;
do $$ begin create type public.payment_status as enum ('unpaid','pending','paid','failed','refunded');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 phone text unique,
 role public.account_role not null default 'customer',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.brands(
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 slug text not null unique,
 logo_path text,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.categories(
 id uuid primary key default gen_random_uuid(),
 parent_id uuid references public.categories(id) on delete set null,
 name text not null,
 slug text not null unique,
 description text,
 is_active boolean not null default true,
 sort_order integer not null default 0,
 created_at timestamptz not null default now()
);
create table if not exists public.products(
 id uuid primary key default gen_random_uuid(),
 brand_id uuid references public.brands(id) on delete set null,
 name text not null,
 slug text not null unique,
 summary text,
 description text,
 status public.product_status not null default 'draft',
 specifications jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.product_variants(
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 sku text not null unique,
 title text not null,
 attributes jsonb not null default '{}'::jsonb,
 price_toman bigint not null check(price_toman>=0),
 compare_at_price_toman bigint,
 stock_quantity integer not null default 0 check(stock_quantity>=0),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(compare_at_price_toman is null or compare_at_price_toman>=price_toman)
);
create table if not exists public.product_images(
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 storage_path text not null,
 alt_text text,
 sort_order integer not null default 0,
 is_primary boolean not null default false,
 created_at timestamptz not null default now(),
 unique(product_id,storage_path)
);
create table if not exists public.addresses(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 recipient_name text not null,
 phone text not null,
 province text not null,
 city text not null,
 postal_code text,
 address_line text not null,
 unit text,
 is_default boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.orders(
 id uuid primary key default gen_random_uuid(),
 order_number text not null unique,
 user_id uuid not null references auth.users(id) on delete restrict,
 status public.order_status not null default 'pending_payment',
 payment_status public.payment_status not null default 'unpaid',
 subtotal_toman bigint not null check(subtotal_toman>=0),
 discount_toman bigint not null default 0 check(discount_toman>=0),
 shipping_toman bigint not null default 0 check(shipping_toman>=0),
 total_toman bigint not null check(total_toman>=0),
 shipping_snapshot jsonb not null,
 customer_note text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.order_items(
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 variant_id uuid references public.product_variants(id) on delete set null,
 product_name_snapshot text not null,
 variant_name_snapshot text not null,
 sku_snapshot text not null,
 unit_price_toman bigint not null check(unit_price_toman>=0),
 quantity integer not null check(quantity>0),
 line_total_toman bigint not null check(line_total_toman>=0)
);
create table if not exists public.support_tickets(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 subject text not null,
 status text not null default 'open' check(status in ('open','in_progress','waiting_customer','closed')),
 priority text not null default 'normal' check(priority in ('low','normal','high','urgent')),
 assigned_to uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.support_messages(
 id uuid primary key default gen_random_uuid(),
 ticket_id uuid not null references public.support_tickets(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete restrict,
 body text not null,
 attachment_paths text[] not null default '{}',
 created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path=''
as $$ begin new.updated_at=now(); return new; end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''));
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
drop trigger if exists variants_updated_at on public.product_variants;
create trigger variants_updated_at before update on public.product_variants for each row execute function public.set_updated_at();
drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();
drop trigger if exists tickets_updated_at on public.support_tickets;
create trigger tickets_updated_at before update on public.support_tickets for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.brands enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;

grant usage on schema public to anon,authenticated;
grant select on public.brands,public.categories,public.products,public.product_variants,public.product_images to anon,authenticated;
grant select on public.profiles,public.addresses,public.orders,public.order_items,public.support_tickets,public.support_messages to authenticated;
grant update(full_name,phone) on public.profiles to authenticated;
grant select,insert,update,delete on public.addresses to authenticated;
grant insert on public.support_tickets,public.support_messages to authenticated;
