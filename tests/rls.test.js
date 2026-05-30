import { describe, it, expect, beforeAll } from 'vitest'
import { withClaims, adminConn } from './helpers/pg.js'

const A = '11111111-1111-1111-1111-111111111111'
const B = '22222222-2222-2222-2222-222222222222'
const ADMIN_A = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

beforeAll(async () => {
  const c = adminConn(); await c.connect()
  await c.query('truncate academies cascade')
  await c.query("insert into academies(id,name,slug) values ($1,'Academia A','aca-a'),($2,'Academia B','aca-b')", [A, B])
  await c.end()
})

describe('RLS aislamiento por academia', () => {
  it('un admin de A solo ve la academia A', async () => {
    const rows = await withClaims(
      { sub: ADMIN_A, user_role: 'admin', academy_id: A },
      async (client) => (await client.query('select id from academies')).rows,
    )
    expect(rows).toHaveLength(1)
    expect(rows[0].id).toBe(A)
  })

  it('un superadmin ve ambas', async () => {
    const rows = await withClaims(
      { sub: 'super', user_role: 'superadmin' },
      async (client) => (await client.query('select id from academies')).rows,
    )
    expect(rows).toHaveLength(2)
  })
})
