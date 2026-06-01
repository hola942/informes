import { supabase } from './supabase'

export async function listGroups(schoolYearId) {
  const { data, error } = await supabase.from('groups')
    .select('*').eq('school_year_id', schoolYearId).order('name')
  if (error) throw error
  return data
}

export async function createGroup(payload) {
  const { data, error } = await supabase.from('groups').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function updateGroup(id, patch) {
  const { error } = await supabase.from('groups')
    .update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export async function deleteGroup(id) {
  const { error } = await supabase.from('groups').delete().eq('id', id)
  if (error) throw error
}

export async function getGroup(id) {
  const { data, error } = await supabase.from('groups').select('*').eq('id', id).single()
  if (error) throw error
  return data
}
