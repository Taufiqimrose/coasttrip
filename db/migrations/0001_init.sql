-- Users
create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  username      text unique not null,
  password_hash text not null,
  display_name  text not null,
  push_subscription jsonb,
  created_at    timestamptz default now()
);

-- Trips
create table if not exists trips (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  origin       text not null,
  destination  text not null,
  created_by   uuid references users(id),
  created_at   timestamptz default now()
);

create table if not exists trip_members (
  trip_id uuid references trips(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  role    text default 'editor',
  primary key (trip_id, user_id)
);

-- Days
create table if not exists days (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid references trips(id) on delete cascade,
  day_index     int not null,
  date          date not null,
  label         text not null,
  route_summary text,
  start_lat     double precision,
  start_lng     double precision,
  end_lat       double precision,
  end_lng       double precision,
  target_arrival_local time,
  unique (trip_id, day_index)
);

-- Stop kinds
do $$ begin
  create type stop_kind as enum ('stop','view','food','gas','checkpoint');
exception when duplicate_object then null;
end $$;

-- Stops
create table if not exists stops (
  id               uuid primary key default gen_random_uuid(),
  day_id           uuid references days(id) on delete cascade,
  kind             stop_kind not null,
  name             text not null,
  lat              double precision not null,
  lng              double precision not null,
  scheduled_start  timestamptz not null,
  duration_min     int not null default 30,
  anchor_stop_id   uuid references stops(id),
  offset_min       int,
  metadata         jsonb default '{}',
  created_by       uuid references users(id),
  created_at       timestamptz default now()
);

create index if not exists stops_day_time_idx on stops(day_id, scheduled_start);

-- Incidents cache
create table if not exists incidents (
  id              text primary key,
  source          text not null,
  district        int,
  route           text not null,
  begin_lat       double precision,
  begin_lng       double precision,
  end_lat         double precision,
  end_lng         double precision,
  type_of_closure text,
  type_of_work    text,
  lanes_closed    text,
  start_at        timestamptz,
  end_at          timestamptz,
  raw             jsonb not null,
  severity        text,
  llm_summary     text,
  affects_trip    boolean default false,
  first_seen_at   timestamptz default now(),
  last_seen_at    timestamptz default now()
);

create index if not exists incidents_route_idx on incidents(route);
create index if not exists incidents_affects_idx on incidents(affects_trip) where affects_trip = true;

-- Notifications log
create table if not exists notifications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references users(id),
  incident_id   text references incidents(id),
  title         text not null,
  body          text not null,
  sent_at       timestamptz default now(),
  delivered     boolean
);
