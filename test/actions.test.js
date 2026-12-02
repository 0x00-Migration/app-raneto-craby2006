import { afterEach, beforeEach, expect, test } from 'bun:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createActionHandlers } from '../src/actionsRouter.js';

let dir;
let handlers;
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'raneto-actions-'));
  await fs.mkdir(path.join(dir, 'Docs'));
  await fs.writeFile(path.join(dir, 'Docs', 'seed.md'), '---\ntitle: Seed Article\n---\nEnglishNeedle 知识检索词\n');
  handlers = createActionHandlers({ content_dir: dir, searchExtraLanguages: [], page_sort_meta: 'sort', show_on_home_default: true, show_on_menu_default: true, excerpt_length: 300, base_url: '', image_url: '/images' });
});
afterEach(async () => fs.rm(dir, { recursive: true, force: true }));

test('all seven actions use Raneto content and guard invalid paths', async () => {
  expect((await handlers.list_articles({})).totalArticles).toBe(1);
  expect((await handlers.read_article({ slug: 'Docs/seed' })).title).toBe('Seed Article');
  expect((await handlers.search_articles({ query: 'EnglishNeedle' })).total).toBe(1);
  expect((await handlers.search_articles({ query: '知识检索词' })).total).toBe(1);
  const category = await handlers.create_category({ category: '中文分类' });
  expect(category.created).toBe(true);
  const created = await handlers.create_article({ title: '新建文章', category: category.slug, body: 'body keyword' });
  expect((await handlers.read_article({ slug: created.slug })).rawMarkdown).toContain('body keyword');
  expect((await handlers.update_article({ slug: created.slug, title: 'Edited', body: 'updated' })).title).toBe('Edited');
  expect((await handlers.search_articles({ query: 'updated' })).total).toBe(1);
  await expect(handlers.create_article({ title: '新建文章', category: category.slug })).rejects.toMatchObject({ code: 'already_exists', status: 409 });
  await expect(handlers.read_article({ slug: '../outside' })).rejects.toMatchObject({ code: 'invalid_args', status: 400 });
  await expect(handlers.read_article({ slug: 'missing' })).rejects.toMatchObject({ code: 'not_found', status: 404 });
  expect((await handlers.delete_article({ slug: created.slug })).deleted).toBe(true);
  await expect(handlers.read_article({ slug: created.slug })).rejects.toMatchObject({ code: 'not_found', status: 404 });
});
