import { FeaturesPage } from '@/components/site/features-page'
import { SiteShell } from '@/components/site/site-shell'
import { sitePageMetadata } from '@/lib/site'

export const metadata = sitePageMetadata('features')

export default function Page() {
  return (
    <SiteShell page="features">
      <FeaturesPage />
    </SiteShell>
  )
}
