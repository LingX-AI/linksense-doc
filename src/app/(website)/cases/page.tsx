import { CasesPage } from '@/components/site/cases-page'
import { SiteShell } from '@/components/site/site-shell'
import { sitePageMetadata } from '@/lib/site'

export const metadata = sitePageMetadata('cases')

export default function Page() {
  return (
    <SiteShell page="cases">
      <CasesPage />
    </SiteShell>
  )
}
