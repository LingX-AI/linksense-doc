import type { Metadata } from 'next'
import { siteMeta, type SiteLang, type SitePageKey } from '@/content/site'
import { homePath } from './i18n'
import { pageMetadata } from './metadata'

/** Primary routes of the marketing site. */
export const siteRoutes = {
  home: '/',
  features: '/features/',
  cases: '/cases/',
  selfHost: '/self-hosted/',
  contact: '/contact/',
} as const satisfies Record<SitePageKey, string>

export function sitePageMetadata(
  page: SitePageKey,
  lang: SiteLang = 'en',
): Metadata {
  const { title, description } = siteMeta[page][lang]
  if (page !== 'home') {
    return pageMetadata(lang, title, description, siteRoutes[page])
  }

  const metadata = pageMetadata(lang, title, description, homePath(lang))
  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      languages: { en: homePath('en'), 'zh-CN': homePath('zh') },
    },
  }
}
