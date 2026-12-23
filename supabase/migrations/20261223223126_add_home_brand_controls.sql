alter table public.brands
  add column if not exists show_on_home boolean not null default false,
  add column if not exists sort_order integer not null default 1000;

update public.brands
set show_on_home = true,
    sort_order = case slug
      when 'apple' then 10
      when 'samsung' then 20
      when 'xiaomi' then 30
      when 'google' then 40
      else sort_order
    end
where slug in ('apple','samsung','xiaomi','google');
