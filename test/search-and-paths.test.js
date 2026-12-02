import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findSubstringDocuments } from '../upstream/app/core/search.js';
import contentProcessors from '../upstream/app/functions/contentProcessors.js';
import getFilepath from '../upstream/app/functions/getFilepath.js';

describe('search and path safety', () => {
  test('matches English and CJK text inside article bodies', () => {
    const docs = [
      { id: 'guide.md', title: 'Guide', body: 'A searchable word in body' },
      { id: 'zh.md', title: '示例', body: '正文包含知识库检索关键词' },
    ];
    expect(findSubstringDocuments(docs, 'searchable')).toEqual([{ ref: 'guide.md' }]);
    expect(findSubstringDocuments(docs, '知识库检索')).toEqual([{ ref: 'zh.md' }]);
  });

  test('preserves Unicode titles and rejects traversal and empty paths', () => {
    expect(contentProcessors.slugToTitle('指南/中文-入门')).toBe('中文 入门');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'raneto-path-'));
    try {
      expect(getFilepath({ content: root, category: '../outside', filename: 'page.md' })).toBeNull();
      expect(getFilepath({ content: root, category: '\0', filename: 'page.md' })).toBeNull();
      const safe = getFilepath({ content: root, category: 'guides', filename: 'page.md' });
      expect(path.resolve(safe).startsWith(path.resolve(root) + path.sep)).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
