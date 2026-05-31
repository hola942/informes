import { describe, it, expect, beforeAll } from 'vitest'
import { withClaims, adminConn } from './helpers/pg.js'

const A = '11111111-1111-1111-1111-111111111111'
const B = '22222222-2222-2222-2222-222222222222'
const ADMIN_A = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
const ADMIN_B = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'

beforeAll(async () => {
  const c = adminConn(); await c.connect()
  await c.query('truncate academies cascade')
  await c.query("insert into academies(id,name,slug) values ($1,'A','a'),($2,'B','b')", [A, B])
  await c.end()
})

describe('activate_school_year (RPC atómica)', () => {
  it('activar un curso cierra el activo anterior de la academia', async () => {
    const c = adminConn(); await c.connect()
    const y1 = (await c.query("insert into school_years(academy_id,name,status) values ($1,'2024-2025','active') returning id", [A])).rows[0].id
    const y2 = (await c.query("insert into school_years(academy_id,name,status) values ($1,'2025-2026','closed') returning id", [A])).rows[0].id
    await c.query('select activate_school_year($1)', [y2])
    const rows = (await c.query('select id,status from school_years where academy_id=$1', [A])).rows
    await c.end()
    const byId = Object.fromEntries(rows.map(r => [r.id, r.status]))
    expect(byId[y1]).toBe('closed')
    expect(byId[y2]).toBe('active')
    expect(rows.filter(r => r.status === 'active')).toHaveLength(1)
  })
})

describe('RLS de school_years', () => {
  it('admin A inserta y ve solo cursos de A; no puede insertar en B; B no ve los de A', async () => {
    const id = await withClaims({ sub: ADMIN_A, user_role: 'admin', academy_id: A }, async (c) =>
      (await c.query("insert into school_years(academy_id,name,status) values ($1,'2025-2026','closed') returning id", [A])).rows[0].id)
    expect(id).toBeTruthy()
    let blocked = false
    try {
      await withClaims({ sub: ADMIN_A, user_role: 'admin', academy_id: A }, async (c) => {
        await c.query("insert into school_years(academy_id,name,status) values ($1,'X','closed')", [B])
      })
    } catch { blocked = true }
    expect(blocked).toBe(true)
    const rowsB = await withClaims({ sub: ADMIN_B, user_role: 'admin', academy_id: B }, async (c) =>
      (await c.query('select id from school_years')).rows)
    expect(rowsB.find((r) => r.id === id)).toBeUndefined()
  })
})
