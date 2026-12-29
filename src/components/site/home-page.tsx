import {
  ArrowRight,
  ArrowUpRight,
  Cable,
  Heart,
  Library,
  Server,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react'
import {
  homeEn,
  homeZh,
  sharedEn,
  sharedZh,
  type SiteLang,
} from '@/content/site'
import { docsPath } from '@/lib/i18n'
import { T, Ti, Tt } from './bilingual'
import { CommunityStats } from './community-stats'
import { CtaSection } from './cta-section'
import { DemoVideo } from './demo-video'
import { ReleaseReviewPreview } from './release-review-preview'
import { StoryCard } from './story-card'
import { SiteLink } from './site-link'
import { Terminal } from './terminal'

const valueIcons = [Sparkles, Library, Cable, Workflow, ShieldCheck, Server]

export function HomePage({ lang }: { lang: SiteLang }) {
  const zh = homeZh
  const en = homeEn

  return (
    <>
      <section className="ls-hero" id="start">
        <div className="ls-container ls-hero-grid">
          <div className="ls-hero-copy">
            <h1>
              <span>
                <T zh={zh.hero.title[0]} en={en.hero.title[0]} />
              </span>
              <span className="brand">
                <T zh={zh.hero.title[1]} en={en.hero.title[1]} />
              </span>
            </h1>
            <p>
              <T zh={zh.hero.lead} en={en.hero.lead} />
            </p>
            <div className="ls-actions">
              {zh.hero.actions.map((action, index) => {
                const other = en.hero.actions[index]
                return (
                  <SiteLink
                    key={action.href}
                    zh={action.href}
                    en={other.href}
                    className={
                      action.primary ? 'ls-btn ls-btn-pri' : 'ls-btn ls-btn-sec'
                    }
                  >
                    <T zh={action.label} en={other.label} />
                    {action.primary ? (
                      <ArrowUpRight aria-hidden="true" />
                    ) : (
                      <ArrowRight aria-hidden="true" />
                    )}
                  </SiteLink>
                )
              })}
            </div>
          </div>
          <ReleaseReviewPreview
            review={(lang === 'en' ? en : zh).hero.releaseReview}
          />
        </div>
      </section>

      <section className="ls-sec ls-why" id="why" aria-labelledby="why-title">
        <div className="ls-container">
          <div className="ls-sec-head">
            <h2 className="ls-h2" id="why-title">
              <T
                zh="让 AI 参与团队的日常工作"
                en="Put AI to work across your team"
              />
            </h2>
            <SiteLink className="ls-link" zh="/features/">
              <T zh="查看全部 93 项功能" en="Explore all 93 features" />
              <ArrowRight aria-hidden="true" />
            </SiteLink>
          </div>
          <div className="ls-values">
            {zh.why.cards.map((card, index) => {
              const other = en.why.cards[index]
              const Icon = valueIcons[index]
              return (
                <article className="ls-card ls-value" key={card.n}>
                  <span className="ic">
                    <Icon aria-hidden="true" />
                  </span>
                  <div>
                    <h3>
                      <T zh={card.title} en={other.title} />
                    </h3>
                    <p>
                      <T zh={card.body} en={other.body} />
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section
        className="ls-sec ls-demo"
        id="demo"
        aria-labelledby="demo-title"
      >
        <div className="ls-container ls-demo-grid">
          <DemoVideo
            poster="/site/video-poster.jpg"
            src="/site/linksense-intro.mp4"
            duration={85}
            captionZh={zh.hero.videoCaption}
            captionEn={en.hero.videoCaption}
          />
          <div>
            <h2 className="ls-h2" id="demo-title">
              <T zh={zh.trial.label} en={en.trial.label} />
            </h2>
            <ol className="ls-trial-steps" role="list">
              {zh.trial.steps.map((step, index) => {
                const other = en.trial.steps[index]
                return (
                  <li className="ls-trial-step" key={step.n}>
                    <span className="n" aria-hidden="true">
                      {step.n}
                    </span>
                    <div>
                      <b>
                        <T zh={step.title} en={other.title} />
                      </b>
                      <small>
                        <T zh={step.text} en={other.text} />
                      </small>
                    </div>
                  </li>
                )
              })}
            </ol>
            <SiteLink
              className="ls-link"
              zh={docsPath('zh', 'user-guide/tasks/')}
              en={docsPath('en', 'user-guide/tasks/')}
            >
              <T zh="查看任务指南" en="Read the task guide" />
              <ArrowRight aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      </section>

      <section className="ls-sec" id="cases" aria-labelledby="home-cases-title">
        <div className="ls-container">
          <div className="ls-sec-head">
            <h2 className="ls-h2" id="home-cases-title">
              <Tt zh={zh.cases.title} en={en.cases.title} />
            </h2>
            <SiteLink
              className="ls-link"
              zh={zh.cases.all.href}
              en={en.cases.all.href}
            >
              <T zh={zh.cases.all.label} en={en.cases.all.label} />
              <ArrowRight aria-hidden="true" />
            </SiteLink>
          </div>
          <p className="ls-lead">
            <T zh={zh.cases.lead} en={en.cases.lead} />
          </p>
          <div className="ls-stories">
            {zh.cases.cards.map((card, index) => (
              <StoryCard key={card.href} zh={card} en={en.cases.cards[index]} />
            ))}
          </div>
        </div>
      </section>

      <section
        className="ls-sec ls-deploy"
        id="deploy"
        aria-labelledby="deploy-title"
      >
        <div className="ls-container ls-deploy-grid">
          <div>
            <h2 className="ls-h2" id="deploy-title">
              <T zh={zh.deploy.title} en={en.deploy.title} />
            </h2>
            <p className="ls-lead">
              <T zh={zh.deploy.body} en={en.deploy.body} />
            </p>
            <div className="ls-actions">
              <SiteLink
                className="ls-btn ls-btn-sm ls-btn-sec"
                zh={zh.deploy.action.href}
                en={en.deploy.action.href}
              >
                <T zh={zh.deploy.action.label} en={en.deploy.action.label} />
                <ArrowRight aria-hidden="true" />
              </SiteLink>
            </div>
          </div>
          <Terminal zh={zh.deploy.terminal} en={en.deploy.terminal} />
        </div>
      </section>

      <section
        className="pt-[calc(var(--section-y)/2)]"
        id="open-source"
        aria-labelledby="open-source-title"
      >
        <div className="ls-container">
          <div className="flex flex-col items-start gap-5 rounded-(--r-lg) border border-(--rule) bg-(--paper-2) p-6 sm:p-8 md:flex-row md:items-center md:justify-between md:gap-8">
            <div>
              <h2
                className="ls-h2 flex items-center gap-3"
                id="open-source-title"
              >
                <Heart
                  aria-hidden="true"
                  className="size-5 shrink-0 fill-current text-(--brand)"
                />
                <Tt zh={zh.openSource.title} en={en.openSource.title} />
              </h2>
              <p className="ls-lead">
                <T zh={zh.openSource.body} en={en.openSource.body} />
              </p>
            </div>
            <SiteLink
              className="ls-btn ls-btn-sec shrink-0"
              zh={sharedZh.nav.star.href}
              en={sharedEn.nav.star.href}
            >
              <T zh={zh.openSource.action} en={en.openSource.action} />
              <ArrowUpRight aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      </section>

      <CommunityStats lang={lang} stats={(lang === 'en' ? en : zh).stats} />

      <section
        className="ls-sec ls-home-faq"
        id="faq"
        aria-labelledby="faq-title"
      >
        <div className="ls-container ls-faq">
          <div className="ls-faq-intro">
            <h2 className="ls-h2" id="faq-title">
              <Tt zh={zh.faq.title} en={en.faq.title} />
            </h2>
            <p className="ls-lead">
              <Ti zh={zh.faq.lead} en={en.faq.lead} />
            </p>
          </div>
          <div className="ls-faq-acc">
            {zh.faq.items.map((item, index) => (
              <details key={item.q}>
                <summary>
                  <T zh={item.q} en={en.faq.items[index].q} />
                </summary>
                <p className="ls-faq-ans">
                  <T zh={item.a} en={en.faq.items[index].a} />
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaSection
        title={<T zh="用团队的实际任务试一试" en="Start with a real task" />}
        body={
          <T
            zh="选一项团队已经在做的工作，例如审阅文件或比较方案，在 LinkSense 里做一遍。"
            en="Pick something your team already does, like reviewing a document or comparing options, and run it in LinkSense."
          />
        }
        actions={[
          {
            label: (
              <T zh={sharedZh.nav.try.label} en={sharedEn.nav.try.label} />
            ),
            href: sharedEn.nav.try.href,
            primary: true,
          },
          {
            label: <T zh="自托管" en="Self-host" />,
            href: '/self-hosted/',
            primary: false,
          },
        ]}
      />
    </>
  )
}
