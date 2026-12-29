export function reviewTimeline(activityCount: number) {
  const activities = Array.from(
    { length: activityCount },
    (_, activityIndex) => ({
      phase: 'activity' as const,
      activityIndex,
      duration: 900,
    }),
  )
  return [
    { phase: 'new-task', duration: 1200 },
    { phase: 'draft', duration: 1750 },
    ...activities.slice(0, 1),
    { phase: 'masking', duration: 2800 },
    ...activities.slice(1),
    { phase: 'answer', duration: 5000 },
  ] as const
}

export function caseDemoTimeline(activityCount: number) {
  return [
    { phase: 'new-task', duration: 1200 },
    { phase: 'draft', duration: 1800 },
    ...Array.from({ length: activityCount }, (_, activityIndex) => ({
      phase: 'activity' as const,
      activityIndex,
      duration: 1900,
    })),
    { phase: 'answer', duration: 2600 },
    { phase: 'result', duration: 5000 },
  ] as const
}

export function nextDemoStep(step: number, timelineLength: number) {
  return (step + 1) % timelineLength
}
