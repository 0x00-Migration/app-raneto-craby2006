import { afterEach, beforeEach, expect, test } from 'bun:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { assertEditorSession, createFeatureStore, extractToc, lineDiff, parseTags } from '../src/kbFeatures.js';

let temp, store;
beforeEach(async () => { temp = await fs.mkdtemp(path.join(os.tmpdir(), 'raneto-features-')); const root = path.join(temp, 'pages'); await fs.mkdir(path.join(root, 'Docs'), { recursive: true }); await fs.writeFile(path.join(root, 'Docs', 'target.md'), '---\ntitle: Target\nTags:\n  - guide\n  - offline\n---\n## Heading\nBody'); await fs.writeFile(path.join(root, 'Docs', 'ref.md'), '---\nTags: guide, notes\n---\n[[Docs/target]]\n'); store = createFeatureStore({ content_dir: root, data_dir: temp }); });
afterEach(async () => fs.rm(temp, { recursive: true, force: true }));

test('imports, exports, and rejects unsafe paths', async () => {
  const imported = await store.importMarkdown({ filename: 'Added.md', category: 'Docs', content: '---\ntitle: Added\n---\nneedle' });
  expect(await store.exportOne(imported.slug)).toContain('needle');
  const backup = await store.exportAll();
  expect(backup.length).toBe(3);
  expect(backup.find((item) => item.path === 'Docs/Added.md')).toMatchObject({ metadata: { title: 'Added' }, body: 'needle' });
  await expect(store.importMarkdown({ filename: '../bad.md', content: 'x' })).rejects.toMatchObject({ code: 'invalid_args' });
  await expect(store.importMarkdown({ filename: 'sub/escape.md', content: 'x' })).rejects.toMatchObject({ code: 'invalid_args' });
  await expect(store.importMarkdown({ filename: 'unsafe.txt', content: 'x' })).rejects.toMatchObject({ code: 'invalid_args' });
  await expect(store.importMarkdown({ filename: 'safe.md', category: '../outside', content: 'x' })).rejects.toMatchObject({ code: 'invalid_args' });
  await expect(store.importMarkdown({ filename: 'Added.md', category: 'Docs', content: 'x' })).rejects.toMatchObject({ code: 'already_exists' });
  expect(() => assertEditorSession(null)).toThrow(expect.objectContaining({ status: 401, code: 'unauthorized' }));
});
test('snapshots, diffs, and restores history and trash', async () => {
  const old = await store.exportOne('Docs/target'); await store.snapshot('Docs/target', old); const revisions = await store.history('Docs/target');
  expect(lineDiff('old', 'new')).toEqual([{ kind: 'removed', text: 'old' }, { kind: 'added', text: 'new' }]);
  expect((await store.restoreHistory('Docs/target', revisions[0].id)).restored).toBe(true);
  const file = path.join(temp, 'pages', 'Docs', 'target.md'); await fs.rename(file, `${file}.del`);
  expect((await store.trash()).some((x) => x.slug === 'Docs/target')).toBe(true);
  expect((await store.restoreTrash('Docs/target')).restored).toBe(true);
});
test('parses tags, headings, wikilinks and quick-index data', async () => {
  const markdown = await store.exportOne('Docs/target');
  expect(parseTags(markdown)).toEqual(['guide', 'offline']);
  expect(extractToc(markdown)[0]).toMatchObject({ text: 'Heading', id: 'heading' });
  expect((await store.backlinks('Docs/target')).map((x) => x.slug)).toContain('Docs/ref');
  expect((await store.quickIndex()).articles.length).toBe(2);
  expect((await store.quickIndex()).categories).toContain('Docs');
  expect((await store.tags()).map((x) => x.tag)).toContain('notes');
});
