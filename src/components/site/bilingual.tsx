import type { ReactNode } from 'react'
import { InlineText, TitleParts, type TitlePart } from './inline-text'

/**
 * Bilingual pair. Both languages stay in the DOM; CSS shows one of them
 * based on `html[data-lang]`, so no hydration mismatch and no text flash.
 */
export function T({ zh, en }: { zh: ReactNode; en: ReactNode }) {
  return (
    <>
      <span className="t-zh" lang="zh-CN">
        {zh}
      </span>
      <span className="t-en" lang="en">
        {en}
      </span>
    </>
  )
}

/** Bilingual inline-markup text (`**bold**`, `[label](href)`). */
export function Ti({ zh, en }: { zh: string; en: string }) {
  return <T zh={<InlineText text={zh} />} en={<InlineText text={en} />} />
}

/** Bilingual heading with accent parts. */
export function Tt({ zh, en }: { zh: TitlePart[]; en: TitlePart[] }) {
  return <T zh={<TitleParts parts={zh} />} en={<TitleParts parts={en} />} />
}

export function BiLabel({
  zh,
  en,
  dark = false,
}: {
  zh: string
  en: string
  dark?: boolean
}) {
  return (
    <div className={dark ? 'ls-label ls-label-dark' : 'ls-label'}>
      <b>
        <T zh={zh} en={en} />
      </b>
    </div>
  )
}
