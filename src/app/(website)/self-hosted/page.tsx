import { SelfHostPage } from '@/components/site/self-host-page'
import { SiteShell } from '@/components/site/site-shell'
import { sitePageMetadata } from '@/lib/site'

export const metadata = sitePageMetadata('selfHost')

export default function Page() {
  return (
    <SiteShell page="selfHost">
      <SelfHostPage />
    </SiteShell>
  )
}
