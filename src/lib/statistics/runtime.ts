import { isAbsolute, resolve, sep } from 'node:path'
import { handle, settings, tick } from './api'
import { openDatabase, type StatisticsDatabase } from './database'
import {
  createUpdateCheckCache,
  handleUpdateCheck,
  type UpdateCheckCache,
} from '../update-check'

const config = {
  SIGNING_KEY: process.env.STATS_SIGNING_KEY,
  IMPORT_TOKEN: process.env.STATS_IMPORT_TOKEN,
  REQUEST_LIMIT: process.env.STATS_REQUEST_LIMIT,
  DAILY_LIMIT: process.env.STATS_DAILY_LIMIT,
  TRUST_PROXY: process.env.STATS_TRUST_PROXY,
}
const now = () => Math.floor(Date.now() / 1000)
type Runtime = {
  db?: StatisticsDatabase
  timer?: NodeJS.Timeout
  updateCheckCache?: UpdateCheckCache
}
const shared = globalThis as typeof globalThis & {
  linkSenseStatistics?: Runtime
}
const runtime = (shared.linkSenseStatistics ??= {})

// Next loads instrumentation and route handlers in separate bundles.
export async function startStatistics(): Promise<void> {
  const file = process.env.STATS_DATABASE_PATH
  if (
    runtime.timer ||
    (!file && Object.values(config).every((v) => v === undefined))
  )
    return
  if (
    !file ||
    !isAbsolute(file) ||
    !settings.safeParse(config).success ||
    ['public', '.next'].some((dir) =>
      resolve(file).startsWith(resolve(dir) + sep),
    )
  ) {
    console.error('Invalid statistics configuration')
    return
  }
  const refresh = async () => {
    try {
      runtime.db ??= openDatabase(file)
      await tick(runtime.db, now())
    } catch {
      console.error('Statistics refresh failed')
    }
  }
  runtime.timer = setInterval(refresh, 900_000).unref()
  await refresh()
}

export function statisticsRequest(request: Request): Promise<Response> {
  return handle(request, runtime.db ?? null, config, now)
}

export function updateCheckRequest(request: Request): Promise<Response> {
  runtime.updateCheckCache ??= createUpdateCheckCache()
  return handleUpdateCheck(request, runtime.db ?? null, {
    now,
    cache: runtime.updateCheckCache,
    config,
  })
}
