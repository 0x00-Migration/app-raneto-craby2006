import { expect, test } from 'acdev/test'

test('all declared Steward actions operate on persistent Raneto content', async ({ app, acde }) => {
  if (!app) throw new Error('Expected the Raneto app window')
  const suffix = Date.now().toString(36)
  const categoryName = `Action ${suffix}`
  const title = `Action Article ${suffix}`
  const list = await acde.action('raneto', 'list_articles', {})
  expect(list.ok).toBe(true)
  const seedSlug = list.output.articles[0].slug
  expect((await acde.action('raneto', 'read_article', { slug: seedSlug })).ok).toBe(true)
  expect((await acde.action('raneto', 'search_articles', { query: 'markdown' })).ok).toBe(true)
  expect((await acde.action('raneto', 'search_articles', { query: '知识库' })).ok).toBe(true)

  const category = await acde.action('raneto', 'create_category', { category: categoryName })
  expect(category.ok).toBe(true)
  const created = await acde.action('raneto', 'create_article', { title, category: category.output.slug, body: 'ActionEnglishNeedle 和 动作中文词' })
  expect(created.ok).toBe(true)
  expect((await acde.action('raneto', 'read_article', { slug: created.output.slug })).output.rawMarkdown).toContain('ActionEnglishNeedle')
  expect((await acde.action('raneto', 'search_articles', { query: '动作中文词' })).output.total).toBeGreaterThan(0)
  await app.reload()
  await expect(app.getByRole('heading', { name: /Action/ })).toBeVisible()
  await app.getByRole('link', { name: /Action Article/ }).click()
  await expect(app.getByRole('heading', { name: title })).toBeVisible()

  expect((await acde.action('raneto', 'update_article', { slug: created.output.slug, title: `${title} Edited`, body: 'UpdatedActionNeedle' })).ok).toBe(true)
  expect((await acde.action('raneto', 'read_article', { slug: created.output.slug })).output.rawMarkdown).toContain('UpdatedActionNeedle')
  await app.reload()
  await expect(app.getByRole('link', { name: new RegExp(`${title} Edited`) })).toBeVisible()
  expect((await acde.action('raneto', 'delete_article', { slug: created.output.slug })).output.deleted).toBe(true)
  expect((await acde.action('raneto', 'list_articles', { category: category.output.slug })).output.totalArticles).toBe(0)
  const missing = await acde.action('raneto', 'read_article', { slug: 'missing-action-article' })
  expect(missing.error.code).toBe('not_found')
  const traversal = await acde.action('raneto', 'read_article', { slug: '../outside' })
  expect(traversal.error.code).toBe('invalid_args')
  await app.reload()
  await expect(app.getByRole('link', { name: new RegExp(`${title} Edited`) })).toHaveCount(0)
})
