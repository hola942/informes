-- ACADEMIES
create table if not exists academies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  email_from_name text,
  email_local_part text,
  email_reply_to text,
  logo_url text,
  primary_color text default '#1a3b5c',
  secondary_color text default '#e8c547',
  report_sections jsonb not null default
    '["Su actitud en clase","Desempeño durante el trimestre","Evolución respecto al trimestre anterior","Mirando hacia adelante","Cómo podéis acompañarle en casa"]'::jsonb,
  group_report_sections jsonb not null default
    '["Contenidos trabajados este trimestre","Valoración general del grupo","Objetivos para el próximo trimestre"]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key,
  academy_id uuid references academies(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null check (role in ('superadmin','admin','teacher')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists school_years (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references academies(id) on delete cascade,
  name text not null,
  status text not null default 'active' check (status in ('active','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists school_years_one_active_per_academy
  on school_years(academy_id) where status = 'active';

create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references academies(id) on delete cascade,
  school_year_id uuid not null references school_years(id) on delete cascade,
  name text not null,
  level_label text,
  teacher_id uuid references users(id) on delete set null,
  book text,
  evaluation_fields jsonb not null default '[]'::jsonb,
  report_profile text check (report_profile in ('infantil','con_examenes')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references academies(id) on delete cascade,
  group_id uuid references groups(id) on delete set null,
  first_name text not null,
  last_name text,
  age integer,
  parent_email text,
  external_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists evaluations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  group_id uuid not null references groups(id) on delete cascade,
  school_year_id uuid not null references school_years(id) on delete cascade,
  trimester smallint not null check (trimester in (1,2,3)),
  teacher_comments text,
  field_values jsonb not null default '{}'::jsonb,
  is_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, school_year_id, trimester)
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null unique references evaluations(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  content jsonb,
  status text not null default 'draft'
    check (status in ('draft','pending_review','approved','rejected','sent')),
  rejection_reason text,
  pdf_url text,
  sent_at timestamptz,
  approved_at timestamptz,
  approved_by uuid references users(id) on delete set null,
  generation_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists group_reports (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  school_year_id uuid not null references school_years(id) on delete cascade,
  trimester smallint not null check (trimester in (1,2,3)),
  teacher_comments text,
  content jsonb,
  status text not null default 'draft'
    check (status in ('draft','pending_review','approved','rejected')),
  rejection_reason text,
  approved_at timestamptz,
  approved_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, school_year_id, trimester)
);
