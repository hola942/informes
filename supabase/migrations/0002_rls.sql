create or replace function auth_role() returns text
language sql stable as $$
  -- OJO: el claim 'role' es reservado por PostgREST (= rol Postgres). El rol de la app
  -- viaja en 'user_role' para no colisionar.
  select coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'user_role', 'anon')
$$;

create or replace function auth_academy_id() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'academy_id', '')::uuid
$$;

create or replace function auth_uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;

create or replace function is_superadmin() returns boolean
language sql stable as $$ select auth_role() = 'superadmin' $$;

alter table academies     enable row level security;
alter table users         enable row level security;
alter table school_years  enable row level security;
alter table groups        enable row level security;
alter table students      enable row level security;
alter table evaluations   enable row level security;
alter table reports       enable row level security;
alter table group_reports enable row level security;

drop policy if exists academies_select on academies;
create policy academies_select on academies for select
  using (is_superadmin() or id = auth_academy_id());
drop policy if exists academies_update on academies;
create policy academies_update on academies for update
  using (is_superadmin() or (auth_role() = 'admin' and id = auth_academy_id()));
drop policy if exists academies_insert on academies;
create policy academies_insert on academies for insert
  with check (is_superadmin());

drop policy if exists users_select on users;
create policy users_select on users for select
  using (is_superadmin() or academy_id = auth_academy_id());
drop policy if exists users_write on users;
create policy users_write on users for all
  using (is_superadmin() or (auth_role() = 'admin' and academy_id = auth_academy_id()))
  with check (is_superadmin() or (auth_role() = 'admin' and academy_id = auth_academy_id()));

drop policy if exists sy_all on school_years;
create policy sy_all on school_years for all
  using (is_superadmin() or academy_id = auth_academy_id())
  with check (is_superadmin() or academy_id = auth_academy_id());

drop policy if exists groups_select on groups;
create policy groups_select on groups for select
  using (
    is_superadmin()
    or (auth_role() = 'admin' and academy_id = auth_academy_id())
    or (auth_role() = 'teacher' and academy_id = auth_academy_id() and teacher_id = auth_uid())
  );
drop policy if exists groups_write on groups;
create policy groups_write on groups for all
  using (is_superadmin() or (auth_role() = 'admin' and academy_id = auth_academy_id()))
  with check (is_superadmin() or (auth_role() = 'admin' and academy_id = auth_academy_id()));

drop policy if exists students_select on students;
create policy students_select on students for select
  using (
    is_superadmin()
    or (auth_role() = 'admin' and academy_id = auth_academy_id())
    or (auth_role() = 'teacher' and academy_id = auth_academy_id()
        and group_id in (select id from groups where teacher_id = auth_uid()))
  );
drop policy if exists students_write on students;
create policy students_write on students for all
  using (
    is_superadmin()
    or (auth_role() = 'admin' and academy_id = auth_academy_id())
    or (auth_role() = 'teacher' and academy_id = auth_academy_id()
        and group_id in (select id from groups where teacher_id = auth_uid()))
  )
  with check (
    is_superadmin()
    or (auth_role() = 'admin' and academy_id = auth_academy_id())
    or (auth_role() = 'teacher' and academy_id = auth_academy_id()
        and group_id in (select id from groups where teacher_id = auth_uid()))
  );

drop policy if exists evals_all on evaluations;
create policy evals_all on evaluations for all
  using (
    is_superadmin()
    or group_id in (
      select id from groups g where g.academy_id = auth_academy_id()
        and (auth_role() = 'admin' or g.teacher_id = auth_uid())
    )
  )
  with check (
    is_superadmin()
    or group_id in (
      select id from groups g where g.academy_id = auth_academy_id()
        and (auth_role() = 'admin' or g.teacher_id = auth_uid())
    )
  );

drop policy if exists reports_all on reports;
create policy reports_all on reports for all
  using (
    is_superadmin()
    or evaluation_id in (
      select e.id from evaluations e
      join groups g on g.id = e.group_id
      where g.academy_id = auth_academy_id()
        and (auth_role() = 'admin' or g.teacher_id = auth_uid())
    )
  )
  with check (
    is_superadmin()
    or evaluation_id in (
      select e.id from evaluations e
      join groups g on g.id = e.group_id
      where g.academy_id = auth_academy_id()
        and (auth_role() = 'admin' or g.teacher_id = auth_uid())
    )
  );

drop policy if exists group_reports_all on group_reports;
create policy group_reports_all on group_reports for all
  using (
    is_superadmin()
    or group_id in (
      select id from groups g where g.academy_id = auth_academy_id()
        and (auth_role() = 'admin' or g.teacher_id = auth_uid())
    )
  )
  with check (
    is_superadmin()
    or group_id in (
      select id from groups g where g.academy_id = auth_academy_id()
        and (auth_role() = 'admin' or g.teacher_id = auth_uid())
    )
  );
