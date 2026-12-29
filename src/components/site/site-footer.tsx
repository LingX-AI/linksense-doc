import { sharedEn, sharedZh } from '@/content/site'
import { Brand } from '../brand'
import { T } from './bilingual'
import { SiteLink } from './site-link'

export function SiteFooter() {
  const zh = sharedZh.footer
  const en = sharedEn.footer

  return (
    <footer className="ls-foot">
      <div className="ls-foot-in">
        <div className="ls-foot-cols">
          <div className="ls-foot-brand">
            <SiteLink zh="/" ariaLabel="LinkSense">
              <Brand className="ls-site-brand" />
            </SiteLink>
            <p>
              <T zh={zh.about} en={en.about} />
            </p>
          </div>
          {zh.columns.map((column, columnIndex) => {
            const enColumn = en.columns[columnIndex]
            return (
              <div key={column.title}>
                <h2>
                  <T zh={column.title} en={enColumn?.title ?? column.title} />
                </h2>
                <ul>
                  {column.links.map((link, linkIndex) => {
                    const enLink = enColumn?.links[linkIndex]
                    return (
                      <li key={link.href + linkIndex}>
                        <SiteLink zh={link.href} en={enLink?.href}>
                          <T zh={link.label} en={enLink?.label ?? link.label} />
                        </SiteLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
        <div className="ls-foot-bar">
          <span>
            <T zh={zh.bottom[0]} en={en.bottom[0]} />
          </span>
          <span>
            <T zh={zh.bottom[1]} en={en.bottom[1]} />
          </span>
        </div>
      </div>
    </footer>
  )
}
