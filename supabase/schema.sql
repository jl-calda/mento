-- Mento Database Schema
-- Run this SQL in Supabase to create all tables.

-- Users (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users(id) primary key,
  display_name text,
  avatar_url text,
  theme text default 'white' check (theme in ('white', 'cream')),
  currency_code text default 'SGD',
  currency_symbol text default '$',
  journal_style text default 'story' check (journal_style in ('diary', 'log', 'story', 'poetic')),
  is_pro boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Day entries (one per user per day)
create table public.day_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  entry_date date not null,
  status text default 'open' check (status in ('open', 'compiling', 'done')),
  title text,
  journal_text text,
  collage_url text,
  layout_json jsonb,
  total_spent numeric(10,2) default 0,
  is_public boolean default false,
  share_token uuid default gen_random_uuid(),
  share_includes_expenses boolean default true,
  share_includes_goals boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, entry_date)
);

-- Individual captures (photos, voice, throughout the day)
create table public.captures (
  id uuid primary key default gen_random_uuid(),
  day_entry_id uuid references public.day_entries(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  type text not null check (type in ('photo', 'voice', 'manual')),
  raw_url text,
  transcript text,
  extracted_data jsonb,
  processed boolean default false,
  captured_at timestamptz default now()
);

-- Expenses (auto-populated from captures)
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  day_entry_id uuid references public.day_entries(id) on delete cascade,
  capture_id uuid references public.captures(id) on delete set null,
  merchant text,
  amount numeric(10,2) not null,
  currency_code text default 'SGD',
  category text check (category in ('food', 'transport', 'shopping', 'health', 'entertainment', 'other')),
  notes text,
  expense_date date not null,
  created_at timestamptz default now()
);

-- Goals
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  type text not null check (type in ('spend_limit', 'savings')),
  category text,
  amount numeric(10,2) not null,
  period text default 'monthly' check (period in ('weekly', 'monthly')),
  is_active boolean default true,
  ai_suggested boolean default false,
  created_at timestamptz default now()
);

-- Friendships
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references public.profiles(id) on delete cascade,
  addressee_id uuid references public.profiles(id) on delete cascade,
  status text default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz default now(),
  unique(requester_id, addressee_id)
);

-- RLS policies
alter table public.profiles enable row level security;
alter table public.day_entries enable row level security;
alter table public.captures enable row level security;
alter table public.expenses enable row level security;
alter table public.goals enable row level security;
alter table public.friendships enable row level security;

create policy "own profile" on public.profiles for all using (auth.uid() = id);
create policy "own entries" on public.day_entries for all using (auth.uid() = user_id);
create policy "public entries" on public.day_entries for select using (is_public = true);
create policy "own captures" on public.captures for all using (auth.uid() = user_id);
create policy "own expenses" on public.expenses for all using (auth.uid() = user_id);
create policy "own goals" on public.goals for all using (auth.uid() = user_id);
create policy "own friendships" on public.friendships for all
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "friend entries" on public.day_entries for select
  using (
    is_public = true and
    user_id in (
      select case
        when requester_id = auth.uid() then addressee_id
        else requester_id
      end
      from public.friendships
      where (requester_id = auth.uid() or addressee_id = auth.uid())
      and status = 'accepted'
    )
  );
