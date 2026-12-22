'use client'

import { ClipboardCheck, KeyRound, Network } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useMarketing } from '@/lib/marketing/use-marketing'
import GradientWaves from './GradientWaves'

function useDarkArt() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const root = document.documentElement
    const sync = () => setDark(root.classList.contains('dark'))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => {
      observer.disconnect()
    }
  }, [])
  return dark
}
function HeroBackground() {
  const dark = useDarkArt()
  return (
    <div className="hero-bg" aria-hidden="true">
      <GradientWaves
        horizonColor={dark ? '#0f2350' : '#3b66f5'}
        waveColor={dark ? '#2f55c7' : '#a8c2ff'}
        crestColor={dark ? '#d9e5ff' : '#ffffff'}
        lightMode={!dark}
        speed={0.35}
        amplitude={2.4}
        height={7}
        tilt={62}
        zoom={1.05}
        relief={1}
        lightAngle={115}
        sheen={0.35}
        grain={0.16}
        quality="medium"
        intro={false}
        dpr={1.5}
      />
    </div>
  )
}

export function Hero({ kind, title, intro, beforeTitle, afterIntro, children }: {
  kind: 'home' | 'cases' | 'hosting'
  title: [string, string]
  intro: [string, string]
  beforeTitle?: ReactNode
  afterIntro?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className={`hero hero--${kind}`}>
      {kind === 'home' && <HeroBackground />}
      <div className="container hero-inner">
        <div className="hero-copy">
          {beforeTitle}
          <h1 className="h1 hero-title">
            <span className="hero-title-line">{title[0]}</span>
            <span className="hero-title-line text-accent">{title[1]}</span>
          </h1>
          <p className="lead hero-lead">{intro[0]} {intro[1]}</p>
          {afterIntro}
          <div className="hero-actions">{children}</div>
        </div>
      </div>
    </section>
  )
}

export function SectionHead({ id, title, body }: { id?: string; title: string | [string, string]; body: string }) {
  return (
    <div className="section-head">
      <h2 className="h2" id={id}>
        {typeof title === 'string' ? title : <>{title[0]}<br />{title[1]}</>}
      </h2>
      <p>{body}</p>
    </div>
  )
}

export function GovernanceDetails() {
  const { copy: { hosting } } = useMarketing()
  const controls = [
    { icon: Network, title: hosting.model, body: hosting.modelBody },
    { icon: KeyRound, title: hosting.access, body: hosting.accessBody },
    { icon: ClipboardCheck, title: hosting.oversight, body: hosting.oversightBody },
  ]
  return (
    <div className="governance-grid">
      <figure className="hosting-diagram">
        <img className="only-light" src="/media/hosting-diagram.webp" alt={hosting.deployment} width="1440" height="810" loading="lazy" decoding="async" />
        <img className="only-dark" src="/media/hosting-diagram-dark.webp" alt={hosting.deployment} width="1440" height="810" loading="lazy" decoding="async" />
      </figure>
      <dl className="governance-list">
        {controls.map(({ icon: Icon, title, body }) => (
          <div key={title}>
            <dt><Icon size={19} strokeWidth={1.6} aria-hidden="true" />{title}</dt>
            <dd>{body}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
