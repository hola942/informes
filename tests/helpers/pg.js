import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../.env.local') })
import pg from 'pg'

const CONN = process.env.SUPABASE_DB_URL

export async function withClaims(claims, fn) {
  const client = new pg.Client({ connectionString: CONN })
  await client.connect()
  try {
    await client.query('set role authenticated')
    await client.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)])
    return await fn(client)
  } finally {
    await client.end()
  }
}

export function adminConn() {
  return new pg.Client({ connectionString: CONN })
}
