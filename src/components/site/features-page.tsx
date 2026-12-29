import { ChevronRight } from 'lucide-react'
import {
  featuresCopy as features,
  siteFeaturesEn as english,
} from '@/content/site'
import { T } from './bilingual'
import { CtaSection } from './cta-section'
import { Ecosystem } from './ecosystem'
import { FeatureToc } from './features-toc'
import { SiteLink } from './site-link'

export function FeaturesPage() {
  const toc = features.toc.map((item, index) => ({
    ...item,
    titleEn: english.groups[index].title,
    count: features.groups[index].items.length,
  }))
  const tocLabel = { zh: features.tocCap, en: english.tocCap }

  return (
    <>
      <header className="ls-page-head">
        <nav className="ls-crumb" aria-label="Breadcrumb">
          <SiteLink zh="/">
            <T zh="首页" en="Home" />
          </SiteLink>
          <ChevronRight aria-hidden="true" />
          <span>
            <T zh="全部功能" en="Features" />
          </span>
        </nav>
        <h1 className="ls-h1">
          <T zh={features.title} en={english.title} />
        </h1>
        <p className="ls-page-lead">
          <T zh={features.lead} en={english.lead} />
        </p>
        <div className="ls-chips">
          <span className="ls-chip">
            <T zh="21 个功能分组" en="21 feature groups" />
          </span>
          <span className="ls-chip">
            <T zh="93 项开源能力" en="93 open-source capabilities" />
          </span>
          <a className="ls-chip ls-link" href="#ecosystem">
            <T zh="模型与集成" en="Models & integrations" />
          </a>
          <a className="ls-chip ls-link" href="#faq">
            <T zh="部署与安全" en="Deployment & security" />
          </a>
        </div>
      </header>

      <div className="ls-container ls-feat-layout">
        <aside className="ls-feat-aside">
          <FeatureToc toc={toc} label={tocLabel} variant="toc" />
        </aside>

        <div className="ls-feat-main">
          <FeatureToc toc={toc} label={tocLabel} variant="index" />

          {features.groups.map((group, groupIndex) => (
            <section
              className="ls-fcard"
              id={group.id}
              key={group.id}
              tabIndex={-1}
            >
              <div className="ls-fcard-head">
                <span className="ls-fnum">{group.n}</span>
                <h2>
                  <T zh={group.title} en={english.groups[groupIndex].title} />
                </h2>
                <span className="ls-fcount">
                  <T zh={group.count} en={`${group.items.length} items`} />
                </span>
              </div>
              <ul className="ls-flist">
                {group.items.map((item, index) => (
                  <li key={index}>
                    <span>
                      <T
                        zh={item}
                        en={english.groups[groupIndex].items[index]}
                      />
                    </span>
                    <span className="ok" aria-hidden="true">
                      ✓
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <Ecosystem />

      <section className="ls-sec" id="faq">
        <div className="ls-container">
          <div className="ls-faq">
            <div className="ls-faq-intro">
              <h2 className="ls-h2">
                <T
                  zh="关于开源、部署与安全"
                  en="Open source, deployment & security"
                />
              </h2>
            </div>
            <div className="ls-faq-acc">
              {features.faq.map((item, index) => (
                <details key={index} open={index === 0}>
                  <summary>
                    <T zh={item.q} en={english.faq[index].q} />
                  </summary>
                  <p className="ls-faq-ans">
                    <T zh={item.a} en={english.faq[index].a} />
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaSection
        title={<T zh={features.cta.title} en={english.cta.title} />}
        body={<T zh={features.cta.body} en={english.cta.body} />}
        actions={features.cta.actions.map((action, index) => ({
          label: <T zh={action.label} en={english.cta.actions[index]} />,
          href: action.href,
          primary: action.primary,
        }))}
      />
    </>
  )
}
