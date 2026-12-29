import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'

/**
 * Renders the tiny inline markup used by the draft content:
 * `**bold**` and `[label](href)`. Everything else is plain text.
 */
const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/

export function InlineText({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter((part) => part.length > 0)
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={index}>{part.slice(2, -2)}</strong>
        }
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
        if (link) {
          const [, label, href] = link
          if (href.startsWith('http')) {
            return (
              <a key={index} href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            )
          }
          if (href.startsWith('mailto:')) {
            return (
              <a key={index} href={href}>
                {label}
              </a>
            )
          }
          return (
            <Link key={index} href={href}>
              {label}
            </Link>
          )
        }
        return <Fragment key={index}>{part}</Fragment>
      })}
    </>
  )
}

export function plain(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replaceAll('**', '')
}

export type TitlePart = { t: string; a: boolean }

/** Renders a heading made of plain + accent parts (`<span class="brand">`). */
export function TitleParts({ parts }: { parts: TitlePart[] }): ReactNode {
  return (
    <>
      {parts.map((part, index) =>
        part.a ? (
          <span key={index} className="brand">
            {part.t}
          </span>
        ) : (
          <Fragment key={index}>{part.t}</Fragment>
        ),
      )}
    </>
  )
}