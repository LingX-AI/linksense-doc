import type { ReactNode } from 'react'
import { SiteLink } from './site-link'

export type CtaAction = {
  label: ReactNode
  href: string
  hrefEn?: string
  primary: boolean
}

/** Bottom-of-page call to action (features / cases). */
export function CtaSection({
  title,
  body,
  actions,
}: {
  title: ReactNode
  body: ReactNode
  actions: CtaAction[]
}) {
  return (
    <section className="ls-cta">
      <div className="ls-container">
        <h2 className="ls-h2">{title}</h2>
        <p className="ls-lead">{body}</p>
        <div className="ls-actions">
          {actions.map((action, index) => (
            <SiteLink
              key={index}
              zh={action.href}
              en={action.hrefEn ?? action.href}
              className={
                action.primary
                  ? 'ls-btn ls-btn-sm ls-btn-pri'
                  : 'ls-btn ls-btn-sm ls-btn-sec'
              }
            >
              {action.label}
            </SiteLink>
          ))}
        </div>
      </div>
    </section>
  )
}
