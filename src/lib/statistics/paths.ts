export const dashboardPath = '/stats/'

export const endpoints = {
  summary: '/api/stats/v1/summary/',
  trends: '/api/stats/v1/trends/',
  distributions: '/api/stats/v1/distributions/',
  downloads: '/api/stats/v1/downloads/',
  installationsBadge: '/stats/badges/installations.svg',
  runningBadge: '/stats/badges/running.svg',
} as const
