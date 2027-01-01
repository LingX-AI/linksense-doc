import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { en, language, statisticsPage, zh } from './labels'
import { StatisticsDocument, StatisticsPage } from './Statistics'

const params = new URLSearchParams()
vi.mock('next/navigation', () => ({ useSearchParams: () => params }))

afterEach(() => {
  params.delete('lang')
  vi.unstubAllGlobals()
})

it('D04 defaults to English unless the first lang parameter is zh', () => {
  expect(language(undefined)).toBe('en')
  expect(language(null)).toBe('en')
  expect(language('')).toBe('en')
  expect(language('unknown')).toBe('en')
  expect(language('zh')).toBe('zh')
  expect(language('en')).toBe('en')
  expect(language(['en', 'zh'])).toBe('en')
  expect(language(['zh', 'en'])).toBe('zh')
  expect(language(['invalid', 'zh'])).toBe('en')
  expect(statisticsPage('https://test.invalid')).toBeNull()
  expect(statisticsPage(['privacy', 'api'])).toBeNull()
})

it.each([
  [undefined, 'en'],
  ['', 'en'],
  ['unknown', 'en'],
  ['en', 'en'],
  ['zh', 'zh'],
] as const)(
  'D04 server-renders lang=%s with %s navigation and no network call',
  (lang, initial) => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    if (lang !== undefined) params.set('lang', lang)
    const t = initial === 'zh' ? zh : en
    const html = renderToStaticMarkup(
      <StatisticsDocument>
        <StatisticsPage guide={null} />
      </StatisticsDocument>,
    )
    expect(html).toContain('<html lang="' + t.locale + '">')
    expect(html).toContain(t.title)
    expect(html).not.toMatch(/版本检查|checked for updates/i)
    expect(html).toContain(t.loading)
    expect(html).toContain('href="' + (initial === 'zh' ? '/zh/' : '/') + '"')
    for (const name of ['method', 'api', 'privacy']) {
      expect(html).toContain(
        'href="/stats/?lang=' + initial + '&amp;page=' + name + '"',
      )
    }
    expect(html).toContain(
      'href="https://github.com/LingX-AI/linksense-doc/tree/main/src/lib/statistics"',
    )
    expect(fetch).not.toHaveBeenCalled()
  },
)

it.each(['method', 'privacy', 'api'] as const)(
  'D06 defaults the %s guide and its return link to English',
  (guide) => {
    const html = renderToStaticMarkup(<StatisticsPage guide={guide} />)
    expect(html).toContain(en[guide])
    expect(html).toContain(en.home)
    expect(html).toContain('href="/stats/?lang=en"')
  },
)

it.each(['zh', 'en'] as const)(
  'D06 exposes six anonymous endpoints and the same-language return link in %s',
  (initial) => {
    params.set('lang', initial)
    const html = renderToStaticMarkup(<StatisticsPage guide="api" />)
    expect(html).toContain('href="/stats/?lang=' + initial + '"')
    expect(html).toContain(
      'href="https://github.com/LingX-AI/linksense-doc/blob/main/docs/statistics/update-check.md"',
    )
    for (const path of [
      '/api/stats/v1/summary/',
      '/api/stats/v1/trends/',
      '/api/stats/v1/distributions/',
      '/api/stats/v1/downloads/',
      '/stats/badges/running.svg',
      '/stats/badges/installations.svg',
    ]) {
      expect(html).toContain('href="' + path + '"')
    }
  },
)

it.each(['zh', 'en'] as const)(
  'D06 explains automatic update checks, stopping and retention in %s',
  (initial) => {
    params.set('lang', initial)
    const html = renderToStaticMarkup(<StatisticsPage guide="privacy" />)
    for (const fact of initial === 'zh'
      ? [
          '自动检查更新',
          '默认开启',
          '系统更新',
          '关闭“自动检查更新”',
          '手动检查仍会计入统计',
          '90 天',
          '备份保留期',
        ]
      : [
          'enabled by default',
          'System update',
          'Turning off automatic update checks',
          'Manual checks still count',
          '90 days',
          'retention period',
        ]) {
      expect(html).toContain(fact)
    }
    expect(html).not.toMatch(/统计选项|上报|statistics checkbox/i)
  },
)
