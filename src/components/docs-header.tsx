import Link from 'next/link'
import { Github } from 'lucide-react'
import { Brand } from './brand'
import { ThemeToggle } from './theme-toggle'
import { homePath } from '@/lib/i18n'
import { repository } from '@/lib/product'

export function DocsHeader({ lang }: { lang: string }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 hidden h-14 bg-ck-frame md:block">
      <div className="flex h-full items-center justify-between">
        <Link href={homePath(lang)} className="inline-flex items-center ps-5.5">
          <Brand />
        </Link>
        <div className="flex items-center gap-2 pe-3">
          <ThemeToggle />
          <a
            href={repository}
            aria-label="GitHub"
            className="inline-flex size-8 items-center justify-center rounded-md text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
          >
            <Github className="size-4" aria-hidden />
          </a>
        </div>
      </div>
    </header>
  )
}
