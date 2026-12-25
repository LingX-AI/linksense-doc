'use client'

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Github,
  Languages,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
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
    <span className="brand-lockup">
      <img
        className="only-light brand-wide"
        src="/brand/linksense-lockup-light.png"
        alt=""
        width="960"
        height="180"
      />
      <img
        className="only-dark brand-wide"
        src="/brand/linksense-lockup-dark.png"
        alt=""
        width="960"
        height="180"
      />
      <img
        className="brand-icon"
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
    <button className="theme-btn" type="button" onClick={toggle}>
      <span className="only-light">
        <Moon size={16} strokeWidth={1.8} aria-hidden="true" />
        <span className="m-sr-only">{copy.nav.darkMode}</span>
      </span>
      <span className="only-dark">
        <Sun size={16} strokeWidth={1.8} aria-hidden="true" />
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
    <div className="announce">
      <p>
        <i aria-hidden="true" />
        <span>{copy.announce.text}</span>
        <Link href={docsPath(locale)}>
          {copy.nav.docs}
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </p>
      <button
        type="button"
        className="announce-close"
        aria-label={copy.nav.close}
        onClick={onClose}
      >
        <X size={13} aria-hidden="true" />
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
      <header className="site-head">
        {announced && <AnnouncementBar onClose={() => setAnnounced(false)} />}
        <div className="nav">
          <div className="wrap nav-in">
            <SiteLink page="home" className="brand" aria-label="LinkSense">
              <Brand />
            </SiteLink>
            <nav aria-label={copy.nav.primary} className="nav-links">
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
            <div className="nav-right">
              <a className="nav-ghost" href={productLinks.github}>
                <Github aria-hidden="true" size={14} />
                {copy.nav.viewGithub}
              </a>
              <LanguageSelect />
              <ThemeToggle />
              <a className="nav-cta" href={productLinks.demo}>
                {copy.nav.demo}
                <ArrowUpRight aria-hidden="true" size={14} />
              </a>
              <button
                type="button"
                className="menu-btn"
                aria-haspopup="dialog"
                aria-label={copy.nav.menu}
                onClick={() => dialog.current?.showModal()}
              >
                <Menu size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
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
              className="brand"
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

function Footer() {
  const { copy, locale } = useMarketing()
  const { footer, nav, community, oss, home } = copy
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
    <footer className="foot">
      <div className="wrap">
        <div className="foot-cta">
          <div className="foot-cta-copy">
            <p className="eyebrow">{footer.getStarted}</p>
            <h2>
              {footer.titleOne} <span className="grad">{footer.titleTwo}</span>
            </h2>
            <p className="fc-lead">{footer.ctaLead}</p>
            <div className="fc-actions">
              <a className="btn-white" href={productLinks.demo}>
                {nav.demo}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <SiteLink page="hosting" className="btn-ghost">
                {oss.selfHost}
                <ArrowRight size={15} aria-hidden="true" />
              </SiteLink>
            </div>
          </div>
          <div className="foot-art" aria-hidden="true">
            <img
              className="fa1"
              src="/marketing/keys/key-terminal-cream.webp"
              alt=""
              width="190"
              height="190"
            />
            <img
              className="fa2"
              src="/marketing/keys/key-chat-blue.webp"
              alt=""
              width="160"
              height="160"
            />
            <img
              className="fa3"
              src="/marketing/keys/key-bolt-terracotta.webp"
              alt=""
              width="172"
              height="172"
            />
          </div>
        </div>
        <div className="foot-cols">
          <div className="foot-brand">
            <SiteLink page="home" className="brand" aria-label="LinkSense">
              <Brand />
            </SiteLink>
            <p>{home.description}</p>
            <div className="foot-badges">
              <span>{footer.badgeLicense}</span>
              <span>{footer.badgeProfiles}</span>
              <span>{footer.badgeHosted}</span>
              <span>{footer.badgeMcp}</span>
            </div>
          </div>
          <div className="foot-col">
            <h4>{footer.product}</h4>
            <SiteLink page="cases">{nav.cases}</SiteLink>
            <SiteLink page="hosting">{nav.hosting}</SiteLink>
            <Link href={docsPath(locale)}>{nav.docs}</Link>
            <a href={productLinks.demo}>{nav.demo}</a>
          </div>
          <div className="foot-col">
            <h4>{footer.community}</h4>
            <a href={productLinks.github}>{nav.github}</a>
            <a href={productLinks.community}>{community.discussions}</a>
            <a href={productLinks.contact}>{nav.contact}</a>
            <a href="/llms.txt">llms.txt</a>
          </div>
          <div className="foot-col">
            <h4>{footer.runLocally}</h4>
            {docLinks.map((item) => (
              <Link key={item.path} href={docsPath(locale, item.path)}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="foot-mark" aria-hidden="true">
          LinkSense
        </div>
        <div className="foot-bottom">
          <span>
            © 2026 {footer.company} · CPAL-1.0
          </span>
          <span className="fl">
            <a href={productLinks.license}>{footer.license}</a>
            <a href={productLinks.security}>{footer.security}</a>
            <a href={productLinks.github}>{nav.github}</a>
          </span>
        </div>
      </div>
    </footer>
  )
}

function Dock() {
  const { copy, locale } = useMarketing()
  const [shown, setShown] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    const head = document.querySelector('.site-head')
    if (!head) return
    const observer = new IntersectionObserver(([entry]) =>
      setShown(!entry.isIntersecting),
    )
    observer.observe(head)
    return () => observer.disconnect()
  }, [])

  const { nav } = copy

  return (
    <AnimatePresence>
      {shown && (
        <motion.nav
          className="dock"
          aria-label={nav.primary}
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: 'spring', stiffness: 320, damping: 26, mass: 0.9 }
          }
        >
          <img
            src="/brand/linksense-icon.png"
            alt=""
            width="26"
            height="26"
            aria-hidden="true"
          />
          <SiteLink page="cases" className="d-link">
            {nav.cases}
          </SiteLink>
          <SiteLink page="hosting" className="d-link">
            {nav.hosting}
          </SiteLink>
          <Link className="d-link" href={docsPath(locale)}>
            {nav.docs}
          </Link>
          <a className="d-link" href={productLinks.github}>
            {nav.github}
            <ArrowUpRight aria-hidden="true" size={12} />
          </a>
          <a className="d-cta" href={productLinks.demo}>
            {nav.demo}
            <ArrowRight size={13} aria-hidden="true" />
          </a>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

function Preloader() {
  const [done, setDone] = useState(false)
  const overlay = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('is-intro', 'is-preloading')
      setDone(true)
      return
    }
    // The CSS timeline starts before hydration; finish on its clock.
    const wipe = overlay.current?.getAnimations()[0]
    const elapsed =
      wipe && typeof wipe.currentTime === 'number' ? wipe.currentTime : 0
    const remaining = Math.max(0, 3000 - elapsed)
    if (!remaining) {
      root.classList.remove('is-intro')
      setDone(true)
      return
    }
    root.classList.add('is-preloading')
    const timer = window.setTimeout(() => {
      root.classList.remove('is-preloading', 'is-intro')
      setDone(true)
    }, remaining + 100)
    return () => {
      root.classList.remove('is-preloading')
      window.clearTimeout(timer)
    }
  }, [])

  if (done) return null

  return (
    <div className="preloader" aria-hidden="true" ref={overlay}>
      <div className="preloader-mask">
        <img
          src="/brand/linksense-mark.png"
          alt=""
          width="512"
          height="512"
        />
        <img
          className="preloader-fill"
          src="/brand/linksense-mark.png"
          alt=""
          width="512"
          height="512"
        />
      </div>
    </div>
  )
}

export function MarketingShell({ children }: { children: ReactNode }) {
  const { copy, locale } = useMarketing()
  useEffect(() => {
    document.documentElement.lang = siteLocales[locale].code
  }, [locale])
  return (
    <div className="marketing-site">
      <Preloader />
      <a className="m-skip" href="#main-content">
        {copy.nav.skip}
      </a>
      <div className="page-enter">
        <Header />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </div>
      <Dock />
    </div>
  )
}
