import type { MetadataRoute } from 'next'
import { source } from '@/lib/source'
import { docsI18n, homePath } from '@/lib/i18n'
import { siteUrl } from '@/lib/metadata'
import { siteRoutes } from '@/lib/site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = docsI18n.languages.flatMap((lang) =>
    source.getPages(lang).map((page) => page.url),
  )
  const site = [...Object.values(siteRoutes), homePath('zh')]
  return [...new Set([...site, ...docs])].map((path) => ({
    url: new URL(path, siteUrl).href,
  }))
}
