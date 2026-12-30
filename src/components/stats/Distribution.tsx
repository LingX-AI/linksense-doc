import { useState } from 'react'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { Pie, PieChart } from 'recharts'
import { number } from './labels'
import type { Labels } from './labels'
import type { Snapshot } from './data'
import { colors } from './charts'

const palette = [
  colors.total,
  colors.running_30d,
  colors.running_7d,
  colors.new_count,
  '#8293b0',
  '#d65083',
  '#2995be',
]
const names: Record<string, string> = {
  core: 'Core',
  full: 'Full',
  amd64: 'AMD64',
  arm64: 'ARM64',
  macos: 'macOS',
  linux: 'Linux',
}

function Breakdown({
  t,
  total,
  groups,
  title,
}: {
  t: Labels
  total: number
  groups: Record<string, number> | null
  title: string
}) {
  const [active, select] = useState<number | null>(null)
  const percent = new Intl.NumberFormat(t.locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  })
  const rows = Object.entries(groups ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([key, value], index) => ({
      key,
      value,
      fill: palette[index % palette.length],
      name: key === 'unknown' || key === 'other' ? t[key] : (names[key] ?? key),
    }))
  const selected = active === null ? null : rows[active]
  return (
    <section className="panel flex flex-col p-5 sm:p-6">
      <h3 className="font-semibold tracking-tight">{title}</h3>
      {!groups ? (
        <div className="text-muted flex min-h-44 items-center justify-center gap-2 text-sm">
          <LockKeyhole size={16} />
          {t.hidden}
        </div>
      ) : (
        <div
          className="mt-2 flex min-h-44 grow items-center gap-4 max-sm:flex-col sm:gap-8"
          onMouseLeave={() => select(null)}
        >
          <div className="relative shrink-0" aria-hidden="true">
            <PieChart width={162} height={162} accessibilityLayer={false}>
              <Pie
                data={rows}
                dataKey="value"
                innerRadius={58}
                outerRadius={78}
                strokeWidth={2}
                isAnimationActive={false}
                startAngle={90}
                endAngle={-270}
                rootTabIndex={-1}
                onMouseEnter={(_, index) => select(index)}
                onClick={(_, index) => select(index)}
              />
            </PieChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center">
              <span className="text-muted max-w-[95px] truncate text-xs">
                {selected?.name ?? t.instances}
              </span>
              <strong className="text-xl tracking-tight">
                {number(t, selected?.value ?? total)}
              </strong>
              {selected && (
                <span className="text-muted text-xs">
                  {percent.format(selected.value / total)}
                </span>
              )}
            </div>
          </div>
          <ul className="w-full min-w-0 text-sm">
            {rows.map((row, index) => (
              <li key={row.key}>
                <button
                  type="button"
                  onFocus={() => select(index)}
                  onBlur={() => select(null)}
                  onMouseEnter={() => select(index)}
                  onClick={() => select(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      select(null)
                    }
                  }}
                  className="data-[active=true]:bg-paper flex min-h-10 w-full items-center gap-2 rounded-md px-2 text-left"
                  data-active={selected === row}
                >
                  <svg
                    aria-hidden="true"
                    width={10}
                    height={10}
                    className="shrink-0"
                  >
                    <circle cx={5} cy={5} r={5} fill={row.fill} />
                  </svg>
                  <span className="text-body flex-1 wrap-anywhere">
                    {row.name}
                  </span>
                  <span className="font-medium">{number(t, row.value)}</span>
                  <span className="text-muted w-16 text-right">
                    {percent.format(row.value / total)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export function Distribution({ t, data }: { t: Labels; data: Snapshot }) {
  return (
    <section className="pt-3" aria-label={t.distributions}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="heading">{t.distributions}</h2>
          <span className="text-muted text-sm">{t.cohort}</span>
        </div>
        <p className="text-muted flex items-center gap-1.5 text-xs leading-5">
          <ShieldCheck className="shrink-0" size={15} />
          {t.protection}
        </p>
      </div>
      {data.running_30d === 0 ? (
        <p className="panel text-muted py-10 text-center text-sm">
          {t.noActivity}
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {(['edition', 'version', 'os', 'arch'] as const).map((key) => (
            <Breakdown
              key={key}
              title={t[key]}
              t={t}
              groups={data.distributions[key]}
              total={data.running_30d}
            />
          ))}
        </div>
      )}
    </section>
  )
}
