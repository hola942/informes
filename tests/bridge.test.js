import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env.local') })
import { describe, it, expect, beforeAll } from 'vitest'
import pg from 'pg'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const ANON = process.env.VITE_SUPABASE_ANON_KEY
const API_KEY = process.env.VITE_FIREBASE_API_KEY
const A = '11111111-1111-1111-1111-111111111111'
const B = '22222222-2222-2222-2222-222222222222'
const SUPER_UID = '99999999-9999-9999-9999-999999999999'
const ADMIN_A_UID = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
const ADMIN_B_UID = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'

beforeAll(async () => {
  const c = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL }); await c.connect()
  await c.query('truncate academies cascade')
  await c.query("insert into academies(id,name,slug) values ($1,'Academia A','aca-a'),($2,'Academia B','aca-b')", [A, B])
  const insUser = 'insert into users(id,academy_id,email,full_name,role) values ($1,$2,$3,$4,$5)'
  await c.query(insUser, [SUPER_UID, null, 'cto@brandyand.co', 'Carlos', 'superadmin'])
  await c.query(insUser, [ADMIN_A_UID, A, 'admin-a@demo.com', 'Admin A', 'admin'])
  await c.query(insUser, [ADMIN_B_UID, B, 'admin-b@demo.com', 'Admin B', 'admin'])
  await c.end()
})

async function signIn(email, password) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }) })
  const d = await res.json()
  if (!d.idToken) throw new Error('signIn fail: ' + JSON.stringify(d.error))
  return d.idToken
}
async function selectAcademies(idToken) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/academies?select=id`, {
    headers: { apikey: ANON, Authorization: `Bearer ${idToken}` } })
  return { status: res.status, body: await res.json() }
}

describe('Puente Firebase->Supabase (token real)', () => {
  it('admin A solo recibe su academia via RLS', async () => {
    const token = await signIn('admin-a@demo.com', 'password123')
    const { status, body } = await selectAcademies(token)
    expect(status).toBe(200)
    expect(Array.isArray(body)).toBe(true)
    expect(body).toHaveLength(1)
    expect(body[0].id).toBe(A)
  })
})
