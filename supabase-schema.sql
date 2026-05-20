-- Road to Rainier — Supabase schema
-- Run this in the Supabase SQL editor

create table if not exists workout_completions (
  id uuid default gen_random_uuid() primary key,
  user_name text not null check (user_name in ('olivia', 'sam')),
  date text not null,           -- YYYY-MM-DD
  session_type text,
  phase text,
  week_number integer,
  completed_at timestamptz default now()
);

create unique index if not exists workout_completions_user_date
  on workout_completions (user_name, date);

create table if not exists hike_logs (
  id uuid default gen_random_uuid() primary key,
  hike_id text not null,
  user_name text not null check (user_name in ('olivia', 'sam')),
  actual_distance numeric,
  actual_gain integer,
  actual_pack_weight numeric,
  notes text,
  completed_at timestamptz default now()
);

create unique index if not exists hike_logs_hike_user
  on hike_logs (hike_id, user_name);

create table if not exists logistics_items (
  id text primary key,
  category text not null check (category in ('bookings', 'gear', 'medical', 'budget')),
  item_name text not null,
  owner text,
  deadline text,               -- YYYY-MM-DD or null
  estimated_cost numeric,
  actual_cost numeric,
  status text default 'not-started',
  notes text,
  priority integer default 99
);

create table if not exists user_preferences (
  id uuid default gen_random_uuid() primary key,
  user_name text unique not null check (user_name in ('olivia', 'sam')),
  notification_enabled boolean default false,
  notification_time text default '07:00',
  weekly_summary boolean default true,
  updated_at timestamptz default now()
);

-- Enable Realtime for live sync
alter publication supabase_realtime add table workout_completions;
alter publication supabase_realtime add table hike_logs;
alter publication supabase_realtime add table logistics_items;

-- RLS: allow all operations (both users share one project, no auth)
alter table workout_completions enable row level security;
alter table hike_logs enable row level security;
alter table logistics_items enable row level security;
alter table user_preferences enable row level security;

create policy "public read/write" on workout_completions for all using (true) with check (true);
create policy "public read/write" on hike_logs for all using (true) with check (true);
create policy "public read/write" on logistics_items for all using (true) with check (true);
create policy "public read/write" on user_preferences for all using (true) with check (true);
