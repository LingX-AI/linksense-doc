import { endpoints } from './paths'
import { isIP } from 'node:net'
import type { StatisticsDatabase } from './database'
import { z } from 'zod'
import { importDownloads } from './downloads'
import {
  allowed,
  cleanup,
  heartbeat,
  issue,
  matches,
  register,
  token,
  withdraw,
} from './registration'
import { publish, report } from './reports'

const publicPaths = new Set<string>(Object.values(endpoints))
const importRoute = 'PUT ' + endpoints.downloads
const chunk = z.instanceof(Uint8Array)
const threshold = z
  .string()
  .regex(/^[1-9]\d{0,8}$/)
  .transform(Number)
export const requestLimiter = z.object({
  SIGNING_KEY: token,
  REQUEST_LIMIT: threshold,
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
})
export const settings = z
  .object({
    SIGNING_KEY: token,
    IMPORT_TOKEN: token,
    REQUEST_LIMIT: requestLimiter.shape.REQUEST_LIMIT,
    DAILY_LIMIT: threshold,
    TRUST_PROXY: z.enum(['true', 'false']).default('false'),
  })
  .refine((env) => !matches(env.SIGNING_KEY, env.IMPORT_TOKEN))

type Settings = Partial<Record<keyof z.input<typeof settings>, string>>

export async function readBody(
  request: Request,
): Promise<{ body: unknown } | { status: 400 | 413 | 415 }> {
  const type = request.headers
    .get('content-type')
    ?.split(';')[0]
    ?.trim()
    .toLowerCase()
  if (type !== 'application/json' || !request.body) {
    return { status: 415 }
  }
  // Cap streamed and misreported requests before parsing.
  const bytes = new Uint8Array(1024)
  const reader = request.body.getReader()
  let used = 0
  for (;;) {
    const part = await reader.read()
    if (part.done) {
      break
    }
    const value = chunk.parse(part.value)
    if (used + value.byteLength > bytes.length) {
      await reader.cancel()
      return { status: 413 }
    }
    bytes.set(value, used)
    used += value.byteLength
  }
  try {
    const body: unknown = JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, used)),
    )
    return { body }
  } catch {
    return { status: 400 }
  }
}

export function error(
  status: number,
  error: string,
  headers?: Record<string, string>,
): Response {
  return Response.json({ error }, { status, headers })
}

export function checkRequestLimit(
  request: Request,
  db: StatisticsDatabase,
  limiter: z.infer<typeof requestLimiter>,
  now: number,
): Response | null {
  const source =
    limiter.TRUST_PROXY === 'true'
      ? request.headers.get('x-real-ip')
      : null
  const address = source && isIP(source) ? source : 'shared'
  if (
    allowed(
      db,
      now,
      limiter.SIGNING_KEY,
      address,
      limiter.REQUEST_LIMIT,
      request.method === 'DELETE',
    )
  ) {
    return null
  }
  return error(429, 'rate_limited', {
    'Retry-After': String(60 - (now % 60)),
  })
}

async function write(
  request: Request,
  db: StatisticsDatabase,
  config: Settings,
  clock: () => number,
): Promise<Response> {
  const url = new URL(request.url)
  const route = request.method + ' ' + url.pathname
  const env = settings.safeParse(config)
  if (!env.success) return error(503, 'unavailable')
  const { SIGNING_KEY, DAILY_LIMIT, IMPORT_TOKEN } = env.data
  const limited = checkRequestLimit(request, db, env.data, clock())
  if (limited) return limited
  if (url.search) return error(400, 'invalid_query')
  const auth = request.headers.get('Authorization')
  const value = token.safeParse(
    auth?.startsWith('Bearer ') ? auth.slice(7) : null,
  )
  if (!value.success) return error(401, 'unauthorized')
  const bearer = value.data
  const importer = route === importRoute
  if (
    importer !== matches(bearer, IMPORT_TOKEN) ||
    matches(bearer, SIGNING_KEY)
  )
    return error(403, 'forbidden')
  const data = await readBody(request)
  if ('status' in data) return error(data.status, 'invalid_request')
  const { body } = data
  switch (route) {
    case 'POST /api/stats/v1/permits/':
      return issue(db, clock(), bearer, body)
    case 'POST /api/stats/v1/registrations/':
      return register(db, clock(), bearer, body, SIGNING_KEY, DAILY_LIMIT)
    case 'PUT /api/stats/v1/heartbeat/':
      return heartbeat(db, clock(), bearer, body)
    case 'DELETE /api/stats/v1/registration/':
      return withdraw(db, bearer, body, SIGNING_KEY)
    case importRoute:
      await importDownloads(db, body, clock())
      return new Response(null, { status: 204 })
    default:
      return error(404, 'not_found')
  }
}

export async function handle(
  request: Request,
  db: StatisticsDatabase | null,
  config: Settings,
  clock: () => number,
): Promise<Response> {
  const { pathname } = new URL(request.url)
  if (request.method === 'GET' || request.method === 'HEAD') {
    if (!publicPaths.has(pathname)) return error(404, 'not_found')
    return report(db, request, clock())
  }
  let response: Response
  try {
    response = db
      ? await write(request, db, config, clock)
      : error(503, 'unavailable')
  } catch (cause) {
    response =
      cause instanceof z.ZodError
        ? error(400, 'invalid_request')
        : error(503, 'unavailable')
  }
  response.headers.set('Cache-Control', 'no-store')
  return response
}

export async function tick(db: StatisticsDatabase, now: number): Promise<void> {
  cleanup(db, now)
  await publish(db, now)
}
