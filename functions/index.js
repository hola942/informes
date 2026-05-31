import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { randomUUID } from 'node:crypto'
import admin from 'firebase-admin'
admin.initializeApp()

// Fija academy_id + role como custom claims. Solo lo puede llamar
// un superadmin (cualquier academia) o un admin (solo su academia).
// (Se usará desde el frontend en Fase 2 al crear profes. No se despliega aún.)
export const setUserClaims = onCall(async (request) => {
  const caller = request.auth
  if (!caller) throw new HttpsError('unauthenticated', 'Login requerido')
  const callerRole = caller.token.user_role
  const callerAcademy = caller.token.academy_id

  const { uid, academyId, role } = request.data
  if (!uid || !role) throw new HttpsError('invalid-argument', 'uid y role requeridos')
  if (!['superadmin', 'admin', 'teacher'].includes(role))
    throw new HttpsError('invalid-argument', 'role inválido')

  const isSuper = callerRole === 'superadmin'
  const isAdminSameAcademy =
    callerRole === 'admin' && role !== 'superadmin' && academyId === callerAcademy
  if (!isSuper && !isAdminSameAcademy)
    throw new HttpsError('permission-denied', 'No autorizado')

  await admin.auth().setCustomUserClaims(uid, {
    role: 'authenticated',               // rol Postgres para PostgREST
    user_role: role,                     // rol de la app (lo lee RLS)
    academy_id: role === 'superadmin' ? null : academyId,
  })
  return { ok: true }
})

// Alta de profe (solo admin). Crea el Auth user (si no existe) y le fija claims de teacher.
export const createTeacher = onCall(async (request) => {
  const caller = request.auth
  if (!caller) throw new HttpsError('unauthenticated', 'Login requerido')
  if (caller.token.user_role !== 'admin') throw new HttpsError('permission-denied', 'Solo admin')
  const academyId = caller.token.academy_id
  if (!academyId) throw new HttpsError('failed-precondition', 'Admin sin academia')
  const { email, fullName } = request.data || {}
  if (!email) throw new HttpsError('invalid-argument', 'email requerido')

  let user
  try {
    user = await admin.auth().getUserByEmail(email)
  } catch {
    // uid = UUID explícito para que case con users.id (tipo uuid en Postgres).
    user = await admin.auth().createUser({ uid: randomUUID(), email, displayName: fullName || undefined })
  }
  await admin.auth().setCustomUserClaims(user.uid, {
    role: 'authenticated',
    user_role: 'teacher',
    academy_id: academyId,
  })
  return { uid: user.uid }
})

// Activa/desactiva el login de un profe (solo admin de su misma academia).
export const setTeacherActive = onCall(async (request) => {
  const caller = request.auth
  if (!caller) throw new HttpsError('unauthenticated', 'Login requerido')
  if (caller.token.user_role !== 'admin') throw new HttpsError('permission-denied', 'Solo admin')
  const { uid, active } = request.data || {}
  if (!uid || typeof active !== 'boolean') throw new HttpsError('invalid-argument', 'uid y active requeridos')
  const target = await admin.auth().getUser(uid)
  if ((target.customClaims || {}).academy_id !== caller.token.academy_id)
    throw new HttpsError('permission-denied', 'Profe de otra academia')
  await admin.auth().updateUser(uid, { disabled: !active })
  return { ok: true }
})
