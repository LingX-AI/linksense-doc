'use client'

import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  FileText,
  Server,
  UserCheck,
} from 'lucide-react'
import Link from 'next/link'
import { Fragment } from 'react'
import { getUseCases } from '@/content/marketing'
import { docsPath, productLinks } from '@/lib/marketing/site'
import { useMarketing } from '@/lib/marketing/use-marketing'
import { Artifact } from './artifacts'
import { InstallCommand } from './install-command'
import {
  GovernanceDetails,
  GovernanceDiagram,
  PageHero,
  SectionHead,
} from './visuals'

export function CasesPage() {
  const { copy } = useMarketing()
  const cases = copy.cases
  return (
    <>
      <PageHero
        eyebrow={copy.nav.cases}
        title={[cases.titleOne, cases.titleTwo]}
        intro={[cases.introOne, cases.introTwo]}
      >
        <a className="m-btn m-btn--accent" href={productLinks.demo}>
          {copy.nav.demo}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </PageHero>
      <section className="m-section" id="examples" aria-label={copy.nav.cases}>
        <div className="m-container">
          <p className="m-chip m-note">{cases.examplesNote}</p>
          {getUseCases(cases).map((example, index) => (
            <article className="m-workflow" id={example.id} key={example.id}>
              <div className="m-workflow-copy">
                <p className="m-eyebrow">
                  0{index + 1} / {example.audience}
                </p>
                <h2 className="m-h2">{example.title}</h2>
                <p className="m-workflow-body">{example.body}</p>
                <dl className="m-facts">
                  <div>
                    <dt>
                      <ClipboardList
                        size={16}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                      {cases.inputsLabel}
                    </dt>
                    <dd>{example.inputs}</dd>
                  </div>
                  <div>
                    <dt>
                      <FileText
                        size={16}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                      {cases.file}
                    </dt>
                    <dd>{example.output}</dd>
                  </div>
                  <div>
                    <dt>
                      <UserCheck
                        size={16}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                      {cases.reviewLabel}
                    </dt>
                    <dd>{example.review}</dd>
                  </div>
                </dl>
              </div>
              <div className="m-workflow-art">
                <Artifact id={example.id} copy={copy} />
              </div>
            </article>
          ))}
        </div>
      </section>
      <section
        className="m-section m-section--soft"
        id="capability-sharing"
        aria-labelledby="handoff-title"
      >
        <div className="m-container">
          <div className="m-handoff">
            <div>
              <h2 className="m-h2" id="handoff-title">
                {cases.handoff}
              </h2>
              <p className="m-lead m-handoff-lead">{cases.handoffBody}</p>
              <a className="m-btn m-btn--accent" href={productLinks.demo}>
                {copy.nav.demo}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="m-flow" aria-hidden="true">
              {cases.handoffFlow.split(' · ').map((step, index) => (
                <Fragment key={step}>
                  {index > 0 && (
                    <ArrowRight
                      className="m-flow-arrow"
                      size={15}
                      aria-hidden="true"
                    />
                  )}
                  <span className="m-flow-step">
                    <span className="m-index">0{index + 1}</span>
                    {step}
                  </span>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export function HostingPage() {
  const { copy, locale } = useMarketing()
  const hosting = copy.hosting
  const profiles = [
    {
      name: 'Core',
      title: hosting.core,
      body: hosting.coreBody,
      link: hosting.coreDocs,
      path: 'deploy/core/',
      accent: true,
    },
    {
      name: 'Full',
      title: hosting.full,
      body: hosting.fullBody,
      link: hosting.fullDocs,
      path: 'deploy/full/',
      accent: false,
    },
  ]
  return (
    <>
      <PageHero
        eyebrow={copy.nav.hosting}
        title={[hosting.titleOne, hosting.titleTwo]}
        intro={[hosting.introOne, hosting.introTwo]}
        aside={<InstallCommand hosting={hosting} />}
      >
        <a className="m-btn m-btn--accent" href="#profiles">
          {hosting.compare}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
        <a className="m-btn" href={productLinks.github}>
          {hosting.source}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </PageHero>
      <section
        className="m-section"
        id="profiles"
        aria-labelledby="profiles-title"
      >
        <div className="m-container">
          <SectionHead
            id="profiles-title"
            eyebrow={copy.sections.profiles}
            title={hosting.compare}
            body={hosting.compareBody}
          />
          <div className="m-profile-grid">
            {profiles.map((item) => (
              <article
                className="m-bento-card m-bento-card--large m-profile-card"
                key={item.name}
              >
                <div className="m-bento-top">
                  <span
                    className={`m-chip${item.accent ? 'm-chip--accent' : ''}`}
                  >
                    {item.name}
                  </span>
                  <Server
                    size={16}
                    aria-hidden="true"
                    className="m-profile-icon"
                  />
                </div>
                <h3 className="m-bento-title">{item.title}</h3>
                <p className="m-bento-body">{item.body}</p>
                <p className="m-profile-platform">
                  <Server size={14} aria-hidden="true" />
                  {hosting.linux}
                </p>
                <div className="m-bento-link">
                  <Link
                    className="m-arrow-link"
                    href={docsPath(locale, item.path)}
                  >
                    {item.link}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section
        className="m-section m-section--soft"
        id="governance"
        aria-labelledby="governance-title"
      >
        <div className="m-container">
          <SectionHead
            id="governance-title"
            eyebrow={copy.sections.governance}
            title={hosting.governance}
          />
          <div className="m-governance-grid">
            <GovernanceDiagram />
            <GovernanceDetails />
          </div>
        </div>
      </section>
      <section
        className="m-section"
        id="boundaries"
        aria-labelledby="boundaries-title"
      >
        <div className="m-container">
          <div className="m-boundary">
            <p className="m-eyebrow">{copy.sections.boundaries}</p>
            <h2 className="m-h2" id="boundaries-title">
              {hosting.boundaries}
            </h2>
            <p className="m-boundary-body">{hosting.boundaryBody}</p>
            <a className="m-arrow-link" href={productLinks.security}>
              {hosting.security}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
