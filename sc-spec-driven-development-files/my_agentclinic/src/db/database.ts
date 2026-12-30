import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'

export type { Database } from 'better-sqlite3'

/** `migrations/` at the project root; works from both `src/` and `dist/`. */
const migrationsDir = fileURLToPath(new URL('../../migrations', import.meta.url))

/** Opens (creating if needed) the SQLite database at `path` and applies pending migrations. */
export function openDatabase(path: string): Database.Database {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true })
  }
  const db = new Database(path)
  db.pragma('foreign_keys = ON')
  runMigrations(db)
  return db
}

/** Runs each `.sql` file in `migrations/` not yet recorded in `schema_migrations`, in filename order. */
export function runMigrations(db: Database.Database): void {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY)')

  const applied = new Set(
    (db.prepare('SELECT name FROM schema_migrations').all() as { name: string }[]).map((r) => r.name),
  )
  const record = db.prepare('INSERT INTO schema_migrations (name) VALUES (?)')
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  for (const file of files) {
    if (applied.has(file)) continue
    const sql = readFileSync(join(migrationsDir, file), 'utf8')
    db.transaction(() => {
      db.exec(sql)
      record.run(file)
    })()
  }
}
