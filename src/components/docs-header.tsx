import Link from 'next/link'
import { Github } from 'lucide-react'
import { sharedEn, sharedZh } from '@/content/site'
import { Brand } from './brand'
import { ThemeToggle } from './theme-toggle'
import { docsPath, getMessages, homePath } from '@/lib/i18n'
import { repository } from '@/lib/product'

export function DocsHeader({ lang }: { lang: string }) {
  const { links } = (lang === 'zh' ? sharedZh : sharedEn).nav

  return (
    <>
      <a
        href="#nd-page"
        className="fixed start-4 top-3 z-60 -translate-y-24 rounded-md bg-fd-background px-3 py-2 text-fd-primary focus:translate-y-0 focus:outline-2 focus:outline-fd-primary"
      >
        {getMessages(lang).skip}
      </a>
      <header className="fixed inset-x-0 top-0 z-40 hidden h-14 border-b border-fd-border bg-ck-frame md:block">
        <div className="flex h-full items-center justify-between px-4 lg:px-6">
          <Link href={homePath(lang)} className="inline-flex items-center">
            <Brand />
          </Link>
          <nav
            aria-label={lang === 'zh' ? '网站导航' : 'Website navigation'}
            className="flex items-center gap-1 text-sm"
          >
            {links.map((link) => {
              const isDocs = link.href.startsWith('/doc/')
              return (
                <Link
                  key={link.href}
                  href={isDocs ? docsPath(lang) : link.href}
                  aria-current={isDocs ? 'location' : undefined}
                  className="rounded-md px-3 py-1.5 text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground aria-[current=location]:bg-fd-accent aria-[current=location]:text-fd-primary"
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-2">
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
    </>
  )
}
