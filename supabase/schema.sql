-- ============================================================================
-- SUPABASE SQL SCHEMA: CÂY THÔNG ĐIỀU ƯỚC 3D - CLB SINH VIÊN 5 TỐT UET (5SS)
-- Chạy toàn bộ script này trong Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(trim(author_name)) between 1 and 60),
  department text not null check (department in ('bcn', 'htpt', 'doi-ngoai', 'su-kien', 'qtnl')),
  is_anonymous boolean not null default false,
  message text not null check (char_length(trim(message)) between 2 and 260),
  ornament_type text not null check (ornament_type in ('star', 'bauble', 'bell', 'gift')),
  color_theme text not null check (color_theme in ('gold', 'cyan', 'purple', 'ruby', 'emerald')),
  slot_index serial,
  hearts integer not null default 0 check (hearts >= 0),
  created_at timestamptz not null default now()
);

-- Bật Row Level Security (RLS) cho phép mọi thành viên CLB đọc & treo điều ước
alter table public.wishes enable row level security;

drop policy if exists "Allow public read wishes" on public.wishes;
create policy "Allow public read wishes"
  on public.wishes for select
  using (true);

drop policy if exists "Allow public insert wishes" on public.wishes;
create policy "Allow public insert wishes"
  on public.wishes for insert
  with check (true);

-- Hàm RPC thả tim an toàn (chống ghi đè các trường khác)
create or replace function public.increment_wish_hearts(wish_id uuid)
returns integer
language plpgsql
security definer
as $$
declare
  new_count integer;
begin
  update public.wishes
  set hearts = hearts + 1
  where id = wish_id
  returning hearts into new_count;

  return coalesce(new_count, 0);
end;
$$;

grant execute on function public.increment_wish_hearts(uuid) to anon, authenticated;

-- Bật Realtime cho bảng wishes để ai vừa treo điều ước là cả CLB thấy ngay lập tức
alter publication supabase_realtime add table public.wishes;
