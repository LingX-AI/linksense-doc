import { CasesPage } from '@/components/marketing/detail-pages'
import { marketingMetadata } from '@/lib/marketing/metadata'
import { isSiteLocale } from '@/lib/marketing/site'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang
  return marketingMetadata(isSiteLocale(lang) ? lang : 'en', 'cases')
}

export default function Page() {
  return <CasesPage />
}
