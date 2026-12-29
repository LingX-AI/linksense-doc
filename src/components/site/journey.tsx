'use client'

import { useState } from 'react'
import { ArrowRight, ChevronDown, ShieldCheck, UserRound } from 'lucide-react'
import { T } from './bilingual'
import { useLang } from './lang'
import { SiteLink } from './site-link'

type PhaseStep = { n: string; title: string; desc: string }
type Phase = {
  role: string
  icon: string
  title: string
  sub: string
  steps: PhaseStep[]
}
type StepDetail = {
  heading: string
  lead: string
  items: { n: string; text: string }[]
  art?: {
    label: string
    title: string
    sub: string
    desc: string
    rows: { k: string; v: string }[]
  }
  visual?: { label: string; image: string; alt: string }
}
type JourneyCopy = {
  more: { label: string; href: string }
  phases: Phase[]
  details: StepDetail[]
}

/**
 * 「落地路径」: 9 steps across two phases (admin 01–05, member 06–09).
 * The same step state drives the desktop rail and the compact mobile select.
 */
export function Journey({ zh, en }: { zh: JourneyCopy; en: JourneyCopy }) {
  const { lang } = useLang()
  const [step, setStep] = useState(0)
  const zhPhases = zh.phases
  const enPhases = en.phases
  const zhDetails = zh.details
  const enDetails = en.details

  return (
    <>
      <div className="ls-journey">
        <div className="ls-journey-left">
          {zhPhases.map((phase, phaseIndex) => {
            const enPhase = enPhases[phaseIndex]
            const Icon = phase.icon === 'admin' ? ShieldCheck : UserRound
            return (
              <div className="ls-jphase" key={phaseIndex}>
                <div className="ls-jphase-head">
                  <span className="ls-jrole">
                    <Icon aria-hidden="true" />
                    <T zh={phase.role} en={enPhase.role} />
                  </span>
                  <b>
                    <T zh={phase.title} en={enPhase.title} />
                  </b>
                  <small>
                    <T zh={phase.sub} en={enPhase.sub} />
                  </small>
                </div>
                <div className="ls-jrail">
                  {phase.steps.map((item, itemIndex) => {
                    const index = Number(item.n) - 1
                    const enItem = enPhase.steps[itemIndex]
                    return (
                      <button
                        key={index}
                        type="button"
                        className="ls-jstep"
                        data-active={index === step}
                        aria-pressed={index === step}
                        aria-controls="journey-current"
                        onClick={() => setStep(index)}
                      >
                        <span className="jn">{item.n}</span>
                        <span className="jb">
                          <b>
                            <T zh={item.title} en={enItem.title} />
                          </b>
                          <small>
                            <T zh={item.desc} en={enItem.desc} />
                          </small>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <div className="ls-journey-picker">
          <label htmlFor="journey-step">
            <T zh="选择落地步骤" en="Choose a rollout step" />
          </label>
          <div>
            <select
              id="journey-step"
              aria-controls="journey-current"
              value={step}
              onChange={(event) => setStep(Number(event.target.value))}
            >
              {(lang === 'en' ? enPhases : zhPhases).map((phase) => (
                <optgroup key={phase.icon} label={phase.role}>
                  {phase.steps.map((item) => (
                    <option key={item.n} value={Number(item.n) - 1}>
                      {item.n} · {item.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </div>
        </div>

        <div className="ls-journey-right" id="journey-current">
          {zhDetails.map((detail, index) => {
            if (index !== step) return null
            const enDetail = enDetails[index]
            return (
              <div key={index} className="ls-jpanel">
                <div className="ls-jcopy">
                  <h3>
                    <T zh={detail.heading} en={enDetail.heading} />
                  </h3>
                  <p className="ls-jlead">
                    <T zh={detail.lead} en={enDetail.lead} />
                  </p>
                  <div className="ls-jsteps">
                    {detail.items.map((item, itemIndex) => (
                      <div key={itemIndex}>
                        <span>{item.n}</span>
                        <p>
                          <T
                            zh={item.text}
                            en={enDetail.items[itemIndex]?.text ?? item.text}
                          />
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {detail.art && enDetail.art ? (
                  <div className="ls-shot ls-j-art">
                    <div className="ls-shot-bar">
                      <span className="ls-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span>
                        <T zh={detail.art.label} en={enDetail.art.label} />
                      </span>
                    </div>
                    <div className="ls-art-body">
                      <div className="ls-art-head">
                        <b>
                          <T zh={detail.art.title} en={enDetail.art.title} />
                        </b>
                        <small>
                          <T zh={detail.art.sub} en={enDetail.art.sub} />
                        </small>
                      </div>
                      <p className="ls-art-desc">
                        <T zh={detail.art.desc} en={enDetail.art.desc} />
                      </p>
                      <div className="ls-art-rows">
                        {detail.art.rows.map((row, rowIndex) => (
                          <div key={rowIndex}>
                            <span>
                              <T
                                zh={row.k}
                                en={enDetail.art?.rows[rowIndex]?.k ?? row.k}
                              />
                            </span>
                            <b>
                              <T
                                zh={row.v}
                                en={enDetail.art?.rows[rowIndex]?.v ?? row.v}
                              />
                            </b>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {detail.visual && enDetail.visual ? (
                  <div className="ls-shot ls-j-visual">
                    <div className="ls-shot-bar">
                      <span className="ls-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span>
                        <T
                          zh={detail.visual.label}
                          en={enDetail.visual.label}
                        />
                      </span>
                    </div>
                    <div className="ls-visual-body">
                      <img
                        src={detail.visual.image}
                        alt={
                          lang === 'en'
                            ? enDetail.visual.alt
                            : detail.visual.alt
                        }
                        loading="lazy"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      <div className="ls-jmore">
        <SiteLink className="ls-link" zh={zh.more.href} en={en.more.href}>
          <T zh={zh.more.label} en={en.more.label} />
          <ArrowRight aria-hidden="true" />
        </SiteLink>
      </div>
    </>
  )
}
