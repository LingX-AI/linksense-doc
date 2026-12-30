'use client'

import { ArrowUpRight } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { createStatsFeed, type StatsSnapshot } from '@/lib/community-stats'
import { dashboardPath } from '@/lib/statistics/paths'
import { homeLocales } from '@/lib/i18n'
import type { HomeCopy, SiteLang } from '@/content/site'
import { SiteLink } from './site-link'

type StatsProps = { stats: HomeCopy['stats']; lang: SiteLang }

function Trend({
  days,
  stats,
  lang,
}: StatsProps & { days: StatsSnapshot['days'] }) {
  const [point, setPoint] = useState<number | null>(null)
  const code = homeLocales[lang]
  const format = new Intl.DateTimeFormat(code, {
    timeZone: 'UTC',
    dateStyle: 'medium',
  })
  const date = (day: string) => format.format(Date.parse(day))
  const end = days.length - 1
  const current = days[point ?? end]
  const value = `${date(current.day)} · ${stats.total} ${current.total.toLocaleString(code)}`
  const growth = days[end].total - days[0].total
  const x = (i: number) => 2 + (296 * i) / Math.max(1, end)
  const y = (n: number) =>
    growth ? 54 - (48 * (n - days[0].total)) / growth : 30

  return (
    <figure className="min-w-0 text-xs text-(--ink-2)">
      <figcaption className="text-sm">{stats.trend}</figcaption>
      {end > 0 && (
        <div className="relative mt-2 rounded-sm focus-within:ring-2 focus-within:ring-(--brand)">
          <svg
            viewBox="0 0 300 60"
            preserveAspectRatio="none"
            className="h-16 w-full text-(--brand)"
            aria-hidden="true"
          >
            <polyline
              points={days
                .map(({ total }, i) => `${x(i)},${y(total)}`)
                .join(' ')}
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
            {point !== null && (
              <line
                x1={x(point)}
                x2={x(point)}
                y1={0}
                y2={60}
                stroke="currentColor"
                strokeDasharray="3 2"
              />
            )}
            <circle
              cx={x(point ?? end)}
              cy={y(current.total)}
              r={3}
              fill="currentColor"
            />
          </svg>
          <input
            type="range"
            min={0}
            max={end}
            value={point ?? end}
            aria-label={stats.trend}
            aria-valuetext={value}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y opacity-0"
            onChange={(e) => setPoint(e.currentTarget.valueAsNumber)}
            onPointerMove={(e) => {
              const bounds = e.currentTarget.getBoundingClientRect()
              const index = Math.round(
                ((e.clientX - bounds.left) * end) / bounds.width,
              )
              setPoint(Math.max(0, Math.min(end, index)))
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setPoint(null)
            }}
            onFocus={() => setPoint(point ?? end)}
            onBlur={() => setPoint(null)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setPoint(null)
            }}
          />
        </div>
      )}
      <div className="mt-1 flex flex-wrap justify-between gap-1">
        {point !== null || end === 0 ? (
          <span className="text-(--brand)">{value}</span>
        ) : (
          <>
            <span>{date(days[0].day)}</span>
            <span>{date(days[end].day)}</span>
          </>
        )}
      </div>
      <table className="sr-only">
        <caption>{stats.trend}</caption>
        <tbody>
          {days.map((row) => (
            <tr key={row.day}>
              <th scope="row">{date(row.day)}</th>
              <td>{row.total.toLocaleString(code)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export function CommunityStats({ stats, lang }: StatsProps) {
  const [feed] = useState(createStatsFeed)
  const view = useSyncExternalStore(
    feed.subscribe,
    feed.snapshot,
    feed.snapshot,
  )
  const data = typeof view === 'object' ? view : null
  const latest = data?.days.at(-1)
  const code = homeLocales[lang]
  const url = dashboardPath + '?lang=' + lang
  return (
    <section
      id="community-stats"
      aria-labelledby="stats-title"
      className="pt-5"
    >
      <div className="ls-container">
        <div className="rounded-(--r-lg) border border-(--rule) bg-(--card) p-6 tabular-nums sm:p-8">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="stats-title" className="ls-h2">
                {stats.title}
              </h2>
              <p className="ls-lead">{stats.scope}</p>
            </div>
            <SiteLink className="ls-btn ls-btn-sec" zh={url}>
              {stats.dashboard}
              <ArrowUpRight aria-hidden="true" />
            </SiteLink>
          </header>
          <div className="my-5 grid items-center gap-6 border-y border-(--rule) py-6 lg:grid-cols-[1fr_0.8fr] lg:gap-12">
            <dl className="grid grid-cols-2 gap-4">
              {(['total', 'running'] as const).map((key) => (
                <div key={key} className="min-w-0">
                  <dt className="text-sm text-(--ink-2)">{stats[key]}</dt>
                  <dd className="mt-2 text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">
                    {(key === 'total'
                      ? latest?.total
                      : latest?.running_30d
                    )?.toLocaleString(code) ?? '—'}
                  </dd>
                </div>
              ))}
            </dl>
            {data && latest?.total ? (
              <Trend
                key={data.as_of}
                days={data.days}
                stats={stats}
                lang={lang}
              />
            ) : (
              <div
                className="flex min-h-24 items-center justify-center rounded-xl bg-(--paper-2) text-center text-sm text-(--ink-2)"
                role="status"
              >
                {typeof view === 'string' ? stats[view] : stats.waiting}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-(--ink-2)">
            <span role="status">
              {data && (
                <>
                  {data.status === 'stale' ? stats.stale + ' · ' : ''}
                  {stats.updated}{' '}
                  <time dateTime={data.as_of}>
                    {new Intl.DateTimeFormat(code, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                      timeZone: 'UTC',
                    }).format(Date.parse(data.as_of))}{' '}
                    UTC
                  </time>
                </>
              )}
            </span>
            <div className="flex flex-wrap gap-x-5 text-sm">
              {(['method', 'privacy', 'api'] as const).map((page) => (
                <SiteLink
                  key={page}
                  className="inline-flex min-h-10 items-center hover:underline"
                  zh={url + '&page=' + page}
                >
                  {stats[page]}
                </SiteLink>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
