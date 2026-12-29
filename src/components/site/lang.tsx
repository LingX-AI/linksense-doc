'use client'

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { SiteLang, PageMeta } from '@/content/site'

type LangContextValue = {
  lang: SiteLang
  setLang: (lang: SiteLang) => void
}

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
})

const STORAGE_KEY = 'ls-lang'

/**
 * Drives the CSS-based bilingual switch (`html[data-lang="en"] .t-en`).
 * The boot script in SiteRoot sets `data-lang` before first paint, so text
 * never flashes; this provider only syncs the switcher UI, `<html lang>`,
 * document title/description and remembers the choice.
 */
export function LangProvider({
  meta,
  homeLang,
  children,
}: {
  meta: Record<SiteLang, PageMeta>
  homeLang?: SiteLang
  children: ReactNode
}) {
  const [lang, setLangState] = useState<SiteLang>(homeLang ?? 'en')

  const applyDocument = useCallback(
    (next: SiteLang) => {
      document.documentElement.lang = next === 'en' ? 'en' : 'zh-CN'
      document.title = meta[next].title
      const description = document.querySelector('meta[name="description"]')
      if (description)
        description.setAttribute('content', meta[next].description)
    },
    [meta],
  )

  const setLang = useCallback(
    (next: SiteLang) => {
      setLangState(next)
      document.documentElement.dataset.lang = next
      applyDocument(next)
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Private mode / blocked storage: the in-memory switch still works.
      }
    },
    [applyDocument],
  )

  useLayoutEffect(() => {
    if (homeLang) {
      setLang(homeLang)
      return
    }
    const stored = document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en'
    applyDocument(stored)
    setLangState(stored)
    if (stored === 'en') return
    // Next's head manager can reconcile <title> back to the server-rendered
    // (English) metadata once hydration settles, so re-apply the stored
    // language's title/description a few times while hydration finishes.
    const timers = [0, 120, 400].map((ms) =>
      window.setTimeout(() => {
        if (document.documentElement.dataset.lang === 'zh') applyDocument('zh')
      }, ms),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [applyDocument, homeLang, setLang])

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}
