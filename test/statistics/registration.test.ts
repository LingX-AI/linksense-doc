import { randomBytes } from 'node:crypto'
import { expect, it } from 'vitest'
import { z } from 'zod'
import {
  cleanup,
  heartbeat,
  issue,
  register,
  token,
  withdraw,
} from '../../src/lib/statistics/registration'
import { DAY } from '../../src/lib/statistics/time'
import { testDatabase } from './db'

const secret = () => randomBytes(32).toString('hex')
const now = Date.UTC(2026, 11, 25, 23, 59) / 1000
const info = { edition: 'core', arch: 'amd64', os: 'linux', version: 'v0.3.16' }

it('A02 rolls back the installation and permit if counting fails, then counts only once at 23:59 UTC', async () => {
  const db = testDatabase()
  const id = crypto.randomUUID()
  const key = secret()
  const bearer = secret()
  const permit = token.parse(
    (await (await issue(db, now, bearer, { id })).json()).permit,
  )
  const send = (at: number) =>
    register(db, at, bearer, { id, permit, ...info }, key, 1)
  db.$client
    .prepare(
      `CREATE TRIGGER fault BEFORE INSERT ON daily
    BEGIN SELECT RAISE(ABORT, 'simulated interruption'); END`,
    )
    .run()
  await expect(send(now)).rejects.toThrow('simulated interruption')
  expect(
    db.$client.prepare('SELECT * FROM installations').get(),
  ).toBeUndefined()
  expect(db.$client.prepare('SELECT * FROM daily').get()).toBeUndefined()
  expect(db.$client.prepare('SELECT COUNT(*) FROM permits').pluck().get()).toBe(
    1,
  )
  db.$client.prepare('DROP TRIGGER fault').run()
  const responses = await Promise.all([send(now), send(now), send(now)])
  expect(responses.map((r) => r.status)).toEqual([200, 200, 200])
  const repeat = await send(now + DAY)
  expect(await repeat.json()).toEqual(await responses[0]?.json())
  expect(
    db.$client.prepare('SELECT day,new_count FROM daily').raw().all(),
  ).toEqual([['2026-12-25', 1]])
  expect(
    db.$client.prepare('SELECT last_seen FROM installations').raw().all(),
  ).toEqual([[now]])
  expect(db.$client.prepare('SELECT * FROM permits').get()).toBeUndefined()
})

it('A07 withdrawal cancels a pending registration and an expired permit cannot be committed', async () => {
  const db = testDatabase()
  const key = secret()
  const id = crypto.randomUUID()
  const bearer = secret()
  const pending = async () =>
    z
      .object({ permit: token })
      .parse(await issue(db, now, bearer, { id }).json())
  const submit = (permit: string, at: number) =>
    register(db, at, bearer, { ...info, id, permit }, key, 9)
  const first = await pending()
  expect(await (await withdraw(db, bearer, { id }, key)).json()).toEqual({
    receipt: null,
  })
  expect((await submit(first.permit, now)).status).toBe(403)
  const second = await pending()
  expect((await submit(second.permit, now + 300)).status).toBe(403)
  expect((await heartbeat(db, now, bearer, { ...info, id })).status).toBe(403)
  await cleanup(db, now + 300)
  for (const table of ['installations', 'daily', 'permits']) {
    expect(db.$client.prepare('SELECT * FROM ' + table).get()).toBeUndefined()
  }
})
