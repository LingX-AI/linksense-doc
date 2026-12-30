import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { join } from 'node:path'

export function openDatabase(file: string) {
  const client = new Database(file, { timeout: 2000 })
  try {
    client.pragma('journal_mode = WAL')
    const db = drizzle(client)
    migrate(db, { migrationsFolder: join(process.cwd(), 'migrations') })
    return db
  } catch (error) {
    client.close()
    throw error
  }
}

export type StatisticsDatabase = ReturnType<typeof openDatabase>
