import { headers } from 'next/headers'
import type { Metadata } from 'next'
import { StatisticsPage } from '@/components/stats/Statistics'
import {
  en,
  language,
  pageLink,
  pageTitle,
  type GuidePage,
  type Language,
  statisticsPage,
  zh,
} from '@/components/stats/labels'
import { pageMetadata } from '@/lib/metadata'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function readPage({
  searchParams,
}: Props): Promise<{ initial: Language; guide: GuidePage | null }> {
  const { lang, page } = await searchParams
  return {
    initial: language(lang, (await headers()).get('accept-language')),
    guide: statisticsPage(page),
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { initial, guide } = await readPage(props)
  const t = initial === 'en' ? en : zh
  return {
    ...pageMetadata(initial, pageTitle(t, guide), t.scope, pageLink(t, guide)),
    referrer: 'no-referrer',
  }
}

export default async function Page(props: Props) {
  return <StatisticsPage {...await readPage(props)} />
}
