import fs from 'node:fs/promises';
import path from 'node:path';
import processors from '../upstream/app/functions/contentProcessors.js';

const front = (text) => processors.processMeta(text);
const body = (text) => processors.stripMeta(text);
export function parseTags(markdown) {
  const value = front(markdown).tags;
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String).map((tag) => tag.trim()).filter(Boolean);
  return String(value).replace(/^\[|\]$/g, '').split(',').map((tag) => tag.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
}
export function extractToc(markdown) {
  const seen = new Map();
  return body(markdown).split(/\r?\n/).flatMap((line) => {
    const match = /^(##|###)\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) return [];
    const text = match[2].replace(/[*`_~]/g, '').trim();
    const base = text.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
    const n = seen.get(base) || 0; seen.set(base, n + 1);
    return [{ level: match[1].length, text, id: `${base}${n ? `-${n}` : ''}` }];
  });
}
export function lineDiff(previous, current) {
  const old = previous.split(/\r?\n/), next = current.split(/\r?\n/);
  const rows = [];
  for (const line of old) if (!next.includes(line)) rows.push({ kind: 'removed', text: line });
  for (const line of next) if (!old.includes(line)) rows.push({ kind: 'added', text: line });
  return rows;
}
export function assertEditorSession(session) {
  if (!session?.loggedIn) throw Object.assign(new Error('Login required'), { status: 401, code: 'unauthorized' });
}
const safe = (value) => {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0') || value.includes('\\') || path.posix.isAbsolute(value) || value.split('/').some((p) => !p || p === '.' || p === '..' || p.startsWith('.'))) throw Object.assign(new Error('Invalid path'), { status: 400, code: 'invalid_args' });
  return value.trim();
};
const within = (root, value) => { const target = path.resolve(root, value); if (!target.startsWith(path.resolve(root) + path.sep)) throw Object.assign(new Error('Invalid path'), { status: 400, code: 'invalid_args' }); return target; };
async function assertSafe(root, target, missingOk = false) {
  let cur = root;
  for (const part of path.relative(root, target).split(path.sep)) { cur = path.join(cur, part); try { if ((await fs.lstat(cur)).isSymbolicLink()) throw Object.assign(new Error('Symlink paths are not allowed'), { status: 400, code: 'invalid_args' }); } catch (e) { if (e.code === 'ENOENT' && missingOk) break; if (e.status) throw e; if (e.code === 'ENOENT') throw Object.assign(new Error('Not found'), { status: 404, code: 'not_found' }); throw e; } }
}
export function createFeatureStore(config) {
  const root = path.resolve(config.content_dir), data = path.resolve(config.data_dir || process.env.ACDE_APP_DATA || process.cwd());
  const article = (slug) => { const s = safe(slug).replace(/\.md$/i, ''); return { slug: s, file: within(root, `${s}.md`) }; };
  const historyDir = (slug) => path.join(data, 'history', Buffer.from(safe(slug)).toString('base64url'));
  async function snapshot(slug, old) { const dir = historyDir(slug); await fs.mkdir(dir, { recursive: true }); const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.md`; await fs.writeFile(path.join(dir, filename), old); const files = (await fs.readdir(dir)).filter((n) => n.endsWith('.md')).sort().reverse(); await Promise.all(files.slice(20).map((n) => fs.rm(path.join(dir, n), { force: true }))); }
  async function all() { const rows = []; const walk = async (dir) => { for (const ent of await fs.readdir(dir, { withFileTypes: true })) { if (ent.name.startsWith('.')) continue; const f = path.join(dir, ent.name); if (ent.isDirectory()) await walk(f); else if (ent.isFile() && ent.name.endsWith('.md')) rows.push({ file: f, slug: path.relative(root, f).replaceAll(path.sep, '/').replace(/\.md$/, ''), content: await fs.readFile(f, 'utf8') }); } }; await walk(root); return rows; }
  async function tags() { return (await all()).flatMap((item) => parseTags(item.content).map((tag) => ({ tag, slug: item.slug, title: front(item.content).title || processors.slugToTitle(item.slug) }))); }
  async function backlinks(slug) { const rows = await all(); const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return rows.filter((x) => x.slug !== slug && (x.content.includes(`[[${slug}]]`) || new RegExp(`\\]\\(/${escaped}(?:[)#?]|$)`).test(x.content))).map((x) => ({ slug: x.slug, title: front(x.content).title || processors.slugToTitle(x.slug) })); }
  return { root, data, article, all, tags, backlinks, snapshot,
    async importMarkdown({ filename, category = '', content }) { if (typeof content !== 'string' || typeof filename !== 'string' || filename.includes('/') || filename.includes('\\') || !/\.(?:markdown|md)$/i.test(filename)) throw Object.assign(new Error('A .md or .markdown filename and content are required'), { status: 400, code: 'invalid_args' }); const base = filename.replace(/\.(markdown|md)$/i, ''); const name = safe(base).normalize('NFC').replace(/[^\p{L}\p{N}._-]+/gu, '-'); if (!name || name.startsWith('.')) throw Object.assign(new Error('Invalid filename'), { status: 400, code: 'invalid_args' }); const cat = category ? safe(category) : ''; const rel = [cat, `${name}.md`].filter(Boolean).join('/'); const file = within(root, rel); await assertSafe(root, file, true); await fs.mkdir(path.dirname(file), { recursive: true }); try { await fs.writeFile(file, content.endsWith('\n') ? content : `${content}\n`, { flag: 'wx' }); } catch (e) { if (e.code === 'EEXIST') throw Object.assign(new Error('Article already exists'), { status: 409, code: 'already_exists' }); throw e; } return { slug: rel.replace(/\.md$/, ''), path: rel }; },
    async exportOne(slug) { const t = article(slug); await assertSafe(root, t.file); return fs.readFile(t.file, 'utf8'); },
    async exportAll() { return (await all()).map(({ slug, content }) => ({ path: `${slug}.md`, metadata: front(content), body: body(content), content })); },
    async history(slug) { const t = article(slug); await assertSafe(root, t.file); const dir = historyDir(t.slug); let names = []; try { names = await fs.readdir(dir); } catch {} return Promise.all(names.filter((n) => n.endsWith('.md')).sort().reverse().map(async (name) => ({ id: name, content: await fs.readFile(path.join(dir, name), 'utf8') }))); },
    async restoreHistory(slug, id) { const t = article(slug); await assertSafe(root, t.file); if (typeof id !== 'string' || path.basename(id) !== id || !/^\d+-[a-z0-9]+\.md$/.test(id)) throw Object.assign(new Error('Invalid revision'), { status: 400, code: 'invalid_args' }); const target = path.join(historyDir(t.slug), id); const old = await fs.readFile(t.file, 'utf8'); const content = await fs.readFile(target, 'utf8'); await snapshot(t.slug, old); await fs.writeFile(t.file, content); return { slug: t.slug, restored: true }; },
    async trash() { const rows = []; const walk = async (dir) => { for (const ent of await fs.readdir(dir, { withFileTypes: true })) { const f = path.join(dir, ent.name); if (ent.isDirectory()) await walk(f); else if (ent.name.endsWith('.md.del')) rows.push({ slug: path.relative(root, f).replaceAll(path.sep, '/').replace(/\.md\.del$/, ''), title: processors.slugToTitle(ent.name) }); } }; await walk(root); return rows; },
    async restoreTrash(slug) { const t = article(slug); const deleted = `${t.file}.del`; await assertSafe(root, deleted); await assertSafe(root, t.file, true); try { await fs.access(t.file); throw Object.assign(new Error('Article already exists'), { status: 409, code: 'already_exists' }); } catch (e) { if (e.code !== 'ENOENT') throw e; } await fs.rename(deleted, t.file); return { slug: t.slug, restored: true }; },
    async quickIndex() { const rows = await all(); return { articles: rows.map((x) => ({ slug: x.slug, title: front(x.content).title || processors.slugToTitle(x.slug) })), categories: [...new Set(rows.map((x) => path.posix.dirname(x.slug)).filter((x) => x !== '.'))], tags: [...new Set((await tags()).map((x) => x.tag))] }; }
  };
}
