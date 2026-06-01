import { supabase } from './supabase'

export async function getGroupReport(groupId, schoolYearId, trimester) {
  const { data, error } = await supabase.from('group_reports')
    .select('*')
    .eq('group_id', groupId).eq('school_year_id', schoolYearId).eq('trimester', trimester)
    .maybeSingle()
  if (error) throw error
  return data
}

// Guarda la valoración del grupo (materia prima del informe grupal). Upsert por la unique.
export async function upsertGroupReportComments({ group_id, school_year_id, trimester, teacher_comments }) {
  const { data, error } = await supabase.from('group_reports')
    .upsert({ group_id, school_year_id, trimester, teacher_comments, updated_at: new Date().toISOString() },
            { onConflict: 'group_id,school_year_id,trimester' })
    .select().single()
  if (error) throw error
  return data
}
