import shared from './shared.json'
import home from './home.json'
import cases from './cases.json'
import contact from './contact.json'
import features from './features.json'
import featuresEn from './features.en.json'
import selfHost from './self-host.json'

/**
 * Bilingual marketing site content, extracted from the 2026-12-24 static
 * draft (index / features / cases / contact) and rendered by the
 * `src/components/site/*` components on top of the NocoBase × deepset
 * design tokens (`src/app/site.css`).
 */
export const siteShared = shared
export const siteHome = home
export const siteCases = cases
export const siteContact = contact
export const siteFeatures = features
export const siteFeaturesEn = featuresEn

export type SiteLang = 'zh' | 'en'
export type PageMeta = { title: string; description: string }

/** Per-page `<title>` / description. The client language switch swaps them. */
export const siteMeta = {
  home: { zh: home.zh.meta, en: home.en.meta },
  features: { zh: features.meta, en: featuresEn.meta },
  cases: { zh: cases.zh.meta, en: cases.en.meta },
  selfHost: { zh: selfHost.zh.meta, en: selfHost.en.meta },
  contact: { zh: contact.zh.meta, en: contact.en.meta },
} satisfies Record<string, Record<SiteLang, PageMeta>>

export type SitePageKey = keyof typeof siteMeta

export const homeZh = home.zh
export const homeEn = home.en
export const casesZh = cases.zh
export const casesEn = cases.en
export const selfHostZh = selfHost.zh
export const selfHostEn = selfHost.en
export const contactZh = contact.zh
export const contactEn = contact.en
export const sharedZh = shared.zh
export const sharedEn = shared.en
export const featuresCopy = features

export type HomeCopy = typeof home.zh
export type CasesCopy = typeof cases.zh
export type CaseDemoId = keyof CasesCopy['demos']
export type CaseDemoCopy = CasesCopy['demos'][CaseDemoId]
export type ContactCopy = typeof contact.zh
export type SharedCopy = typeof shared.zh
export type FeaturesCopy = typeof features
