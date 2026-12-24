
create or replace function private.request_voucher_redemption_impl(p_voucher_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_voucher public.vouchers%rowtype; v_redemption_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'You must be signed in.'; end if;
  if exists (select 1 from public.redemptions where user_id=(select auth.uid()) and voucher_id=p_voucher_id and status='approved') then
    raise exception 'You have already redeemed this voucher.';
  end if;
  select * into v_voucher from public.vouchers where id=p_voucher_id and is_active=true and expires_on>current_date and quantity>0 for update;
  if not found then raise exception 'This voucher is unavailable or expired.'; end if;
  if not exists (select 1 from public.point_accounts where user_id=(select auth.uid()) and balance>=v_voucher.points_cost) then
    raise exception 'You do not have enough points.';
  end if;
  insert into public.redemptions(user_id,voucher_id) values((select auth.uid()),p_voucher_id) returning id into v_redemption_id;
  return v_redemption_id;
end; $$;
