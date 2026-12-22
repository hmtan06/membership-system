
-- Follow-up schema hardening and manager directory email display.
alter table public.profiles add column if not exists email text;
create or replace function private.sync_auth_user_to_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
  set email = new.email,
      full_name = coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), full_name),
      phone = nullif(trim(new.raw_user_meta_data ->> 'phone'), '')
  where id = new.id;
  return new;
end;
$$;
drop trigger if exists on_auth_user_updated_membership_profile on auth.users;
create trigger on_auth_user_updated_membership_profile
after update of email, raw_user_meta_data on auth.users
for each row execute function private.sync_auth_user_to_profile();
update public.profiles p set email = u.email from auth.users u where u.id = p.id and p.email is distinct from u.email;
-- Existing profile creation function stores email for future signups.
create or replace function private.create_profile_for_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare dob date;
begin
  dob := nullif(new.raw_user_meta_data ->> 'date_of_birth', '')::date;
  if dob is null or dob > (current_date - interval '18 years')::date or dob < (current_date - interval '120 years')::date then
    raise exception 'Members must be 18 to 120 years old and provide a valid date of birth.';
  end if;
  insert into public.profiles (id, full_name, email, phone, date_of_birth)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)), new.email, nullif(trim(new.raw_user_meta_data ->> 'phone'), ''), dob);
  return new;
end;
$$;
revoke all on function private.create_profile_for_new_auth_user() from public, anon, authenticated;
revoke all on function private.sync_auth_user_to_profile() from public, anon, authenticated;
