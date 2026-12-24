-- Add menu_items to Supabase Realtime so the public menu updates live.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'menu_items'
     ) then
    alter publication supabase_realtime add table public.menu_items;
  end if;
end
$$;
