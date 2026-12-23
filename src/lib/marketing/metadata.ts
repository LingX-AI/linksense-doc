import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/metadata'
import { getCopy } from '@/content/marketing'
import { sitePath } from './site'
import type { SiteLocale, SitePage } from './site'

export function marketingMetadata(locale: SiteLocale, page: SitePage): Metadata {
  const copy = getCopy(locale)
  const title = page === 'home'
    ? `LinkSense — ${copy.hero.titleLead} ${copy.hero.titleAccent}`
    : `${copy.nav[page]} | LinkSense`
  return pageMetadata(locale, title, copy[page].description, sitePath(page, locale))
}
