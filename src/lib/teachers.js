import { supabase } from './supabase'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from './firebase'
import { callCreateTeacher, callSetTeacherActive } from './functions'
import { computeAssignmentChanges } from './groupAssignment'

export async function listTeachers(academyId) {
  const { data, error } = await supabase.from('users')
    .select('*').eq('academy_id', academyId).eq('role', 'teacher').order('full_name')
  if (error) throw error
  return data
}

// Alta: función (Auth+claims) -> fila users (upsert por si el Auth user ya existía) -> email set-password.
export async function createTeacher({ email, fullName, academyId }) {
  const { uid } = await callCreateTeacher(email, fullName)
  const { error } = await supabase.from('users').upsert({
    id: uid, academy_id: academyId, email, full_name: fullName, role: 'teacher', is_active: true,
  }, { onConflict: 'id' })
  if (error) throw error
  await sendPasswordResetEmail(auth, email)
  return uid
}

export async function setTeacherActive(uid, active) {
  await callSetTeacherActive(uid, active)
  const { error } = await supabase.from('users')
    .update({ is_active: active, updated_at: new Date().toISOString() }).eq('id', uid)
  if (error) throw error
}

export async function listTeacherGroupIds(teacherId, schoolYearId) {
  const { data, error } = await supabase.from('groups')
    .select('id').eq('teacher_id', teacherId).eq('school_year_id', schoolYearId)
  if (error) throw error
  return data.map((g) => g.id)
}

export async function assignTeacherGroups(teacherId, selectedGroupIds, schoolYearId) {
  const current = await listTeacherGroupIds(teacherId, schoolYearId)
  const { toAssign, toClear } = computeAssignmentChanges(current, selectedGroupIds)
  if (toAssign.length) {
    const { error } = await supabase.from('groups').update({ teacher_id: teacherId }).in('id', toAssign)
    if (error) throw error
  }
  if (toClear.length) {
    const { error } = await supabase.from('groups').update({ teacher_id: null }).in('id', toClear)
    if (error) throw error
  }
}
