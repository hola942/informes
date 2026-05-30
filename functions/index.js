import { onCall, HttpsError } from 'firebase-functions/v2/https'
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
