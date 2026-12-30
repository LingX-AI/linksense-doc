import { dashboardPath } from '../../lib/statistics/paths'
import dayjs from 'dayjs'

export const zh = {
  locale: 'zh-CN',
  language: 'English',
  languageHint: 'Switch to English',
  skip: '跳到主要内容',
  navigation: '主要导航',
  resources: '统计资料',
  home: '返回看板',
  title: '开源社区统计',
  scope: '仅包含自愿参与的 LinkSense 实例',
  method: '统计说明',
  privacy: '隐私政策',
  api: '统计 API',
  source: '源代码',
  updated: '更新于',
  since: '统计始于',
  refresh: '刷新数据',
  loading: '正在加载统计数据…',
  stale: '更新延迟，正在显示上次可用的数据。',
  retry: '重新加载',
  failed: '统计服务暂不可用',
  unavailable: '暂无数据',
  waiting: '等待首批社区实例参与',
  retryHint: '请稍后重试，页面也会自动刷新。',
  pending: '首次快照生成后，统计数据将在这里显示。',
  frequency: '每 15 分钟更新',
  instances: '实例',
  requests: '次请求',
  missing: '缺少记录',
  total: '累计自愿登记',
  running_30d: '近 30 天运行',
  running_7d: '近 7 天运行',
  new_count: '今日新增',
  registered: '累计登记',
  fresh: '每日新增',
  date: '日期',
  sample: '采样时间',
  trend: '实例增长趋势',
  ranges: { '30d': '30 天', '90d': '90 天', '1y': '1 年', all: '全部' },
  range: '时间范围',
  chart: '显示图表',
  table: '查看数据表',
  history: '最近 30 天',
  gapNote: '缺少采样的日期显示为断点。',
  short: '当前仅有一天记录。',
  series: '显示的指标',
  downloadNote: '空白表示缺少记录，基线上的短横线表示 0 次下载。',
  distributions: '部署分布',
  cohort: '近 30 天运行实例',
  edition: '部署类型',
  version: '软件版本',
  os: '宿主系统',
  arch: '运行架构',
  unknown: '未知',
  other: '其他',
  hidden: '样本较少，已隐藏该分布',
  protection: '为保护隐私，少于 5 个实例的类别会合并或隐藏。',
  noActivity: '近 30 天暂无运行记录',
  downloads: '安装管理器下载趋势',
  downloadsHelp: '统计官方压缩包的成功下载请求。同一实例可多次下载。',
  noDownloads: '暂无可核实的下载数据',
  through: '数据截至',
  importTime: '导入于',
  from: '来源',
  fullDate: '数据时间均为 UTC',
  downloadCount: '下载请求',
  next: '下一页',
  previous: '上一页',
}
export type Labels = typeof zh
export const en: Labels = {
  locale: 'en-US',
  language: '简体中文',
  languageHint: '切换到简体中文',
  skip: 'Skip to content',
  navigation: 'Main navigation',
  resources: 'Statistics resources',
  home: 'Back to dashboard',
  title: 'Open Statistics',
  scope: 'Only includes LinkSense deployments that opted in',
  method: 'Methodology',
  privacy: 'Privacy policy',
  api: 'Statistics API',
  source: 'Source code',
  updated: 'Updated',
  since: 'Tracking since',
  refresh: 'Refresh data',
  loading: 'Loading statistics…',
  stale: 'Updates are delayed. Showing the last available data.',
  retry: 'Retry',
  failed: 'Statistics are temporarily unavailable',
  unavailable: 'No data yet',
  waiting: 'Waiting for the first deployments to opt in',
  retryHint: 'Try again later or wait for the automatic refresh.',
  pending: 'Statistics will appear after the first snapshot.',
  frequency: 'Updated every 15 minutes',
  instances: 'deployments',
  requests: 'requests',
  missing: 'No record',
  total: 'Total opt-ins',
  running_30d: 'Running · 30d',
  running_7d: 'Running · 7d',
  new_count: 'New today',
  registered: 'Total opt-ins',
  fresh: 'Daily opt-ins',
  date: 'Date',
  sample: 'Sample time',
  trend: 'Deployment trends',
  ranges: { '30d': '30 days', '90d': '90 days', '1y': '1 year', all: 'All' },
  range: 'Date range',
  chart: 'Show chart',
  table: 'View data table',
  history: 'Last 30 days',
  gapNote: 'Gaps indicate missing samples.',
  short: 'Only one day of data is available.',
  series: 'Visible metrics',
  downloadNote:
    'Gaps mean no record. A dash on the baseline means zero downloads.',
  distributions: 'Deployment breakdown',
  cohort: 'Running in the last 30 days',
  edition: 'Edition',
  version: 'Version',
  os: 'Host OS',
  arch: 'Architecture',
  unknown: 'Unknown',
  other: 'Other',
  hidden: 'Hidden to protect small groups',
  protection:
    'Groups with fewer than 5 deployments are combined or hidden for privacy.',
  noActivity: 'No reports in the last 30 days',
  downloads: 'Installer downloads',
  downloadsHelp:
    'Successful requests for official archives. Repeat downloads count separately.',
  noDownloads: 'No verified download data yet',
  through: 'Data through',
  importTime: 'Imported',
  from: 'Source',
  fullDate: 'All times are UTC',
  downloadCount: 'Download requests',
  next: 'Next page',
  previous: 'Previous page',
}

export const repository = 'https://github.com/LingX-AI/linksense-doc'
export const sourceCode = repository + '/tree/main/src/lib/statistics'

export const guidePages = ['method', 'privacy', 'api'] as const
export type GuidePage = (typeof guidePages)[number]

export function statisticsPage(page: unknown): GuidePage | null {
  return guidePages.find((name) => name === page) ?? null
}

export type Language = 'en' | 'zh'

export function language(
  lang: string | string[] | undefined,
  preferred: string | null,
): Language {
  // Next exposes repeated parameters as arrays. Match URLSearchParams.get on the client.
  const explicit = Array.isArray(lang) ? lang[0] : lang
  if (explicit !== undefined) return explicit === 'en' ? 'en' : 'zh'
  return /^en(?:[-,;]|$)/i.test(preferred ?? '') ? 'en' : 'zh'
}

export function pageTitle(t: Labels, guide: GuidePage | null): string {
  return (guide ? t[guide] : t.title) + ' · LinkSense'
}

export function pageLink(t: Labels, page?: GuidePage | null): string {
  return (
    dashboardPath +
    '?lang=' +
    (t === zh ? 'zh' : 'en') +
    (page ? '&page=' + page : '')
  )
}

export function number(t: Labels, n: number): string {
  return n.toLocaleString(t.locale)
}

export function date(
  t: Labels,
  iso: string,
  mode: 'short' | 'date' | 'time' = 'date',
): string {
  return new Intl.DateTimeFormat(t.locale, {
    timeZone: 'UTC',
    month: t === zh ? 'numeric' : 'short',
    day: 'numeric',
    year: mode === 'short' ? undefined : 'numeric',
    ...(mode === 'time' && {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }),
  }).format(dayjs(iso.length === 10 ? iso + 'T00:00:00Z' : iso).valueOf())
}
