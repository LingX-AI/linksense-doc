import { useSearchParams } from 'next/navigation'
import { useId, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ChartNoAxesCombined,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Table2,
} from 'lucide-react'
import { rangeDays, rangeSchema } from '../../lib/statistics/public'
import type { Snapshot } from './data'
import { date, number } from './labels'
import type { Labels } from './labels'

export const metrics = [
  'total',
  'running_30d',
  'running_7d',
  'new_count',
] as const
type Metric = (typeof metrics)[number]
type Series = Metric | 'requests'
type Row = { day: string; sampled_at?: string | null } & Partial<
  Record<Series, number | null>
>
export const colors = {
  total: '#246cec',
  running_30d: '#00a18a',
  running_7d: '#8658df',
  new_count: '#e68a1a',
  requests: '#3375e8',
}
const ranges = rangeSchema.options

function seriesLabel(t: Labels, key: Series): string {
  if (key === 'requests') {
    return t.downloadCount
  }
  if (key === 'total') {
    return t.registered
  }
  return key === 'new_count' ? t.fresh : t[key]
}

function labelValue(t: Labels, value: number | null | undefined): string {
  return typeof value !== 'number' ? t.missing : number(t, value)
}

function DataTable({
  t,
  rows,
  keys,
}: {
  t: Labels
  rows: Array<Row>
  keys: ReadonlyArray<Series>
}) {
  const [page, setPage] = useState(0)
  const pages = Math.ceil(rows.length / 10)
  const current = Math.min(page, pages - 1)
  const visible = rows
    .slice(
      Math.max(0, rows.length - (current + 1) * 10),
      rows.length - current * 10,
    )
    .reverse()
  const sampled = keys[0] !== 'requests'
  return (
    <>
      <div
        className="border-rule overflow-x-auto rounded-lg border"
        role="region"
        aria-label={t.table}
        tabIndex={0}
      >
        <table className="w-full text-right text-sm whitespace-nowrap">
          <caption className="sr-only">
            {sampled ? t.trend : t.downloads} · UTC
          </caption>
          <thead className="bg-paper text-muted">
            <tr>
              <th scope="col" className="px-3 py-3 text-left">
                {t.date}
              </th>
              {keys.map((key) => (
                <th scope="col" key={key} className="px-3 py-3">
                  {seriesLabel(t, key)}
                </th>
              ))}
              {sampled && (
                <th scope="col" className="px-3 py-3">
                  {t.sample} (UTC)
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.day} className="border-rule border-t">
                <th scope="row" className="px-3 py-2 text-left font-medium">
                  {row.day}
                </th>
                {keys.map((key) => (
                  <td key={key} className="px-3 py-2">
                    {labelValue(t, row[key])}
                  </td>
                ))}
                {sampled && (
                  <td className="px-3 py-2">
                    {row.sampled_at?.slice(11, 19) ?? t.missing}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-muted mt-3 flex items-center justify-end gap-3 text-sm">
        <button
          type="button"
          className="action disabled:cursor-default disabled:opacity-40"
          disabled={current === 0}
          aria-label={t.previous}
          onClick={() => setPage(current - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        {current + 1} / {pages}
        <button
          type="button"
          className="action disabled:cursor-default disabled:opacity-40"
          disabled={current + 1 >= pages}
          aria-label={t.next}
          onClick={() => setPage(current + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </>
  )
}

function Tips({
  t,
  row,
  keys,
}: {
  t: Labels
  row?: Row
  keys: ReadonlyArray<Series>
}) {
  if (!row) {
    return null
  }
  return (
    <div
      role="status"
      className="border-rule text-body rounded-xl border bg-white px-3 py-2.5 text-xs shadow-lg"
    >
      <div className="mb-1.5 font-medium">
        {date(t, row.day)} · {keys[0] === 'requests' ? t.requests : t.instances}
      </div>
      {keys.map((key) => (
        <div key={key} className="flex items-center gap-1.5 py-0.5">
          <svg aria-hidden="true" width="9" height="9">
            <circle cx="4.5" cy="4.5" r="4" fill={colors[key]} />
          </svg>
          {seriesLabel(t, key)}
          <strong className="ml-auto pl-3">{labelValue(t, row[key])}</strong>
        </div>
      ))}
    </div>
  )
}

export function Spark({
  t,
  data,
  metric,
}: {
  t: Labels
  data: Snapshot
  metric: Metric
}) {
  const rows = data.trends.slice(-30)
  const id = useId()
  if (rows.length < 2 || !data.total) {
    return null
  }
  const color = colors[metric]
  return (
    <div className="w-[40%] max-w-28 min-w-0 max-sm:hidden">
      <AreaChart
        data={rows}
        responsive
        width="100%"
        height={44}
        margin={{ top: 4, bottom: 3, right: 3, left: 3 }}
        aria-label={seriesLabel(t, metric) + ' · ' + t.history}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.23} />
            <stop offset="100%" stopColor={color} stopOpacity={0.015} />
          </linearGradient>
        </defs>
        <XAxis hide dataKey="day" />
        <YAxis hide domain={['dataMin', 'dataMax']} />
        <Tooltip
          isAnimationActive={false}
          cursor={false}
          allowEscapeViewBox={{ x: true, y: true }}
          position={{ x: -85, y: 46 }}
          content={({ active, label }) =>
            active ? (
              <Tips
                t={t}
                row={rows.find((r) => r.day === label)}
                keys={[metric]}
              />
            ) : null
          }
        />
        <Area
          type="monotone"
          dataKey={metric}
          fill={`url(#${id})`}
          fillOpacity={1}
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 3 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </div>
  )
}

function Plot({
  t,
  rows,
  keys,
}: {
  t: Labels
  rows: Array<Row>
  keys: ReadonlyArray<Series>
}) {
  const id = useId()
  const downloads = keys[0] === 'requests'
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="#dfe6f0" strokeDasharray="4 4" />
      <XAxis
        dataKey="day"
        axisLine={false}
        tickLine={false}
        minTickGap={35}
        tickMargin={13}
        interval="preserveStartEnd"
        height={38}
        tick={{ fill: '#5c6b82', fontSize: 12 }}
        tickFormatter={(value: string) => date(t, value, 'short')}
      />
      <YAxis
        axisLine={false}
        tickLine={false}
        tickMargin={10}
        tickCount={6}
        allowDecimals={false}
        width="auto"
        tick={{ fill: '#5c6b82', fontSize: 12 }}
        tickFormatter={(value: number) => number(t, value)}
      />
      <Tooltip
        isAnimationActive={false}
        filterNull={false}
        cursor={{ stroke: '#8d9fbc', strokeDasharray: '4 3', fill: '#eef4ff' }}
        content={({ active, label }) =>
          active ? (
            <Tips t={t} row={rows.find((r) => r.day === label)} keys={keys} />
          ) : null
        }
      />
    </>
  )
  const props = {
    data: rows,
    width: '100%' as const,
    height: '100%' as const,
    responsive: true,
    margin: { left: 0, right: 12, top: 10, bottom: 0 },
    accessibilityLayer: true,
  }
  return (
    <div className="h-60 sm:h-72">
      {downloads ? (
        <BarChart {...props} aria-label={t.downloads}>
          {axes}
          <Bar
            dataKey="requests"
            isAnimationActive={false}
            fill={colors.requests}
            radius={[4, 4, 0, 0]}
            minPointSize={(value) => (value === 0 ? 2 : 0)}
            maxBarSize={42}
          />
        </BarChart>
      ) : (
        <AreaChart {...props} aria-label={t.trend}>
          {axes}
          <defs>
            {keys.map((key) => (
              <linearGradient
                key={key}
                id={id + key}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={colors[key]} stopOpacity={0.105} />
                <stop offset="100%" stopColor={colors[key]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {keys.map((key) => (
            <Area
              key={key}
              type="linear"
              dataKey={key}
              stroke={colors[key]}
              strokeWidth={2.4}
              isAnimationActive={false}
              connectNulls={false}
              fill={`url(#${id + key})`}
              fillOpacity={1}
              activeDot={{ r: 4.5 }}
              dot={
                rows.length < 10 ||
                (key.startsWith('running') &&
                  rows.some((row) => row[key] === null))
                  ? {
                      r: rows.length < 10 ? 3 : 1.6,
                      strokeWidth: 0,
                      fill: colors[key],
                    }
                  : false
              }
            />
          ))}
        </AreaChart>
      )}
    </div>
  )
}

export function History({
  t,
  data,
  downloads = false,
}: {
  t: Labels
  data: Snapshot
  downloads?: boolean
}) {
  const param = downloads ? 'downloads' : 'range'
  const selected = useSearchParams().get(param)
  const range = ranges.find((k) => selected === k) ?? '30d'
  const [table, setTable] = useState(false)
  const [visible, setVisible] = useState<Array<Metric>>([
    'total',
    'running_30d',
    'running_7d',
  ])
  const rows: Array<Row> = (
    downloads ? data.downloads.days : data.trends
  ).slice(-rangeDays[range])
  const keys: ReadonlyArray<Series> = downloads
    ? ['requests']
    : metrics.filter((k) => visible.includes(k))
  const toggle = (metric: Metric) => {
    if (visible.includes(metric)) {
      if (visible.length > 1) {
        setVisible(visible.filter((k) => k !== metric))
      }
    } else {
      setVisible([...visible, metric])
    }
  }
  const title = downloads ? t.downloads : t.trend
  const available = downloads
    ? rows.some((r) => r.requests !== null)
    : data.total > 0
  const note =
    downloads && rows.some((row) => !row.requests)
      ? t.downloadNote
      : rows.length === 1
        ? t.short
        : rows.some((row) => row.running_7d === null)
          ? t.gapNote
          : ''
  return (
    <section className="panel p-4 sm:px-7 sm:py-6" aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="heading">{title}</h2>
        {(downloads ? data.downloads.days.length > 0 : data.total > 0) && (
          <div className="flex items-center gap-2 max-sm:w-full">
            <div
              role="group"
              aria-label={t.range}
              className="flex rounded-[10px] bg-[#f1f4f9] p-1 max-sm:grow"
            >
              {ranges.map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={range === value}
                  onClick={() => {
                    const url = new URL(window.location.href)
                    url.searchParams.set(param, value)
                    window.history.replaceState(null, '', url)
                  }}
                  className="text-muted min-h-8 flex-1 rounded-[7px] px-2 text-[13px] font-medium whitespace-nowrap hover:text-brand aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-sm sm:min-w-16 sm:flex-auto sm:px-3"
                >
                  {t.ranges[value]}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="action"
              aria-label={table ? t.chart : t.table}
              title={table ? t.chart : t.table}
              onClick={() => setTable(!table)}
            >
              {table ? <ChartNoAxesCombined size={17} /> : <Table2 size={17} />}
            </button>
          </div>
        )}
      </div>
      {downloads && (
        <p className="text-muted mt-2 text-sm leading-6">{t.downloadsHelp}</p>
      )}
      {!available ? (
        <div className="text-muted my-6 flex min-h-32 flex-col items-center justify-center gap-3 text-sm">
          {downloads ? (
            <Download size={24} />
          ) : (
            <ChartNoAxesCombined size={28} />
          )}
          {downloads ? t.noDownloads : t.waiting}
        </div>
      ) : (
        <>
          {!downloads && !table && (
            <div
              className="mt-2 mb-4 grid grid-cols-2 gap-x-3 gap-y-1 sm:mt-1 sm:mb-5 sm:flex sm:flex-wrap sm:gap-x-5"
              role="group"
              aria-label={t.series}
            >
              {metrics.map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={visible.includes(key)}
                  aria-disabled={visible.length === 1 && visible.includes(key)}
                  className="text-muted hover:text-ink aria-pressed:text-body flex min-h-9 items-center gap-2 rounded text-[13px] font-medium"
                  onClick={() => toggle(key)}
                >
                  <svg width="15" height="15" aria-hidden="true">
                    <rect
                      width="15"
                      height="15"
                      rx="4"
                      fill={visible.includes(key) ? colors[key] : 'white'}
                      stroke={colors[key]}
                      strokeWidth={2}
                    />
                    {visible.includes(key) && (
                      <Check
                        size={13}
                        x="1"
                        y="1"
                        strokeWidth={3}
                        color="white"
                      />
                    )}
                  </svg>
                  {seriesLabel(t, key)}
                </button>
              ))}
            </div>
          )}
          <div className={downloads || table ? 'mt-5' : ''}>
            {table ? (
              <DataTable
                key={range}
                t={t}
                rows={rows}
                keys={downloads ? keys : metrics}
              />
            ) : (
              <Plot t={t} rows={rows} keys={keys} />
            )}
          </div>
          {!table && note && <p className="text-muted mt-2 text-xs">{note}</p>}
        </>
      )}
      {downloads && (
        <div className="text-muted mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs leading-5">
          <span>
            {t.from} · {data.downloads.source}
          </span>
          {data.downloads.through && (
            <span>
              {t.through} {date(t, data.downloads.through)}
            </span>
          )}
          {data.downloads.updated_at && (
            <span>
              {t.importTime} {date(t, data.downloads.updated_at, 'time')} UTC
            </span>
          )}
        </div>
      )}
      {!downloads && <span className="sr-only">{t.fullDate}</span>}
    </section>
  )
}
