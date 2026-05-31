import { httpsCallable } from 'firebase/functions'
import { functions } from './firebase'

export async function callCreateTeacher(email, fullName) {
  const fn = httpsCallable(functions, 'createTeacher')
  const res = await fn({ email, fullName })
  return res.data // { uid }
}

export async function callSetTeacherActive(uid, active) {
  const fn = httpsCallable(functions, 'setTeacherActive')
  await fn({ uid, active })
}
