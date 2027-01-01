# LinkSense 官网与文档自部署

一个 Next.js 进程同时提供官网、文档、`/stats/` 看板、`/stats/badges/`、`/api/stats/v1/` 和自动更新检查接口 `/api/update/check/`。统计启用时使用一份本机 SQLite 文件。无需另建域名、定时服务或数据库容器。下面描述目标配置，现网尚未切换。

## 运行条件

- 使用 Node 24 和锁定的 pnpm 版本。`pnpm install --frozen-lockfile` 后运行 `pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build`、`pnpm verify:static` 和 `pnpm verify:server`。后两项分别检查预渲染内容和临时生产包。原生驱动自带 x64、ARM64 的预编译文件，镜像在目标架构上构建和验证。
- [PR 工作流](.github/workflows/verify.yml)在 x64 和 ARM64 临时 Linux 运行器上构建、验证镜像。合并后从 `main` 手动运行 [Publish website image](.github/workflows/publish-image.yml)，发布 `linux/amd64` 镜像 `ghcr.io/lingx-ai/linksense-doc-site:sha-<完整提交号>`。工作流不切换线上服务。
- 核对发布日志中的摘要。目标服务器按 `ghcr.io/lingx-ai/linksense-doc-site@sha256:<摘要>` 拉取已审核镜像，使用 [compose.yml](compose.yml) 启动。不要上传源码或把旧的静态目录挂到应用上。
- 主机给 Compose 提供 `LINKSENSE_DOC_IMAGE`（审核过的不可变镜像引用）、`LINKSENSE_DOC_PORT`（独立的回环端口）和 `LINKSENSE_DOC_ENV_FILE`（受控配置文件的绝对路径）。运行配置文件放在代码和镜像之外，只允许服务运维账号读取。不要把配置值写入命令、日志、前端变量或构建参数。
- 使用稳定的 Compose 项目名和本地命名卷。容器以 `node` 用户运行，卷挂在 `/data`，仅此用户有读写权限。SQLite 主文件、WAL、共享内存文件必须在同一目录。预发布、开发和线上使用不同的卷、密钥和来源地址。不要让多台主机通过网络文件系统写同一个库。

## 统计配置

| 运行时变量 | 约束 |
| --- | --- |
| `STATS_DATABASE_PATH` | 绝对路径，Compose 固定为 `/data/statistics.sqlite`。必须在 Web 根目录之外。 |
| `STATS_SIGNING_KEY` | 独立生成并安全保存的 32 字节随机值，按 64 位小写十六进制编码。恢复时须沿用原密钥，变更会使历史回执无法验证，已计数的更新检查实例也会被重新计入。 |
| `STATS_IMPORT_TOKEN` | 同格式的另一随机值，仅提供给可信下载汇总导入方。不得与签名密钥共用。 |
| `STATS_REQUEST_LIMIT`、`STATS_DAILY_LIMIT` | 1 至 9 位正整数，分别限制每分钟写入和 UTC 日首次计入数。删除单列每分钟额度。更新检查在可信反代模式下使用独立来源限流桶，触发限流时只跳过计数，不阻断版本查询。 |
| `STATS_TRUST_PROXY` | 默认 `false`，旧协议使用共享限额，更新检查不按来源限流。仅当服务只允许可信反代访问且反代强制覆写 `X-Real-IP` 时设为 `true`。 |

直接运行 Next.js 时，未配置统计或配置无效时统计接口返回 503，官网、文档和更新查询仍可用。配置缺项或格式错误时会记录 `Invalid statistics configuration`，修正后需重启。目录暂不可用时统计定时任务下一轮重试。首次打开时 Drizzle 应用 [已提交的迁移](migrations/)，启动时和之后每 15 分钟清理失效数据并发布快照。保留旧库时先核对迁移记录。严禁将示例数据写入正式库。旧独立实现没有已确认的生产数据，本次未导入任何历史明细。

## 接入与核验

1. 上线前在独立环境以独立卷核验 `docker compose config --quiet`，拉取获准的镜像，再通过 `docker compose up -d --no-build` 启动。先核对 `/api/stats/v1/summary/` 返回的 `status` 和 `as_of`，再核对中英文官网、看板、两枚 SVG、搜索及旧链接。重建后必须读到原库。生产验收只做只读核对。
2. 旧拓扑将文档和官网分流到不同容器。切换时将两者、`/_next/`、`/brand/`、`/fonts/`、`/media/`、`/stats/`、统计 API 和 `/api/update/check/` 一并转到同一 Next.js 服务（`/api/` 通用转发规则已覆盖 `/api/update/check/`，不得只放行 `/api/stats/`）。保留 `/raw/`、`/hf/`、`/manager/` 等现有独立分发规则及证书校验路径。先核对冲突和目标端口，不修改其他站点。
3. 反代保留 Host、HTTPS 和方法，原样转发统计路径及授权头，禁止缓存写请求、缓存错误和跨域跳转。写接口必须带尾斜杠（包括 `POST /api/update/check/`），客户端禁止跟随重定向。禁止为统计 API 与更新检查留存原始地址、头、查询、请求体、令牌、追踪或错误转储。核对主机和外部平台策略后方可放行。
4. 核实备份窗口，按[恢复演练](docs/statistics/protocol.md#恢复演练)在隔离环境验证 `daily` 和 `update_dedup` 来自同一恢复点，确保已计数实例不会重复累计，已撤回的记录不会恢复参与。只有可信分发层能导入四平台单日汇总，缺失值保持未知。

## 静态镜像与反向代理

### GitHub raw 代理 `/raw/`

安装入口脚本通过 `https://linksense.org/raw/LingX-AI/linksense/<commit>/...` 获取 bootstrap 和网络诊断文件。该路径由宿主 Nginx vhost `/www/server/panel/vhost/nginx/linksense.org.conf` 中的 `location ^~ /raw/` 反向代理 `raw.githubusercontent.com`（上游名 `linksense_raw_github`），使用宝塔共享缓存 `cache_one`，`200` 缓存 5 分钟。`linksense.org` 不可达时，客户端回退 GitHub raw。

修改该 location 前先备份 vhost 文件，`nginx -t` 通过后执行 `/www/server/nginx/sbin/nginx -s reload`。历史备份形如 `linksense.org.conf.bak-<timestamp>`。

### HuggingFace tokenizer 静态镜像 `/hf/`

Full 安装使用的 5 个 tokenizer 文件（`Qwen/Qwen3-Embedding-4B`，约 16 MB，按发布清单中的 revision 固定）静态存放在 `/www/wwwroot/linksense-static/hf/<repo>/resolve/<revision>/`，由 vhost 中的 `location ^~ /hf/` 直接提供，响应带 `Cache-Control: public, max-age=31536000, immutable`。安装器默认按 `linksense.org/hf` → `hf-mirror.com` → `huggingface.co` 顺序下载，并按发布清单 SHA-256 校验，换源不影响完整性。

镜像由 `/www/wwwroot/linksense-static/sync-tokenizer.sh` 维护：

- 每次运行先从 `https://linksense.org/raw/LingX-AI/linksense/main/deploy/release/tokenizer.lock.json` 读取主分支的 tokenizer lock（失败时回退 GitHub raw），再按其中的 repository/revision/files 从 HuggingFace 下载到对应目录；只新增，不删除旧 revision。
- 定时任务：systemd timer `linksense-tokenizer-sync.timer` 每天 04:17（±5 分钟）运行 `linksense-tokenizer-sync.service`，日志追加到 `/www/wwwroot/linksense-static/sync.log`。
- 手动更新（例如发版前立即同步）：`ssh c-ciss-prod-server 'sh /www/wwwroot/linksense-static/sync-tokenizer.sh'`。
- 某个 revision 尚未同步时，安装器会自动回退 HuggingFace / hf-mirror，不会安装失败。

查看状态：`systemctl list-timers linksense-tokenizer-sync.timer`、`systemctl status linksense-tokenizer-sync.service`、`tail /www/wwwroot/linksense-static/sync.log`。
