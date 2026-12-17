import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import type { LinkItemType } from 'fumadocs-ui/layouts/docs'
import { Github } from 'lucide-react'
import { docsI18n, homePath, i18n } from './i18n'
import { repository } from './product'
import { Brand } from '@/components/brand'
import { ThemeToggle } from '@/components/theme-toggle'

export const linkItems: LinkItemType[] = [
  {
    type: 'icon',
    url: repository,
    label: 'GitHub',
    text: 'GitHub',
    icon: <Github aria-hidden="true" className="size-5" />,
    external: true,
  },
]

export function baseOptions(lang: string, docs = false): BaseLayoutProps {
  return {
    i18n: docs ? docsI18n : i18n,
    themeSwitch: { component: <ThemeToggle /> },
    nav: {
      url: homePath(lang),
      title: <Brand />,
    },
  }
}
