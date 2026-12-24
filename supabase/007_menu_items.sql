-- Manager-managed public menu. This migration has already been applied to the
-- connected Supabase project for this build.
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 100),
  description text not null default '',
  category text not null default 'Drinks' check (char_length(trim(category)) between 1 and 50),
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_public_order_idx
  on public.menu_items (is_available, sort_order, category, name);

alter table public.menu_items enable row level security;
grant select on public.menu_items to anon, authenticated;

drop policy if exists "Anyone can view available menu items" on public.menu_items;
create policy "Anyone can view available menu items"
  on public.menu_items for select to anon, authenticated
  using (is_available = true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view menu images" on storage.objects;
create policy "Public can view menu images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'menu-images');
