import { HomePage } from '@/components/site/home-page'
import { SiteShell } from '@/components/site/site-shell'
import { sitePageMetadata } from '@/lib/site'

export const metadata = sitePageMetadata('home', 'en')

export default function Page() {
  return (
    <SiteShell page="home" homeLang="en">
      <HomePage lang="en" />
    </SiteShell>
  )
}
