'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from 'fumadocs-ui/components/ui/popover'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Github,
  Globe,
  Menu,
  X,
} from 'lucide-react'
import { languageNames } from '@/content/messages'
import { sharedEn, sharedZh, type SiteLang } from '@/content/site'
import { homeLocales, homePath } from '@/lib/i18n'
import { Brand } from '../brand'
import { ThemeToggle } from '../theme-toggle'
import { T } from './bilingual'
import { useLang } from './lang'
import { SiteLink } from './site-link'

const siteLanguages = ['en', 'zh'] as const satisfies readonly SiteLang[]

function isCurrent(pathname: string, href: string) {
  if (!href.startsWith('/') || href.includes('#')) return false
  const normalize = (value: string) => value.replace(/\/+$/, '') || '/'
  return normalize(pathname) === normalize(href)
}

export function SiteHeader({ home }: { home: boolean }) {
  const pathname = usePathname() ?? '/'
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const selectedLanguage = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const navZh = sharedZh.nav
  const navEn = sharedEn.nav
  const primaryLinks = navZh.links.map((zh, index) => ({
    zh,
    en: navEn.links[index],
  }))
  const mobileLinks = [
    ...primaryLinks,
    { zh: navZh.contact, en: navEn.contact },
    { zh: navZh.star, en: navEn.star },
  ]
  const isEnglish = lang === 'en'
  const locale = homeLocales[lang]
  const languageLabel = isEnglish ? 'Language' : '语言'

  function chooseLanguage(next: SiteLang) {
    if (next === lang) return
    if (home) {
      const { search, hash } = window.location
      window.location.assign(`${homePath(next)}${search}${hash}`)
      return
    }
    setLang(next)
  }

  return (
    <header
      className="ls-nav"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          menuButton.current?.focus()
        }
      }}
    >
      <div className="ls-nav-in">
        <SiteLink className="ls-logo" zh="/" ariaLabel="LinkSense">
          <Brand className="ls-site-brand" />
        </SiteLink>

        <nav
          className="ls-menu"
          aria-label={isEnglish ? 'Main navigation' : '主导航'}
        >
          {primaryLinks.map(({ zh, en }) => (
            <SiteLink
              key={zh.href}
              zh={zh.href}
              en={en.href}
              className="ls-menu-link"
              ariaCurrent={isCurrent(pathname, zh.href) ? 'page' : undefined}
            >
              <T zh={zh.label} en={en.label} />
            </SiteLink>
          ))}
        </nav>

        <div className="ls-nav-right">
          <Popover
            onOpenChange={(languageOpen) => {
              if (languageOpen) setOpen(false)
            }}
          >
            <PopoverTrigger
              className="ls-lang-trigger"
              aria-label={`${languageLabel} (${languageNames[locale]})`}
            >
              <Globe aria-hidden="true" />
              <span lang={locale}>{languageNames[locale]}</span>
              <ChevronDown className="ls-lang-chevron" aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent
              className="ls-lang-panel"
              align="end"
              sideOffset={8}
              collisionPadding={12}
              aria-label={languageLabel}
              onOpenAutoFocus={(event) => {
                if (!selectedLanguage.current) return
                event.preventDefault()
                selectedLanguage.current.focus({ preventScroll: true })
              }}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
                const options = Array.from(
                  event.currentTarget.querySelectorAll('button'),
                )
                const index = options.findIndex((option) => option === event.target)
                if (index < 0) return
                const direction = event.key === 'ArrowDown' ? 1 : -1
                event.preventDefault()
                const next = (index + direction + options.length) % options.length
                options[next].focus()
              }}
            >
              {siteLanguages.map((next) => {
                const optionLocale = homeLocales[next]
                const selected = next === lang
                return (
                  <PopoverClose asChild key={next}>
                    <button
                      type="button"
                      className="ls-lang-option"
                      ref={selected ? selectedLanguage : undefined}
                      lang={optionLocale}
                      aria-pressed={selected}
                      onClick={() => chooseLanguage(next)}
                    >
                      {languageNames[optionLocale]}
                      {selected && <Check aria-hidden="true" />}
                    </button>
                  </PopoverClose>
                )
              })}
            </PopoverContent>
          </Popover>

          <a
            className="ls-star"
            href={navZh.star.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              isEnglish ? 'LinkSense on GitHub' : 'LinkSense 的 GitHub 仓库'
            }
          >
            <Github aria-hidden="true" />
            <span>{navZh.star.label}</span>
          </a>

          <ThemeToggle
            className="ls-theme-toggle"
            label={isEnglish ? 'Toggle Theme' : '切换明暗主题'}
          />

          <SiteLink
            zh={navZh.try.href}
            en={navEn.try.href}
            className="ls-btn ls-btn-xs ls-btn-pri ls-nav-try"
          >
            <T zh={navZh.try.label} en={navEn.try.label} />
            <ArrowUpRight aria-hidden="true" />
          </SiteLink>

          <button
            type="button"
            ref={menuButton}
            className="ls-burger"
            aria-label={isEnglish ? 'Menu' : '网站菜单'}
            aria-expanded={open}
            aria-controls="ls-mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        className="ls-mobile"
        id="ls-mobile-menu"
        data-open={open}
        aria-label={isEnglish ? 'Site pages' : '网站页面'}
      >
        {mobileLinks.map(({ zh, en }) => (
          <SiteLink
            key={zh.href}
            zh={zh.href}
            en={en.href}
            ariaCurrent={isCurrent(pathname, zh.href) ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            <T zh={zh.label} en={en.label} />
          </SiteLink>
        ))}
        <SiteLink
          className="ls-mobile-try"
          zh={navZh.try.href}
          en={navEn.try.href}
          onClick={() => setOpen(false)}
        >
          <T zh={navZh.try.label} en={navEn.try.label} />
          <ArrowUpRight aria-hidden="true" />
        </SiteLink>
      </nav>
    </header>
  )
}
