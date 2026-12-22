import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { SiteRoot } from '@/components/site-root'
import { MarketingShell } from '@/components/marketing/site-shell'
import { i18n } from '@/lib/i18n'
import { marketingMetadata } from '@/lib/marketing/metadata'
import { isSiteLocale } from '@/lib/marketing/site'

export const dynamicParams = false

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const lang = (await params).lang
  return marketingMetadata(isSiteLocale(lang) ? lang : 'en', 'home')
}

export default async function Layout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!i18n.languages.includes(lang)) notFound()
  return (
    <SiteRoot lang={lang}>
      <MarketingShell>{children}</MarketingShell>
    </SiteRoot>
  )
}
