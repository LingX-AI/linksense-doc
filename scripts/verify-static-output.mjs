import { languageNames } from '../src/content/messages.ts'
import assert from 'node:assert/strict'
import { globSync, existsSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = process.cwd()
const output = resolve(root, '.next/standalone')
const app = join(output, '.next/server/app')
const locales = {
  en: 'en-US',
  zh: 'zh-CN',
  es: 'es-ES',
  pt: 'pt-BR',
  fr: 'fr-FR',
  ja: 'ja-JP',
}

function outputPath(pathname) {
  const path = decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '')
  const candidates = [
    join(app, (path || 'index') + '.html'),
    join(app, path + '.body'),
    join(output, 'public', path),
    join(output, path.replace(/^_next\//, '.next/')),
  ]
  return candidates.find(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
  )
}

function htmlPath(pathname) {
  const candidate = outputPath(pathname)
  assert(
    candidate && candidate.endsWith('.html'),
    `Missing HTML page: ${pathname}`,
  )
  return candidate
}

function readHtml(pathname) {
  return readFileSync(htmlPath(pathname), 'utf8')
}

function assertLocalPath(pathname, source) {
  if (pathname === '/' || pathname === '') return htmlPath('/')
  assert(
    outputPath(pathname),
    `Missing local destination ${pathname} referenced by ${source}`,
  )
}

const marketingRoutes = [
  '/',
  '/zh/',
  '/features/',
  '/cases/',
  '/self-hosted/',
  '/contact/',
]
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
const retiredRoutes = [
  '/use-cases/',
  '/en/',
  '/en/use-cases/',
  '/en/self-hosted/',
]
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
    const dashboard = `/stats/?lang=${route === '/zh/' ? 'zh' : 'en'}`
    // .ls-container resets both margin and padding, so spacing belongs outside it.
    const section =
      html.match(/<section\b[^>]*id="community-stats"[^>]*>/)?.[0] ?? ''
    assert.match(
      section,
      /\bpt-5\b/,
      `Missing gap above statistics in ${route}`,
    )
    assert.doesNotMatch(
      section,
      /\bls-container\b/,
      `Statistics gap overridden in ${route}`,
    )
    for (const page of ['', 'method', 'privacy', 'api']) {
      const href = dashboard + (page ? `&amp;page=${page}` : '')
      assert(html.includes(`href="${href}"`), `Missing ${href} in ${route}`)
    }
  }
}

const redirectLines = readFileSync(join(output, 'public/_redirects'), 'utf8')
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean)
for (const line of redirectLines) {
  const [source, destination, status, ...extra] = line.split(/\s+/)
  const sourceRoute = source.endsWith('/') ? source : `${source}/`
  assert(
    !marketingRoutes.includes(sourceRoute),
    `Redirect hides a marketing page: ${line}`,
  )
  assert.equal(extra.length, 0, `Unsupported redirect fields: ${line}`)
  assert.equal(
    status,
    '301',
    `Next.js redirect map only supports 301 redirects: ${line}`,
  )
  if (source.includes('*')) {
    assert(
      source.endsWith('*'),
      `Unsupported wildcard source for Next.js redirect map: ${line}`,
    )
    assert.equal(
      source.indexOf('*'),
      source.length - 1,
      `Wildcard must be a trailing splat: ${line}`,
    )
  }
  const target = destination.replace(/:splat/g, '')
  const url = new URL(target, 'https://linksense.org')
  if (url.origin !== 'https://linksense.org') continue
  const page = outputPath(url.pathname)
  assert(page, `Missing redirect destination: ${line}`)
  if (url.hash) {
    assert(page.endsWith('.html'), `Redirect anchor must target HTML: ${line}`)
    assert(
      readFileSync(page, 'utf8').includes(
        `id="${decodeURIComponent(url.hash.slice(1))}"`,
      ),
      `Missing redirect anchor: ${line}`,
    )
  }
}

const htmlFiles = requiredRoutes
  .filter((route) => route.endsWith('/'))
  .map((route) => ({ route, file: htmlPath(route) }))
for (const { route, file } of htmlFiles) {
  const html = readFileSync(file, 'utf8')
  for (const [, href] of html.matchAll(
    /\b(?:href|src)="([^"#]+)(?:#[^"]*)?"/g,
  )) {
    const url = new URL(href, `https://linksense.org${route}`)
    if (url.origin === 'https://linksense.org' && url.pathname !== '/stats/')
      assertLocalPath(url.pathname, `${file}: ${href}`)
  }
}

for (const media of [
  'brand/linksense-icon.png',
  'brand/linksense-lockup-light.png',
  'brand/linksense-lockup-dark.png',
  'media/social.jpg',
]) {
  const file = join(output, 'public', media)
  assert(
    existsSync(file) && statSync(file).isFile(),
    `Missing unified static asset: /${media}`,
  )
}

for (const locale of Object.keys(locales)) {
  const index = JSON.parse(
    readFileSync(outputPath(`/api/search-index/${locale}`), 'utf8'),
  )
  assert.equal(index.type, 'i18n')
  assert.deepEqual(Object.keys(index.data), [locale])
}
const legacySearch = JSON.parse(readFileSync(outputPath('/api/search'), 'utf8'))
assert.equal(legacySearch.type, 'i18n')
assert.deepEqual(Object.keys(legacySearch.data).sort(), ['en', 'zh'])
const llmsIndex = readFileSync(outputPath('/llms.txt'), 'utf8')
assert(
  llmsIndex.startsWith('# LinkSense\n'),
  'Missing llms.txt project heading',
)
for (const [locale, code] of Object.entries(locales)) {
  assert(
    llmsIndex.includes(`## ${languageNames[code]}\n`),
    `Missing ${locale} llms.txt index`,
  )
  assert(
    llmsIndex.includes(`/markdown/${locale}/index.txt`),
    `Missing deployment entry in the ${locale} LLM index`,
  )
}
for (const [, href] of llmsIndex.matchAll(/^- \[[^\]]+]\(([^)]+)\)/gm)) {
  const url = new URL(href)
  assert(
    url.pathname.startsWith('/markdown/'),
    `The LLM index must link to plain Markdown: ${href}`,
  )
  assert(outputPath(url.pathname), `Missing LLM-readable document: ${href}`)
}
for (const page of ['/', '/zh/', '/doc/', '/doc/zh-CN/']) {
  const html = readHtml(page)
  assert(
    /<link[^>]*rel="describedby"[^>]*href="\/llms\.txt"/.test(html),
    `Missing LLM index discovery link: ${page}`,
  )
  if (page.startsWith('/doc/')) {
    assert(
      /<a[^>]*href="\/llms\.txt"[^>]*>llms\.txt<\/a>/.test(html),
      `Missing visible llms.txt link in the documentation: ${page}`,
    )
  }
}
const documentation = new Map(
  ['doc.html', ...globSync('doc/**/*.html', { cwd: app })].map((page) => [
    '/' + page.replace(/\.html$/, '/'),
    readFileSync(join(app, page), 'utf8'),
  ]),
)
for (const [page, html] of documentation) {
  const localePrefix = page.split('/')[2]
  const locale =
    Object.values(locales).find((value) => value === localePrefix) ?? locales.en
  assert.equal(
    html.match(/<html\b[^>]*\blang="([^"]+)"/)?.[1],
    locale,
    `Incorrect document language in ${page}`,
  )
  const tocStart = html.indexOf('id="nd-toc"')
  if (tocStart !== -1) {
    const article = html.slice(html.indexOf('<article'), tocStart)
    const toc = html.slice(tocStart, html.indexOf('<footer', tocStart))
    const links = new Set(
      [...toc.matchAll(/href="#([^"]+)"/g)].map(([, id]) =>
        decodeURIComponent(id),
      ),
    )
    for (const [, , id] of article.matchAll(
      /<h([2-6])\b[^>]*\bid="([^"]+)"/g,
    )) {
      assert(
        links.has(id),
        `Heading missing from page contents in ${page}: ${id}`,
      )
    }
  }
  assert(
    !/href="\.{1,2}\/[^"]*\.mdx?(?:[?#][^"]*)?"/.test(html),
    `Unresolved Markdown link in ${page}`,
  )
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    const url = new URL(href, `https://linksense.org${page}`)
    if (
      url.origin !== 'https://linksense.org' ||
      !url.pathname.startsWith('/doc/')
    )
      continue
    const pathname = decodeURIComponent(url.pathname).replace(/\/?$/, '/')
    const target = documentation.get(pathname)
    assert(target, `Missing documentation destination in ${page}: ${href}`)
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1))
      assert(
        target.includes(`id="${id}"`),
        `Missing documentation anchor in ${page}: ${href}`,
      )
    }
  }
}
console.log(
  `Verified ${marketingRoutes.length} marketing pages, ${documentation.size} docs in ${Object.keys(locales).length} locales, ${redirectLines.length} redirects, search, LLM indexes and standalone assets.`,
)
