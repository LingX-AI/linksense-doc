import { homeEn, homeZh } from '@/content/site'
import { BiLabel, T, Tt } from './bilingual'

export function Ecosystem() {
  const zh = homeZh.why.eco
  const en = homeEn.why.eco

  return (
    <section
      className="ls-container"
      id="ecosystem"
      aria-labelledby="ecosystem-title"
    >
      <BiLabel zh={zh.label} en={en.label} />
      <h2 className="ls-h2" id="ecosystem-title">
        <Tt zh={zh.title} en={en.title} />
      </h2>
      <p className="ls-lead">
        <T zh={zh.body} en={en.body} />
      </p>
      <div className="ls-eco-groups">
        {zh.groups.map((group, groupIndex) => {
          const other = en.groups[groupIndex]
          return (
            <div className="ls-eco-row" key={group.n}>
              <div className="ls-eco-meta">
                <span className="ls-eco-n">{group.n}</span>
                <h3>
                  <T zh={group.name} en={other.name} />
                </h3>
                <p>
                  <T zh={group.desc} en={other.desc} />
                </p>
              </div>
              <div className="ls-eco-logos">
                {group.logos.map((logo) => (
                  <a
                    key={logo.name}
                    className="ls-logo-box"
                    href={logo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={logo.name}
                    aria-label={logo.name}
                  >
                    <img src={logo.logo} alt={logo.name} loading="lazy" />
                  </a>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
