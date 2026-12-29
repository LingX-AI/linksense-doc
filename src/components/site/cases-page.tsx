import { ArrowRight, ArrowUp, ChevronRight } from 'lucide-react'
import {
  casesEn,
  casesZh,
  homeEn,
  homeZh,
  type CaseDemoId,
} from '@/content/site'
import { T } from './bilingual'
import { CaseWorkspaceDemo } from './case-workspace-demo'
import { CtaSection } from './cta-section'
import { ReadingProgress } from './reading-progress'
import { SiteLink } from './site-link'
import { InviteCard, StoryCard } from './story-card'

type Block = { label: string; ps: string[]; lis: string[] }
type Article = {
  id: CaseDemoId
  no: string
  sector: string
  title: string
  facts: string[]
  blocks: Record<'team' | 'pains' | 'how' | 'tasks' | 'why', Block>
}

const BLOCKS = ['team', 'pains', 'how', 'tasks', 'why'] as const

/** Splits `**Task name**：one sentence` into a title + description. */
function splitTask(text: string) {
  const match = /^\*\*(.+?)\*\*\s*[：:]\s*(.*)$/.exec(text)
  if (match) return { title: match[1], desc: match[2] }
  return { title: '', desc: text.replaceAll('**', '') }
}

function CaseArticle({
  zh,
  en,
  next,
}: {
  zh: Article
  en: Article
  next?: { zh: Article; en: Article }
}) {
  return (
    <article className="ls-case" id={zh.id} aria-labelledby={`${zh.id}-title`}>
      <header className="ls-case-head">
        <p className="ls-story-kicker">
          <T zh={`${zh.sector} · 场景示例`} en={`${en.sector} example`} />
        </p>
        <h2 className="ls-case-title" id={`${zh.id}-title`}>
          <T zh={zh.title} en={en.title} />
        </h2>
        <div className="ls-case-meta">
          {zh.facts.map((fact, index) => (
            <span className="ls-case-fact" key={index}>
              <T zh={fact} en={en.facts[index] ?? fact} />
            </span>
          ))}
        </div>
      </header>
      <CaseWorkspaceDemo
        caseId={zh.id}
        content={{
          zh: { copy: casesZh.demos[zh.id], ui: homeZh.hero.releaseReview },
          en: { copy: casesEn.demos[zh.id], ui: homeEn.hero.releaseReview },
        }}
      />

      <div className="ls-case-body">
        <nav className="ls-case-outline" aria-labelledby={`${zh.id}-outline`}>
          <b id={`${zh.id}-outline`}>
            <T zh="本篇目录" en="In this scenario" />
          </b>
          {BLOCKS.map((key) => (
            <a href={`#${zh.id}-${key}`} key={key}>
              <T zh={zh.blocks[key].label} en={en.blocks[key].label} />
            </a>
          ))}
        </nav>
        <div className="ls-case-content">
          {BLOCKS.map((key) => {
            const block = zh.blocks[key]
            const enBlock = en.blocks[key]
            const sectionId = `${zh.id}-${key}`
            if (key === 'tasks') {
              return (
                <section className="ls-case-block" key={key} id={sectionId}>
                  <h3 className="ls-case-h">
                    <T zh={block.label} en={enBlock.label} />
                  </h3>
                  <div className="ls-task-grid">
                    {block.lis.map((item, index) => {
                      const zhTask = splitTask(item)
                      const enTask = splitTask(enBlock.lis[index] ?? item)
                      return (
                        <div className="ls-task" key={index}>
                          <b>
                            <T zh={zhTask.title} en={enTask.title} />
                          </b>
                          <span>
                            <T zh={zhTask.desc} en={enTask.desc} />
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            }
            if (key === 'pains') {
              return (
                <section className="ls-case-block" key={key} id={sectionId}>
                  <h3 className="ls-case-h">
                    <T zh={block.label} en={enBlock.label} />
                  </h3>
                  <ul className="ls-pain-lines">
                    {block.lis.map((item, index) => (
                      <li key={index}>
                        <T zh={item} en={enBlock.lis[index] ?? item} />
                      </li>
                    ))}
                  </ul>
                </section>
              )
            }
            if (key === 'why') {
              return (
                <section className="ls-whybox" key={key} id={sectionId}>
                  <h3>
                    <T zh={block.label} en={enBlock.label} />
                  </h3>
                  {block.ps.map((paragraph, index) => (
                    <p key={index}>
                      <T zh={paragraph} en={enBlock.ps[index] ?? paragraph} />
                    </p>
                  ))}
                </section>
              )
            }
            return (
              <section className="ls-case-block" key={key} id={sectionId}>
                <h3 className="ls-case-h">
                  <T zh={block.label} en={enBlock.label} />
                </h3>
                {block.ps.map((paragraph, index) => (
                  <p key={index}>
                    <T zh={paragraph} en={enBlock.ps[index] ?? paragraph} />
                  </p>
                ))}
              </section>
            )
          })}
        </div>
      </div>

      <div className="ls-case-more">
        <a className="ls-link" href="#case-index">
          <ArrowUp aria-hidden="true" />
          <T zh="返回案例列表" en="All use cases" />
        </a>
        {next && (
          <a className="ls-link" href={`#${next.zh.id}`}>
            <T
              zh={`下一篇 · ${next.zh.sector}`}
              en={`Next · ${next.en.sector}`}
            />
            <ArrowRight aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  )
}

export function CasesPage() {
  const zh = casesZh
  const en = casesEn
  const hz = homeZh
  const he = homeEn
  const articles = zh.articles.map((article, index) => ({
    zh: article as Article,
    en: en.articles[index] as Article,
  }))

  return (
    <>
      <ReadingProgress />

      <header className="ls-page-head">
        <nav className="ls-crumb" aria-label="Breadcrumb">
          <SiteLink zh="/">
            <T zh="首页" en="Home" />
          </SiteLink>
          <ChevronRight aria-hidden="true" />
          <span>
            <T zh={zh.crumb.label} en={en.crumb.label} />
          </span>
        </nav>
        <h1 className="ls-h1">
          <T zh={zh.title} en={en.title} />
        </h1>
        <p className="ls-page-lead">
          <T zh={zh.lead} en={en.lead} />
        </p>
      </header>

      <div className="ls-container" id="case-index">
        <h2 className="sr-only" id="case-index-title">
          <T zh="案例列表" en="Use case index" />
        </h2>
        <nav
          className="ls-stories ls-cases-overview"
          aria-labelledby="case-index-title"
        >
          {hz.cases.cards.map((card, index) => (
            <StoryCard
              key={card.href}
              zh={card}
              en={he.cases.cards[index]}
              local
            />
          ))}
        </nav>
      </div>

      <div className="ls-container ls-case-list">
        {articles.map((article, index) => (
          <CaseArticle
            key={article.zh.id}
            zh={article.zh}
            en={article.en}
            next={articles[index + 1]}
          />
        ))}
        <InviteCard zh={hz.cases.invite} en={he.cases.invite} />
      </div>

      <CtaSection
        title={<T zh={zh.cta.title} en={en.cta.title} />}
        body={<T zh={zh.cta.body} en={en.cta.body} />}
        actions={zh.cta.actions.map((action, index) => ({
          label: (
            <T
              zh={action.label}
              en={en.cta.actions[index]?.label ?? action.label}
            />
          ),
          href: action.href,
          hrefEn: en.cta.actions[index]?.href ?? action.href,
          primary: action.primary,
        }))}
      />
    </>
  )
}
