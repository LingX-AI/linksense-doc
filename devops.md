# LinkSense DevOps

## 生产拓扑

| 项目       | 值                                                 |
| ---------- | -------------------------------------------------- |
| 域名       | `https://linksense.org`                            |
| 服务器     | `47.239.171.167`（SSH 别名 `c-ciss-prod-server`）  |
| 部署目录   | `/root/devops/linksense-site`                      |
| 静态产物   | `/root/devops/linksense-site/site`                 |
| 容器       | `linksense-site-web`（`nginx:1.27-alpine`）        |
| 容器监听   | `127.0.0.1:39031 -> 80`                            |
| 宿主 Nginx | `/www/server/panel/vhost/nginx/linksense.org.conf` |
| 证书目录   | `/www/server/panel/vhost/cert/linksense.org/`      |

站点是 Next.js 静态导出（`output: 'export'`）。服务器不拉代码、不构建镜像；镜像直接使用 Docker Hub 官方 `nginx:1.27-alpine`，只读挂载静态产物和 Nginx 配置。

生产宿主 Nginx 只把 `/doc/`、`/_next/`、`/api/`、`/markdown/`、`/llms.txt`、`/help/`、`/favicon.svg` 和 `/doc-sitemap.xml` 代理到 `127.0.0.1:39031`；`/` 及其它官网路由代理到 `127.0.0.1:39032` 的官网容器。`/brand/` 和 `/media/` 由官网容器提供，因此官网与文档共用同一份 Logo 和社交预览资源。

## 发布流程

使用 Node 24.22.1 和 pnpm 10.34.6，固定生产域名为 `https://linksense.org`。

### 1. 本地构建

```sh
eval "$(fnm env --shell zsh)"
fnm use
SITE_URL=https://linksense.org pnpm build
```

### 2. 上传到临时目录

```sh
COPYFILE_DISABLE=1 tar --no-xattrs -C out -czf - . \
  | ssh c-ciss-prod-server 'set -eu; cd /root/devops/linksense-site; rm -rf site.new; mkdir site.new; tar -xzf - -C site.new; chown -R root:root site.new'
```

### 3. 切换并启动

```sh
ssh c-ciss-prod-server 'set -eu; cd /root/devops/linksense-site; docker compose stop web; rm -rf site.old; mv site site.old; mv site.new site; ./sync.sh'
```

`sync.sh` 会从 `site/_redirects` 重新生成 `nginx/redirects.conf`，然后启动并重启容器。

### 4. 验证

```sh
curl -sI https://linksense.org/ | head -1
curl -s https://linksense.org/ | grep -o 'rel="canonical"[^>]*'
curl -s -o /dev/null -w '%{http_code}\n' https://linksense.org/doc/zh-CN/
curl -sI https://linksense.org/help/x | grep -i '^location'
ssh c-ciss-prod-server 'docker inspect -f "{{.State.Health.Status}}" linksense-site-web'
```

### 5. 清理旧版本

确认容器 healthy 且页面正常后再删除：

```sh
ssh c-ciss-prod-server 'rm -rf /root/devops/linksense-site/site.old'
```

回滚：在删除 `site.old` 前，停容器，把当前 `site` 移走，把 `site.old` 换回 `site`，再执行 `./sync.sh`。

## 服务器侧文件

- `docker-compose.yml`：Nginx 服务，端口 `127.0.0.1:39031:80`，只读挂载 `site/`、`nginx/default.conf`、`nginx/redirects.conf`。
- `nginx/default.conf`：静态文件、gzip、长缓存、404、目录尾斜杠 301。
- `nginx/redirects.conf`：由 `sync.sh` 从 `site/_redirects` 生成，不要手改。
- `sync.sh`：生成重定向规则，`docker compose up -d`，再 `docker compose restart web`。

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

## 域名与证书

- GoDaddy DNS：`linksense.org` 和 `www.linksense.org` 的 A 记录指向 `47.239.171.167`。
- 宿主 Nginx：80 端口保留 ACME 验证目录，其余 301 到 HTTPS；443 反代 `127.0.0.1:39031`；`www` 301 到 apex。
- 证书：Let's Encrypt，由 `acme.sh` 自动续期，证书安装在 `/www/server/panel/vhost/cert/linksense.org/`，续期后自动 reload Nginx。
- 旧域名：`linksense.guygubaby.top` 通过 Cloudflare `guygubaby.top` 区域的 Redirect Rule 301 到 `https://linksense.org`，保留路径和查询参数。

## 注意

- 本项目固定使用 `127.0.0.1:39031`，不要占用或影响服务器上的其他服务。
- 不要修改其他站点 vhost 或其他项目的容器。
- 当前没有 CI/CD；发布依赖本机构建和上述手工步骤。
