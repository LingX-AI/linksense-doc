import type { Metadata } from 'next'
import { StatisticsPage } from '@/components/stats/Statistics'
import {
  en,
  language,
  pageLink,
  pageTitle,
  statisticsPage,
  zh,
} from '@/components/stats/labels'
import { pageMetadata } from '@/lib/metadata'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { lang, page } = await searchParams
  const locale = language(lang)
  const guide = statisticsPage(page)
  const t = locale === 'en' ? en : zh
  return {
    ...pageMetadata(locale, pageTitle(t, guide), t.scope, pageLink(t, guide)),
    referrer: 'no-referrer',
  }
}

export default async function Page({ searchParams }: Props) {
  return <StatisticsPage guide={statisticsPage((await searchParams).page)} />
}
