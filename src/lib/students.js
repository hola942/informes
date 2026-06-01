import { supabase } from './supabase'

export async function listStudents(groupId) {
  const { data, error } = await supabase.from('students')
    .select('*').eq('group_id', groupId).order('first_name')
  if (error) throw error
  return data
}

export async function createStudent(payload) {
  const { data, error } = await supabase.from('students').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function updateStudent(id, patch) {
  const { error } = await supabase.from('students')
    .update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export async function deleteStudent(id) {
  const { error } = await supabase.from('students').delete().eq('id', id)
  if (error) throw error
}

export async function existingExternalIds(academyId) {
  const { data, error } = await supabase.from('students')
    .select('external_id').eq('academy_id', academyId).not('external_id', 'is', null)
  if (error) throw error
  return new Set(data.map((r) => r.external_id))
}

export async function bulkInsertStudents(rows) {
  const { data, error } = await supabase.from('students').insert(rows).select('id')
  if (error) throw error
  return data
}

export async function getStudent(id) {
  const { data, error } = await supabase.from('students').select('*').eq('id', id).single()
  if (error) throw error
  return data
}
