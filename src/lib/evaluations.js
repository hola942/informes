import { supabase } from './supabase'

export async function getEvaluation(studentId, schoolYearId, trimester) {
  const { data, error } = await supabase.from('evaluations')
    .select('*')
    .eq('student_id', studentId).eq('school_year_id', schoolYearId).eq('trimester', trimester)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function listGroupEvaluations(groupId, schoolYearId, trimester) {
  const { data, error } = await supabase.from('evaluations')
    .select('*').eq('group_id', groupId).eq('school_year_id', schoolYearId).eq('trimester', trimester)
  if (error) throw error
  return data
}

// Upsert por la unique (student_id, school_year_id, trimester).
export async function upsertEvaluation(payload) {
  const { data, error } = await supabase.from('evaluations')
    .upsert({ ...payload, updated_at: new Date().toISOString() },
            { onConflict: 'student_id,school_year_id,trimester' })
    .select().single()
  if (error) throw error
  return data
}
