-- 1. Tables principales
create table if not exists public.technicians (
  id uuid primary key default gen_random_uuid(),
  full_name text not null unique,
  language text not null default 'FR' check (language in ('FR', 'NL')),
  role text default 'Support',
  active boolean not null default true,
  sort_order int not null default 0
);

create table if not exists public.roster_entries (
  id uuid primary key default gen_random_uuid(),
  technician_id uuid not null references public.technicians(id) on delete cascade,
  work_date date not null,
  code text not null check (code in ('AM', 'PM', 'ALL', 'TW', 'N', 'PT', 'H', 'B', 'M', 'S', 'TR', 'R')),
  updated_at timestamptz not null default now(),
  unique (technician_id, work_date)
);

create table if not exists public.week_requirements (
  week_start date primary key,
  min_am int not null default 2,
  min_pm int not null default 1,
  total_requested int not null default 15
);

create table if not exists public.public_holidays (
  holiday_date date primary key,
  label text not null
);

-- 2. Activer la sécurité RLS (lecture/écriture ouverte aux utilisateurs authentifiés ou via clé anon si usage interne)
alter table public.technicians enable row level security;
alter table public.roster_entries enable row level security;
alter table public.week_requirements enable row level security;
alter table public.public_holidays enable row level security;

-- Politiques simples pour démarrer rapidement (à restreindre aux utilisateurs connectés en prod)
create policy "Allow all on technicians" on public.technicians for all using (true) with check (true);
create policy "Allow all on roster_entries" on public.roster_entries for all using (true) with check (true);
create policy "Allow all on week_requirements" on public.week_requirements for all using (true) with check (true);
create policy "Allow all on public_holidays" on public.public_holidays for all using (true) with check (true);

-- 3. Activer le temps réel sur les affectations
alter publication supabase_realtime add table public.roster_entries;
alter publication supabase_realtime add table public.week_requirements;

-- 4. Données initiales (équipe extraite du classeur 2027)
insert into public.technicians (full_name, language, role, sort_order) values
  ('Bolen Christophe', 'FR', 'AMG', 1),
  ('Burhin Eric', 'FR', 'Support', 2),
  ('Descamps Olivier', 'FR', 'Support', 3),
  ('Neerinckx Patrick', 'NL', 'Support', 4),
  ('Speliers Wesly', 'NL', 'Support', 5),
  ('Vlaeminck Marnix', 'NL', 'Support', 6),
  ('Dardenne Marc', 'FR', 'Support', 7),
  ('Andre Raphaël', 'FR', 'Support', 8),
  ('Beguin Benjamin', 'FR', 'Support', 9),
  ('Coche Nicolas', 'FR', 'Support', 10),
  ('Dernoncourt Raphael', 'FR', 'Support', 11),
  ('Etienne Lorine', 'FR', 'Support', 12),
  ('Libert Maverick', 'FR', 'Support', 13),
  ('Maes Erwin', 'NL', 'Support', 14),
  ('Manil Nicolas', 'FR', 'Support', 15),
  ('Staljanssens Diederik', 'NL', 'Support', 16),
  ('Vairon Mathieu', 'FR', 'Support', 17),
  ('Vermoesen Kristof', 'NL', 'Support', 18),
  ('Nicaise Julien', 'FR', 'Coordinator', 19)
on conflict (full_name) do nothing;

-- Jours fériés belges 2027
insert into public.public_holidays (holiday_date, label) values
  ('2027-01-01', 'Nouvel An'),
  ('2027-03-29', 'Lundi de Pâques'),
  ('2027-05-01', 'Fête du Travail'),
  ('2027-05-06', 'Ascension'),
  ('2027-05-17', 'Lundi de Pentecôte'),
  ('2027-07-21', 'Fête nationale'),
  ('2027-08-15', 'Assomption'),
  ('2027-11-01', 'Toussaint'),
  ('2027-11-11', 'Armistice'),
  ('2027-12-25', 'Noël')
on conflict (holiday_date) do nothing;
