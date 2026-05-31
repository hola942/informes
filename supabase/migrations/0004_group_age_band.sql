-- Etapa educativa del grupo (la edad influye en cómo la IA calibra la evaluación).
-- infantil | primaria | secundaria | adultos. Nullable (opcional).
alter table groups add column if not exists age_band text;
