'use client'

import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import { useParams } from 'next/navigation'
import { defineI18nUI } from 'fumadocs-ui/i18n'
import { docsI18n, homeLocales, i18n, resolveDocRoute } from '@/lib/i18n'
import { languageNames } from '@/content/messages'
import { getDocsUI } from '@/content/docs-ui'
import { Provider } from './provider'
import '@/app/global.css'

const translations = {
  ...Object.fromEntries(
    Object.entries(homeLocales).map(([lang, locale]) => [
      lang,
      { displayName: languageNames[locale], ...getDocsUI(lang) },
    ]),
  ),
}

const homeUI = defineI18nUI(i18n, { translations })
const docsUI = defineI18nUI(docsI18n, { translations })

const sans = localFont({
  src: '../fonts/plus-jakarta-sans-latin.woff2',
  weight: '200 800',
  style: 'normal',
  variable: '--font-plus-jakarta',
  display: 'swap',
})

const mono = localFont({
  src: '../fonts/spline-sans-mono-latin.woff2',
  weight: '300 700',
  style: 'normal',
  variable: '--font-spline-mono',
  display: 'swap',
})

const serif = localFont({
  src: [
    {
      path: '../fonts/newsreader-latin.woff2',
      weight: '200 800',
      style: 'normal',
    },
    {
      path: '../fonts/newsreader-latin-italic.woff2',
      weight: '200 800',
      style: 'italic',
    },
  ],
  variable: '--font-newsreader',
  display: 'swap',
})

export function SiteRoot({
  lang: siteLang = 'en',
  docs = false,
  children,
}: {
  lang?: string
  docs?: boolean
  children: ReactNode
}) {
  const { slug } = useParams<{ slug?: string[] }>()
  const lang = docs ? resolveDocRoute(slug).lang : siteLang
  // Theme before first paint; marketing pages also arm the first-load entrance.
  const bootScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='system'){t='dark';try{localStorage.setItem('theme','dark')}catch(e){}}var d=t==='light'?'light':'dark';var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(d);r.style.colorScheme=d${docs ? '' : ";r.classList.add('is-intro')"}}catch(err){}})()`

  return (
    <html
      lang={homeLocales[lang as keyof typeof homeLocales] ?? 'en-US'}
      className={`${sans.variable} ${mono.variable} ${serif.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the stored theme before the body paints; the default is dark. */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <link rel="describedby" type="text/plain" href="/llms.txt" />
      </head>
      <body>
        <Provider i18n={(docs ? docsUI : homeUI).provider(lang)}>
          {children}
        </Provider>
      </body>
    </html>
  )
}
