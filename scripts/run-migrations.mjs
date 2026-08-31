// Applies every scripts/*.sql file in sorted order against DATABASE_URL.
// Run with:  node --env-file-if-exists=.env.development.local scripts/run-migrations.mjs
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const here = dirname(fileURLToPath(import.meta.url))

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('[migrate] DATABASE_URL is not set. Connect the database first.')
  process.exit(1)
}

const files = readdirSync(here)
  .filter((f) => f.endsWith('.sql'))
  .sort()

if (files.length === 0) {
  console.log('[migrate] No .sql files found.')
  process.exit(0)
}

const pool = new pg.Pool({ connectionString })

try {
  for (const file of files) {
    const sql = readFileSync(join(here, file), 'utf8')
    console.log(`[migrate] Applying ${file} ...`)
    await pool.query(sql)
    console.log(`[migrate] Done ${file}`)
  }
  console.log('[migrate] All migrations applied.')
} catch (err) {
  console.error('[migrate] Failed:', err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
