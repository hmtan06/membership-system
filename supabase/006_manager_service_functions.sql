-- 006: Allow the separately authenticated Netlify manager backend to perform
-- privileged manager actions without creating a Supabase Auth manager account.
-- These functions can only be executed with a Supabase service_role JWT.
create or replace function public.manager_adjust_member_points(
  p_user_id uuid,
  p_delta integer,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_balance integer;
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'Not authorised.';
  end if;
  if p_delta = 0 or nullif(trim(p_reason), '') is null then
    raise exception 'Invalid points adjustment.';
  end if;

  select balance into current_balance
  from public.point_accounts
  where user_id = p_user_id
  for update;

  if not found then
    raise exception 'Member points account not found.';
  end if;
  if current_balance + p_delta < 0 then
    raise exception 'Insufficient points. The balance cannot become negative.';
  end if;

  update public.point_accounts
  set balance = balance + p_delta, updated_at = now()
  where user_id = p_user_id;

  insert into public.point_transactions(user_id, amount, reason, created_by)
  values (p_user_id, p_delta, trim(p_reason), null);
end;
$$;

create or replace function public.manager_review_voucher_redemption(
  p_redemption_id uuid,
  p_approve boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  redemption_row public.redemptions%rowtype;
  voucher_row public.vouchers%rowtype;
  current_balance integer;
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'Not authorised.';
  end if;

  select * into redemption_row
  from public.redemptions
  where id = p_redemption_id
  for update;

  if not found then raise exception 'Redemption request not found.'; end if;
  if redemption_row.status <> 'pending' then
    raise exception 'This redemption request has already been reviewed.';
  end if;

  if p_approve then
    select * into voucher_row
    from public.vouchers
    where id = redemption_row.voucher_id
    for update;

    if not found or not voucher_row.is_active or voucher_row.quantity < 1
       or voucher_row.expires_on <= current_date then
      raise exception 'This voucher is unavailable or expired.';
    end if;

    select balance into current_balance
    from public.point_accounts
    where user_id = redemption_row.user_id
    for update;

    if not found or current_balance < voucher_row.points_cost then
      raise exception 'The member does not have enough points.';
    end if;

    update public.point_accounts
    set balance = balance - voucher_row.points_cost, updated_at = now()
    where user_id = redemption_row.user_id;

    update public.vouchers
    set quantity = quantity - 1
    where id = redemption_row.voucher_id;

    insert into public.point_transactions(user_id, amount, reason, created_by)
    values (
      redemption_row.user_id,
      -voucher_row.points_cost,
      'Voucher redemption: ' || voucher_row.title,
      null
    );

    update public.redemptions
    set status = 'approved', reviewed_at = now(), reviewed_by = null
    where id = p_redemption_id;
  else
    update public.redemptions
    set status = 'rejected', reviewed_at = now(), reviewed_by = null
    where id = p_redemption_id;
  end if;
end;
$$;

revoke all on function public.manager_adjust_member_points(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.manager_review_voucher_redemption(uuid, boolean) from public, anon, authenticated;
grant execute on function public.manager_adjust_member_points(uuid, integer, text) to service_role;
grant execute on function public.manager_review_voucher_redemption(uuid, boolean) to service_role;
