alter function public.save_product_specifications(uuid,jsonb,jsonb) security invoker;
revoke all on function public.save_product_specifications(uuid,jsonb,jsonb) from public,anon;
grant execute on function public.save_product_specifications(uuid,jsonb,jsonb) to authenticated;