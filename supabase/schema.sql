-- ============================================================================
-- SUPABASE SQL SCHEMA: CÂY THÔNG ĐIỀU ƯỚC 3D - CLB SINH VIÊN 5 TỐT UET (5SS)
-- Chạy toàn bộ script này trong Supabase Dashboard -> SQL Editor -> Run
-- (Chạy lại nhiều lần vẫn an toàn)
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

-- Cho phép web (khóa publishable/anon) đọc & treo điều ước qua Data API
grant usage on schema public to anon, authenticated;
grant select, insert on public.wishes to anon, authenticated;
grant usage, select on sequence public.wishes_slot_index_seq to anon, authenticated;

-- Bật Row Level Security (RLS): ai cũng đọc & treo được, KHÔNG ai sửa/xóa được qua web
alter table public.wishes enable row level security;

drop policy if exists "Allow public read wishes" on public.wishes;
create policy "Allow public read wishes"
  on public.wishes for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert wishes" on public.wishes;
create policy "Allow public insert wishes"
  on public.wishes for insert
  to anon, authenticated
  with check (true);

-- Chống gian lận: điều ước mới luôn bắt đầu với 0 tim, thời gian do server đặt
create or replace function public.wishes_sanitize_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.hearts := 0;
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists wishes_sanitize_insert on public.wishes;
create trigger wishes_sanitize_insert
  before insert on public.wishes
  for each row execute function public.wishes_sanitize_insert();

-- Hàm RPC thả tim an toàn (chỉ tăng đúng 1 tim, không sửa được trường nào khác)
create or replace function public.increment_wish_hearts(wish_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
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

revoke execute on function public.increment_wish_hearts(uuid) from public;
grant execute on function public.increment_wish_hearts(uuid) to anon, authenticated;

-- Bật Realtime cho bảng wishes để ai vừa treo điều ước là cả CLB thấy ngay lập tức
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wishes'
  ) then
    alter publication supabase_realtime add table public.wishes;
  end if;
end;
$$;
