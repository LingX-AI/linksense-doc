import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = process.cwd()
const output = resolve(root, 'out')
const locales = {
  en: 'en-US',
  zh: 'zh-CN',
  es: 'es-ES',
  pt: 'pt-BR',
  fr: 'fr-FR',
  ja: 'ja-JP',
}

function outputPath(pathname) {
  const path = decodeURIComponent(pathname).replace(/^\/+/, '')
  const candidates = path
    ? [join(output, path), join(output, path, 'index.html'), join(output, path, 'index.txt')]
    : [join(output, 'index.html')]
  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile())
}

function htmlPath(pathname) {
  const candidate = outputPath(pathname)
  assert(candidate && candidate.endsWith('.html'), `Missing HTML page: ${pathname}`)
  return candidate
}

function readHtml(pathname) {
  return readFileSync(htmlPath(pathname), 'utf8')
}

function assertLocalPath(pathname, source) {
  if (pathname === '/' || pathname === '') return htmlPath('/')
  assert(outputPath(pathname), `Missing local destination ${pathname} referenced by ${source}`)
}

const marketingRoutes = ['/', '/zh/', '/features/', '/cases/', '/self-hosted/', '/contact/']
const requiredRoutes = [
  ...marketingRoutes,
  '/doc/',
  '/doc/deploy/full/',
  '/api/search',
  '/llms.txt',
  '/robots.txt',
  '/sitemap.xml',
  '/favicon.svg',
]
for (const locale of Object.keys(locales)) {
  requiredRoutes.push(
    locale === 'en' ? '/doc/' : `/doc/${locales[locale]}/`,
    `/api/search-index/${locale}`,
    `/markdown/${locale}/index.txt`,
  )
}
for (const route of requiredRoutes) assertLocalPath(route, 'required route')

// Retired 6-language marketing routes must no longer be emitted.
const retiredRoutes = ['/use-cases/', '/en/', '/en/use-cases/', '/en/self-hosted/']
for (const locale of ['zh', 'es', 'pt', 'fr', 'ja']) {
  retiredRoutes.push(
    `/${locale}/use-cases/`,
    `/${locale}/self-hosted/`,
    `/${locale}/install/`,
  )
  if (locale !== 'zh') retiredRoutes.push(`/${locale}/`)
}
for (const route of retiredRoutes) {
  assert(!outputPath(route), `Retired marketing route still exists: ${route}`)
}

for (const route of marketingRoutes) {
  const html = readHtml(route)
  assert.equal(
    html.match(/<html\b[^>]*\slang="([^"]+)"/)?.[1],
    route === '/zh/' ? 'zh-CN' : 'en',
    `Incorrect language marker in ${route}`,
  )
  assert.match(html, /<title>[^<]+<\/title>/, `Missing title in ${route}`)
  assert.match(html, /LinkSense/, `Missing LinkSense content in ${route}`)
  if (route === '/' || route === '/zh/') {
    const dashboard = `https://stats.linksense.org/?lang=${route === '/zh/' ? 'zh' : 'en'}`
    // .ls-container resets both margin and padding, so spacing belongs outside it.
    const section = html.match(/<section\b[^>]*id="community-stats"[^>]*>/)?.[0] ?? ''
    assert.match(section, /\bpt-5\b/, `Missing gap above statistics in ${route}`)
    assert.doesNotMatch(section, /\bls-container\b/, `Statistics gap overridden in ${route}`)
    for (const page of ['', 'method', 'privacy', 'api']) {
      const href = dashboard + (page ? `&amp;page=${page}` : '')
      assert(html.includes(`href="${href}"`), `Missing ${href} in ${route}`)
    }
  }
}

for (const entry of [
  'public/_redirects',
  'public/_headers',
]) {
  assert.equal(
    readFileSync(join(root, entry), 'utf8'),
    readFileSync(join(output, entry.slice('public/'.length)), 'utf8'),
    `${entry} was not copied to out/`,
  )
}

const redirectLines = readFileSync(join(output, '_redirects'), 'utf8')
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean)
for (const line of redirectLines) {
  const [source, destination, status, ...extra] = line.split(/\s+/)
  const sourceRoute = source.endsWith('/') ? source : `${source}/`
  assert(!marketingRoutes.includes(sourceRoute), `Redirect hides a marketing page: ${line}`)
  assert.equal(extra.length, 0, `Unsupported redirect fields: ${line}`)
  assert.equal(status, '301', `Nginx sync.sh only supports 301 redirects: ${line}`)
  if (source.includes('*')) {
    assert(source.endsWith('*'), `Unsupported wildcard source for Nginx sync.sh: ${line}`)
    assert.equal(source.indexOf('*'), source.length - 1, `Wildcard must be a trailing splat: ${line}`)
  }
  const target = destination.replace(/:splat/g, '')
  const url = new URL(target, 'https://linksense.org')
  if (url.origin !== 'https://linksense.org') continue
  const page = outputPath(url.pathname)
  assert(page, `Missing redirect destination: ${line}`)
  if (url.hash) {
    assert(page.endsWith('.html'), `Redirect anchor must target HTML: ${line}`)
    assert(
      readFileSync(page, 'utf8').includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),
      `Missing redirect anchor: ${line}`,
    )
  }
}

const htmlFiles = requiredRoutes
  .filter((route) => route.endsWith('/'))
  .map((route) => ({ route, file: htmlPath(route) }))
for (const { route, file } of htmlFiles) {
  const html = readFileSync(file, 'utf8')
  for (const [, href] of html.matchAll(/\b(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
    const url = new URL(href, `https://linksense.org${route}`)
    if (url.origin === 'https://linksense.org') assertLocalPath(url.pathname, `${file}: ${href}`)
  }
}

for (const media of [
  'brand/linksense-icon.png',
  'brand/linksense-lockup-light.png',
  'brand/linksense-lockup-dark.png',
  'media/social.jpg',
]) {
  const file = join(output, media)
  assert(existsSync(file) && statSync(file).isFile(), `Missing unified static asset: /${media}`)
}

console.log(
  `Verified ${marketingRoutes.length} marketing pages, ${Object.keys(locales).length} docs locales, ${redirectLines.length} Nginx-compatible redirects, and unified static assets.`,
)
