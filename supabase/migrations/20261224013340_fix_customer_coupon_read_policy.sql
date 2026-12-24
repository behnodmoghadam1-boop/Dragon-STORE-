-- Correct the coupon/customer correlation in the authenticated read policy.
-- The old unqualified "id" resolved to customer_coupon_assignments.id inside
-- the EXISTS subquery, making assigned coupons invisible to their customers.
drop policy if exists discount_coupons_authenticated_read on public.discount_coupons;

create policy discount_coupons_authenticated_read
on public.discount_coupons
for select
to authenticated
using (
  private.has_staff_role(array['owner','admin']::public.account_role[])
  or exists (
    select 1
    from public.customer_coupon_assignments as a
    where a.coupon_id = discount_coupons.id
      and a.customer_id = (select auth.uid())
      and a.status = 'assigned'
  )
);
