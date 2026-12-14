create extension if not exists pgcrypto;

create table feeders (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  disco text not null,
  name text not null,
  name_key text not null,
  band char(1) not null check (band in ('A', 'B', 'C', 'D', 'E')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  unique (disco, name_key)
);

create table sensors (
  id uuid primary key default gen_random_uuid(),
  feeder_id uuid not null references feeders (id),
  claimed_band char(1) not null check (claimed_band in ('A', 'B', 'C', 'D', 'E')),
  token_hash text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create index sensors_feeder_id_idx on sensors (feeder_id);

create table readings (
  id bigserial primary key,
  sensor_id uuid not null references sensors (id),
  kind text not null check (kind in ('change', 'heartbeat', 'pause', 'resume')),
  state text check (state in ('on', 'off')),
  at timestamptz not null,
  received_at timestamptz not null default now(),
  battery_level real,
  client_seq int not null,
  simulated boolean not null default false,
  check ((state is null) = (kind = 'pause')),
  unique (sensor_id, client_seq)
);

create index readings_sensor_id_at_idx on readings (sensor_id, at);

create table reports (
  id bigserial primary key,
  feeder_id uuid not null references feeders (id),
  state text not null check (state in ('on', 'off')),
  at timestamptz not null,
  device_key text not null,
  received_at timestamptz not null default now()
);

create index reports_feeder_id_at_idx on reports (feeder_id, at);

alter table feeders enable row level security;
alter table sensors enable row level security;
alter table readings enable row level security;
alter table reports enable row level security;

insert into feeders (slug, disco, name, name_key, band, is_demo)
values ('demo', 'OTHER', 'DEMO — LightProof test feeder', 'demo lightproof test feeder', 'A', true)
on conflict (slug) do nothing;
