import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import { StatisticsDocument } from '@/components/stats/Statistics'
import { language } from '@/components/stats/labels'
import './stats.css'

export default async function Layout({ children }: { children: ReactNode }) {
  const preferred = language(
    undefined,
    (await headers()).get('accept-language'),
  )
  return (
    <StatisticsDocument preferred={preferred}>{children}</StatisticsDocument>
  )
}
