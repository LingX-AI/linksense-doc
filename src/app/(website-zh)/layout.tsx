import type { ReactNode } from 'react'
import { SiteRoot } from '@/components/site/site-root'

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteRoot lang="zh">{children}</SiteRoot>
}
