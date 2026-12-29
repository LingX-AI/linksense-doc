import { ArrowRight } from 'lucide-react'
import { casesZh, type CaseDemoId, type HomeCopy } from '@/content/site'
import { T } from './bilingual'
import { CaseThumbnail } from './case-thumbnail'
import { SiteLink } from './site-link'

export type StoryCardData = HomeCopy['cases']['cards'][number]
export type InviteData = HomeCopy['cases']['invite']

function anchorId(href: string) {
  return href.split('#')[1] ?? ''
}

/**
 * `local` turns `/cases/#case-01` into a same-page `#case-01`.
 */
export function StoryCard({
  zh,
  en,
  local = false,
}: {
  zh: StoryCardData
  en: StoryCardData
  local?: boolean
}) {
  const id = anchorId(zh.href)
  const demoId = Object.hasOwn(casesZh.demos, id) ? (id as CaseDemoId) : undefined
  return (
    <SiteLink
      className="ls-story"
      zh={local ? `#${id}` : zh.href}
      en={local ? `#${anchorId(en.href)}` : en.href}
    >
      <div className="ls-story-media">
        {demoId && !local ? (
          <CaseThumbnail caseId={demoId} />
        ) : (
          <img
            src={`/site/cases/${id}.svg`}
            alt=""
            width={400}
            height={240}
            loading="lazy"
          />
        )}
      </div>
      <div className="ls-story-body">
        <span className="ls-story-kicker">
          <T zh={zh.sector} en={en.sector} />
        </span>
        <h3>
          <T zh={zh.title} en={en.title} />
        </h3>
        <p>
          <T zh={zh.summary} en={en.summary} />
        </p>
      </div>
      <div className="ls-story-cta">
        <T zh={zh.more} en={en.more} />
        <ArrowRight aria-hidden="true" />
      </div>
    </SiteLink>
  )
}

export function InviteCard({ zh, en }: { zh: InviteData; en: InviteData }) {
  return (
    <div className="ls-story-invite">
      <div>
        <h3>
          <T zh={zh.title} en={en.title} />
        </h3>
        <p>
          <T zh={zh.body} en={en.body} />
        </p>
      </div>
      <SiteLink className="ls-link" zh={zh.cta.href} en={en.cta.href}>
        <T zh={zh.cta.label} en={en.cta.label} />
        <ArrowRight aria-hidden="true" />
      </SiteLink>
    </div>
  )
}
