'use client'

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Github,
  MessageCircle,
  Terminal,
} from 'lucide-react'
import Link from 'next/link'
import { getUseCases } from '@/content/marketing'
import { docsPath, productLinks } from '@/lib/marketing/site'
import { useMarketing } from '@/lib/marketing/use-marketing'
import { Artifact } from './artifacts'
import { RuntimeSection, SkillsSection, WorkspacePanel } from './panels'
import { SiteLink } from './site-shell'
import { SectionHead } from './visuals'

function HomeHero() {
  const { copy, locale } = useMarketing()
  const { hero, home, nav, footer } = copy
  return (
    <section className="m-hero">
      <div className="m-container m-hero-grid">
        <div className="m-hero-copy">
          <p className="m-pill">
            <span className="m-dot" aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 className="m-hero-title">
            <span className="m-hero-line">
              {hero.titleLead} <em>{hero.titleAccent}</em>
            </span>
            <span className="m-hero-line">{home.titleTwo}</span>
          </h1>
          <p className="m-lead m-hero-lead">
            {home.introOne} {home.introTwo}
          </p>
          <div className="m-hero-actions">
            <a className="m-btn m-btn--accent" href={productLinks.demo}>
              {nav.demo}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <SiteLink page="hosting" className="m-btn">
              <Terminal size={15} aria-hidden="true" />
              {nav.hosting}
            </SiteLink>
            <Link className="m-btn" href={docsPath(locale)}>
              <BookOpen size={15} aria-hidden="true" />
              {nav.docs}
            </Link>
          </div>
          <div className="m-hero-badges">
            <span className="m-badge">
              <Github size={14} aria-hidden="true" />
              {footer.source}
            </span>
            <span className="m-badge">{hero.badgeProfiles}</span>
            <a className="m-badge m-badge--link" href={productLinks.github}>
              {nav.github}
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
        <WorkspacePanel />
      </div>
    </section>
  )
}

function UseCasesSection() {
  const { copy } = useMarketing()
  const { cases, sections, home } = copy
  return (
    <section
      className="m-section"
      id="use-cases"
      aria-labelledby="use-cases-title"
    >
      <div className="m-container">
        <SectionHead
          id="use-cases-title"
          eyebrow={sections.useCases}
          title={[cases.titleOne, cases.titleTwo]}
          body={`${cases.introOne} ${cases.introTwo}`}
        />
        <div className="m-case-grid">
          {getUseCases(cases).map((example, index) => (
            <article className="m-case-card" key={example.id}>
              <Artifact id={example.id} copy={copy} />
              <div className="m-case-meta">
                <span className="m-chip m-chip--accent">
                  {example.audience}
                </span>
                <span className="m-index">0{index + 1}</span>
              </div>
              <h3 className="m-case-title">{example.title}</h3>
              <p className="m-case-body">{example.body}</p>
              <SiteLink
                page="cases"
                hash={example.id}
                className="m-arrow-link m-case-link"
              >
                {home.workflowLink}
                <ArrowRight size={14} aria-hidden="true" />
              </SiteLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function CapabilitiesSection() {
  const { copy, locale } = useMarketing()
  const { caps, home, cases, sections } = copy
  const cards: Array<{
    index: string
    tag: string
    title: string
    body: string
    chips?: string
    path: string
    large?: boolean
  }> = [
    {
      index: '01',
      tag: caps.c1Tag,
      title: home.teamTitle,
      body: home.teamBody,
      chips: caps.c1Chips,
      path: 'user-guide/plugin-center/',
      large: true,
    },
    {
      index: '02',
      tag: caps.c2Tag,
      title: caps.c2Title,
      body: home.overviewBody,
      chips: caps.c2Chips,
      path: 'user-guide/tasks/',
      large: true,
    },
    {
      index: '03',
      tag: caps.c3Tag,
      title: caps.c3Title,
      body: cases.briefBody,
      path: 'user-guide/automations/create-and-manage/',
    },
    {
      index: '04',
      tag: caps.c4Tag,
      title: caps.c4Title,
      body: cases.knowledgeBody,
      path: 'user-guide/knowledge-bases/',
    },
    {
      index: '05',
      tag: caps.c5Tag,
      title: caps.c5Title,
      body: home.connectBody,
      path: 'user-guide/mcp/connect-and-manage/',
    },
    {
      index: '06',
      tag: caps.c6Tag,
      title: caps.c6Title,
      body: home.ownershipBody,
      path: 'deploy/',
    },
  ]
  return (
    <section
      className="m-section m-section--soft"
      id="capabilities"
      aria-labelledby="capabilities-title"
    >
      <div className="m-container">
        <SectionHead
          id="capabilities-title"
          eyebrow={sections.capabilities}
          title={caps.title}
          body={caps.body}
        />
        <div className="m-bento">
          {cards.map((card) => (
            <article
              className={`m-bento-card${card.large ? 'm-bento-card--large' : ''}`}
              key={card.index}
            >
              <div className="m-bento-top">
                <span className="m-chip m-chip--accent">{card.tag}</span>
                <span className="m-index">{card.index}</span>
              </div>
              <h3 className="m-bento-title">{card.title}</h3>
              <p className="m-bento-body">{card.body}</p>
              {card.chips && (
                <div className="m-chip-row">
                  {card.chips.split(' · ').map((chip) => (
                    <span className="m-chip" key={chip}>
                      {chip}
                    </span>
                  ))}
                </div>
              )}
              <div className="m-bento-link">
                <Link
                  className="m-arrow-link"
                  href={docsPath(locale, card.path)}
                >
                  {caps.docsLink}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function CommunitySection() {
  const { copy, locale } = useMarketing()
  const { community, footer, nav, sections, hosting } = copy
  return (
    <section
      className="m-section"
      id="community"
      aria-labelledby="community-title"
    >
      <div className="m-container">
        <div className="m-community">
          <div>
            <p className="m-eyebrow">{sections.community}</p>
            <h2 className="m-h2" id="community-title">
              {footer.titleOne} <em>{footer.titleTwo}</em>
            </h2>
            <p className="m-lead m-community-lead">{community.body}</p>
            <div className="m-community-actions">
              <a className="m-btn m-btn--accent" href={productLinks.github}>
                <Github size={16} aria-hidden="true" />
                {community.join}
              </a>
              <a className="m-btn" href={productLinks.community}>
                <MessageCircle size={16} aria-hidden="true" />
                {community.discussions}
              </a>
              <Link className="m-btn" href={docsPath(locale)}>
                <BookOpen size={16} aria-hidden="true" />
                {nav.docs}
              </Link>
              <a className="m-btn" href={productLinks.demo}>
                {nav.demo}
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
          <dl className="m-community-info">
            <div className="m-info-row">
              <dt>{footer.license}</dt>
              <dd>
                <strong>CPAL-1.0</strong>
                <span>{footer.source}</span>
              </dd>
            </div>
            <div className="m-info-row">
              <dt>{hosting.deployment}</dt>
              <dd>
                <strong>Core · Full · Docker</strong>
                <span>{hosting.linux}</span>
              </dd>
            </div>
            <div className="m-info-row">
              <dt>{footer.community}</dt>
              <dd>
                <strong>{community.channelsTitle}</strong>
                <span>{community.channelsBody}</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  return (
    <>
      <HomeHero />
      <UseCasesSection />
      <SkillsSection />
      <RuntimeSection />
      <CapabilitiesSection />
      <CommunitySection />
    </>
  )
}
