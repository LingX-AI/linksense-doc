# 自动检查更新统计协议

新版本不再提供独立的统计勾选、统计弹窗或统计设置页，而是把实例计数合并到默认开启的自动检查更新中。管理员在「系统更新」页关闭「自动检查更新」后，不再发送自动检查。

## 请求与响应

客户端向 `https://linksense.org/api/update/check/` 发送 JSON（路径必须带尾斜杠，服务端不做重定向），不携带 Bearer Token：

```json
{
  "id": "c5a38276-8ade-4ead-bb42-f3262f73dc89",
  "version": "v0.3.16",
  "edition": "core",
  "arch": "amd64",
  "os": "linux"
}
```

- `id`：实例本地随机生成的 UUID v4，首次检查时写入系统设置并持久保存，与账号、组织和设备无关。
- `version`：接受 `vX.Y.Z`（各段 1–6 位）或 `unknown`，`v0.0.0` 归为 `unknown`。
- `edition`：`core` 或 `full`。
- `arch`：`amd64`、`arm64` 或 `unknown`。
- `os`：`linux`、`macos` 或 `unknown`。

请求体上限 1,024 字节，必须为 `application/json`，不接受查询参数和额外字段。错误统一返回 `{ "error": "..." }` 并带 `Cache-Control: no-store`：400 参数或查询串无效、404 路径不符（非 POST 由框架返回 404/405）、413 超长、415 媒体类型不符、429 上游 GitHub 限流（`rate_limited`）、502 上游响应无效或超长（`invalid_response`）、503 上游或响应不可用（`unavailable`）。站内请求限流不会向客户端返回 429。

在 `TRUST_PROXY=true` 且能读到合法 `X-Real-IP` 时，更新检查使用独立的按来源限流桶（上限为 `REQUEST_LIMIT` 的 5 倍，不与旧协议共用计数）；未开启可信反代时不按 IP 限流。站内限流、统计配置缺失、写入冲突（同一实例 60 秒内只写一次最近联系时间）或统计库写入失败只会跳过本次计数，不影响返回最新版本信息。

成功时返回最新 GitHub 正式版信息（`version`、`name`、`published_at`、`url`、`release_notes`），不跟随重定向，最多缓存 5 分钟；上游短时故障时回退到最近一次成功结果并限频重试。

## 存储、去重与保留

- 服务端计算 `HMAC-SHA256(SIGNING_KEY, "update-instance:" + id)`，**在 `installations` 与 `update_dedup` 中只保存摘要，不保存原始 UUID，也不保存原始 IP**。网络传输层仍能看到连接来源。
- 实例的在线状态、版本、部署类型、架构、系统和首次/最近联系时间写入现有 `installations` 表，供 `/api/stats/v1/*` 与 `/stats/` 看板统一汇总；实例在 90 天无联系后由 `cleanup` 删除明细。
- 用于避免「90 天清理后再次上线被重复计入累计」的哈希单独保存在 `update_dedup`（仅 HMAC 摘要与首次出现时间，不含版本、环境信息或 IP）。累计历史（`daily`）与去重哈希长期保留。
- 首次计入受每日 `DAILY_LIMIT` 上限保护，超出当日上限的首次请求只返回版本信息、不写入统计，保证「近 30 天运行数 ≤ 累计实例数」。更新检查行使用空凭据与内部标记，不能通过旧 `/api/stats/v1/` 的心跳、撤回或许可接口修改。旧客户端历史自愿登记接口在过渡期内保留兼容。

开发与测试环境应在客户端侧关闭自动检查或使用非生产 `NODE_ENV` 默认关闭，避免写入生产统计库。
