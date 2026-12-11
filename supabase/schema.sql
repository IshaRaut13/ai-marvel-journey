-- create table if not exists public.watch_progress (
--   user_id uuid not null references auth.users(id) on delete cascade,
--   item_id text not null,
--   watched boolean not null default false,
--   watched_at timestamptz,
--   rating smallint check (rating between 1 and 5),
--   notes text,
--   updated_at timestamptz not null default now(),
--   primary key (user_id, item_id)
-- );

-- alter table public.watch_progress enable row level security;

-- create policy "Users can read their own watch progress"
-- on public.watch_progress for select
-- using (auth.uid() = user_id);

-- create policy "Users can insert their own watch progress"
-- on public.watch_progress for insert
-- with check (auth.uid() = user_id);

-- create policy "Users can update their own watch progress"
-- on public.watch_progress for update
-- using (auth.uid() = user_id)
-- with check (auth.uid() = user_id);

-- create policy "Users can delete their own watch progress"
-- on public.watch_progress for delete
-- using (auth.uid() = user_id);
create table if not exists public.watch_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  watched boolean not null default false,
  watched_at timestamptz,
  rating smallint check (rating between 1 and 5),
  notes text,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.watch_progress enable row level security;
drop policy if exists "own select" on public.watch_progress;
drop policy if exists "own insert" on public.watch_progress;
drop policy if exists "own update" on public.watch_progress;
drop policy if exists "own delete" on public.watch_progress;
create policy "own select" on public.watch_progress for select using (auth.uid() = user_id);
create policy "own insert" on public.watch_progress for insert with check (auth.uid() = user_id);
create policy "own update" on public.watch_progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own delete" on public.watch_progress for delete using (auth.uid() = user_id);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile select" on public.profiles;
drop policy if exists "own profile update" on public.profiles;
create policy "own profile select" on public.profiles for select using (auth.uid() = user_id);
create policy "own profile update" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare base text;
begin
  base := regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1)), '[^A-Za-z0-9_]', '', 'g');
  base := left(base, 16);
  if length(base) < 3 then base := 'fan' || base; end if;
  begin
    insert into public.profiles(user_id, username) values (new.id, base);
  exception when unique_violation then
    insert into public.profiles(user_id, username) values (new.id, base || floor(random()*9000+1000)::int);
  end;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Backfill profiles for accounts you already created
insert into public.profiles(user_id, username)
select id, left(regexp_replace(split_part(email,'@',1),'[^A-Za-z0-9_]','','g'),12) || floor(random()*9000+1000)::int
from auth.users u where not exists (select 1 from public.profiles p where p.user_id = u.id);

-- Public data goes through these functions only. Notes stay private.
create or replace function public.community_leaderboard()
returns table(username text, watched_count bigint) language sql security definer set search_path = public as $$
  select p.username, count(*) filter (where w.watched) as watched_count
  from profiles p join watch_progress w on w.user_id = p.user_id
  where p.is_public group by p.username
  having count(*) filter (where w.watched) > 0
  order by watched_count desc, p.username limit 50 $$;

create or replace function public.recent_activity()
returns table(username text, item_id text, watched_at timestamptz, rating smallint) language sql security definer set search_path = public as $$
  select p.username, w.item_id, w.watched_at, w.rating
  from watch_progress w join profiles p on p.user_id = w.user_id
  where p.is_public and w.watched and w.watched_at is not null
  order by w.watched_at desc limit 30 $$;

create or replace function public.public_progress(p_username text)
returns table(item_id text, watched_at timestamptz, rating smallint) language sql security definer set search_path = public as $$
  select w.item_id, w.watched_at, w.rating
  from watch_progress w join profiles p on p.user_id = w.user_id
  where lower(p.username) = lower(p_username) and p.is_public and w.watched $$;

grant execute on function public.community_leaderboard(), public.recent_activity(), public.public_progress(text) to anon, authenticated;