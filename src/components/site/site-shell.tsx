'use client'

import type { ReactNode } from 'react'
import { siteMeta, type SiteLang, type SitePageKey } from '@/content/site'
import { T } from './bilingual'
import { LangProvider } from './lang'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'

export function SiteShell({
  page,
  homeLang,
  children,
}: {
  page: SitePageKey
  homeLang?: SiteLang
  children: ReactNode
}) {
  return (
    <LangProvider meta={siteMeta[page]} homeLang={homeLang}>
      <a className="ls-skip-link" href="#top">
        <T zh="跳到主要内容" en="Skip to main content" />
      </a>
      <SiteHeader home={page === 'home'} />
      <main id="top" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
    </LangProvider>
  )
}
