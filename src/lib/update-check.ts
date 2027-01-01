import { createHmac } from 'node:crypto'
import { z } from 'zod'
import { isIP } from 'node:net'

import { eq, sql } from 'drizzle-orm'
import { error, readBody, settings } from './statistics/api'
import type { StatisticsDatabase } from './statistics/database'
import { metadata } from './statistics/public'
import { allowed } from './statistics/registration'
import { daily, installations, updateDedup } from './statistics/schema'
import { utcDay } from './statistics/time'

const GITHUB_LATEST_RELEASE_URL =
  'https://api.github.com/repos/LingX-AI/linksense/releases/latest'
const GITHUB_API_VERSION = '2022-11-28'
const GITHUB_RESPONSE_MAX_BYTES = 1_000_000
const CACHE_TTL_SECONDS = 5 * 60
const REQUEST_TIMEOUT_MS = 5_000
export const updateCheckPath = '/api/update/check/'

const requestBody = z.strictObject({
  id: z.uuidv4().regex(/^[0-9a-f-]+$/),
}).extend(metadata.shape)
const release = z.strictObject({
  version: z.string().regex(/^v\d{1,6}\.\d{1,6}\.\d{1,6}$/),
  name: z.string().trim().min(1).max(200),
  published_at: z.iso.datetime(),
  url: z.url().refine((value) => {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'github.com'
  }),
  release_notes: z.string().max(100_000).nullable(),
})
const githubRelease = z
  .object({
    tag_name: z.string(),
    name: z.string().nullable(),
    body: z.string().nullable(),
    draft: z.literal(false),
    prerelease: z.literal(false),
    published_at: z.iso.datetime(),
    html_url: z.url(),
  })
  .passthrough()
type UpdateRelease = z.infer<typeof release>
export type UpdateCheckCache = {
  release?: UpdateRelease
  expiresAt?: number
  inFlight?: Promise<UpdateRelease>
  retryAt?: number
}
type Options = {
  now: () => number
  cache: UpdateCheckCache
  fetch?: typeof fetch
  config?: Record<string, string | undefined>
}

export function createUpdateCheckCache(): UpdateCheckCache {
  return {}
}

async function fetchLatestRelease(
  transport: typeof fetch,
): Promise<UpdateRelease> {
  const response = await transport(GITHUB_LATEST_RELEASE_URL, {
    method: 'GET',
    redirect: 'error',
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'LinkSense-update-checker',
      'X-GitHub-Api-Version': GITHUB_API_VERSION,
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (
    response.status === 429 ||
    (response.status === 403 &&
      response.headers.get('x-ratelimit-remaining') === '0')
  ) {
    throw new UpdateCheckError(429, 'rate_limited')
  }
  if (!response.ok) {
    throw new UpdateCheckError(503, 'unavailable')
  }
  const contentLength = Number(response.headers.get('content-length'))
  if (
    Number.isFinite(contentLength) &&
    contentLength > GITHUB_RESPONSE_MAX_BYTES
  ) {
    throw new UpdateCheckError(502, 'invalid_response')
  }
  const body = await response.text()
  if (Buffer.byteLength(body, 'utf8') > GITHUB_RESPONSE_MAX_BYTES) {
    throw new UpdateCheckError(502, 'invalid_response')
  }
  let json: unknown
  try {
    json = JSON.parse(body)
  } catch {
    throw new UpdateCheckError(502, 'invalid_response')
  }
  const parsed = githubRelease.safeParse(json)
  if (!parsed.success) {
    throw new UpdateCheckError(502, 'invalid_response')
  }
  const projected = release.safeParse({
    version: parsed.data.tag_name,
    name: parsed.data.name?.trim() || parsed.data.tag_name,
    published_at: parsed.data.published_at,
    url: parsed.data.html_url,
    release_notes: parsed.data.body?.trim() || null,
  })
  if (!projected.success) {
    throw new UpdateCheckError(502, 'invalid_response')
  }
  return projected.data
}

async function latestRelease(
  options: Options,
  now: number,
): Promise<UpdateRelease> {
  const fallback = () => {
    if (!options.cache.release) throw new UpdateCheckError(503, 'unavailable')
    return options.cache.release
  }
  if (
    options.cache.release &&
    options.cache.expiresAt !== undefined &&
    options.cache.expiresAt > now
  ) {
    return options.cache.release
  }
  if (options.cache.retryAt !== undefined && options.cache.retryAt > now) {
    return fallback()
  }
  if (options.cache.inFlight) return options.cache.inFlight
  const task = fetchLatestRelease(options.fetch ?? fetch)
    .then((value) => {
      options.cache.release = value
      options.cache.expiresAt = now + CACHE_TTL_SECONDS
      options.cache.retryAt = undefined
      return value
    })
    .catch((cause: unknown) => {
      options.cache.retryAt = now + 30
      if (options.cache.release) return options.cache.release
      throw cause
    })
    .finally(() => {
      if (options.cache.inFlight === task) options.cache.inFlight = undefined
    })
  options.cache.inFlight = task
  return task
}

function recordInstallation(
  db: StatisticsDatabase,
  now: number,
  body: z.infer<typeof requestBody>,
  key: string,
  dailyLimit: number,
): void {
  const { id, ...fields } = body
  const digest = createHmac('sha256', key)
    .update('update-instance:' + id)
    .digest('hex')
  db.transaction(
    (tx) => {
      // New instances stop at the daily cap so running counts never exceed totals.
      const current = tx
        .select({ lastSeen: installations.lastSeen })
        .from(installations)
        .where(eq(installations.id, digest))
        .get()
      if (
        !current &&
        (tx.select().from(daily).where(eq(daily.day, utcDay(now))).get()
          ?.newCount ?? 0) >= dailyLimit
      ) {
        return
      }
      // A 15-minute snapshot cadence does not need sub-minute last-seen writes.
      if (current && now - current.lastSeen < 60) return
      const seen = tx
        .select({ firstSeen: updateDedup.firstSeen })
        .from(updateDedup)
        .where(eq(updateDedup.id, digest))
        .get()
      if (!current) {
        tx.insert(installations)
          .values({
            id: digest,
            ...fields,
            firstSeen: now,
            lastSeen: now,
            credential: '',
            permit: '',
          })
          .run()
      }
      if (!seen) {
        tx.insert(updateDedup).values({ id: digest, firstSeen: now }).run()
        tx.insert(daily)
          .values({ day: utcDay(now), newCount: 1 })
          .onConflictDoUpdate({
            target: daily.day,
            set: { newCount: sql`${daily.newCount} + 1` },
          })
          .run()
      }
      if (current && current.lastSeen < now) {
        tx.update(installations)
          .set({
            ...fields,
            lastSeen: now,
            credential: '',
            permit: '',
          })
          .where(eq(installations.id, digest))
          .run()
      }
    },
    { behavior: 'immediate' },
  )
}

export async function handleUpdateCheck(
  request: Request,
  db: StatisticsDatabase | null,
  options: Options,
): Promise<Response> {
  let response: Response
  try {
    response = await handleUpdateCheckInner(request, db, options)
  } catch {
    response = error(503, 'unavailable')
  }
  response.headers.set('Cache-Control', 'no-store')
  return response
}

async function handleUpdateCheckInner(
  request: Request,
  db: StatisticsDatabase | null,
  options: Options,
): Promise<Response> {
  const url = new URL(request.url)
  if (request.method !== 'POST' || url.pathname !== updateCheckPath) {
    return error(404, 'not_found')
  }
  if (url.search) return error(400, 'invalid_query')
  const now = options.now()
  const env = settings.safeParse(options.config)
  // Only validate body and URL before counting; update checks never return rate-limit errors.
  let canRecord = Boolean(db && env.success)
  const body = await readBody(request)
  if ('status' in body) return error(body.status, 'invalid_request')
  const parsed = requestBody.safeParse(body.body)
  if (!parsed.success) return error(400, 'invalid_request')
  if (db && env.success) {
    try {
      // Shared-IP mode cannot attribute per-instance traffic safely, so skip IP gating.
      const source =
        env.data.TRUST_PROXY === 'true'
          ? request.headers.get('x-real-ip')
          : null
      if (source && isIP(source)) {
        canRecord = allowed(
          db,
          now,
          env.data.SIGNING_KEY,
          source,
          env.data.REQUEST_LIMIT * 5,
          false,
          'update',
        )
      }
    } catch {
      canRecord = false
    }
  }
  if (db && env.success && canRecord) {
    try {
      recordInstallation(
        db,
        now,
        parsed.data,
        env.data.SIGNING_KEY,
        env.data.DAILY_LIMIT,
      )
    } catch {
      // Keep the update response available when recording cannot complete.
      console.error('Update check recording unavailable')
    }
  }
  try {
    return Response.json(await latestRelease(options, now), {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (cause) {
    if (cause instanceof UpdateCheckError) {
      return error(cause.status, cause.code)
    }
    return error(503, 'unavailable')
  }
}

class UpdateCheckError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code)
    this.name = 'UpdateCheckError'
  }
}
