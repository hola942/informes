-- Activa un curso cerrando el activo anterior de la misma academia, de forma atómica.
-- security invoker (default): corre como el rol del llamante -> la RLS de school_years aplica.
create or replace function activate_school_year(p_id uuid) returns void
language plpgsql as $$
declare v_academy uuid;
begin
  select academy_id into v_academy from school_years where id = p_id;
  if v_academy is null then
    raise exception 'curso no encontrado';
  end if;
  update school_years set status = 'closed', updated_at = now()
    where academy_id = v_academy and status = 'active' and id <> p_id;
  update school_years set status = 'active', updated_at = now()
    where id = p_id;
end; $$;
