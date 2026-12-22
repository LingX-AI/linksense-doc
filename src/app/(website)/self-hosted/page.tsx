import { HostingPage } from '@/components/marketing/detail-pages'
import { marketingMetadata } from '@/lib/marketing/metadata'

export const metadata = marketingMetadata('en', 'hosting')

export default function Page() {
  return <HostingPage />
}
