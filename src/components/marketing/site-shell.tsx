'use client'

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Languages,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'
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
import { CopyButton, INSTALL_COMMAND, useInstallCopy } from './install-command'

type SiteLinkProps = {
  page: SitePage
  language?: SiteLocale
  hash?: string
  children: ReactNode
} & Pick<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  | 'className'
  | 'onClick'
  | 'onFocus'
  | 'onPointerEnter'
  | 'onPointerLeave'
  | 'aria-label'
  | 'aria-current'
>

export function SiteLink({
  page,
  language,
  hash,
  children,
  ...props
}: SiteLinkProps) {
  const { locale } = useMarketing()
  const target = sitePath(page, language ?? locale)
  return (
    <Link href={`${target}${hash ? `#${hash}` : ''}`} {...props}>
      {children}
    </Link>
  )
}

function Brand() {
  return (
    <span className="m-brand-lockup">
      <img
        className="only-light m-brand-wide"
        src="/brand/linksense-lockup-light.png"
        alt=""
        width="960"
        height="180"
      />
      <img
        className="only-dark m-brand-wide"
        src="/brand/linksense-lockup-dark.png"
        alt=""
        width="960"
        height="180"
      />
      <img
        className="m-brand-icon"
        src="/brand/linksense-icon.png"
        alt=""
        width="32"
        height="32"
      />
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
    <button className="m-icon-btn" type="button" onClick={toggle}>
      <span className="m-theme-icon only-light">
        <Moon size={17} strokeWidth={1.7} aria-hidden="true" />
        <span className="m-sr-only">{copy.nav.darkMode}</span>
      </span>
      <span className="m-theme-icon only-dark">
        <Sun size={17} strokeWidth={1.7} aria-hidden="true" />
        <span className="m-sr-only">{copy.nav.lightMode}</span>
      </span>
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
      if (!control.current?.contains(event.relatedTarget as Node | null))
        setOpen(false)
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
    <div className="m-language" ref={control} data-open={open || undefined}>
      <button
        type="button"
        className="m-language-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${copy.nav.language}: ${siteLocales[locale].label}`}
        onClick={() => setOpen((current) => !current)}
      >
        <Languages size={15} strokeWidth={1.7} aria-hidden="true" />
        <span>{siteLocales[locale].code.slice(0, 2).toUpperCase()}</span>
        <ChevronDown
          className="m-language-chevron"
          size={14}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          className="m-language-menu"
          role="listbox"
          aria-label={copy.nav.language}
        >
          {locales.map((language) => (
            <button
              key={language}
              type="button"
              role="option"
              aria-selected={language === locale}
              className="m-language-option"
              onClick={() => selectLanguage(language)}
            >
              <span>{siteLocales[language].label}</span>
              {language === locale && (
                <Check size={14} strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function AnnouncementBar({ onClose }: { onClose: () => void }) {
  const { copy, locale } = useMarketing()
  return (
    <div className="m-announce">
      <p>
        <span className="m-dot" aria-hidden="true" />
        <span>{copy.announce.text}</span>
        <Link className="m-announce-link" href={docsPath(locale)}>
          {copy.nav.docs}
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </p>
      <button
        type="button"
        className="m-announce-close"
        aria-label={copy.nav.close}
        onClick={onClose}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  )
}

function Header() {
  const { copy, locale, page } = useMarketing()
  const [announced, setAnnounced] = useState(true)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  return (
    <>
      <header className="m-header">
        {announced && <AnnouncementBar onClose={() => setAnnounced(false)} />}
        <div className="m-container m-header-row">
          <SiteLink page="home" className="m-brand" aria-label="LinkSense">
            <Brand />
          </SiteLink>
          <nav aria-label={copy.nav.primary} className="m-nav">
            <SiteLink
              page="cases"
              aria-current={page === 'cases' ? 'page' : undefined}
            >
              {copy.nav.cases}
            </SiteLink>
            <SiteLink
              page="hosting"
              aria-current={page === 'hosting' ? 'page' : undefined}
            >
              {copy.nav.hosting}
            </SiteLink>
            <Link href={docsPath(locale)}>{copy.nav.docs}</Link>
            <a href={productLinks.github}>
              {copy.nav.github}
              <ArrowUpRight aria-hidden="true" size={12} />
            </a>
          </nav>
          <div className="m-actions">
            <LanguageSelect />
            <ThemeToggle />
            <a
              href={productLinks.demo}
              className="m-btn m-btn--accent m-btn--sm m-header-cta"
            >
              {copy.nav.demo}
              <ArrowUpRight aria-hidden="true" size={14} />
            </a>
            <button
              type="button"
              className="m-icon-btn m-menu-button"
              aria-haspopup="dialog"
              aria-label={copy.nav.menu}
              onClick={() => dialog.current?.showModal()}
            >
              <Menu size={20} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <dialog
        className="m-menu"
        ref={dialog}
        aria-label={copy.nav.menu}
        onClick={(event) => {
          if (event.target === dialog.current) close()
        }}
      >
        <div className="m-menu-panel">
          <div className="m-menu-top">
            <SiteLink
              page="home"
              className="m-brand"
              aria-label="LinkSense"
              onClick={close}
            >
              <Brand />
            </SiteLink>
            <button type="button" className="m-menu-close" onClick={close}>
              <span>{copy.nav.close}</span>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label={copy.nav.primary} className="m-menu-nav">
            <SiteLink page="cases" onClick={close}>
              {copy.nav.cases}
              <ArrowRight size={17} aria-hidden="true" />
            </SiteLink>
            <SiteLink page="hosting" onClick={close}>
              {copy.nav.hosting}
              <ArrowRight size={17} aria-hidden="true" />
            </SiteLink>
            <Link href={docsPath(locale)} onClick={close}>
              {copy.nav.docs}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </nav>
          <div className="m-menu-meta">
            <a href={productLinks.demo} onClick={close}>
              {copy.nav.demo} ↗
            </a>
            <a href={productLinks.github} onClick={close}>
              {copy.nav.github} ↗
            </a>
            <LanguageSelect />
          </div>
        </div>
      </dialog>
    </>
  )
}

function RunLocally() {
  const { copy, locale } = useMarketing()
  const { hosting, footer, nav } = copy
  const { code, status, copyCommand } = useInstallCopy()
  return (
    <div className="m-run">
      <div className="m-run-head">
        <p className="m-micro">{footer.runLocally}</p>
        <CopyButton hosting={hosting} status={status} onCopy={copyCommand} />
      </div>
      <div className="m-run-code">
        <span className="m-prompt" aria-hidden="true">
          $
        </span>
        <code ref={code} dir="ltr" translate="no">
          {INSTALL_COMMAND}
        </code>
      </div>
      {status === 'manual' && (
        <p className="m-copy-note" role="status">
          {hosting.manualCopy}
        </p>
      )}
      <div className="m-run-links">
        <Link href={docsPath(locale)}>{nav.docs}</Link>
        <SiteLink page="hosting">{nav.hosting}</SiteLink>
        <a href={productLinks.github}>
          {nav.github}
          <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

function Footer() {
  const { copy, locale } = useMarketing()
  const { footer, nav, community } = copy
  const docLinks = [
    { label: footer.docGettingStarted, path: 'user-guide/getting-started/' },
    { label: footer.docCore, path: 'deploy/core/' },
    { label: footer.docFull, path: 'deploy/full/' },
    {
      label: footer.docAutomations,
      path: 'user-guide/automations/create-and-manage/',
    },
    { label: footer.docKnowledge, path: 'user-guide/knowledge-bases/' },
    { label: footer.docMcp, path: 'user-guide/mcp/connect-and-manage/' },
  ]
  return (
    <footer className="m-footer">
      <div className="m-container">
        <div className="m-footer-top">
          <div className="m-footer-brand">
            <SiteLink page="home" className="m-brand" aria-label="LinkSense">
              <Brand />
            </SiteLink>
            <p>{copy.home.description}</p>
          </div>
          <RunLocally />
        </div>
        <div className="m-footer-cols">
          <div>
            <h3 className="m-col-title">{footer.product}</h3>
            <ul className="m-col-list">
              <li>
                <SiteLink page="cases">{nav.cases}</SiteLink>
              </li>
              <li>
                <SiteLink page="hosting">{nav.hosting}</SiteLink>
              </li>
              <li>
                <a href={productLinks.demo}>{nav.demo}</a>
              </li>
              <li>
                <Link href={docsPath(locale)}>{nav.docs}</Link>
              </li>
              <li>
                <a href={productLinks.github}>{nav.github}</a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="m-col-title">{nav.docs}</h3>
            <ul className="m-col-list">
              {docLinks.map((item) => (
                <li key={item.path}>
                  <Link href={docsPath(locale, item.path)}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="m-col-title">{footer.community}</h3>
            <ul className="m-col-list">
              <li>
                <a href={productLinks.github}>{nav.github}</a>
              </li>
              <li>
                <a href={productLinks.community}>{community.discussions}</a>
              </li>
              <li>
                <a href={productLinks.contact}>{nav.contact}</a>
              </li>
              <li>
                <a href={productLinks.license}>{footer.license}</a>
              </li>
              <li>
                <a href="/llms.txt">llms.txt</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="m-footer-base">
          <span>{footer.source}</span>
          <span>© 2026 {footer.company}</span>
        </div>
      </div>
    </footer>
  )
}

export function MarketingShell({ children }: { children: ReactNode }) {
  const { copy, locale } = useMarketing()
  useEffect(() => {
    document.documentElement.lang = siteLocales[locale].code
  }, [locale])
  return (
    <div className="marketing-site">
      <a className="m-skip" href="#main-content">
        {copy.nav.skip}
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
