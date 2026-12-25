'use client'

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileText,
  Terminal,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { getUseCases } from '@/content/marketing'
import { docsPath, productLinks } from '@/lib/marketing/site'
import { useMarketing } from '@/lib/marketing/use-marketing'
import { CopyButton, INSTALL_COMMAND, useInstallCopy } from './install-command'
import { SiteLink } from './site-shell'

const KEY = '/marketing/keys'

const HERO_KEYS = [
  // foreground blurred keys (depth of field)
  { cls: 'k1', src: 'key-arrow-cream.webp' },
  { cls: 'k2', src: 'key-cloud-cream.webp' },
  // small distant keys
  { cls: 'k3', src: 'key-chat-blue.webp' },
  { cls: 'k4', src: 'key-star-cream.webp' },
  { cls: 'k5', src: 'key-bell-blue.webp' },
  // main keys
  { cls: 'k8', src: 'key-linksense-cream.webp' },
  { cls: 'k9', src: 'key-link-navy.webp' },
  { cls: 'k10', src: 'key-sparkle-blue.webp' },
  { cls: 'k11', src: 'key-chart-terracotta.webp' },
]

function HomeHero() {
  const { copy } = useMarketing()
  const { hero, home, nav } = copy
  const [eyebrowBrand, ...eyebrowRest] = hero.eyebrow.split(' · ')
  return (
    <section className="hero">
      <div className="hero-vignette" aria-hidden="true" />
      <div className="keys" aria-hidden="true">
        {HERO_KEYS.map((key) => (
          <div className={`keyimg ${key.cls}`} key={key.cls}>
            <img src={`${KEY}/${key.src}`} alt="" />
          </div>
        ))}
      </div>
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="kicker">
            <i aria-hidden="true" />
            <span>
              <b>{eyebrowBrand}</b>
              {eyebrowRest.length ? ` · ${eyebrowRest.join(' · ')}` : ''}
            </span>
          </p>
          <h1>
            <span>{hero.titleLead}</span>{' '}
            <span className="grad">{hero.titleAccent}</span>
          </h1>
          <p className="lead">
            {home.introOne} {home.introTwo}
          </p>
          <div className="actions">
            <a className="btn-white" href={productLinks.demo}>
              {nav.demo}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="link-quiet" href={productLinks.github}>
              {nav.viewGithub}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
          <div className="mobile-keys" aria-hidden="true">
            <img
              src={`${KEY}/key-linksense-cream.webp`}
              alt=""
              width="82"
              height="82"
            />
            <img
              src={`${KEY}/key-sparkle-blue.webp`}
              alt=""
              width="82"
              height="82"
            />
            <img
              src={`${KEY}/key-chart-terracotta.webp`}
              alt=""
              width="82"
              height="82"
            />
          </div>
          <div className="hero-meta">{hero.meta}</div>
        </div>
      </div>
    </section>
  )
}

function SectionHead({
  id,
  eyebrow,
  title,
  body,
}: {
  id: string
  eyebrow: string
  title: string
  body: string
}) {
  return (
    <div className="sec-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      <p>{body}</p>
    </div>
  )
}

const USE_CASE_KEYS = [
  'key-scale-terracotta.webp',
  'key-calendar-blue.webp',
  'key-book-navy.webp',
  'key-plug-cream.webp',
]

function UseCasesSection() {
  const { copy } = useMarketing()
  const { cases, sections, home } = copy
  return (
    <section className="sec" id="use-cases" aria-labelledby="use-cases-title">
      <div className="wrap">
        <SectionHead
          id="use-cases-title"
          eyebrow={sections.useCases}
          title={`${cases.titleOne} ${cases.titleTwo}`}
          body={`${cases.introOne} ${cases.introTwo}`}
        />
        <div className="uc-grid">
          {getUseCases(cases).map((example, index) => (
            <article className="uc-card" key={example.id}>
              <div className="uc-top">
                <span className="uc-tag">{example.audience}</span>
                <img
                  src={`${KEY}/${USE_CASE_KEYS[index]}`}
                  alt=""
                  width="80"
                  height="80"
                />
              </div>
              <h3>{example.title}</h3>
              <p>{example.body}</p>
              <dl className="uc-rows">
                <div>
                  <dt>{cases.inputsLabel}</dt>
                  <dd>{example.inputs}</dd>
                </div>
                <div>
                  <dt>{cases.file}</dt>
                  <dd>{example.output}</dd>
                </div>
                <div>
                  <dt>{cases.reviewLabel}</dt>
                  <dd>{example.review}</dd>
                </div>
              </dl>
              <SiteLink
                page="cases"
                hash={example.id}
                className="uc-link"
              >
                {home.workflowLink}
                <ArrowRight size={13} aria-hidden="true" />
              </SiteLink>
            </article>
          ))}
        </div>
        <p className="uc-note">{cases.examplesNote}</p>
      </div>
    </section>
  )
}

type TabId = 'workspace' | 'automations' | 'knowledge' | 'connections'
const TAB_IDS: TabId[] = ['workspace', 'automations', 'knowledge', 'connections']
type StepState = 'done' | 'active' | 'todo'

type ShowcaseTab = {
  id: TabId
  label: string
  labelNum: string
  title: string
  body: string
  steps: Array<{ label: string; state: StepState }>
  outName: string
  outMeta: string
  rk: string
  rtitle: string
  checks: string[]
  docs: string
}

function WorkspaceSection() {
  const { copy, locale } = useMarketing()
  const { home, hero, cases, caps, sections } = copy
  const [active, setActive] = useState<TabId>('workspace')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    function showTab(tab: string | null | undefined) {
      if (!TAB_IDS.includes(tab as TabId)) return
      setActive(tab as TabId)
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById('workspace')?.scrollIntoView({
        behavior: reduce ? 'auto' : 'smooth',
        block: 'start',
      })
    }
    const fromHash = () => showTab(window.location.hash.slice(1))
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => {
      window.removeEventListener('hashchange', fromHash)
    }
  }, [])

  const tabs: ShowcaseTab[] = [
    {
      id: 'workspace',
      label: home.showcaseWorkspace,
      labelNum: hero.lRequest,
      title: hero.requestTitle,
      body: hero.requestBody,
      steps: [
        { label: home.work, state: 'done' },
        { label: home.stepReview, state: 'done' },
        { label: home.stepPackage, state: 'active' },
        { label: home.stepShare, state: 'todo' },
      ],
      outName: `${home.spreadsheet}.xlsx`,
      outMeta: home.workspaceOutMeta,
      rk: home.insideWorkspace,
      rtitle: caps.c2Title,
      checks: [caps.c2Chips, home.checkDeliverables],
      docs: 'user-guide/tasks/',
    },
    {
      id: 'automations',
      label: home.showcaseAutomations,
      labelNum: hero.lInputs,
      title: hero.automationInputsTitle,
      body: cases.briefBody,
      steps: [
        { label: hero.automationInputsTitle, state: 'done' },
        { label: hero.automationScheduleTitle, state: 'done' },
        { label: home.stepDraft, state: 'active' },
        { label: home.stepOwner, state: 'todo' },
      ],
      outName: cases.briefFile,
      outMeta: home.automationOutMeta,
      rk: caps.c3Tag,
      rtitle: home.automationPanelTitle,
      checks: [cases.briefInputs, home.automationCheckOwner],
      docs: 'user-guide/automations/create-and-manage/',
    },
    {
      id: 'knowledge',
      label: home.showcaseKnowledge,
      labelNum: hero.lQuestion,
      title: hero.knowledgeVerifyTitle,
      body: cases.knowledgeBody,
      steps: [
        { label: home.stepQuestion, state: 'done' },
        { label: home.stepRetrieve, state: 'done' },
        { label: home.stepVerify, state: 'active' },
      ],
      outName: home.knowledgeOutName,
      outMeta: home.knowledgeOutMeta,
      rk: caps.c4Tag,
      rtitle: home.knowledgePanelTitle,
      checks: [cases.knowledgeOutput, hero.knowledgeRequiresFull],
      docs: 'user-guide/knowledge-bases/',
    },
    {
      id: 'connections',
      label: home.showcaseConnections,
      labelNum: hero.lConnect,
      title: hero.connectionsAccessTitle,
      body: cases.systemsBody,
      steps: [
        { label: home.stepConnect, state: 'done' },
        { label: home.stepAccess, state: 'done' },
        { label: home.stepAnswer, state: 'active' },
      ],
      outName: home.connectionsOutName,
      outMeta: home.connectionsOutMeta,
      rk: caps.c5Tag,
      rtitle: home.connect,
      checks: [home.connectionsCheckOne, home.connectionsCheckTwo],
      docs: 'user-guide/mcp/connect-and-manage/',
    },
  ]

  const current = tabs.find((tab) => tab.id === active) ?? tabs[0]

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    setActive(tabs[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <section className="sec" id="workspace" aria-labelledby="workspace-title">
      <div className="wrap">
        <SectionHead
          id="workspace-title"
          eyebrow={sections.workspace}
          title={home.workspaceTitle}
          body={home.overviewBody}
        />
        <div className="tabs" role="tablist" aria-label={hero.panelLabel}>
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`workspace-tab-${tab.id}`}
              aria-selected={active === tab.id}
              aria-controls="workspace-panel"
              tabIndex={active === tab.id ? 0 : -1}
              className="tab"
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => moveTab(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div
          className="show-panel"
          id="workspace-panel"
          role="tabpanel"
          aria-labelledby={`workspace-tab-${active}`}
        >
          <div className="w-left">
            <div className="w-top">
              <span className="w-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="w-path">linksense / workspace</span>
              <span className="w-run">
                <i aria-hidden="true" />
                {hero.workerRunning}
              </span>
            </div>
            <span className="w-label">{current.labelNum}</span>
            <h3>{current.title}</h3>
            <p>{current.body}</p>
            <ul className="w-steps">
              {current.steps.map((step, index) => (
                <li data-state={step.state} key={step.label}>
                  <i>
                    {step.state === 'done' ? (
                      <Check size={11} strokeWidth={2.6} aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </i>
                  <span>{step.label}</span>
                </li>
              ))}
            </ul>
            <div className="w-out">
              <span className="ic" aria-hidden="true">
                <FileText size={16} />
              </span>
              <span>
                <b>{current.outName}</b>
                <small>{current.outMeta}</small>
              </span>
            </div>
          </div>
          <div className="w-right">
            <span className="eyebrow">{current.rk}</span>
            <h3>{current.rtitle}</h3>
            <ul className="w-checks">
              {current.checks.map((check) => (
                <li key={check}>
                  <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                  {check}
                </li>
              ))}
            </ul>
            <Link className="uc-link" href={docsPath(locale, current.docs)}>
              {caps.docsLink}
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function SkillsSection() {
  const { copy } = useMarketing()
  const { home, skills, cases, sections } = copy
  const steps = [
    {
      img: 'key-check-cream.webp',
      num: '01',
      title: skills.panelStep1,
      body: home.workBody,
    },
    {
      img: 'key-box-terracotta.webp',
      num: '02',
      title: skills.step2Title,
      body: skills.step2Body,
      chips: [skills.packageChecks, skills.packageTemplates],
    },
    {
      img: 'key-share-blue.webp',
      num: '03',
      title: skills.step3Title,
      body: skills.step3Body,
    },
  ]
  return (
    <section className="sec" id="skills" aria-labelledby="skills-title">
      <div className="wrap">
        <SectionHead
          id="skills-title"
          eyebrow={sections.skills}
          title={cases.handoff}
          body={cases.handoffBody}
        />
        <div className="skill-grid">
          <div className="skill-steps">
            {steps.map((step) => (
              <article className="step-card" key={step.num}>
                <img src={`${KEY}/${step.img}`} alt="" width="66" height="66" />
                <div>
                  <span className="num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  {step.chips && (
                    <div className="step-chips">
                      {step.chips.map((chip) => (
                        <span key={chip}>{chip}</span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
          <aside className="registry">
            <div className="reg-head">
              <span>{skills.registryLabel}</span>
              <b>{skills.sharedCount}</b>
            </div>
            <div className="reg-row">
              <img
                src={`${KEY}/key-grid-blue.webp`}
                alt=""
                width="54"
                height="54"
              />
              <div>
                <b>{skills.sampleOneName}</b>
                <small>{skills.sampleOneBody}</small>
              </div>
              <span className="reg-status reg-status--on">
                {skills.statusInstalled}
              </span>
            </div>
            <div className="reg-row">
              <img
                src={`${KEY}/key-search-navy.webp`}
                alt=""
                width="54"
                height="54"
              />
              <div>
                <b>{skills.sampleThreeName}</b>
                <small>{skills.sampleThreeBody}</small>
              </div>
              <span className="reg-status">{skills.statusShared}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

function SelfHostedSection() {
  const { copy } = useMarketing()
  const { hosting, runtime, sections } = copy
  const { code, status, copyCommand } = useInstallCopy()
  const [command, pipe] = INSTALL_COMMAND.split(' | ')
  const governance = [
    { img: 'key-cpu-blue.webp', title: hosting.model, body: hosting.modelBody },
    { img: 'key-lock-cream.webp', title: hosting.access, body: hosting.accessBody },
    {
      img: 'key-sliders-terracotta.webp',
      title: hosting.oversight,
      body: hosting.oversightBody,
    },
    {
      img: 'key-shield-navy.webp',
      title: hosting.boundaries,
      body: hosting.boundaryBody,
    },
  ]
  return (
    <section
      className="sec"
      id="self-hosted"
      aria-labelledby="self-hosted-title"
    >
      <div className="wrap">
        <SectionHead
          id="self-hosted-title"
          eyebrow={sections.hosting}
          title={`${hosting.titleOne} ${hosting.titleTwo}`}
          body={`${hosting.introOne} ${hosting.introTwo}`}
        />
        <div className="host-grid">
          <div>
            <div className="term-card">
              <div className="term-top">
                <Terminal size={13} aria-hidden="true" />
                {hosting.install}
                <CopyButton
                  hosting={hosting}
                  status={status}
                  onCopy={copyCommand}
                />
              </div>
              <div className="term-code">
                <span className="p">$</span>{' '}
                <code ref={code} dir="ltr" translate="no">
                  {command}
                  {pipe && (
                    <>
                      {' '}
                      <span className="p">|</span>{' '}
                      <span className="g">{pipe}</span>
                    </>
                  )}
                </code>
              </div>
              <ol className="term-steps">
                <li>
                  <i>1</i>
                  {runtime.termProfile}
                </li>
                <li>
                  <i>2</i>
                  {runtime.termChecks}
                </li>
                <li>
                  <i>3</i>
                  {runtime.termConfirm}
                </li>
              </ol>
              <div className="term-hint" role="status">
                {status === 'manual' ? hosting.manualCopy : hosting.installHint}
              </div>
            </div>
            <div className="profile-grid">
              <article className="profile">
                <span className="p-tag">Core</span>
                <h3>{hosting.core}</h3>
                <p>{hosting.coreBody}</p>
                <span className="p-meta">{hosting.linux}</span>
              </article>
              <article className="profile">
                <span className="p-tag">Full</span>
                <h3>{hosting.full}</h3>
                <p>{hosting.fullBody}</p>
                <span className="p-meta">{hosting.linux}</span>
              </article>
            </div>
          </div>
          <div className="gov-col">
            {governance.map((item) => (
              <div className="gov-item" key={item.title}>
                <img src={`${KEY}/${item.img}`} alt="" width="58" height="58" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const HEART_PATH =
  'm11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z'
const SPARK_COLORS = [
  '#ff3b4f',
  '#ff5d6c',
  '#ff7a8a',
  '#ff9d8a',
  '#5b8cff',
  '#a98cff',
  '#ffd1d6',
]

type Spark = {
  id: number
  tx: number
  ty: number
  rot: number
  size: number
  color: string
  dur: number
  delay: number
}

function OpenSourceSection() {
  const { copy } = useMarketing()
  const { oss, nav } = copy
  const [sparks, setSparks] = useState<Spark[]>([])
  const nextId = useRef(0)

  function burst() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fresh = Array.from({ length: 22 }, () => {
      const angle = Math.random() * Math.PI * 2
      const distance = 70 + Math.random() * 130
      return {
        id: nextId.current++,
        tx: Math.round(Math.cos(angle) * distance),
        ty: Math.round(Math.sin(angle) * distance),
        rot: Math.round((Math.random() - 0.5) * 140),
        size: Math.round(8 + Math.random() * 12),
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
        dur: Math.round(900 + Math.random() * 600),
        delay: Math.round(Math.random() * 90),
      }
    })
    setSparks((current) => [...current.slice(-44), ...fresh])
  }

  return (
    <>
      <div className="dots" aria-hidden="true" />
      <section className="oss" id="open-source" aria-labelledby="oss-title">
        <div className="wrap">
          <div className="oss-heart-wrap">
            <svg
              className="oss-heart"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              role="button"
              tabIndex={0}
              aria-label={`${oss.titleLead} ${oss.titleAccent}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={burst}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  burst()
                }
              }}
            >
              <path d={HEART_PATH} />
            </svg>
            {sparks.map((spark) => (
              <span
                key={spark.id}
                className="oss-spark"
                aria-hidden="true"
                style={
                  {
                    '--tx': `${spark.tx}px`,
                    '--ty': `${spark.ty}px`,
                    '--rot': `${spark.rot}deg`,
                    '--dur': `${spark.dur}ms`,
                    '--delay': `${spark.delay}ms`,
                    color: spark.color,
                    width: spark.size,
                    height: spark.size,
                  } as CSSProperties
                }
                onAnimationEnd={() =>
                  setSparks((current) =>
                    current.filter((item) => item.id !== spark.id),
                  )
                }
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={HEART_PATH} />
                </svg>
              </span>
            ))}
          </div>
          <h2 id="oss-title">
            {oss.titleLead} <span className="grad">{oss.titleAccent}</span>
          </h2>
          <p>{oss.body}</p>
          <div className="actions">
            <a className="btn-white" href={productLinks.github}>
              {nav.viewGithub}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="oss-meta">{oss.meta}</div>
        </div>
      </section>
    </>
  )
}

export function HomePage() {
  return (
    <>
      <HomeHero />
      <UseCasesSection />
      <WorkspaceSection />
      <SkillsSection />
      <SelfHostedSection />
      <OpenSourceSection />
    </>
  )
}
