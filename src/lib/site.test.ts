import assert from 'node:assert/strict'
import test from 'node:test'
import { docsPath, homePath } from './i18n'
import {
  caseDemoTimeline,
  nextDemoStep,
  reviewTimeline,
} from './workspace-demo-playback'
import {
  releaseReviewMarkdown,
  releaseReviewModelExcerpt,
  releaseReviewPrivacy,
} from './release-review-sample'
import { sitePageMetadata, siteRoutes } from './site'
import {
  siteFeatures,
  siteFeaturesEn,
  siteHome,
  siteCases,
  siteContact,
  siteMeta,
  siteShared,
} from '@/content/site'

test('marketing routes stay local to the unified site', () => {
  assert.equal(homePath('en'), '/')
  assert.equal(homePath('zh'), '/zh/')
  assert.deepEqual(siteRoutes, {
    home: '/',
    features: '/features/',
    cases: '/cases/',
    selfHost: '/self-hosted/',
    contact: '/contact/',
  })
  assert.equal(docsPath('en'), '/doc/')
  assert.equal(
    docsPath('zh', 'user-guide/mcp/connect-and-manage/'),
    '/doc/zh-CN/user-guide/mcp/connect-and-manage/',
  )
})

test('each homepage language has its own metadata and canonical URL', () => {
  for (const lang of ['en', 'zh'] as const) {
    const metadata = sitePageMetadata('home', lang)
    assert.equal(metadata.title, siteHome[lang].meta.title)
    assert.equal(metadata.alternates?.canonical, homePath(lang))
    assert.deepEqual(metadata.alternates?.languages, {
      en: '/',
      'zh-CN': '/zh/',
    })
  }
})

test('direct visits to marketing pages default to English metadata', () => {
  for (const page of ['features', 'cases', 'selfHost', 'contact'] as const) {
    const metadata = sitePageMetadata(page)
    assert.equal(metadata.title, siteMeta[page].en.title)
    assert.equal(metadata.alternates?.canonical, siteRoutes[page])
  }
})

test('navigation points to locale-aware page destinations', () => {
  for (const lang of ['en', 'zh'] as const) {
    const { links, try: trial } = siteShared[lang].nav
    assert.deepEqual(
      links.map(({ href }) => href),
      [
        siteRoutes.features,
        siteRoutes.cases,
        siteRoutes.selfHost,
        docsPath(lang),
      ],
    )
    assert.deepEqual(
      siteHome[lang].hero.actions.map(({ href, primary }) => [href, primary]),
      [
        [trial.href, true],
        [siteRoutes.selfHost, false],
      ],
    )
  }
})

test('product content keeps its bilingual sections and rollout steps', () => {
  const { zh, en } = siteHome
  assert.equal(zh.hero.title.length, 2)
  assert.equal(en.hero.title.length, 2)
  assert.equal(zh.trial.steps.length, 3)
  assert.equal(zh.why.cards.length, 6)
  assert.equal(zh.why.eco.groups.length, 6)
  assert.equal(zh.cases.cards.length, 3)
  assert.equal(zh.journey.phases.length, 2)
  for (const copy of [zh, en]) {
    const steps = copy.journey.phases.flatMap((phase) => phase.steps)
    assert.equal(steps.length, copy.journey.details.length)
    assert.deepEqual(
      steps.map((step) => Number(step.n)),
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
    )
  }
  assert.equal(zh.journey.details.length, 9)
  assert.equal(zh.faq.items.length, 6)
})

test('release review holds the completed conversation before starting again', () => {
  for (const lang of ['en', 'zh'] as const) {
    const review = siteHome[lang].hero.releaseReview
    const timeline = reviewTimeline(review.activity.length)
    assert.equal(review.starterTasks.length, 4)

    let step = 0
    const phases = timeline.map(() => {
      const { phase } = timeline[step]
      step = nextDemoStep(step, timeline.length)
      return phase
    })
    assert.deepEqual(phases, [
      'new-task',
      'draft',
      'activity',
      'masking',
      ...review.activity.slice(1).map(() => 'activity'),
      'answer',
    ])
    assert.deepEqual(
      timeline.flatMap((step) =>
        step.phase === 'activity' ? [step.activityIndex] : [],
      ),
      review.activity.map((_, index) => index),
    )
    assert.deepEqual(timeline.at(-1), { phase: 'answer', duration: 5000 })
    assert.equal(timeline[step].phase, 'new-task')
  }
})

test('each case demo runs its own activities before holding the result and restarting', () => {
  const ids = ['case-01', 'case-02', 'case-03'] as const

  for (const lang of ['en', 'zh'] as const) {
    const { articles, demos } = siteCases[lang]
    assert.deepEqual(
      articles.map(({ id }) => id),
      ids,
    )
    assert.deepEqual(Object.keys(demos), ids)

    for (const id of ids) {
      const { activities } = demos[id]
      const timeline = caseDemoTimeline(activities.length)
      assert.equal(activities.length, siteCases.en.demos[id].activities.length)
      assert.deepEqual(
        timeline.map(({ phase }) => phase),
        ['new-task', 'draft', ...activities.map(() => 'activity'), 'answer', 'result'],
      )
      assert.deepEqual(timeline.at(-1), { phase: 'result', duration: 5000 })
      assert.equal(nextDemoStep(timeline.length - 1, timeline.length), 0)
    }
  }
})

test('case demo deliverables match the task results in both languages', () => {
  for (const lang of ['en', 'zh'] as const) {
    const {
      'case-01': inventory,
      'case-02': school,
      'case-03': manufacturing,
    } = siteCases[lang].demos
    const [sku, ledger, counted, variance] = inventory.output.table.rows[0]
    assert.equal(Number(counted) - Number(ledger), variance)
    assert.ok(inventory.answer.includes(String(sku)))
    assert.equal(school.knowledge.length, 2)
    assert.equal(school.output.sections.length, 3)
    const revision = manufacturing.output.badge.match(/\d+/)?.[0]
    assert.ok(
      revision &&
        manufacturing.answer.includes(revision) &&
        manufacturing.output.excerpt.includes(revision),
    )
  }
})

test('release review masks the attachment owner in the model excerpt', () => {
  const { ownerEmail, maskedOwner } = releaseReviewPrivacy
  for (const lang of ['en', 'zh'] as const) {
    const review = siteHome[lang].hero.releaseReview
    const modelExcerpt = releaseReviewModelExcerpt(review)
    const markdown = releaseReviewMarkdown(review)
    assert.doesNotMatch(review.prompt, /api[_ -]?key|密钥/i)
    assert.ok(modelExcerpt.includes(review.rollbackCheck.label))
    assert.ok(modelExcerpt.includes(maskedOwner))
    for (const text of [review.prompt, modelExcerpt, markdown]) {
      assert.ok(!text.includes(ownerEmail))
    }
    assert.ok(!markdown.includes(maskedOwner))
  }
})

test('features page lists 21 groups and 93 items', () => {
  const groups = siteFeatures.groups
  assert.equal(groups.length, 21)
  assert.equal(siteFeatures.toc.length, 21)
  const total = groups.reduce((n, group) => n + group.items.length, 0)
  assert.equal(total, 93)
  assert.equal(siteFeatures.faq.length, 4)
  assert.deepEqual(
    siteFeatures.toc.map((item) => item.id),
    groups.map((group) => group.id),
  )
  assert.deepEqual(
    siteFeaturesEn.groups.map((group) => [group.id, group.items.length]),
    groups.map((group) => [group.id, group.items.length]),
  )
  assert.equal(siteFeaturesEn.faq.length, siteFeatures.faq.length)
  assert.equal(
    siteFeaturesEn.cta.actions.length,
    siteFeatures.cta.actions.length,
  )
})

test('cases page keeps three editorial case studies', () => {
  const zh = siteCases.zh
  const en = siteCases.en
  assert.equal(zh.articles.length, 3)
  assert.equal(en.articles.length, 3)
  assert.equal(zh.index.length, 3)
  for (const lang of ['zh', 'en'] as const) {
    assert.deepEqual(
      siteHome[lang].cases.cards.map((card) => card.href),
      siteCases[lang].articles.map((article) => `/cases/#${article.id}`),
    )
  }
  for (const article of zh.articles) {
    assert.ok(article.id.startsWith('case-0'))
    assert.equal(article.facts.length, 3)
    assert.ok(article.blocks.team.ps.length > 0)
    assert.ok(article.blocks.pains.lis.length > 0)
    assert.ok(article.blocks.tasks.lis.length > 0)
  }
  assert.equal(siteContact.zh.services.form.options.length, 4)
  assert.equal(siteContact.en.services.form.optionsEn.length, 4)
})
