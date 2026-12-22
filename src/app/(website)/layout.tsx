import type { ReactNode } from 'react'
import { SiteRoot } from '@/components/site-root'
import { MarketingShell } from '@/components/marketing/site-shell'
import { marketingMetadata } from '@/lib/marketing/metadata'

export const metadata = marketingMetadata('en', 'home')

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <SiteRoot lang="en">
      <MarketingShell>{children}</MarketingShell>
    </SiteRoot>
  )
}
