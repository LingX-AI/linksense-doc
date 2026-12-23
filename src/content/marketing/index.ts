import {
  defaultLocale,
  isSiteLocale,
  type SiteLocale,
} from '@/lib/marketing/site'
import { en, type SiteCopy } from './en'
import { es } from './es'
import { pt } from './pt'
import { fr } from './fr'
import { ja } from './ja'
import { zh } from './zh'

export const siteCopy: Record<SiteLocale, SiteCopy> = { en, zh, es, pt, fr, ja }

export function getCopy(locale: unknown): SiteCopy {
  return siteCopy[isSiteLocale(locale) ? locale : defaultLocale]
}

export function getUseCases(copy: SiteCopy['cases']) {
  return [
    {
      id: 'procurement',
      audience: copy.teams,
      title: copy.procurement,
      body: copy.procurementBody,
      inputs: copy.procurementInputs,
      output: copy.procurementOutput,
      review: copy.procurementReview,
    },
    {
      id: 'reporting',
      audience: copy.operations,
      title: copy.brief,
      body: copy.briefBody,
      inputs: copy.briefInputs,
      output: copy.briefOutput,
      review: copy.briefReview,
    },
    {
      id: 'knowledge',
      audience: copy.enablement,
      title: copy.knowledge,
      body: copy.knowledgeBody,
      inputs: copy.knowledgeInputs,
      output: copy.knowledgeOutput,
      review: copy.knowledgeReview,
    },
    {
      id: 'systems',
      audience: copy.integration,
      title: copy.systems,
      body: copy.systemsBody,
      inputs: copy.systemsInputs,
      output: copy.systemsOutput,
      review: copy.systemsReview,
    },
  ] as const
}
