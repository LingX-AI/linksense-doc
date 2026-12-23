'use client'

import {
  ArrowRight,
  BookOpen,
  Boxes,
  CalendarClock,
  CircleHelp,
  Cpu,
  FileText,
  Files,
  FolderInput,
  KeyRound,
  Layers,
  MessageSquareText,
  MessagesSquare,
  Plug,
  RefreshCw,
  Search,
  Server,
  Share2,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react'
import type { KeyboardEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Fragment, useRef, useState } from 'react'
import { useMarketing } from '@/lib/marketing/use-marketing'
import { CopyButton, INSTALL_COMMAND, useInstallCopy } from './install-command'
import { SiteLink } from './site-shell'
import { Join, SectionHead } from './visuals'

type TabId = 'workspace' | 'automations' | 'knowledge' | 'connections'
type JoinKind = 'line' | 'fan-out' | 'fan-in'

type NodeSpec = {
  icon: LucideIcon
  title: string
  body?: string
  answer?: string
  chips?: string[]
  hot?: boolean
}

type TabSpec = {
  id: TabId
  label: string
  layers: Array<{ label: string; nodes: NodeSpec[] }>
  joins: JoinKind[]
  trace: string
  footnote?: string
}

export function WorkspacePanel() {
  const { copy } = useMarketing()
  const { home, hero, cases } = copy
  const [active, setActive] = useState<TabId>('workspace')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const tabs: TabSpec[] = [
    {
      id: 'workspace',
      label: home.showcaseWorkspace,
      layers: [
        {
          label: hero.lRequest,
          nodes: [
            {
              icon: MessageSquareText,
              title: hero.requestTitle,
              body: hero.requestBody,
              hot: true,
            },
          ],
        },
        {
          label: hero.lWorkspace,
          nodes: [
            { icon: Sparkles, title: home.work, body: home.workBody },
            { icon: Files, title: home.files, body: home.filesBody },
          ],
        },
        {
          label: hero.lReuse,
          nodes: [{ icon: Share2, title: home.share, body: home.shareBody }],
        },
      ],
      joins: ['fan-out', 'fan-in'],
      trace: hero.workspaceTrace,
    },
    {
      id: 'automations',
      label: home.showcaseAutomations,
      layers: [
        {
          label: hero.lInputs,
          nodes: [
            {
              icon: FolderInput,
              title: hero.automationInputsTitle,
              body: cases.briefInputs,
              hot: true,
            },
          ],
        },
        {
          label: hero.lSchedule,
          nodes: [
            {
              icon: CalendarClock,
              title: hero.automationScheduleTitle,
              body: cases.briefBody,
            },
          ],
        },
        {
          label: hero.lOutput,
          nodes: [
            {
              icon: FileText,
              title: cases.briefFile,
              chips: [
                cases.briefPointOne,
                cases.briefPointTwo,
                cases.briefPointThree,
              ],
            },
          ],
        },
      ],
      joins: ['line', 'line'],
      trace: hero.automationTrace,
    },
    {
      id: 'knowledge',
      label: home.showcaseKnowledge,
      layers: [
        {
          label: hero.lQuestion,
          nodes: [{ icon: CircleHelp, title: cases.question, hot: true }],
        },
        {
          label: hero.lRetrieve,
          nodes: [
            { icon: Search, title: cases.knowledge, body: cases.knowledgeBody },
          ],
        },
        {
          label: hero.lVerify,
          nodes: [
            {
              icon: BookOpen,
              title: hero.knowledgeVerifyTitle,
              body: cases.knowledgeOutput,
              chips: [cases.reference],
            },
          ],
        },
      ],
      joins: ['line', 'line'],
      trace: hero.knowledgeTrace,
      footnote: hero.knowledgeRequiresFull,
    },
    {
      id: 'connections',
      label: home.showcaseConnections,
      layers: [
        {
          label: hero.lConnect,
          nodes: [
            {
              icon: Plug,
              title: home.connect,
              body: home.connectBody,
              hot: true,
            },
          ],
        },
        {
          label: hero.lAccess,
          nodes: [
            {
              icon: KeyRound,
              title: hero.connectionsAccessTitle,
              body: cases.systemsBody,
            },
          ],
        },
        {
          label: hero.lAnswer,
          nodes: [
            {
              icon: MessagesSquare,
              title: cases.systemsQuestion,
              answer: cases.systemsAnswer,
              chips: [cases.systemsSource],
            },
          ],
        },
      ],
      joins: ['line', 'line'],
      trace: hero.connectionsTrace,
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
    <div className="m-panel m-workspace-panel">
      <div className="m-panel-top">
        <span className="m-panel-label">
          <span className="m-dot" aria-hidden="true" />
          {hero.panelLabel}
        </span>
        <div className="m-tabs" role="tablist" aria-label={hero.panelLabel}>
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`hero-tab-${tab.id}`}
              aria-selected={active === tab.id}
              aria-controls="hero-panel"
              tabIndex={active === tab.id ? 0 : -1}
              className="m-tab"
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => moveTab(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div
        className="m-panel-body"
        id="hero-panel"
        role="tabpanel"
        aria-labelledby={`hero-tab-${active}`}
      >
        {current.layers.map((layer, layerIndex) => (
          <Fragment key={layer.label}>
            {layerIndex > 0 && (
              <Join kind={current.joins[layerIndex - 1] ?? 'line'} />
            )}
            <div className="m-layer">
              <p className="m-layer-label">{layer.label}</p>
              <div className="m-nodes" data-count={layer.nodes.length}>
                {layer.nodes.map((node) => {
                  const Icon = node.icon
                  return (
                    <div
                      className={`m-node${node.hot ? 'm-node--hot' : ''}`}
                      key={node.title}
                    >
                      <div className="m-node-head">
                        <Icon size={15} aria-hidden="true" />
                        <span>{node.title}</span>
                      </div>
                      {node.body && <p className="m-node-body">{node.body}</p>}
                      {node.answer && (
                        <p className="m-node-answer">{node.answer}</p>
                      )}
                      {node.chips && (
                        <div className="m-node-chips">
                          {node.chips.map((chip) => (
                            <span className="m-chip" key={chip}>
                              {chip}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </Fragment>
        ))}
        {current.footnote && <p className="m-panel-note">{current.footnote}</p>}
      </div>
      <div className="m-panel-foot">
        <span className="m-panel-foot-prompt" aria-hidden="true" translate="no">
          {'>'} {hero.traceLabel} ›
        </span>
        <span className="m-panel-foot-trace">{current.trace}</span>
        <span className="m-panel-foot-note">{home.source}</span>
      </div>
    </div>
  )
}

export function SkillsSection() {
  const { copy } = useMarketing()
  const { home, skills, cases, sections } = copy
  const [active, setActive] = useState(0)
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([])

  const steps = [
    { title: home.work, body: home.workBody },
    { title: skills.step2Title, body: skills.step2Body },
    { title: skills.step3Title, body: cases.handoffBody },
  ]

  const registry = [
    {
      name: skills.sampleOneName,
      body: skills.sampleOneBody,
      status: skills.statusInstalled,
      lit: active >= 1,
    },
    {
      name: cases.briefFile,
      body: cases.briefOutput,
      status: skills.statusInstalled,
      lit: false,
    },
    {
      name: skills.sampleThreeName,
      body: skills.sampleThreeBody,
      status: skills.statusShared,
      lit: false,
    },
  ]

  const panels = [
    {
      label: skills.panelStep1,
      content: (
        <>
          <p className="m-detail-lead">{home.exampleInput}</p>
          <ul className="m-detail-list">
            <li>
              <FileText size={15} aria-hidden="true" />
              <span>{home.spreadsheet}</span>
            </li>
            <li>
              <FileText size={15} aria-hidden="true" />
              <span>{home.report}</span>
            </li>
          </ul>
          <div className="m-detail-note">
            <span className="m-chip">{cases.reviewLabel}</span>
            <span>{cases.procurementReview}</span>
          </div>
        </>
      ),
    },
    {
      label: skills.panelStep2,
      content: (
        <>
          <div className="m-skill-item" data-active="true">
            <div className="m-skill-head">
              <span className="m-skill-name">
                <Layers size={14} aria-hidden="true" />
                {skills.sampleOneName}
              </span>
            </div>
            <p className="m-skill-body">{skills.sampleOneBody}</p>
          </div>
          <div className="m-detail-chips">
            <span className="m-chip m-chip--accent">
              {skills.packageChecks}
            </span>
            <span className="m-chip m-chip--accent">
              {skills.packageTemplates}
            </span>
          </div>
          <p className="m-detail-note">
            <RefreshCw size={14} aria-hidden="true" />
            <span>{skills.freshInputs}</span>
          </p>
        </>
      ),
    },
    {
      label: skills.panelStep3,
      content: (
        <>
          <div className="m-detail-rows">
            <div className="m-detail-row">
              <span className="m-detail-label">{skills.sharedWith}</span>
              <span className="m-chip m-chip--accent">{cases.teams}</span>
            </div>
            <div className="m-detail-row">
              <KeyRound size={14} aria-hidden="true" />
              <span>{skills.noCredentials}</span>
            </div>
          </div>
          <SiteLink
            page="cases"
            hash="capability-sharing"
            className="m-arrow-link"
          >
            {home.workflowLink}
            <ArrowRight size={14} aria-hidden="true" />
          </SiteLink>
        </>
      ),
    },
  ]

  function moveStep(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = (index + 1) % steps.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (index - 1 + steps.length) % steps.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = steps.length - 1
    else return
    event.preventDefault()
    setActive(next)
    stepRefs.current[next]?.focus()
  }

  return (
    <section
      className="m-section m-section--soft"
      id="skills"
      aria-labelledby="skills-title"
    >
      <div className="m-container">
        <SectionHead
          id="skills-title"
          eyebrow={sections.skills}
          title={home.teamTitle}
          body={home.teamBody}
        />
        <div className="m-steps" role="tablist" aria-label={sections.skills}>
          {steps.map((step, index) => (
            <button
              key={step.title}
              ref={(node) => {
                stepRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`skills-step-${index}`}
              aria-selected={active === index}
              aria-controls="skills-panel"
              tabIndex={active === index ? 0 : -1}
              className="m-step"
              onClick={() => setActive(index)}
              onKeyDown={(event) => moveStep(event, index)}
            >
              <span className="m-step-top">
                <span className="m-step-num">0{index + 1}</span>
                <ArrowRight
                  className="m-step-arrow"
                  size={16}
                  aria-hidden="true"
                />
              </span>
              <span className="m-step-title">{step.title}</span>
              <span className="m-step-body">{step.body}</span>
            </button>
          ))}
        </div>
        <div
          className="m-panel m-skills-panel"
          id="skills-panel"
          role="tabpanel"
          aria-labelledby={`skills-step-${active}`}
        >
          <div className="m-panel-top">
            <span className="m-panel-label">
              <span className="m-dot" aria-hidden="true" />
              Plugin Center · Skills
            </span>
            <span className="m-chip">{home.source}</span>
          </div>
          <div className="m-skills-grid">
            <div className="m-skills-registry">
              <p className="m-micro">{skills.registryLabel}</p>
              {registry.map((item) => (
                <div
                  className="m-skill-item"
                  key={item.name}
                  data-active={item.lit ? 'true' : undefined}
                >
                  <div className="m-skill-head">
                    <span className="m-skill-name">
                      <Layers size={14} aria-hidden="true" />
                      {item.name}
                    </span>
                    <span className="m-chip">{item.status}</span>
                  </div>
                  <p className="m-skill-body">{item.body}</p>
                </div>
              ))}
            </div>
            <div className="m-skills-detail">
              <p className="m-micro">{panels[active].label}</p>
              {panels[active].content}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function RuntimeSection() {
  const { copy } = useMarketing()
  const { home, hosting, runtime, sections } = copy
  const [profile, setProfile] = useState<'core' | 'full'>('core')
  const { code, status, copyCommand } = useInstallCopy()
  const profileRefs = useRef<Array<HTMLButtonElement | null>>([])
  const profiles = ['core', 'full'] as const

  function moveProfile(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = (index + 1) % profiles.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (index - 1 + profiles.length) % profiles.length
    else return
    event.preventDefault()
    setProfile(profiles[next])
    profileRefs.current[next]?.focus()
  }

  return (
    <section
      className="m-section"
      id="self-hosted"
      aria-labelledby="runtime-title"
    >
      <div className="m-container">
        <SectionHead
          id="runtime-title"
          eyebrow={sections.hosting}
          title={home.ownership}
          body={home.ownershipBody}
        />
        <div className="m-runtime-grid">
          <div className="m-rail">
            <div className="m-card">
              <p className="m-card-kicker">
                <Boxes size={15} aria-hidden="true" />
                {runtime.profilesTitle}
              </p>
              <div className="m-profile-row">
                <span className="m-chip m-chip--accent">Core</span>
                <div>
                  <p className="m-row-title">{hosting.core}</p>
                  <p className="m-row-body">{hosting.coreBody}</p>
                </div>
              </div>
              <div className="m-profile-row">
                <span className="m-chip">Full</span>
                <div>
                  <p className="m-row-title">{hosting.full}</p>
                  <p className="m-row-body">{hosting.fullBody}</p>
                </div>
              </div>
              <SiteLink page="hosting" className="m-arrow-link">
                {home.hostingLink}
                <ArrowRight size={14} aria-hidden="true" />
              </SiteLink>
            </div>
            <div className="m-card">
              <p className="m-card-kicker">
                <Server size={15} aria-hidden="true" />
                {runtime.runtimeTitle}
              </p>
              <ul className="m-runtime-list">
                <li>
                  <Terminal size={15} aria-hidden="true" />
                  <span>{hosting.linux}</span>
                </li>
                <li>
                  <Cpu size={15} aria-hidden="true" />
                  <div>
                    <strong>{hosting.model}</strong>
                    <span>{hosting.modelBody}</span>
                  </div>
                </li>
                <li>
                  <ShieldCheck size={15} aria-hidden="true" />
                  <div>
                    <strong>{hosting.workers}</strong>
                    <span>{runtime.workersBody}</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className="m-terminal">
            <div className="m-terminal-top">
              <span className="m-terminal-title">
                <Terminal size={14} aria-hidden="true" />
                install.sh
              </span>
              <div
                className="m-terminal-tabs"
                role="tablist"
                aria-label={runtime.profilesTitle}
              >
                {profiles.map((item, index) => (
                  <button
                    key={item}
                    ref={(node) => {
                      profileRefs.current[index] = node
                    }}
                    type="button"
                    role="tab"
                    id={`profile-tab-${item}`}
                    aria-selected={profile === item}
                    aria-controls="profile-panel"
                    tabIndex={profile === item ? 0 : -1}
                    className="m-tab"
                    onClick={() => setProfile(item)}
                    onKeyDown={(event) => moveProfile(event, index)}
                  >
                    {item === 'core' ? 'Core' : 'Full'}
                  </button>
                ))}
              </div>
              <CopyButton
                hosting={hosting}
                status={status}
                onCopy={copyCommand}
              />
            </div>
            <div
              className="m-terminal-body"
              id="profile-panel"
              role="tabpanel"
              aria-labelledby={`profile-tab-${profile}`}
            >
              <p className="m-term-line">
                <span className="m-prompt" aria-hidden="true">
                  $
                </span>
                <code
                  ref={code}
                  dir="ltr"
                  translate="no"
                  className="m-install-code"
                >
                  {INSTALL_COMMAND}
                </code>
              </p>
              <p className="m-term-line">
                <span className="m-term-q" aria-hidden="true">
                  ?
                </span>
                <span className="m-term-note">{runtime.termProfile}</span>
                <span className="m-term-value">
                  {profile === 'core' ? 'Core' : 'Full'} —{' '}
                  {profile === 'core' ? hosting.core : hosting.full}
                </span>
              </p>
              <p className="m-term-line">
                <span className="m-term-ok" aria-hidden="true">
                  ✓
                </span>
                <span>{runtime.termChecks}</span>
              </p>
              <p className="m-term-line">
                <span className="m-term-ok" aria-hidden="true">
                  ✓
                </span>
                <span>{runtime.termConfirm}</span>
              </p>
              {status === 'manual' && (
                <p className="m-copy-note" role="status">
                  {hosting.manualCopy}
                </p>
              )}
            </div>
            <div className="m-terminal-foot">
              <span className="m-term-status">
                <span className="m-dot m-dot--ok" aria-hidden="true" />
                {hosting.workers}
              </span>
              <span>{hosting.linux}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
