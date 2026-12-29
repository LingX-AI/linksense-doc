import type { ReactNode } from 'react'
import { SiteRoot } from '@/components/site/site-root'
import { sitePageMetadata } from '@/lib/site'

export const metadata = sitePageMetadata('home')

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteRoot>{children}</SiteRoot>
}
