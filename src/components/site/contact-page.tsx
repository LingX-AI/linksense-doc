import { ArrowDown, ArrowUpRight, ChevronRight, Mail } from 'lucide-react'
import { contactEn, contactZh } from '@/content/site'
import { T, Ti } from './bilingual'
import { ReachForm, ServiceForm } from './contact-forms'
import { SiteLink } from './site-link'

export function ContactPage() {
  const zh = contactZh
  const en = contactEn

  return (
    <>
      <header className="ls-page-head">
        <nav className="ls-crumb" aria-label="Breadcrumb">
          <SiteLink zh="/">
            <T zh="首页" en="Home" />
          </SiteLink>
          <ChevronRight aria-hidden="true" />
          <span>
            <T zh="联系我们" en="Contact" />
          </span>
        </nav>
        <h1 className="ls-h1">
          <T zh={zh.title} en={en.title} />
        </h1>
        <p className="ls-page-lead">
          <T
            zh="如果你需要部署 LinkSense、接入现有系统，或想开展合作，可以在这里联系团队。"
            en="Get in touch about deploying LinkSense, integrating your systems, or working with us as a partner."
          />
        </p>
        <nav className="ls-actions" aria-label="Contact options">
          <a className="ls-btn ls-btn-pri" href="#serviceForm">
            <T zh="咨询部署与集成" en="Get deployment help" />
            <ArrowDown aria-hidden="true" />
          </a>
          <a className="ls-btn ls-btn-sec" href="#partners">
            <T zh="伙伴合作" en="Partnerships" />
            <ArrowDown aria-hidden="true" />
          </a>
          <a className="ls-btn ls-btn-sec" href="mailto:hello@linksense.org">
            <Mail aria-hidden="true" />
            hello@linksense.org
          </a>
        </nav>
      </header>

      <section className="ls-sec ls-contact-services" id="services">
        <div className="ls-container ls-contact-grid">
          <div>
            <h2 className="ls-h2">
              <T zh={zh.services.title} en={en.services.title} />
            </h2>
            <div className="ls-contact-offerings">
              {zh.services.cards.map((card, index) => {
                const other = en.services.cards[index]
                return (
                  <article key={card.title}>
                    <h3>
                      <T zh={card.title} en={other.title} />
                    </h3>
                    <p>
                      <T zh={card.body} en={other.body} />
                    </p>
                  </article>
                )
              })}
            </div>
          </div>
          <ServiceForm zh={zh.services.form} en={en.services.form} />
        </div>
      </section>

      <section className="ls-sec" id="partners">
        <div className="ls-container">
          <h2 className="ls-h2">
            <T zh={zh.partners.title} en={en.partners.title} />
          </h2>
          <div className="ls-partner-grid">
            {zh.partners.cards.map((card, index) => {
              const other = en.partners.cards[index]
              return (
                <div key={card.id} id={card.id} className="ls-card ls-partner">
                  <span className="ls-partner-tag">
                    <T zh={card.tag} en={other.tag} />
                  </span>
                  <h3>
                    <T zh={card.title} en={other.title} />
                  </h3>
                  <p className="ls-partner-who">
                    <T zh={card.who} en={other.who} />
                  </p>
                  <ul>
                    {card.bullets.map((bullet, bulletIndex) => (
                      <li key={bulletIndex}>
                        <T
                          zh={bullet}
                          en={other.bullets[bulletIndex] ?? bullet}
                        />
                      </li>
                    ))}
                  </ul>
                  <SiteLink
                    className="ls-link ls-partner-link"
                    zh={card.link.href}
                    en={other.link.href}
                  >
                    <T zh={card.link.label} en={other.link.label} />
                    <ArrowUpRight aria-hidden="true" />
                  </SiteLink>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="ls-sec ls-reach" id="reach-us">
        <div className="ls-container">
          <h2 className="ls-h2">
            <T zh={zh.reach.title} en={en.reach.title} />
          </h2>
          <div className="ls-contact-grid">
            <ul className="ls-contact-list">
              {zh.reach.items.map((item, index) => (
                <li key={index}>
                  <Ti zh={item} en={en.reach.items[index] ?? item} />
                </li>
              ))}
            </ul>
            <ReachForm zh={zh.reach.form} en={en.reach.form} />
          </div>
        </div>
      </section>

      <section className="ls-sec ls-contact-sec" id="about">
        <div className="ls-container">
          <h2 className="ls-h2">
            <T zh={zh.about.label} en={en.about.label} />
          </h2>
          <div className="ls-about-prose">
            {zh.about.paragraphs.map((paragraph, index) => (
              <p key={index}>
                <T
                  zh={paragraph}
                  en={en.about.paragraphs[index] ?? paragraph}
                />
              </p>
            ))}
          </div>
          <div className="ls-res-row">
            {zh.about.links.map((link, index) => {
              const other = en.about.links[index]
              return (
                <SiteLink
                  key={link.href}
                  zh={link.href}
                  en={other?.href}
                  className="ls-res-link"
                >
                  <T zh={link.label} en={other?.label ?? link.label} />
                  <ArrowUpRight aria-hidden="true" />
                </SiteLink>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
