# linksense-doc

English | [简体中文](README.zh-CN.md)

The LinkSense website, documentation in six languages and community dashboard share one self-hosted Next.js / Fumadocs application. The website and docs are pre-rendered at build time. Statistics run in the same Node.js process.

## Technology and sources

- Next.js 16.4.6, React 19.2.9, Fumadocs UI/Core 16.0.10, Fumadocs MDX 13.0.7, and Tailwind CSS v4.
- Marketing pages use a light theme with Noto Sans, Noto Sans SC for Simplified Chinese, IBM Plex Mono for code, and `#1966e2` brand blue. The design reference is in `docs/design-reference/`. English is the default on the website, and the language dropdown links to the Chinese homepage at `/zh/`. Other marketing pages switch languages in place and remember your selection.
- Statistics use SQLite, Drizzle, Zod, TanStack Query and Recharts. Visiting the site never registers a deployment.
- Upstream commit: `d254f1842dc3d08d60f2269e2c9d4c9876a3dfbc`. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and the [original license](licenses/new-api-docs-v1.LICENSE) for the MIT notice. LinkSense's own text and branding are not relicensed under MIT or CC0.

The public upstream home page belongs to the New API documentation portal and uses a gradient hero. No confirmed public source repository has been found for the black-hole marketing page at `www.newapi.ai`; this project does not claim to use its original source. See the [source investigation](docs/newapi-reference.md).

## Local development

Use Node 24 as specified in `.node-version`, satisfying the upstream requirement `^24.22.1`, and pnpm 10.34.6:

```sh
pnpm install
pnpm dev
```

The development site runs at `http://127.0.0.1:18731`. A single Next.js process handles Markdown/MDX, navigation, and web pages; no sibling product checkout or separate documentation service is required.

```sh
pnpm build
pnpm preview
```

`pnpm build` assembles `.next/standalone` with pre-rendered pages, search indexes, assets and migrations. `pnpm preview` listens on loopback. Without statistics configuration, the site works and shows no statistics. Run `pnpm verify:static` to check the built pages and links and `pnpm verify:server` to exercise the production bundle, restart and withdrawal against disposable storage.

## Routes and content

| Path                                                       | Content                                                                                 |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `/`                                                        | English homepage (default)                                                              |
| `/zh/`                                                     | Chinese homepage                                                                       |
| `/features/`                                               | Full feature list (21 groups, 93 items), models and integrations, and FAQs             |
| `/cases/`                                                  | Three editorial practice cases (background, pain points, usage, tasks, fit)             |
| `/self-hosted/`                                            | Core and Full, the installer, and the team rollout walkthrough                        |
| `/contact/`                                                | About, services, partnerships, contact (forms open a prefilled `mailto:`)               |
| `/stats/` (English by default), `/stats/?lang=zh` (Chinese) | Deployment counts, trends, distributions, downloads, methodology, privacy and public APIs |
| `/doc/`                                                    | English documentation (default)                                                         |
| `/doc/zh-CN/`                                              | Chinese documentation                                                                   |
| `/doc/es-ES/`, `/doc/pt-BR/`, `/doc/fr-FR/`, `/doc/ja-JP/` | Spanish, Brazilian Portuguese, French, and Japanese documentation                       |
| `/llms.txt`                                                | Build-generated AI documentation index linking to Markdown content in all six languages |

The website and documentation share one domain. Documentation links and language switching retain the `/doc/` prefix. Existing `/doc/en-US/` links remain supported.

- Website text: `src/content/site/*.json` (bilingual) rendered by `src/components/site/*`.
- Documentation: `content/docs/{en,zh,es,pt,fr,ja}/`. The four newly added translations were generated automatically.
- The documentation home directs readers to deployment, the first task, administration, and development. The Fumadocs sidebar has four fixed, collapsible sections: Deployment and Getting Started, User Guide, Administrator Guide, and Developer Guide. It has at most two levels and does not change with the current guide.
- Related short articles are combined into continuous topic pages. The left sidebar lists topics, while the right table of contents shows the full heading hierarchy. Legacy article URLs redirect to the corresponding sections through `public/_redirects`.
- Shared theme: `src/app/global.css` and `src/app/site.css` (tokens scoped to `.ls-site`; docs keep the Fumadocs theme). Design tokens and blueprints live in `docs/design-reference/`.
- Documentation search: Fumadocs and Orama, with language-specific tokenization. Indexes are exported at build time, and the browser loads only the selected language for local search. The legacy `/api/search` index retains English and Chinese for older clients; there is no search service or model API.
- Product-embedded help is maintained in the product repository. This repository maintains the public documentation.

The plain text used by “Copy Markdown” is also exported from the same MDX at build time, so the content does not need a separate copy.

`/llms.txt` is generated from the current documentation directory. It lists the topics in the sidebar without duplicating hidden legacy deployment reference pages. The website and documentation footers link to it, and page headers reference the same index via `rel="describedby"`.

## Self-hosting

Use the [operations guide](devops.md) for the single container, persistent SQLite volume and proxy requirements. `SITE_URL` sets the canonical domain at build time and defaults to `https://linksense.org`. Next.js reads `public/_redirects` to resolve legacy documentation, case and installation links.

Both automatic and manual update checks contribute to deployment counts. The [update-check protocol](docs/statistics/update-check.md) covers fields, deduplication, retention and privacy limits. The legacy [registration protocol](docs/statistics/protocol.md) remains for older clients. The [acceptance record](docs/statistics/acceptance.md) distinguishes isolated test results from outstanding live checks.
