import { ArrowRight, ChevronRight, Database, Server } from 'lucide-react'
import { homeEn, homeZh, selfHostEn, selfHostZh } from '@/content/site'
import { docsPath } from '@/lib/i18n'
import { T } from './bilingual'
import { CtaSection } from './cta-section'
import { Journey } from './journey'
import { SiteLink } from './site-link'
import { Terminal } from './terminal'

const editions = [
  { id: 'core', name: 'Core', icon: Server, cpu: 4, storage: 60 },
  { id: 'full', name: 'Full', icon: Database, cpu: 8, storage: 120 },
] as const

export function SelfHostPage() {
  const zh = selfHostZh
  const en = selfHostEn

  return (
    <>
      <header className="ls-page-head">
        <nav className="ls-crumb" aria-label="Breadcrumb">
          <SiteLink zh="/">
            <T zh="首页" en="Home" />
          </SiteLink>
          <ChevronRight aria-hidden="true" />
          <span>
            <T zh="自托管" en="Self-host" />
          </span>
        </nav>
        <h1 className="ls-h1">
          <T zh={zh.title} en={en.title} />
        </h1>
        <p className="ls-page-lead">
          <T zh={zh.lead} en={en.lead} />
        </p>
      </header>

      <div className="ls-container">
        <section className="pt-8 pb-12" aria-labelledby="editions-title">
          <h2 className="ls-h2" id="editions-title">
            <T zh="选择部署配置" en="Choose Core or Full" />
          </h2>
          <div className="mt-6 grid gap-[var(--gap-card)] sm:grid-cols-2">
            {editions.map(({ id, name, icon: Icon, cpu, storage }) => (
              <article className="ls-card" key={id}>
                <span className="ic">
                  <Icon aria-hidden="true" />
                </span>
                <h3>{name}</h3>
                <p>
                  <T zh={zh.editions[id]} en={en.editions[id]} />
                </p>
                <p className="ls-edition-resources">
                  <T
                    zh={`评估起点 · ${cpu} vCPU · ${storage} GiB SSD 可用空间`}
                    en={`Evaluation starting point · ${cpu} vCPU · ${storage} GiB free SSD space`}
                  />
                </p>
                <div className="mt-auto pt-2">
                  <SiteLink
                    className="ls-link"
                    zh={docsPath('zh', `deploy/${id}/`)}
                    en={docsPath('en', `deploy/${id}/`)}
                  >
                    <T
                      zh={`${name} 安装指南`}
                      en={`${name} installation guide`}
                    />
                    <ArrowRight aria-hidden="true" />
                  </SiteLink>
                </div>
              </article>
            ))}
          </div>
          <p className="ls-lead">
            <T
              zh="部署前，请查阅各配置的 Docker 内存要求。"
              en="Check the Docker memory requirements before choosing a profile."
            />{' '}
            <SiteLink
              className="ls-link"
              zh={docsPath('zh', 'deploy/')}
              en={docsPath('en', 'deploy/')}
            >
              <T zh="查看部署要求" en="Deployment requirements" />
              <ArrowRight aria-hidden="true" />
            </SiteLink>
          </p>
        </section>
      </div>

      <section className="ls-sec ls-deploy" id="install">
        <div className="ls-container ls-deploy-grid">
          <div>
            <h2 className="ls-h2">
              <T zh={zh.install.title} en={en.install.title} />
            </h2>
            <p className="ls-lead">
              <T zh={zh.install.body} en={en.install.body} />
            </p>
            <SiteLink
              className="ls-link"
              zh={docsPath('zh', 'deploy/prepare/')}
              en={docsPath('en', 'deploy/prepare/')}
            >
              <T zh={zh.install.guide} en={en.install.guide} />
              <ArrowRight aria-hidden="true" />
            </SiteLink>
          </div>
          <Terminal zh={homeZh.deploy.terminal} en={homeEn.deploy.terminal} />
        </div>
      </section>

      <section className="ls-sec" id="rollout">
        <div className="ls-container">
          <h2 className="ls-h2">
            <T zh="面向团队上线" en="Roll out to your team" />
          </h2>
          <p className="ls-lead">
            <T
              zh="管理员先配置模型和权限，成员再运行任务、共享成果，并把可复用的流程接入现有系统。"
              en="Set up models and access first. Then help members run tasks, share results, and bring reusable workflows into the tools they already use."
            />
          </p>
          <Journey zh={homeZh.journey} en={homeEn.journey} />
        </div>
      </section>

      <CtaSection
        title={<T zh="需要团队部署支持？" en="Need help with rollout?" />}
        body={
          <T
            zh="可以和我们讨论部署资源、模型接入、权限配置和系统集成。"
            en="Talk to us about deployment resources, model access, permissions, or integrations."
          />
        }
        actions={[
          {
            label: <T zh="联系团队" en="Contact us" />,
            href: '/contact/#services',
            primary: true,
          },
        ]}
      />
    </>
  )
}
