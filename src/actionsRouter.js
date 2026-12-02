import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import contentsHandler from '../upstream/app/core/contents.js';
import pageHandler from '../upstream/app/core/page.js';
import searchHandler from '../upstream/app/core/search.js';
import processors from '../upstream/app/functions/contentProcessors.js';

const definitions = ['list_articles', 'read_article', 'search_articles', 'create_article', 'update_article', 'delete_article', 'create_category'];
const fail = (status, code, message) => Object.assign(new Error(message), { status, code });

function safeSegment(value, label) {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0') || value.includes('\\') || path.posix.isAbsolute(value) || value.split('/').includes('..')) {
    throw fail(400, 'invalid_args', `Invalid ${label}`);
  }
  const clean = value.trim().replace(/^\/+|\/+$/g, '');
  if (!clean || clean.split('/').some((part) => !part || part === '.' || part.startsWith('.'))) throw fail(400, 'invalid_args', `Invalid ${label}`);
  return clean;
}

function within(root, relative) {
  const resolved = path.resolve(root, relative);
  if (resolved === path.resolve(root) || !resolved.startsWith(path.resolve(root) + path.sep)) throw fail(400, 'invalid_args', 'Path is outside content directory');
  return resolved;
}

async function ensureNoSymlinkEscape(root, target, mustExist = false) {
  const relative = path.relative(root, target);
  let cursor = root;
  for (const part of relative.split(path.sep)) {
    cursor = path.join(cursor, part);
    try {
      const stat = await fs.lstat(cursor);
      if (stat.isSymbolicLink()) throw fail(400, 'invalid_args', 'Symlink paths are not allowed');
    } catch (error) {
      if (error.code === 'ENOENT' && !mustExist) break;
      if (error.status) throw error;
      if (error.code !== 'ENOENT') throw error;
      throw fail(404, 'not_found', 'Article not found');
    }
  }
}

const slugFromTitle = (text) => text.trim().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();

export function createActionHandlers(config) {
  const root = path.resolve(config.content_dir);
  const articleTarget = (slug) => {
    const clean = safeSegment(slug, 'slug').replace(/\.md$/i, '');
    return { slug: clean, file: within(root, `${clean}.md`) };
  };
  return {
    async list_articles(args = {}) {
      const categories = await contentsHandler('', config);
      const selected = args.category ? safeSegment(args.category, 'category') : null;
      const rows = [];
      for (const category of categories) {
        if (selected && (category.is_index || category.slug !== selected)) continue;
        for (const article of category.files || []) rows.push({ slug: article.slug, title: article.title, path: `${article.slug}.md` });
      }
      return { categories: categories.filter((item) => item.is_directory).map(({ slug, title }) => ({ slug, title })), articles: rows, totalArticles: rows.length };
    },
    async read_article({ slug }) {
      const target = articleTarget(slug);
      await ensureNoSymlinkEscape(root, target.file, true);
      const rawMarkdown = await fs.readFile(target.file, 'utf8');
      const page = await pageHandler(target.file, config);
      if (!page) throw fail(404, 'not_found', 'Article not found');
      const meta = processors.processMeta(rawMarkdown);
      return { slug: page.slug, title: page.title, description: meta.description || '', sort: Number(meta.sort || 0), body: page.body, rawMarkdown };
    },
    async search_articles({ query }) {
      if (typeof query !== 'string' || !query.trim()) throw fail(400, 'invalid_args', 'query is required');
      const results = await searchHandler(query.trim(), config);
      return { query, total: results.length, results: results.map(({ slug, title, excerpt }) => ({ slug, title, excerpt })) };
    },
    async create_article(args) {
      if (typeof args?.title !== 'string' || !args.title.trim()) throw fail(400, 'invalid_args', 'title is required');
      const title = args.title.trim();
      const name = slugFromTitle(title);
      if (!name) throw fail(400, 'invalid_args', 'Invalid title');
      const category = args.category ? safeSegment(args.category, 'category') : '';
      const relative = [category, `${name}.md`].filter(Boolean).join('/');
      const file = within(root, relative);
      await ensureNoSymlinkEscape(root, file);
      await fs.mkdir(path.dirname(file), { recursive: true });
      const metadata = { title };
      if (args.description) metadata.description = String(args.description);
      if (Number.isFinite(args.sort)) metadata.sort = Number(args.sort);
      const source = `---\n${Object.entries(metadata).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n\n${args.body || ''}\n`;
      try { await fs.writeFile(file, source, { flag: 'wx' }); } catch (error) { if (error.code === 'EEXIST') throw fail(409, 'already_exists', 'Article already exists'); throw error; }
      return { slug: relative.replace(/\.md$/, ''), title, category: category || null, path: relative };
    },
    async update_article(args) {
      const target = articleTarget(args?.slug);
      await ensureNoSymlinkEscape(root, target.file, true);
      const previous = await fs.readFile(target.file, 'utf8');
      await config.featureStore?.snapshot(target.slug, previous);
      const oldMeta = processors.processMeta(previous);
      const meta = { title: args.title ?? oldMeta.title ?? processors.slugToTitle(target.slug) };
      const description = args.description ?? oldMeta.description;
      if (description) meta.description = description;
      const sort = args.sort ?? oldMeta.sort;
      if (sort !== undefined && sort !== '') meta.sort = Number(sort);
      const body = args.body === undefined ? processors.stripMeta(previous) : String(args.body);
      await fs.writeFile(target.file, `---\n${Object.entries(meta).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n\n${body}\n`);
      return { slug: target.slug, title: String(meta.title), description: String(meta.description || ''), sort: Number(meta.sort || 0) };
    },
    async delete_article({ slug }) {
      const target = articleTarget(slug);
      await ensureNoSymlinkEscape(root, target.file, true);
      try { await fs.rename(target.file, `${target.file}.del`); } catch (error) { if (error.code === 'ENOENT') throw fail(404, 'not_found', 'Article not found'); throw error; }
      return { slug: target.slug, deleted: true };
    },
    async create_category({ category }) {
      if (typeof category !== 'string' || !category.trim()) throw fail(400, 'invalid_args', 'category is required');
      const slug = safeSegment(category, 'category');
      const dir = within(root, slug);
      await ensureNoSymlinkEscape(root, dir);
      try { await fs.mkdir(dir, { recursive: false }); } catch (error) { if (error.code === 'EEXIST') throw fail(409, 'already_exists', 'Category already exists'); throw error; }
      return { category, slug, created: true };
    },
  };
}

export function createActionsRouter(config) {
  const router = express.Router();
  const handlers = createActionHandlers(config);
  for (const name of definitions) router.post(`/${name}`, async (req, res) => {
    try { res.json({ output: await handlers[name](req.body || {}) }); }
    catch (error) { res.status(error.status || 500).json({ error: { code: error.code || 'internal_error', message: error.status ? error.message : 'Action failed' } }); }
  });
  return router;
}
