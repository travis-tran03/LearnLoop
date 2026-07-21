-- Run this in Supabase SQL Editor when you are ready for real shared cohorts.
-- A cohort is intentionally specific to a topic and the learner's start date.
create table if not exists public.topic_cohort_members (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_key text not null,
  topic_label text not null,
  joined_on date not null default current_date,
  display_name text not null check (char_length(display_name) between 1 and 30),
  streak integer not null default 0 check (streak >= 0),
  last_studied_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, topic_key, joined_on)
);

alter table public.topic_cohort_members enable row level security;

create policy "Members can join a cohort" on public.topic_cohort_members
  for insert to authenticated with check (auth.uid() = user_id);

create policy "Members can update their own streak" on public.topic_cohort_members
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Members can view their topic cohort" on public.topic_cohort_members
  for select to authenticated using (
    exists (
      select 1 from public.topic_cohort_members as mine
      where mine.user_id = auth.uid()
        and mine.topic_key = topic_cohort_members.topic_key
        and mine.joined_on = topic_cohort_members.joined_on
    )
  );

create index if not exists topic_cohort_leaderboard_idx
  on public.topic_cohort_members (topic_key, joined_on, streak desc, last_studied_on desc);

-- Permanent completion records. A learner keeps these after starting a new topic.
create table if not exists public.topic_stars (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_key text not null,
  topic_label text not null,
  joined_on date not null,
  earned_on date not null default current_date,
  final_streak integer not null check (final_streak >= 1),
  created_at timestamptz not null default now(),
  unique (user_id, topic_key, joined_on)
);

alter table public.topic_stars enable row level security;

create policy "Learners can view their own stars" on public.topic_stars
  for select to authenticated using (auth.uid() = user_id);

create policy "Learners can earn their own stars" on public.topic_stars
  for insert to authenticated with check (auth.uid() = user_id);
