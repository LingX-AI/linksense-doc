import type { HomeCopy } from '@/content/site'

export const releaseReviewPrivacy = {
  ownerEmail: 'release-ops@example.test',
  maskedOwner: '{{EMAIL_423093835385d421}}',
}

export function releaseReviewModelExcerpt(
  review: HomeCopy['hero']['releaseReview'],
) {
  const { label, result } = review.rollbackCheck
  return [
    `${review.checkColumn},${review.resultColumn},${review.ownerColumn}`,
    `${label},${result},${releaseReviewPrivacy.maskedOwner}`,
  ].join('\n')
}

export function releaseReviewMarkdown(
  review: HomeCopy['hero']['releaseReview'],
) {
  return `# ${review.title}\n\n**${review.recommendation}**\n\n## ${review.blocker}\n\n${review.evidence} [1]\n\n## ${review.nextStepLabel}\n\n${review.nextStep}\n\n[1] ${review.citation}. ${review.rule}\n`
}
