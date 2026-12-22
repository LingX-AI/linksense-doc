'use client'

import { usePathname } from 'next/navigation'
import { getCopy } from '@/content/marketing'
import { localeFromPath, pageFromPath } from './site'

export function useMarketing() {
  const pathname = usePathname() ?? '/'
  const locale = localeFromPath(pathname)
  return { locale, page: pageFromPath(pathname), copy: getCopy(locale) }
}
