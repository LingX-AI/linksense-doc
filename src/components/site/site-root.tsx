import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import { ThemeProvider } from 'next-themes'
import type { SiteLang } from '@/content/site'
import '@/app/global.css'

const mono = localFont({
  src: [
    {
      path: '../../fonts/ibm-plex-mono-latin-400.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../fonts/ibm-plex-mono-latin-500.woff2',
      weight: '500',
      style: 'normal',
    },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
})

export function SiteRoot({
  children,
  lang = 'en',
}: {
  children: ReactNode
  lang?: SiteLang
}) {
  // Restore theme and language before the first paint.
  const bootScript = `(function () {
    try {
      const root = document.documentElement;
      const theme = localStorage.getItem('theme');
      if (theme === 'dark' || theme === 'system') root.classList.add('dark');
      if (theme === 'system') localStorage.setItem('theme', 'dark');
      if (['/', '/zh', '/zh/'].includes(location.pathname)) {
        localStorage.setItem('ls-lang', root.dataset.lang);
      } else {
        const stored = localStorage.getItem('ls-lang');
        if (stored === 'en' || stored === 'zh') {
          root.dataset.lang = stored;
          root.lang = stored === 'zh' ? 'zh-CN' : 'en';
        }
      }
    } catch {}
  })()`

  return (
    <html
      lang={lang === 'en' ? 'en' : 'zh-CN'}
      data-lang={lang}
      data-scroll-behavior="smooth"
      className={mono.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <link rel="describedby" type="text/plain" href="/llms.txt" />
      </head>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <div className="ls-site">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  )
}
