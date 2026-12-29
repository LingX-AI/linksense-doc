'use client'

import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { T } from './bilingual'
import { useLang } from './lang'

type TocItem = {
  id: string
  n: string
  title: string
  titleEn: string
  count: number
}

/**
 * `toc` follows the active group on desktop. `index` is a mobile disclosure.
 */
export function FeatureToc({
  toc,
  label,
  variant,
}: {
  toc: TocItem[]
  label: { zh: string; en: string }
  variant: 'toc' | 'index'
}) {
  const { lang } = useLang()
  const cap = label[lang]
  const [active, setActive] = useState(toc[0].id)

  useEffect(() => {
    if (variant !== 'toc') return
    const sections = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (sections.length === 0) return

    let frame = 0
    function update() {
      frame = 0
      const current = sections.findLast(
        (section) => section.getBoundingClientRect().top <= 100,
      )
      setActive(current?.id ?? sections[0].id)
    }
    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.cancelAnimationFrame(frame)
    }
  }, [toc, variant, lang])

  if (variant === 'index') {
    return (
      <details className="ls-feat-index">
        <summary>
          <T zh="跳到功能分组" en="Jump to a feature group" />
          <ChevronDown aria-hidden="true" />
        </summary>
        <nav className="ls-index" aria-label={cap}>
          {toc.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => {
                const disclosure = event.currentTarget.closest('details')
                if (disclosure) disclosure.open = false
              }}
            >
              <b aria-hidden="true">{item.n}</b>
              <span>
                <T zh={item.title} en={item.titleEn} />
              </span>
            </a>
          ))}
        </nav>
      </details>
    )
  }

  return (
    <>
      <div className="ls-toc-cap">{cap}</div>
      <nav className="ls-toc-list" aria-label={cap}>
        {toc.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            data-active={active === item.id}
            aria-current={active === item.id ? 'location' : undefined}
          >
            <span className="gn">{item.n}</span>
            <span className="gt">
              <T zh={item.title} en={item.titleEn} />
            </span>
            <span className="cnt" aria-hidden="true">
              {item.count}
            </span>
          </a>
        ))}
      </nav>
    </>
  )
}
