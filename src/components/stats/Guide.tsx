import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { endpoints } from '../../lib/statistics/paths'
import { pageLink, repository, zh } from './labels'
import type { Labels, GuidePage } from './labels'

const guides = {
  method: {
    zh: [
      [
        '哪些部署参与统计？',
        '仅统计已启用社区统计并完成登记的 LinkSense 实例。共享登记状态的多个副本只计一次。检查更新、下载管理器和拉取镜像都不会自动登记。',
      ],
      [
        '如何计算新增和累计？',
        '首次有效登记在服务端接收当日增加一次。UTC 零点起算今日新增。保留回执的恢复、重新授权和重复请求不会增加累计，退出也不扣减历史汇总。清空本地状态后重新登记可能重复计数。',
      ],
      [
        '“运行”代表什么？',
        '登记和有效心跳均算一次联系。近 7 天或 30 天按最后一次联系距快照时间严格小于相应天数的实例去重。该指标只反映一段时间内运行过的实例，无法推算实时在线人数。每日趋势保留最后一次采样，缺少采样时折线断开。',
      ],
      [
        '分布和下载如何解读？',
        '分布取近 30 天运行实例的最新状态。小于 5 的类别会合并，仍可直接反推时隐藏整个维度。安装管理器下载单独汇总官方分发层的成功整包请求。重试可重复计入，缺少观测时保留空缺。',
      ],
    ],
    en: [
      [
        'Which deployments count?',
        'Only LinkSense deployments that enable statistics and complete registration count. Replicas sharing one registration count once. Checking for updates, downloading the installer and pulling an image do not register a deployment.',
      ],
      [
        'How do totals work?',
        'The first successful registration counts once on the day it reaches the service. Days begin at midnight UTC. Retries, renewals and restorations with a receipt leave the total unchanged. Withdrawals preserve past totals. Losing local state may lead to double counting.',
      ],
      [
        'What does running mean?',
        'A deployment counts if its last registration or heartbeat was less than 7 or 30 days before the snapshot. This measures activity during that period. It cannot tell you how many people are online now. Daily trends show the last sample of each day. Missing samples leave gaps.',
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
        '新安装时，若部署策略允许，初始化页面会预选社区统计。只有在提交时选择参与且管理员创建成功后，实例才会登记。登记后约每 24 小时上报一次，无需管理员登录。升级不改变原有选择。管理员可随时在系统设置中查看发送内容并撤回。访问此看板不会触发登记或上报。',
      ],
      [
        '接收的信息',
        '登记和心跳仅提供随机实例 UUID、版本、部署类型、运行架构和宿主系统。凭据和许可用于校验授权。服务端记录接收时间。请勿发送账号、组织、对话、文件或模型配置。',
      ],
      [
        '保存与删除',
        '在线库只保留每个部署的最新状态及必要的校验信息。撤回确认后删除明细，下一次快照移出运行数和分布。失联满 90 天后在首轮清理中删除。离线停发时远端清除可能尚未确认。无实例标识的历史汇总长期保留。',
      ],
      [
        '网络和备份',
        '网络服务处理连接时可见来源地址。应用仅保留按分钟变化的限流摘要并定时清理，不存原始 IP 和请求体。在线删除后，备份保留期内仍可能存在旧记录。恢复时先隔离核对，不直接恢复未核实的授权。小样本保护无法完全消除对比历史数据的推断风险。',
      ],
    ],
    en: [
      [
        'Participation is optional',
        'On new installations where reporting is allowed, setup preselects community statistics. A deployment registers only if reporting is selected on the submitted form and the administrator account is created successfully. It then reports about every 24 hours, even without an administrator signed in. Upgrades keep existing choices. Administrators can review the data and withdraw in system settings. Visiting this dashboard never triggers registration or reporting.',
      ],
      [
        'What the service receives',
        'Registration and heartbeats carry a random deployment UUID, version, edition, runtime architecture and host OS. Credentials and permits verify authorization. The service records receipt times. Do not send accounts, organizations, chats, files or model settings.',
      ],
      [
        'Retention and withdrawal',
        'Only the latest state and necessary verification data are kept online. Confirmed withdrawal deletes the record and removes it from running counts and breakdowns at the next snapshot. Inactive records are removed at the first cleanup after 90 days. Offline withdrawal may leave deletion unconfirmed. Historical aggregates without deployment IDs are retained indefinitely.',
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
        href={repository + '/blob/main/docs/statistics/protocol.md'}
      >
        {chinese ? '查看完整统计协议' : 'Full protocol (Chinese)'}
        <ArrowUpRight size={16} />
      </a>
    </article>
  )
}
