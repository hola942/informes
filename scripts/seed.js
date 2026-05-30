import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env.local') })
import admin from 'firebase-admin'
import pg from 'pg'

admin.initializeApp() // usa GOOGLE_APPLICATION_CREDENTIALS

const ACADEMY_A = '11111111-1111-1111-1111-111111111111'
const ACADEMY_B = '22222222-2222-2222-2222-222222222222'
const SUPER_UID = '99999999-9999-9999-9999-999999999999'
const ADMIN_A_UID = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
const ADMIN_B_UID = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'

async function ensureUser(uid, email, password) {
  try { return await admin.auth().getUser(uid) }
  catch { return await admin.auth().createUser({ uid, email, password }) }
}

async function main() {
  // role:'authenticated' = rol Postgres que usa PostgREST (RLS aplica).
  // user_role = rol de la app (lo lee auth_role() en RLS).
  const superU = await ensureUser(SUPER_UID, 'cto@brandyand.co', 'password123')
  await admin.auth().setCustomUserClaims(superU.uid, { role: 'authenticated', user_role: 'superadmin', academy_id: null })
  const adminA = await ensureUser(ADMIN_A_UID, 'admin-a@demo.com', 'password123')
  await admin.auth().setCustomUserClaims(adminA.uid, { role: 'authenticated', user_role: 'admin', academy_id: ACADEMY_A })
  const adminB = await ensureUser(ADMIN_B_UID, 'admin-b@demo.com', 'password123')
  await admin.auth().setCustomUserClaims(adminB.uid, { role: 'authenticated', user_role: 'admin', academy_id: ACADEMY_B })

  const c = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL }); await c.connect()
  await c.query('truncate academies cascade')
  await c.query("insert into academies(id,name,slug) values ($1,'Academia A','aca-a'),($2,'Academia B','aca-b')", [ACADEMY_A, ACADEMY_B])
  const insUser = 'insert into users(id,academy_id,email,full_name,role) values ($1,$2,$3,$4,$5)'
  await c.query(insUser, [SUPER_UID, null, 'cto@brandyand.co', 'Carlos (super)', 'superadmin'])
  await c.query(insUser, [ADMIN_A_UID, ACADEMY_A, 'admin-a@demo.com', 'Admin A', 'admin'])
  await c.query(insUser, [ADMIN_B_UID, ACADEMY_B, 'admin-b@demo.com', 'Admin B', 'admin'])
  await c.end()

  console.log('Seed OK')
  console.log('  superadmin: cto@brandyand.co / password123')
  console.log('  admin A:    admin-a@demo.com / password123')
  console.log('  admin B:    admin-b@demo.com / password123')
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
