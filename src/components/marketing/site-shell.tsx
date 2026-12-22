'use client'

import { ArrowRight, ArrowUpRight, Check, ChevronDown, Languages, Menu, Moon, Sun, X } from 'lucide-react'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  docsPath,
  locales,
  productLinks,
  siteLocales,
  sitePath,
} from '@/lib/marketing/site'
import type { SiteLocale, SitePage } from '@/lib/marketing/site'
import { useMarketing } from '@/lib/marketing/use-marketing'

export function SiteLink({
  page,
  language,
  hash,
  children,
  ...props
}: {
  page: SitePage
  language?: SiteLocale
  hash?: string
  children: ReactNode
} & Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'onClick' | 'onFocus' | 'onPointerEnter' | 'onPointerLeave' | 'aria-label'>) {
  const { locale } = useMarketing()
  const target = sitePath(page, language ?? locale)
  return <Link href={`${target}${hash ? `#${hash}` : ''}`} {...props}>{children}</Link>
}

function Brand() {
  return (
    <span className="brand-lockup">
      <span className="brand-asset only-light"><img src="/brand/linksense-lockup-light.png" alt="" width="960" height="180" /></span>
      <span className="brand-asset only-dark"><img src="/brand/linksense-lockup-dark.png" alt="" width="960" height="180" /></span>
      <img className="brand-icon-only" src="/brand/linksense-icon.png" alt="" width="256" height="256" />
    </span>
  )
}

function ThemeToggle() {
  const { copy } = useMarketing()
  const { setTheme } = useTheme()

  function toggle() {
    const dark = document.documentElement.classList.contains('dark')
    setTheme(dark ? 'light' : 'dark')
  }

  return (
    <button className="header-icon theme-toggle" type="button" onClick={toggle}>
      <span className="only-light"><Moon size={18} strokeWidth={1.65} aria-hidden="true" /><span className="sr-only">{copy.nav.darkMode}</span></span>
      <span className="only-dark"><Sun size={18} strokeWidth={1.65} aria-hidden="true" /><span className="sr-only">{copy.nav.lightMode}</span></span>
    </button>
  )
}

function LanguageSelect() {
  const { locale, page, copy } = useMarketing()
  const [open, setOpen] = useState(false)
  const control = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!control.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const closeOnFocusOut = (event: FocusEvent) => {
      if (!control.current?.contains(event.relatedTarget as Node | null)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('focusout', closeOnFocusOut)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('focusout', closeOnFocusOut)
    }
  }, [open])

  function selectLanguage(language: SiteLocale) {
    const target = sitePath(page, language)
    window.location.href = `${target}${window.location.search}`
  }

  return (
    <div className="language-control" ref={control} data-open={open || undefined}>
      <button type="button" className="language-trigger" aria-haspopup="listbox" aria-expanded={open}
        aria-label={`${copy.nav.language}: ${siteLocales[locale].label}`} onClick={() => setOpen((current) => !current)}>
        <Languages size={16} strokeWidth={1.7} aria-hidden="true" />
        <span>{siteLocales[locale].code.slice(0, 2).toUpperCase()}</span>
        <ChevronDown className="language-chevron" size={15} strokeWidth={1.7} aria-hidden="true" />
      </button>
      {open && <div className="language-menu" role="listbox" aria-label={copy.nav.language}>
        {locales.map((language) => (
          <button key={language} type="button" role="option" aria-selected={language === locale}
            className="language-option" onClick={() => selectLanguage(language)}>
            <span>{siteLocales[language].label}</span>
            {language === locale && <Check size={15} strokeWidth={2} aria-hidden="true" />}
          </button>
        ))}
      </div>}
    </div>
  )
}

function Header() {
  const { copy, locale } = useMarketing()
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <SiteLink page="home" className="site-brand" aria-label="LinkSense"><Brand /></SiteLink>
          <nav aria-label={copy.nav.primary} className="header-links">
            <SiteLink page="hosting">{copy.nav.hosting}</SiteLink>
            <Link href={docsPath(locale)}>{copy.nav.docs}</Link>
            <a href={productLinks.github}>{copy.nav.github}<ArrowUpRight aria-hidden="true" size={12} /></a>
          </nav>
          <div className="header-actions">
            <LanguageSelect />
            <a href={productLinks.demo} className="btn btn--compact" aria-label={copy.nav.demo}><span className="hidden md:inline">{copy.nav.demo}</span><span className="md:hidden">{copy.nav.demoShort}</span><ArrowUpRight aria-hidden="true" size={15} /></a>
            <ThemeToggle />
            <button type="button" className="header-icon menu-button" aria-haspopup="dialog" aria-label={copy.nav.menu} onClick={() => dialog.current?.showModal()}><Menu size={21} strokeWidth={1.65} aria-hidden="true" /></button>
          </div>
        </div>
      </header>
      <dialog className="mobile-menu" ref={dialog} aria-label={copy.nav.menu} onClick={(event) => { if (event.target === dialog.current) close() }}>
        <div className="mobile-menu-panel">
          <div className="mobile-menu-top"><SiteLink page="home" className="site-brand" aria-label="LinkSense" onClick={close}><Brand /></SiteLink><button type="button" className="mobile-menu-close" onClick={close}><span>{copy.nav.close}</span><X size={22} aria-hidden="true" /></button></div>
          <nav aria-label={copy.nav.primary} className="mobile-menu-nav">
            <SiteLink page="hosting" onClick={close}>{copy.nav.hosting}<ArrowRight size={18} aria-hidden="true" /></SiteLink>
          </nav>
          <div className="mobile-menu-meta"><Link href={docsPath(locale)} onClick={close}>{copy.nav.docs}</Link><a href={productLinks.github} onClick={close}>{copy.nav.github} ↗</a><a href={productLinks.demo} onClick={close}>{copy.nav.demo} ↗</a><LanguageSelect /></div>
        </div>
      </dialog>
    </>
  )
}

function Footer() {
  const { copy, locale } = useMarketing()
  return (
    <footer className="site-footer"><div className="container"><div className="footer-grid"><div className="footer-brand"><SiteLink page="home" className="site-brand" aria-label="LinkSense"><Brand /></SiteLink><p>{copy.footer.source}</p></div><nav className="footer-nav" aria-label={copy.nav.footer}><SiteLink page="cases">{copy.nav.cases}</SiteLink><SiteLink page="hosting">{copy.nav.hosting}</SiteLink><Link href={docsPath(locale)}>{copy.nav.docs}</Link><a href={productLinks.github}>{copy.nav.github}</a><a href={productLinks.community}>{copy.footer.community}</a><a href={productLinks.contact}>{copy.nav.contact}</a><a href="/llms.txt">llms.txt</a></nav></div><div className="footer-base"><span>© {copy.footer.company}</span><a href={productLinks.license}>{copy.footer.license}</a></div></div></footer>
  )
}

export function MarketingShell({ children }: { children: ReactNode }) {
  const { copy, locale } = useMarketing()
  useEffect(() => { document.documentElement.lang = siteLocales[locale].code }, [locale])
  return <div className="marketing-site"><a className="skip-link" href="#main-content">{copy.nav.skip}</a><Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer /></div>
}
