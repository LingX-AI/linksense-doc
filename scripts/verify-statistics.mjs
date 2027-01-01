// Exercise the assembled Next.js server using only disposable loopback data.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import Database from 'better-sqlite3'

const secret = () => randomBytes(32).toString('hex')
const host = '127.0.0.1'
const probe = createServer().listen(0, host)
await once(probe, 'listening')
const port = probe.address().port
probe.close()
const origin = `http://${host}:${port}`
const directory = mkdtempSync(join(tmpdir(), 'linksense-doc-'))
const config = {
  STATS_DATABASE_PATH: join(directory, 'test.sqlite'),
  STATS_SIGNING_KEY: secret(),
  STATS_IMPORT_TOKEN: secret(),
  STATS_REQUEST_LIMIT: '30',
  STATS_DAILY_LIMIT: '10',
}
const id = randomUUID()
const token = secret()
const api = '/api/stats/v1/'
const request = (path, init) =>
  fetch(origin + path, {
    redirect: 'manual',
    signal: AbortSignal.timeout(5000),
    ...init,
  })
const summary = async () => (await request(api + 'summary/')).json()
const send = (method, name, data = {}) =>
  request(api + name + '/', {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token,
    },
    body: JSON.stringify({ id, ...data }),
  })
const stats = {
  edition: 'full',
  version: 'v0.3.16',
  arch: 'arm64',
  os: 'macos',
}
async function checkUpdate() {
  const response = await request('/api/update/check/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, ...stats }),
  })
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /application\/json/)
  assert.equal((await response.json()).version, 'v0.4.0')
}
let output = ''
async function run(env, verify) {
  const args = ['--import', './test/statistics/standalone-release.mjs', '.next/standalone/server.js']
  const child = spawn(process.execPath, args, {
    env: {
      HOSTNAME: host,
      PORT: String(port),
      NEXT_TELEMETRY_DISABLED: '1',
      ...env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const exited = once(child, 'exit')
  for (const stream of [child.stdout, child.stderr])
    stream.on('data', (chunk) => {
      output += chunk
    })
  try {
    for (let i = 0; i < 100; i++) {
      assert.equal(child.exitCode, null, 'Next.js stopped before the test')
      if (
        await request('/').then(
          (r) => r.ok,
          () => false,
        )
      ) {
        await verify()
        return
      }
      await delay(100)
    }
    assert.fail('Next.js did not become ready')
  } finally {
    child.kill('SIGTERM')
    await exited
  }
}

try {
  await run({}, async () => {
    assert.equal((await request(api + 'summary/')).status, 503)
    assert.equal((await send('POST', 'permits')).status, 503)
    await checkUpdate()
    assert.equal((await request('/stats/badges/running.svg')).status, 503)
    assert.equal((await request('/zh/')).status, 200)
    for (const line of readFileSync('public/_redirects', 'utf8')
      .trim()
      .split(/\r?\n/)) {
      const [from, to] = line.split(/\s+/)
      const path = from.replace('*', 'deploy/full/')
      let response = await request(path)
      if (response.status === 308) {
        assert.equal(
          new URL(response.headers.get('location'), origin).pathname,
          path + '/',
        )
        response = await request(path + '/')
      }
      assert.equal(response.status, 301, path)
      assert.equal(
        new URL(response.headers.get('location'), origin).href,
        origin + to.replace(':splat', 'deploy/full/'),
        path,
      )
    }
    for (const locale of ['en', 'zh', 'es', 'pt', 'fr', 'ja']) {
      const response = await request('/api/search-index/' + locale + '/')
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-type'), /application\/json/)
      assert.deepEqual(Object.keys((await response.json()).data), [locale])
    }
  })
  await run({ ...config, STATS_REQUEST_LIMIT: '0' }, async () => {
    assert.equal((await request(api + 'summary/')).status, 503)
    await checkUpdate()
  })
  await run(config, async () => {
    for (const [query, locale, heading] of [
      ['', 'en-US', 'Open Statistics'],
      ['?lang=&page=privacy', 'en-US', 'Privacy policy'],
      ['?lang=zh', 'zh-CN', '开源社区统计'],
    ]) {
      const response = await request('/stats/' + query, {
        headers: { 'Accept-Language': 'zh-CN' },
      })
      assert.equal(response.status, 200)
      const page = await response.text()
      assert.ok(page.includes(`<html lang="${locale}">`), query || '/stats/')
      assert.ok(page.includes(`<title>${heading} · LinkSense</title>`))
      assert.ok(page.includes(`>${heading}</h1>`))
    }
    const home = await request('/stats/?lang=en')
    assert.equal(home.status, 200)
    const html = await home.text()
    assert.match(html, /Open Statistics/)
    const assets = [
      ...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css))"/g),
    ]
    assert.ok(assets.length >= 2)
    for (const [, path] of assets) {
      const asset = await request(path)
      assert.equal(asset.status, 200)
      assert.match(asset.headers.get('content-type'), /javascript|css/)
      assert.doesNotMatch(
        await asset.text(),
        /STATS_SIGNING_KEY|STATS_IMPORT_TOKEN|STATS_DAILY_LIMIT|STATS_REQUEST_LIMIT|\/__case\//,
      )
    }
    assert.equal((await request(api + 'installations/')).status, 404)
    assert.equal((await summary()).total, 0)
    const grant = await send('POST', 'permits')
    assert.equal(grant.status, 200)
    assert.match(grant.headers.get('cache-control'), /no-store/)
    const { permit } = await grant.json()
    assert.match(permit, /^[0-9a-f]{64}$/)
    const commit = () => send('POST', 'registrations', { ...stats, permit })
    const results = await Promise.all([commit(), commit()])
    assert.deepEqual(
      results.map((r) => r.status),
      [200, 200],
    )
    assert.equal((await send('PUT', 'heartbeat', stats)).status, 204)
  })
  await delay(1050)
  await run(config, async () => {
    const s = await summary()
    assert.deepEqual(
      [s.status, s.total, s.running_7d, s.running_30d],
      ['ok', 1, 1, 1],
    )
    for (const name of ['trends', 'distributions', 'downloads']) {
      const result = await request(api + name + '/')
      assert.equal(result.status, 200)
      assert.equal((await result.json()).as_of, s.as_of)
    }
    for (const name of ['running', 'installations']) {
      const badge = await request('/stats/badges/' + name + '.svg')
      assert.equal(badge.status, 200)
      assert.match(await badge.text(), /: 1"/)
    }
    const db = new Database(config.STATS_DATABASE_PATH)
    try {
      db.prepare("UPDATE snapshot SET data='{}'").run()
      assert.equal((await summary()).status, 'stale')
      assert.equal((await send('DELETE', 'registration')).status, 200)
      assert.equal(db.prepare('SELECT id FROM installations').get(), undefined)
    } finally {
      db.close()
    }
  })
  await delay(1050)
  await run(config, async () => {
    const s = await summary()
    assert.deepEqual([s.status, s.total, s.running_30d], ['ok', 1, 0])
    assert.equal((await send('PUT', 'heartbeat', stats)).status, 403)
    for (const invalid of [
      { id: 'not-a-uuid', ...stats },
      { id: randomUUID(), ...stats, account: 'leak' },
    ]) {
      const response = await request('/api/update/check/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalid),
      })
      assert.equal(response.status, 400)
      assert.match(response.headers.get('cache-control'), /no-store/)
    }
    assert.equal(
      [404, 405].includes(
        (await request('/api/update/check/', { method: 'GET' })).status,
      ),
      true,
    )
    await checkUpdate()
    await checkUpdate()
    const db = new Database(config.STATS_DATABASE_PATH, { readonly: true })
    try {
      const rows = db.prepare('SELECT id FROM installations').pluck().all()
      assert.equal(rows.length, 1)
      assert.match(rows[0], /^[0-9a-f]{64}$/)
      assert.deepEqual(db.prepare('SELECT id FROM update_dedup').pluck().all(), rows)
    } finally {
      db.close()
    }
  })
  for (const sensitive of [
    id,
    token,
    config.STATS_IMPORT_TOKEN,
    config.STATS_SIGNING_KEY,
  ])
    assert.ok(!output.includes(sensitive))
  console.log(
    'Standalone HTTP passed for redirects, search, disabled mode, assets, registration, restart, reports, badges, stale fallback, withdrawal and update checks.',
  )
} finally {
  rmSync(directory, { recursive: true, force: true })
}
