import express from 'express';
import getAuthContext from '../upstream/app/functions/getAuthContext.js';
import { assertEditorSession, lineDiff } from './kbFeatures.js';

export function createFeaturesRouter(config) {
  const router = express.Router();
  const store = config.featureStore;
  const auth = (req, res, next) => { try { assertEditorSession(req.session); next(); } catch (e) { res.status(e.status).json({ error: { code: e.code, message: e.message } }); } };
  const error = (res, e) => res.status(e.status || 500).json({ error: { code: e.code || 'internal_error', message: e.status ? e.message : 'Feature request failed' } });
  router.get('/api/export', async (req, res) => { try { const text = await store.exportOne(req.query.slug); res.set('Content-Type', 'text/markdown; charset=utf-8').set('Content-Disposition', 'attachment; filename="article.md"').send(text); } catch (e) { error(res, e); } });
  router.get('/api/export-all', async (_req, res) => res.set('Content-Disposition', 'attachment; filename="raneto-knowledge-base.json"').json({ format: 'raneto-knowledge-base', version: 1, articles: await store.exportAll() }));
  router.post('/api/import', auth, async (req, res) => { try { res.json({ output: await store.importMarkdown(req.body || {}) }); } catch (e) { error(res, e); } });
  router.get('/api/quick-index', async (_req, res) => res.json(await store.quickIndex()));
  router.get('/api/history', async (req, res) => { try { const revisions = await store.history(req.query.slug); const current = await store.exportOne(req.query.slug); res.json({ revisions: revisions.map((r) => ({ id: r.id, diff: lineDiff(r.content, current), content: r.content })) }); } catch (e) { error(res, e); } });
  router.post('/api/history/restore', auth, async (req, res) => { try { res.json({ output: await store.restoreHistory(req.body?.slug, req.body?.id) }); } catch (e) { error(res, e); } });
  router.get('/api/trash', async (_req, res) => res.json({ items: await store.trash() }));
  router.post('/api/trash/restore', auth, async (req, res) => { try { res.json({ output: await store.restoreTrash(req.body?.slug) }); } catch (e) { error(res, e); } });
  router.get('/api/tags', async (_req, res) => res.json({ tags: await store.tags() }));
  router.get('/api/tags/:tag', async (req, res) => res.json({ articles: (await store.tags()).filter((x) => x.tag.toLowerCase() === req.params.tag.toLowerCase()) }));
  router.get(/^\/_tags(?:\/([^/]+))?$/, async (req, res) => { const selected = req.params[0] ? decodeURIComponent(req.params[0]) : null; const tags = await store.tags(); res.render('feature', { config, lang: config.lang, meta: { title: selected ? `Tag: ${selected}` : 'Tags' }, body_class: 'feature-tags', feature: 'tags', isTrash: false, tags: selected ? [] : [...new Set(tags.map((x) => x.tag))].map((tag) => ({ tag, encodedTag: encodeURIComponent(tag) })), articles: selected ? tags.filter((x) => x.tag.toLowerCase() === selected.toLowerCase()) : [], ...getAuthContext(config, req.session) }); });
  router.get('/_trash', async (req, res) => res.render('feature', { config, lang: config.lang, meta: { title: 'Trash' }, body_class: 'feature-trash', feature: 'trash', isTrash: true, articles: await store.trash(), ...getAuthContext(config, req.session) }));
  router.get(/^\/_history\/(.+)$/, async (req, res) => { try { const slug = decodeURIComponent(req.path.slice('/_history/'.length)); const revisions = await store.history(slug); const current = await store.exportOne(slug); res.render('feature', { config, lang: config.lang, meta: { title: 'History' }, body_class: 'feature-history', feature: 'history', isTrash: false, slug, revisions: revisions.map((r) => ({ ...r, diff: lineDiff(r.content, current) })), ...getAuthContext(config, req.session) }); } catch (e) { res.status(e.status || 500).send(e.message); } });
  router.get('/_quick-open', (_req, res) => res.redirect('/'));
  return router;
}
