import { HomePage } from '@/components/site/home-page'
import { SiteShell } from '@/components/site/site-shell'
import { sitePageMetadata } from '@/lib/site'

export const metadata = sitePageMetadata('home', 'zh')

export default function Page() {
  return (
    <SiteShell page="home" homeLang="zh">
      <HomePage lang="zh" />
    </SiteShell>
  )
}
