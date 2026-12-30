import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { StatisticsDocument } from '@/components/stats/Statistics'
import './stats.css'

export default async function Layout({ children }: { children: ReactNode }) {
  // The document reads the URL language before the page renders.
  await connection()
  return <StatisticsDocument>{children}</StatisticsDocument>
}
