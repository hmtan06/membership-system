-- Allow membership registration at any age. A valid date of birth is still required.
-- Existing profiles and member records are not changed.
create or replace function private.create_profile_for_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  dob date;
begin
  dob := nullif(new.raw_user_meta_data ->> 'date_of_birth', '')::date;

  if dob is null or dob > current_date then
    raise exception 'Please provide a valid date of birth that is not in the future.';
  end if;

  insert into public.profiles (id, full_name, email, phone, date_of_birth)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    dob
  );

  return new;
end;
$$;

revoke all on function private.create_profile_for_new_auth_user() from public, anon, authenticated;
