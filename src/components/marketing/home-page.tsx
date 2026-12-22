'use client'

import { ArrowRight, ArrowUpRight, Globe2, Play, Star } from 'lucide-react'
import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { productLinks } from '@/lib/marketing/site'
import { useMarketing } from '@/lib/marketing/use-marketing'
import { MediaLink } from './media'
import { SiteLink } from './site-shell'
import { GovernanceDetails, Hero, SectionHead } from './visuals'

function HomeHero() {
  const { copy } = useMarketing()
  const { home, nav } = copy

  return (
    <Hero kind="home" intro={[home.introOne, home.introTwo]} title={[home.titleOne, home.titleTwo]}
      beforeTitle={
        <a className="hero-source" href={productLinks.github}>
          <Star size={15} fill="currentColor" aria-hidden="true" />{copy.footer.source}<ArrowUpRight size={13} aria-hidden="true" />
        </a>
      }>
      <div className="hero-action">
        <a className="btn" href={productLinks.demo}>
          <Globe2 size={17} aria-hidden="true" />{nav.demo}<ArrowUpRight className="btn-end" size={15} aria-hidden="true" />
        </a>
        <a className="hero-action-note" href="#workspace">{home.scroll}</a>
      </div>
      <div className="hero-action">
        <SiteLink page="hosting" className="btn btn--accent">{home.hostingLink}<ArrowRight className="btn-end" size={16} aria-hidden="true" /></SiteLink>
        <span className="hero-action-note">{copy.hosting.linux}</span>
      </div>
    </Hero>
  )
}

type ShowcaseTab = 'workspace' | 'automations' | 'knowledge' | 'connections'

function ProductShowcase() {
  const { copy, locale } = useMarketing()
  const { home, cases } = copy
  const [active, setActive] = useState<ShowcaseTab>('workspace')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const tabs: Array<{
    id: ShowcaseTab
    label: string
    title: string
    body: string
    light: string
    dark: string
  }> = [
    {
      id: 'workspace',
      label: home.showcaseWorkspace,
      title: home.work,
      body: home.workBody,
      light: '/media/workspace-result-light.webp',
      dark: '/media/workspace-result-dark.webp',
    },
    {
      id: 'automations',
      label: home.showcaseAutomations,
      title: cases.brief,
      body: cases.briefBody,
      light: '/media/case-reporting.webp',
      dark: '/media/case-reporting-dark.webp',
    },
    {
      id: 'knowledge',
      label: home.showcaseKnowledge,
      title: cases.knowledge,
      body: cases.knowledgeBody,
      light: '/media/case-knowledge.webp',
      dark: '/media/case-knowledge-dark.webp',
    },
    {
      id: 'connections',
      label: home.showcaseConnections,
      title: home.connect,
      body: home.connectBody,
      light: '/media/connections.webp',
      dark: '/media/connections-dark.webp',
    },
  ]
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0]
  const filmSource = locale === 'zh' ? '/media/linksense-intro-zh-CN.mp4' : '/media/linksense-intro-en-US.mp4'

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    setActive(tabs[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <section className="section" id="workspace" aria-labelledby="workspace-title">
      <div className="container">
        <SectionHead id="workspace-title" title={[home.overview, home.overviewResult]} body={home.overviewBody} />
        <div className="product-showcase">
          <div className="showcase-tabbar">
            <div className="showcase-tabs" role="tablist" aria-label={home.showcaseLabel}>
              {tabs.map((tab, index) =>
                <button
                  key={tab.id}
                  ref={(node) => { tabRefs.current[index] = node }}
                  id={`showcase-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active === tab.id}
                  aria-controls="showcase-panel"
                  tabIndex={active === tab.id ? 0 : -1}
                  onClick={() => setActive(tab.id)}
                  onKeyDown={(event) => moveTab(event, index)}
                >
                  {tab.label}
                </button>,
              )}
            </div>
          </div>
          <div className="showcase-panel" id="showcase-panel" role="tabpanel" aria-labelledby={`showcase-tab-${active}`}>
            <figure className="showcase-stage" role="img" aria-label={current.title} data-showcase={active}>
              <img className="showcase-image only-light" src={current.light} alt="" width="2048" height="1152"
                loading={active === 'workspace' ? 'eager' : 'lazy'} decoding="async" />
              <img className="showcase-image only-dark" src={current.dark} alt="" width="2048" height="1152"
                loading={active === 'workspace' ? 'eager' : 'lazy'} decoding="async" />
            </figure>
            <div className="showcase-footer">
              <p>{current.body}</p>
              <div className="showcase-videos">
                <MediaLink source="/media/product-demo.mp4" poster="/media/product-demo-poster.webp"
                  title={home.recording} className="showcase-video">
                  <Play size={15} aria-hidden="true" />{home.recording}
                </MediaLink>
                <MediaLink source={filmSource} poster="/media/reel.webp" title={home.film} label={home.play}
                  subtitle={home.filmNote} className="showcase-video">
                  <Play size={15} aria-hidden="true" />{home.play}
                </MediaLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function OwnershipSection() {
  const { copy } = useMarketing()
  const home = copy.home
  return (
    <section className="section section--soft" aria-labelledby="ownership-title">
      <div className="container">
        <SectionHead id="ownership-title" title={home.ownership} body={home.ownershipBody} />
        <GovernanceDetails />
        <div className="section-action">
          <SiteLink page="hosting" className="btn btn--secondary">{home.hostingLink}<ArrowRight size={16} aria-hidden="true" /></SiteLink>
        </div>
      </div>
    </section>
  )
}

function ClosingCta() {
  const { copy } = useMarketing()
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="container closing-inner">
        <img src="/brand/linksense-icon.png" alt="" className="closing-icon" width="64" height="64" loading="lazy" />
        <h2 className="h2" id="closing-title">{copy.footer.titleOne}<br /><span className="text-accent">{copy.footer.titleTwo}</span></h2>
        <div className="hero-actions">
          <a className="btn" href={productLinks.demo}>{copy.nav.demo}<ArrowUpRight size={17} aria-hidden="true" /></a>
          <a className="btn btn--secondary" href={productLinks.github}>{copy.nav.github}<ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  return (
    <>
      <HomeHero />
      <ProductShowcase />
      <OwnershipSection />
      <ClosingCta />
    </>
  )
}
