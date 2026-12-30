import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { onTestFinished } from 'vitest'
import { openDatabase } from '../../src/lib/statistics/database'

export function temporaryFile(): string {
  const directory = mkdtempSync(join(tmpdir(), 'linksense-stats-'))
  onTestFinished(() => rmSync(directory, { recursive: true, force: true }))
  return join(directory, 'statistics.sqlite')
}

export function testDatabase(file = ':memory:') {
  const db = openDatabase(file)
  onTestFinished(() => {
    db.$client.close()
  })
  return db
}
