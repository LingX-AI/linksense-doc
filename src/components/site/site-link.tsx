'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { homePath } from '@/lib/i18n'
import { useLang } from './lang'

/**
 * Link that points at a different URL per language (docs deep links, doc
 * root). Labels are still rendered bilingually by the caller via `<T>`.
 */
export function SiteLink({
  zh,
  en,
  className,
  children,
  ariaLabel,
  ariaCurrent,
  onClick,
}: {
  zh: string
  en?: string
  className?: string
  children: ReactNode
  ariaLabel?: string
  ariaCurrent?: 'page'
  onClick?: () => void
}) {
  const { lang } = useLang()
  const target = lang === 'en' && en ? en : zh
  const href =
    target === '/' || target.startsWith('/#')
      ? `${homePath(lang)}${target.slice(1)}`
      : target
  const props = {
    href,
    className,
    onClick,
    'aria-label': ariaLabel,
    'aria-current': ariaCurrent,
  }

  if (href.startsWith('http')) {
    return (
      <a {...props} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  }
  if (href.startsWith('mailto:') || href.startsWith('#')) {
    return <a {...props}>{children}</a>
  }
  return <Link {...props}>{children}</Link>
}
