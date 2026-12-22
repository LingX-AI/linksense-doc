import { CasesPage } from '@/components/marketing/detail-pages'
import { marketingMetadata } from '@/lib/marketing/metadata'

export const metadata = marketingMetadata('en', 'cases')

export default function Page() {
  return <CasesPage />
}
