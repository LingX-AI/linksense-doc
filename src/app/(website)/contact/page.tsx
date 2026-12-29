import { ContactPage } from '@/components/site/contact-page'
import { SiteShell } from '@/components/site/site-shell'
import { sitePageMetadata } from '@/lib/site'

export const metadata = sitePageMetadata('contact')

export default function Page() {
  return (
    <SiteShell page="contact">
      <ContactPage />
    </SiteShell>
  )
}
