import assert from 'node:assert/strict'
import test from 'node:test'
import { selfHostedPath } from './i18n'
import { docsPath, locales, siteLocales, sitePath } from './marketing/site'

test('marketing routes stay local to the unified site', () => {
  assert.equal(docsPath('en'), '/doc/')
  assert.equal(docsPath('zh', 'user-guide/mcp/connect-and-manage/'), '/doc/zh-CN/user-guide/mcp/connect-and-manage/')
  assert.equal(sitePath('cases', 'en'), '/use-cases')
  assert.equal(sitePath('hosting', 'ja'), '/ja/self-hosted')
  assert.equal(selfHostedPath('en'), '/self-hosted/')
  assert.equal(selfHostedPath('zh'), '/zh/self-hosted/')
})

test('every supported locale has the complete marketing route set', () => {
  for (const locale of locales) {
    const prefix = locale === 'en' ? '' : `/${locale}`
    assert.equal(sitePath('home', locale), prefix || '/')
    assert.equal(sitePath('cases', locale), `${prefix}/use-cases`)
    assert.equal(sitePath('hosting', locale), `${prefix}/self-hosted`)
    assert.equal(
      docsPath(locale),
      locale === 'en' ? '/doc/' : `/doc/${siteLocales[locale].code}/`,
    )
  }
})
