import { supabase } from './supabase'

export async function listSchoolYears(academyId) {
  const { data, error } = await supabase.from('school_years')
    .select('*').eq('academy_id', academyId).order('name', { ascending: false })
  if (error) throw error
  return data
}

export async function getActiveSchoolYear(academyId) {
  const { data, error } = await supabase.from('school_years')
    .select('*').eq('academy_id', academyId).eq('status', 'active').maybeSingle()
  if (error) throw error
  return data
}

// Se crea como 'closed' para no chocar con el índice de "1 activo"; se activa aparte.
export async function createSchoolYear(academyId, name) {
  const { data, error } = await supabase.from('school_years')
    .insert({ academy_id: academyId, name, status: 'closed' }).select().single()
  if (error) throw error
  return data
}

export async function activateSchoolYear(id) {
  const { error } = await supabase.rpc('activate_school_year', { p_id: id })
  if (error) throw error
}

export async function closeSchoolYear(id) {
  const { error } = await supabase.from('school_years')
    .update({ status: 'closed', updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}
