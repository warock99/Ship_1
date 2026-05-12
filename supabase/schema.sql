-- ============================================================
-- Ship App — Schema para Supabase
-- Execute este arquivo no SQL Editor do Supabase Dashboard
-- NOTA: As senhas são gerenciadas pelo Supabase Auth (auth.users)
--       Os IDs aqui devem coincidir com os IDs do Supabase Auth
-- ============================================================

create extension if not exists "pgcrypto";

-- Usuários comuns (perfil — senha fica no Supabase Auth)
create table if not exists ship_users (
  id            uuid primary key,
  name          text not null,
  email         text unique not null,
  age           int,
  bio           text default '',
  interests     text[] default '{}',
  photo         text default '',
  is_bar_owner  boolean default false,
  created_at    timestamptz default now()
);

-- Donos de bar (perfil — senha fica no Supabase Auth)
create table if not exists ship_bar_owners (
  id            uuid primary key,
  name          text not null,
  email         text unique not null,
  created_at    timestamptz default now()
);

-- Bares
create table if not exists ship_bars (
  id           uuid primary key default gen_random_uuid(),
  bar_owner_id uuid references ship_bar_owners(id) on delete cascade,
  owner_id     uuid references ship_bar_owners(id) on delete cascade,
  name         text not null,
  address      text not null,
  city         text default '',
  description  text default '',
  capacity     text default '',
  phone        text default '',
  category     text default 'Bar',
  photo        text default '',
  lat          numeric,
  lng          numeric,
  is_open      boolean default false,
  users_online int default 0,
  ships_today  int default 0,
  rating       numeric default 0,
  created_at   timestamptz default now()
);

-- Check-ins
create table if not exists ship_bar_checkins (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references ship_users(id) on delete cascade,
  bar_id        uuid references ship_bars(id) on delete cascade,
  checked_in_at timestamptz default now(),
  unique(user_id, bar_id)
);

-- Likes
create table if not exists ship_likes (
  id         uuid primary key default gen_random_uuid(),
  liker_id   uuid references ship_users(id) on delete cascade,
  liked_id   uuid references ship_users(id) on delete cascade,
  bar_id     uuid references ship_bars(id) on delete set null,
  created_at timestamptz default now(),
  unique(liker_id, liked_id)
);

-- Matches
create table if not exists ship_matches (
  id         uuid primary key default gen_random_uuid(),
  user1_id   uuid references ship_users(id) on delete cascade,
  user2_id   uuid references ship_users(id) on delete cascade,
  created_at timestamptz default now()
);

-- Mensagens
create table if not exists ship_messages (
  id         uuid primary key default gen_random_uuid(),
  match_id   uuid references ship_matches(id) on delete cascade,
  sender_id  uuid references ship_users(id) on delete cascade,
  content    text not null,
  read       boolean default false,
  created_at timestamptz default now()
);

-- Índices
create index if not exists idx_checkins_bar_id on ship_bar_checkins(bar_id);
create index if not exists idx_checkins_user_id on ship_bar_checkins(user_id);
create index if not exists idx_likes_liker on ship_likes(liker_id);
create index if not exists idx_likes_liked on ship_likes(liked_id);
create index if not exists idx_matches_user1 on ship_matches(user1_id);
create index if not exists idx_matches_user2 on ship_matches(user2_id);
create index if not exists idx_messages_match on ship_messages(match_id);

-- Desativa RLS (o app usa service_role key no backend)
alter table ship_users disable row level security;
alter table ship_bar_owners disable row level security;
alter table ship_bars disable row level security;
alter table ship_bar_checkins disable row level security;
alter table ship_likes disable row level security;
alter table ship_matches disable row level security;
alter table ship_messages disable row level security;
