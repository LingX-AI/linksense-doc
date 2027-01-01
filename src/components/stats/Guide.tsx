import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { endpoints } from '../../lib/statistics/paths'
import { pageLink, repository, zh } from './labels'
import type { Labels, GuidePage } from './labels'

const guides = {
  method: {
    zh: [
      [
        '哪些部署参与统计？',
        '自动和手动检查更新都可计入统计。同一实例多次检查只计一次。看板也包含旧客户端自愿登记的部署。下载管理器和拉取镜像不计入实例数。',
      ],
      [
        '如何计算新增和累计？',
        '实例首次通过更新检查登记时，在服务端接收当日增加一次。UTC 零点起算今日新增。重复检查和同一实例在 90 天过期后再次上线不会重复增加累计；停用自动检查更新不扣减历史汇总。清空本地实例标识后可能重复计数。',
      ],
      [
        '“运行”代表什么？',
        '近 7 天或 30 天按最后一次联系距快照时间严格小于相应天数的实例去重。新版由管理员使用网页时触发检查，长期无人访问的运行实例可能未计入。该指标不能推算实时在线人数。每日趋势保留最后一次采样，缺少采样时折线断开。',
      ],
      [
        '分布和下载如何解读？',
        '分布取近 30 天运行实例的最新状态。小于 5 的类别会合并，仍可直接反推时隐藏整个维度。安装管理器下载单独汇总官方分发层的成功整包请求。重试可重复计入，缺少观测时保留空缺。',
      ],
    ],
    en: [
      [
        'Which deployments count?',
        'Both automatic and manual update checks count. Repeated checks from one instance count once. Totals also include voluntary registrations from older clients. Installer downloads and image pulls do not count as deployments.',
      ],
      [
        'How do totals work?',
        'The first recorded check from an instance counts once on that UTC day. Repeated checks and returns after 90-day expiry do not increase the cumulative total. Turning automatic checks off does not reduce past totals. Clearing local state can create a new instance ID and count twice.',
      ],
      [
        'What does running mean?',
        'A deployment counts if its last contact was less than 7 or 30 days before the snapshot. New versions check when an administrator uses the web app, so unattended deployments may be missing. These figures do not measure live users. Daily trends show the last sample of each day. Missing samples leave gaps.',
      ],
      [
        'How are breakdowns and downloads calculated?',
        'Breakdowns use the latest report per deployment running in the last 30 days. Groups under five are combined or the entire breakdown is hidden to prevent direct inference. Downloads count successful full archive requests at the official distribution layer. Retries can count again. Missing observations stay blank.',
      ],
    ],
  },
  privacy: {
    zh: [
      [
        '如何选择是否参与',
        '新版本默认开启自动检查更新，初始化和管理员设置页不再单独显示统计选项。在“系统更新”页关闭“自动检查更新”后，自动请求停止，手动检查仍会计入统计。访问此看板不会触发登记或上报。',
      ],
      [
        '接收的信息',
        '更新检查携带随机生成的实例 UUID、当前版本、部署类型、运行架构和运行系统，不包含账号、组织、对话、文件或模型配置。服务端仅保存实例 UUID 的带密钥摘要，不保存原始 UUID 或原始 IP。',
      ],
      [
        '保存与删除',
        '在线库只保留每个部署的首次与最近联系时间及版本、部署类型、运行架构和系统。失联满 90 天后在首轮清理中删除明细，去重摘要用于避免重复计入累计。无实例标识的历史汇总长期保留。',
      ],
      [
        '网络和备份',
        '网络服务处理连接时可见来源地址。应用仅保留按分钟变化的限流摘要并定时清理，不存原始 IP 和请求体。在线删除后，备份保留期内仍可能存在旧记录。恢复时先隔离核对，不直接恢复未核实的授权。小样本保护无法完全消除对比历史数据的推断风险。',
      ],
    ],
    en: [
      [
        'How participation works',
        'Automatic update checks are enabled by default, with no separate statistics checkbox during setup or in system settings. Turning off automatic update checks on the System update page stops automatic requests. Manual checks still count. Visiting this dashboard never triggers a check or a count.',
      ],
      [
        'What the service receives',
        'Update checks carry a random deployment UUID, current version, edition, runtime architecture and operating system. They exclude accounts, organizations, chats, files and model settings. The service stores a keyed digest of the UUID and never stores the raw UUID or raw IP address.',
      ],
      [
        'Retention and stopping',
        'Online records keep only first and last contact times plus version, edition, architecture and operating system. Records inactive for 90 days are deleted at the next cleanup and leave running counts and breakdowns. A deduplication digest prevents recounting the same instance; historical totals without instance IDs are retained indefinitely.',
      ],
      [
        'Network and backups',
        'Network providers see source addresses during a connection. The application stores temporary minute-based rate limit digests and discards raw IPs and request bodies. Deleted records may remain in backups for the retention period. Restores are isolated and unverified authorizations are excluded. Comparing historical data can still reveal changes in small groups.',
      ],
    ],
  },
}

export function Guide({ t, page }: { t: Labels; page: GuidePage }) {
  const chinese = t === zh
  const links = [
    [endpoints.summary, t.title],
    [endpoints.trends, t.trend],
    [endpoints.distributions, t.distributions],
    [endpoints.downloads, t.downloads],
    [endpoints.installationsBadge, t.total],
    [endpoints.runningBadge, t.running_30d],
  ] as const
  return (
    <article className="mx-auto max-w-3xl py-8 sm:py-14">
      <a className="nav-link" href={pageLink(t)}>
        <ArrowLeft size={16} />
        {t.home}
      </a>
      <h1 className="my-6 text-3xl font-bold">{t[page]}</h1>
      {page === 'api' ? (
        <>
          <p className="text-body mb-6 leading-7">
            {chinese
              ? '以下 GET 地址无需登录。四个 JSON 响应的 as_of 必须一致。stale 表示数据延迟，null 表示未知或受保护。趋势和下载可使用 range=30d、90d、1y 或 all。'
              : 'These GET endpoints are public. Match as_of across all four JSON responses. A stale status signals delayed data. A null value means unknown or withheld. Trends and downloads accept range=30d, 90d, 1y or all.'}
          </p>
          {links.map(([path, label]) => (
            <a
              className="border-rule flex flex-wrap items-center justify-between gap-2 border-t py-4 text-sm hover:text-brand"
              key={path}
              href={path}
            >
              {label}
              <code
                translate="no"
                className="flex min-w-0 items-center gap-2 wrap-anywhere text-brand"
              >
                {path}
                <ArrowUpRight className="shrink-0" size={16} />
              </code>
            </a>
          ))}
        </>
      ) : (
        guides[page][chinese ? 'zh' : 'en'].map(([title, text]) => (
          <section key={title} className="mb-6">
            <h2 className="heading mb-2">{title}</h2>
            <p className="text-body leading-7">{text}</p>
          </section>
        ))
      )}
      <a
        className="nav-link mt-3"
        href={repository + '/blob/main/docs/statistics/update-check.md'}
      >
        {chinese ? '查看完整统计协议' : 'Full protocol (Chinese)'}
        <ArrowUpRight size={16} />
      </a>
    </article>
  )
}
