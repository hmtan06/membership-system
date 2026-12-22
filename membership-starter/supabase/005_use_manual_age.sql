-- Replace date-of-birth registration with a manually entered age.
-- Existing members receive an age calculated from their existing date of birth.
alter table public.profiles add column if not exists age integer;

update public.profiles
set age = greatest(0,
  extract(year from age(current_date, date_of_birth))::integer
)
where age is null and date_of_birth is not null;

alter table public.profiles alter column date_of_birth drop not null;
alter table public.profiles alter column age set not null;
alter table public.profiles
  drop constraint if exists profiles_age_check;
alter table public.profiles
  add constraint profiles_age_check check (age between 0 and 150);

create or replace function private.create_profile_for_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  member_age integer;
begin
  member_age := nullif(new.raw_user_meta_data ->> 'age', '')::integer;

  if member_age is null or member_age < 0 or member_age > 150 then
    raise exception 'Please enter a valid age from 0 to 150.';
  end if;

  insert into public.profiles (id, full_name, email, phone, age)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    member_age
  );

  return new;
end;
$$;

revoke all on function private.create_profile_for_new_auth_user() from public, anon, authenticated;
