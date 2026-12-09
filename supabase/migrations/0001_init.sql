-- 0001_init: core account, consent and private-data tables with row-level security.
-- Apply to a development project first. Never edit this file after it has been applied anywhere; add 0002 instead.

create extension if not exists pgcrypto;

-- Shared timestamp helper
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles (one per account). Created automatically on sign-up.
create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  avatar_url text,
  country_code text check (country_code is null or char_length(country_code) <= 4),
  preferred_language text not null default 'en',
  timezone text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_profiles_touch before update on public.user_profiles
  for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Settings (one row per user)
create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  notifications_enabled boolean not null default false,
  cloud_sync_enabled boolean not null default false,
  ai_personalisation_enabled boolean not null default false,
  discovery_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_settings_touch before update on public.user_settings
  for each row execute function public.touch_updated_at();

-- Consent records. Granular by design (PRD 6.3 C).
create table public.user_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null check (consent_type in (
    'CLOUD_SYNC', 'AI_CONTEXT_PROCESSING', 'SOCIAL_DISCOVERY', 'PROFILE_VISIBILITY', 'MARKETING_COMMUNICATIONS'
  )),
  granted boolean not null,
  policy_version text not null,
  granted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index user_consents_user_type on public.user_consents (user_id, consent_type);

-- Candidates (private, cloud-stored only when sync is on). Anonymous alias, never a public profile link.
create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  alias text not null check (char_length(alias) between 1 and 40),
  values jsonb not null default '{}'::jsonb,
  green_flags text not null default '' check (char_length(green_flags) <= 300),
  red_flags text not null default '' check (char_length(red_flags) <= 300),
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index candidates_user_status on public.candidates (user_id, status);

create trigger candidates_touch before update on public.candidates
  for each row execute function public.touch_updated_at();

-- Journal entries (private, cloud-stored only when sync is on)
create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  candidate_id uuid references public.candidates(id) on delete set null,
  title text not null default '' check (char_length(title) <= 120),
  content text not null default '' check (char_length(content) <= 20000),
  entry_date timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index journal_entries_user_date on public.journal_entries (user_id, entry_date);

create trigger journal_entries_touch before update on public.journal_entries
  for each row execute function public.touch_updated_at();

-- Row-level security: every table is owner-only.
alter table public.user_profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.user_consents enable row level security;
alter table public.candidates enable row level security;
alter table public.journal_entries enable row level security;

create policy "profiles: owner access" on public.user_profiles
  for all to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "settings: owner access" on public.user_settings
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "consents: owner access" on public.user_consents
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "candidates: owner access" on public.candidates
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "journal: owner access" on public.journal_entries
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Anonymous visitors get nothing. Only authenticated owners can read or write rows.
revoke all on public.user_profiles, public.user_settings, public.user_consents, public.candidates, public.journal_entries from anon;
