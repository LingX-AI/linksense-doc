'use client'

import {
  Bot,
  Boxes,
  ClipboardCheck,
  Database,
  Globe,
  KeyRound,
  Monitor,
  Network,
  Server,
  Workflow,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useMarketing } from '@/lib/marketing/use-marketing'

export function Join({ kind }: { kind: 'line' | 'fan-out' | 'fan-in' }) {
  const path =
    kind === 'fan-out'
      ? 'M50 0 V10 H25 V24 M50 10 H75 V24'
      : kind === 'fan-in'
        ? 'M25 0 V12 H75 M50 12 V24'
        : 'M50 0 V24'
  return (
    <div className="m-join" aria-hidden="true" data-kind={kind}>
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" focusable="false">
        <path d={path} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

export function SectionHead({
  id,
  eyebrow,
  title,
  body,
}: {
  id?: string
  eyebrow: string
  title: string | [string, string]
  body?: string
}) {
  return (
    <header className="m-section-head">
      <div>
        <p className="m-eyebrow">{eyebrow}</p>
        <h2 className="m-h2" id={id}>
          {typeof title === 'string' ? (
            title
          ) : (
            <>
              {title[0]} <em>{title[1]}</em>
            </>
          )}
        </h2>
      </div>
      {body && <p className="m-section-body">{body}</p>}
    </header>
  )
}

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
}: {
  eyebrow: string
  title: [string, string]
  intro: [string, string]
  children?: ReactNode
  aside?: ReactNode
}) {
  return (
    <section className="m-page-hero">
      <div
        className={`m-container m-page-hero-grid${aside ? ' m-page-hero-grid--aside' : ''}`}
      >
        <div className="m-page-hero-copy">
          <p className="m-pill">
            <span className="m-dot" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="m-hero-title m-page-title">
            <span className="m-hero-line">
              {title[0]} <em>{title[1]}</em>
            </span>
          </h1>
          <p className="m-lead">
            {intro[0]} {intro[1]}
          </p>
          {children && <div className="m-hero-actions">{children}</div>}
        </div>
        {aside && <div className="m-page-hero-aside">{aside}</div>}
      </div>
    </section>
  )
}

export function GovernanceDiagram() {
  const { copy } = useMarketing()
  const g = copy.governance
  return (
    <div className="m-panel m-diagram">
      <div className="m-panel-top">
        <span className="m-panel-label">
          <span className="m-dot" aria-hidden="true" />
          {g.diagram}
        </span>
        <span className="m-chip">{copy.hosting.deployment}</span>
      </div>
      <div className="m-panel-body">
        <div className="m-layer">
          <p className="m-layer-label">{g.entry}</p>
          <div className="m-nodes" data-count="2">
            <div className="m-node m-node--hot">
              <div className="m-node-head">
                <Globe size={15} aria-hidden="true" />
                {g.browser}
              </div>
            </div>
            <div className="m-node">
              <div className="m-node-head">
                <Network size={15} aria-hidden="true" />
                {g.gateway}
              </div>
            </div>
          </div>
        </div>
        <Join kind="line" />
        <div className="m-layer">
          <p className="m-layer-label">{g.control}</p>
          <div className="m-nodes" data-count="3">
            <div className="m-node">
              <div className="m-node-head">
                <Monitor size={15} aria-hidden="true" />
                {g.web}
              </div>
            </div>
            <div className="m-node">
              <div className="m-node-head">
                <Server size={15} aria-hidden="true" />
                {g.api}
              </div>
            </div>
            <div className="m-node">
              <div className="m-node-head">
                <Database size={15} aria-hidden="true" />
                {g.storage}
              </div>
            </div>
          </div>
        </div>
        <Join kind="line" />
        <div className="m-layer">
          <p className="m-layer-label">{g.execution}</p>
          <div className="m-nodes" data-count="3">
            <div className="m-node">
              <div className="m-node-head">
                <Workflow size={15} aria-hidden="true" />
                {g.runner}
              </div>
            </div>
            <div className="m-node">
              <div className="m-node-head">
                <Boxes size={15} aria-hidden="true" />
                {copy.hosting.workers}
              </div>
            </div>
            <div className="m-node">
              <div className="m-node-head">
                <Bot size={15} aria-hidden="true" />
                Codex app-server
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="m-panel-foot">
        <span className="m-panel-foot-dot" aria-hidden="true" />
        <span>{g.note}</span>
      </div>
    </div>
  )
}

export function GovernanceDetails() {
  const {
    copy: { hosting },
  } = useMarketing()
  const controls = [
    { icon: Network, title: hosting.model, body: hosting.modelBody },
    { icon: KeyRound, title: hosting.access, body: hosting.accessBody },
    {
      icon: ClipboardCheck,
      title: hosting.oversight,
      body: hosting.oversightBody,
    },
  ]
  return (
    <dl className="m-governance-list">
      {controls.map(({ icon: Icon, title, body }) => (
        <div key={title} className="m-governance-item">
          <dt>
            <span className="m-governance-icon">
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
            </span>
            {title}
          </dt>
          <dd>{body}</dd>
        </div>
      ))}
    </dl>
  )
}
