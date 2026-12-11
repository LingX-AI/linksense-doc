import type { MetadataRoute } from 'next'
import { source } from '@/lib/source'
import { docsI18n } from '@/lib/i18n'
import { siteUrl } from '@/lib/metadata'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = docsI18n.languages.flatMap((lang) =>
    source.getPages(lang).map((page) => page.url),
  )
  return [...new Set(paths)].map((path) => ({
    url: new URL(path, siteUrl).href,
  }))
}
