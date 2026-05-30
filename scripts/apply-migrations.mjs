import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import pg from 'pg'
import fs from 'fs'

config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env.local') })

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../supabase/migrations')
const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort()

const client = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL })
await client.connect()

for (const f of files) {
  const sql = fs.readFileSync(path.join(dir, f), 'utf8')
  try {
    await client.query('begin')
    await client.query(sql)
    await client.query('commit')
    console.log('OK   ' + f)
  } catch (e) {
    await client.query('rollback')
    console.error('FAIL ' + f + ' -> ' + e.message)
    await client.end()
    process.exit(1)
  }
}

await client.end()
console.log('Migraciones aplicadas.')
