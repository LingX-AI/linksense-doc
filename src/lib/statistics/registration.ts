import { and, eq, gt, inArray, lte, ne, or, sql } from 'drizzle-orm'
import type { StatisticsDatabase } from './database'
import { daily, installations, limits, permits } from './schema'
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto'
import { z } from 'zod'
import { metadata } from './public'
import { DAY, utcDay } from './time'

export const token = z.string().regex(/^[0-9a-f]{64}$/)
const identity = z.strictObject({ id: z.uuidv4().regex(/^[0-9a-f-]+$/) })
const contact = identity.extend(metadata.shape)
const registration = contact.extend({
  permit: token,
  receipt: token.optional(),
})
const retention = 90 * DAY

function digest(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

function sign(key: string, value: string): string {
  return createHmac('sha256', key).update(value).digest('hex')
}

export function matches(actual: string, expected: string): boolean {
  if (actual.length !== expected.length) return false
  const encoder = new TextEncoder()
  return timingSafeEqual(encoder.encode(actual), encoder.encode(expected))
}

export function allowed(
  db: StatisticsDatabase,
  now: number,
  key: string,
  address: string,
  limit: number,
  deleting: boolean,
  scope = 'api',
): boolean {
  const start = now - (now % 60)
  const bucket = sign(key, `rate:${scope}:${start}:${deleting}:${address}`)
  return (
    db
      .insert(limits)
      .values({ bucket, requests: 1, expires: start + 60 })
      .onConflictDoUpdate({
        target: limits.bucket,
        set: { requests: sql`${limits.requests} + 1` },
        setWhere: sql`${limits.requests} < ${limit}`,
      })
      .run().changes === 1
  )
}

function denied(): Response {
  return Response.json({ error: 'invalid_authorization' }, { status: 403 })
}

export function issue(
  db: StatisticsDatabase,
  now: number,
  bearer: string,
  body: unknown,
): Response {
  const { id } = identity.parse(body)
  const credential = digest(bearer)
  const permit = randomBytes(32).toString('hex')
  const expires = now + 300
  return db.transaction(
    (tx) => {
      if (
        tx
          .select({ id: installations.id })
          .from(installations)
          .where(
            and(
              eq(installations.id, id),
              ne(installations.credential, credential),
            ),
          )
          .get()
      )
        return denied()
      tx.insert(permits)
        .values({ permit: digest(permit), id, credential, expires })
        .run()
      return Response.json({ permit, expires })
    },
    { behavior: 'immediate' },
  )
}

export async function register(
  db: StatisticsDatabase,
  now: number,
  bearer: string,
  body: unknown,
  key: string,
  dailyLimit: number,
): Promise<Response> {
  const { id, edition, version, arch, os, permit, receipt } =
    registration.parse(body)
  const expected = sign(key, 'counted:' + id)
  if (receipt && !matches(receipt, expected)) return denied()
  const credential = digest(bearer)
  const grant = digest(permit)
  const day = utcDay(now)
  // Acquire the write lock before checking for another replica's registration.
  return db.transaction(
    (tx) => {
      const current = tx
        .select()
        .from(installations)
        .where(eq(installations.id, id))
        .get()
      if (
        current &&
        (current.credential !== credential ||
          current.lastSeen <= now - retention)
      )
        return denied()
      if (current?.permit !== grant) {
        const valid = tx
          .select()
          .from(permits)
          .where(
            and(
              eq(permits.permit, grant),
              eq(permits.id, id),
              eq(permits.credential, credential),
              gt(permits.expires, now),
            ),
          )
          .get()
        if (!valid) return denied()
      }
      if (!current) {
        if (
          !receipt &&
          (tx.select().from(daily).where(eq(daily.day, day)).get()?.newCount ??
            0) >= dailyLimit
        ) {
          return Response.json(
            { error: 'registration_paused' },
            { status: 429 },
          )
        }
        tx.insert(installations)
          .values({
            id,
            edition,
            version,
            arch,
            os,
            firstSeen: now,
            lastSeen: now,
            credential,
            permit: grant,
          })
          .run()
        if (!receipt) {
          tx.insert(daily)
            .values({ day, newCount: 1 })
            .onConflictDoUpdate({
              target: daily.day,
              set: { newCount: sql`${daily.newCount} + 1` },
            })
            .run()
        }
      }
      tx.delete(permits)
        .where(
          and(
            eq(permits.id, id),
            or(ne(permits.credential, credential), eq(permits.permit, grant)),
          ),
        )
        .run()
      return Response.json({ receipt: expected })
    },
    { behavior: 'immediate' },
  )
}

export function heartbeat(
  db: StatisticsDatabase,
  now: number,
  bearer: string,
  body: unknown,
): Response {
  const { id, edition, version, arch, os } = contact.parse(body)
  const row = db
    .update(installations)
    .set({ edition, version, arch, os, lastSeen: now })
    .where(
      and(
        eq(installations.id, id),
        eq(installations.credential, digest(bearer)),
        gt(installations.lastSeen, now - retention),
        lte(installations.lastSeen, now),
      ),
    )
    .run()
  return row.changes ? new Response(null, { status: 204 }) : denied()
}

export function withdraw(
  db: StatisticsDatabase,
  bearer: string,
  body: unknown,
  key: string,
): Response {
  const { id } = identity.parse(body)
  const credential = digest(bearer)
  return db.transaction(
    (tx) => {
      const removed = tx
        .delete(installations)
        .where(
          and(
            eq(installations.id, id),
            eq(installations.credential, credential),
          ),
        )
        .run().changes
      const pending = tx
        .delete(permits)
        .where(and(eq(permits.id, id), eq(permits.credential, credential)))
        .run().changes
      if (
        !removed &&
        !pending &&
        (tx
          .select()
          .from(installations)
          .where(eq(installations.id, id))
          .get() ||
          tx.select().from(permits).where(eq(permits.id, id)).get())
      )
        return denied()
      return Response.json({
        receipt: removed ? sign(key, 'counted:' + id) : null,
      })
    },
    { behavior: 'immediate' },
  )
}

export function cleanup(db: StatisticsDatabase, now: number): void {
  db.transaction((tx) => {
    const expired = lte(installations.lastSeen, now - retention)
    tx.delete(permits)
      .where(
        or(
          lte(permits.expires, now),
          inArray(
            permits.id,
            tx
              .select({ id: installations.id })
              .from(installations)
              .where(expired),
          ),
        ),
      )
      .run()
    tx.delete(installations).where(expired).run()
    tx.delete(limits).where(lte(limits.expires, now)).run()
  })
}
