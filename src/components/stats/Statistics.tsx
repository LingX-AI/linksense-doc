'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query'
import {
  Activity,
  BookOpen,
  CalendarPlus,
  ChartNoAxesCombined,
  CircleAlert,
  Clock3,
  Globe,
  Layers3,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react'
import { History, metrics, Spark } from './charts'
import type { Snapshot } from './data'
import { Distribution } from './Distribution'
import { Guide } from './Guide'
import {
  date,
  en,
  guidePages,
  language,
  number,
  pageLink,
  pageTitle,
  sourceCode,
  zh,
} from './labels'
import type { Labels, Language, GuidePage } from './labels'
import { snapshotQuery } from './query'

const tiles = {
  total: { Icon: Layers3, style: 'bg-blue-50 text-brand' },
  running_30d: { Icon: Server, style: 'bg-teal-50 text-teal-700' },
  running_7d: { Icon: Activity, style: 'bg-violet-50 text-violet-600' },
  new_count: { Icon: CalendarPlus, style: 'bg-orange-50 text-amber-700' },
}

function Summary({ t, data }: { t: Labels; data?: Snapshot | null }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {metrics.map((key) => {
        const { Icon, style } = tiles[key]
        const value = data && (key === 'new_count' ? data.today : data[key])
        return (
          <div className="panel px-3.5 py-4 sm:px-5 sm:py-5" key={key}>
            <dt className="text-body flex items-center gap-2 text-[13px] font-medium sm:gap-3 sm:text-sm">
              <span
                className={
                  'grid size-7 shrink-0 place-items-center rounded-lg sm:size-9 sm:rounded-[10px] ' +
                  style
                }
              >
                <Icon size={18} aria-hidden="true" />
              </span>
              {t[key]}
            </dt>
            <dd className="mt-3 flex flex-wrap items-center justify-between gap-1 sm:mt-4">
              <span className="text-[28px] leading-[1.16] font-semibold tracking-[-0.045em] wrap-anywhere sm:text-[34px] xl:text-[36px]">
                {typeof value === 'number' ? (
                  number(t, value)
                ) : (
                  <span className="text-slate-300">—</span>
                )}
              </span>
              {data && <Spark metric={key} data={data} t={t} />}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

function Dashboard({ t }: { t: Labels }) {
  const { data, isFetching, isError, isPending, refetch } =
    useQuery(snapshotQuery)
  const stale = data && (isError || data.status === 'stale')
  const refresh = () => {
    void refetch()
  }
  return (
    <div className="space-y-5 pt-7 pb-10 sm:space-y-6 sm:pt-10 sm:pb-14">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.035em] sm:text-[34px]">
            {t.title}
          </h1>
          <p className="text-muted mt-2 flex items-center gap-1.5 text-[13px] sm:text-sm">
            <ShieldCheck
              aria-hidden="true"
              size={16}
              className="shrink-0 text-brand"
            />
            {t.scope}
          </p>
        </div>
        <div className="text-muted flex items-center gap-3 text-xs max-sm:w-full max-sm:justify-between sm:text-[13px]">
          <div className="flex items-center gap-2" role="status">
            {data ? (
              <>
                <span
                  className={`size-2 shrink-0 rounded-full ${stale ? 'bg-amber-500' : 'bg-emerald-500'}`}
                />
                <span>
                  {t.updated}{' '}
                  <time dateTime={data.as_of}>
                    {date(t, data.as_of, 'time')} UTC
                  </time>
                </span>
              </>
            ) : (
              <>
                <Clock3 size={15} />
                {isPending ? t.loading : t.frequency}
              </>
            )}
          </div>
          <button
            className="action"
            type="button"
            onClick={refresh}
            aria-label={t.refresh}
            title={t.refresh}
            disabled={isFetching}
          >
            <RefreshCw
              size={16}
              className={isFetching ? 'motion-safe:animate-spin' : ''}
            />
          </button>
        </div>
      </div>
      {stale && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
        >
          <CircleAlert className="shrink-0" size={16} />
          {t.stale}
        </p>
      )}
      <Summary t={t} data={data} />
      {data ? (
        <>
          <History t={t} data={data} />
          <Distribution t={t} data={data} />
          <History t={t} data={data} downloads />
          <div className="text-muted flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
            <span>
              {t.since} {date(t, data.since)}
            </span>
            <span>{t.frequency}</span>
            <span>{t.fullDate}</span>
          </div>
        </>
      ) : (
        <section
          className="panel flex min-h-80 flex-col items-center justify-center px-4 py-12 text-center"
          aria-live="polite"
        >
          <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-blue-50 text-brand">
            {isError ? (
              <CircleAlert size={27} />
            ) : (
              <ChartNoAxesCombined size={27} />
            )}
          </div>
          <h2 className="heading">
            {isPending ? t.loading : isError ? t.failed : t.unavailable}
          </h2>
          {!isPending && (
            <p className="text-muted mt-2 text-sm">
              {isError ? t.retryHint : t.pending}
            </p>
          )}
          {isError && (
            <button
              type="button"
              className="mt-5 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              onClick={refresh}
              disabled={isFetching}
            >
              {t.retry}
            </button>
          )}
        </section>
      )}
    </div>
  )
}

function useLabels(preferred: Language): Labels {
  const lang = language(useSearchParams().get('lang') ?? undefined, preferred)
  return lang === 'en' ? en : zh
}

export function StatisticsDocument({
  preferred,
  children,
}: {
  preferred: Language
  children: ReactNode
}) {
  const t = useLabels(preferred)
  return (
    <html lang={t.locale}>
      <body>{children}</body>
    </html>
  )
}

export function StatisticsPage({
  initial,
  guide,
}: {
  initial: Language
  guide: GuidePage | null
}) {
  const [client] = useState(() => new QueryClient())
  const t = useLabels(initial)
  const toggle = () => {
    const next = t === zh ? en : zh
    const url = new URL(window.location.href)
    url.searchParams.set('lang', next === en ? 'en' : 'zh')
    window.history.replaceState(null, '', url)
    document.title = pageTitle(next, guide)
  }
  return (
    <QueryClientProvider client={client}>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-10 focus:bg-white focus:p-2"
        >
          {t.skip}
        </a>
        <header className="border-rule border-b bg-white">
          <div className="frame flex h-16 items-center justify-between gap-3 sm:h-[72px]">
            <a
              className="flex min-h-11 items-center"
              href={guide ? pageLink(t) : t === zh ? '/zh/' : '/'}
            >
              <img
                alt="LinkSense"
                width={960}
                height={180}
                className="h-auto w-[129px] sm:w-[146px]"
                src="/brand/linksense-lockup-light.png"
                fetchPriority="high"
              />
            </a>
            <nav
              aria-label={t.navigation}
              className="flex items-center gap-3 sm:gap-6"
            >
              <a
                className="nav-link max-sm:hidden"
                href={pageLink(t, 'method')}
              >
                <BookOpen size={17} />
                {t.method}
              </a>
              <a
                className="nav-link max-sm:w-8 max-sm:justify-center"
                href={sourceCode}
                aria-label="GitHub"
              >
                <img src="/github.svg" alt="" width="18" height="18" />
                <span className="max-sm:hidden">GitHub</span>
              </a>
              <span className="bg-rule h-4 w-px" />
              <button
                type="button"
                onClick={toggle}
                title={t.languageHint}
                className="nav-link"
                lang={t === zh ? 'en' : 'zh-CN'}
              >
                <Globe size={17} />
                {t.language}
              </button>
            </nav>
          </div>
        </header>
        <main id="main" className="frame w-full grow">
          {guide ? <Guide t={t} page={guide} /> : <Dashboard t={t} />}
        </main>
        <footer className="border-rule border-t bg-white">
          <div className="frame flex flex-wrap items-center justify-between gap-2 py-5 max-sm:flex-col">
            <span translate="no" className="text-muted text-[13px] font-medium">
              LinkSense Open Statistics
            </span>
            <nav
              aria-label={t.resources}
              className="flex flex-wrap justify-center gap-x-4 sm:gap-x-6"
            >
              {guidePages.map((name) => (
                <a
                  key={name}
                  className="nav-link text-[13px]"
                  href={pageLink(t, name)}
                >
                  {t[name]}
                </a>
              ))}
              <a className="nav-link text-[13px]" href={sourceCode}>
                {t.source}
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </QueryClientProvider>
  )
}
