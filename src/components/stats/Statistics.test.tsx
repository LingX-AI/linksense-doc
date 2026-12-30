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

it('D04 honors an explicit language, browser preference and safe fallback', () => {
  expect(language('zh', 'en-US')).toBe('zh')
  expect(language('en', 'zh-CN')).toBe('en')
  expect(language(['en', 'zh'], null)).toBe('en')
  expect(language(undefined, 'en-US,zh-CN;q=0.8')).toBe('en')
  expect(language(undefined, 'zh-CN,en;q=0.8')).toBe('zh')
  expect(language(undefined, null)).toBe('zh')
  expect(language('unknown', 'en-US')).toBe('zh')
  expect(statisticsPage('https://test.invalid')).toBeNull()
  expect(statisticsPage(['privacy', 'api'])).toBeNull()
})

it.each(['zh', 'en'] as const)(
  'D04 server-renders the localized dashboard and canonical %s links without a network call',
  (initial) => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    params.set('lang', initial)
    const t = initial === 'zh' ? zh : en
    const html = renderToStaticMarkup(
      <StatisticsDocument preferred={initial === 'zh' ? 'en' : 'zh'}>
        <StatisticsPage initial={initial} guide={null} />
      </StatisticsDocument>,
    )
    expect(html).toContain('<html lang="' + t.locale + '">')
    expect(html).toContain(t.title)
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

it.each(['zh', 'en'] as const)(
  'D06 exposes six anonymous endpoints and the same-language return link in %s',
  (initial) => {
    params.set('lang', initial)
    const html = renderToStaticMarkup(
      <StatisticsPage initial={initial} guide="api" />,
    )
    expect(html).toContain('href="/stats/?lang=' + initial + '"')
    expect(html).toContain(
      'href="https://github.com/LingX-AI/linksense-doc/blob/main/docs/statistics/protocol.md"',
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
  'D06 describes voluntary participation, cleanup and backup retention in %s',
  (initial) => {
    params.set('lang', initial)
    const html = renderToStaticMarkup(
      <StatisticsPage initial={initial} guide="privacy" />,
    )
    for (const fact of initial === 'zh'
      ? ['默认关闭', '系统设置', '撤回', '90 天', '备份保留期']
      : [
          'default is off',
          'system settings',
          'withdraw',
          '90 days',
          'retention period',
        ]) {
      expect(html).toContain(fact)
    }
  },
)
