import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dir, '..');

describe('R-1/R-2/R-3 remediation checks', () => {
  test('R-1: acde-enhancements.js registers search-form submit handler before category early return', () => {
    const src = fs.readFileSync(path.join(root, 'public/scripts/acde-enhancements.js'), 'utf8');
    const searchIdx = src.indexOf("querySelectorAll('form.search-form')");
    const earlyReturnIdx = src.indexOf('if (!field || !button) return;');
    expect(searchIdx).toBeGreaterThan(-1);
    expect(earlyReturnIdx).toBeGreaterThan(searchIdx);
    expect(src).toContain('window.location.assign');
    expect(src).toContain('encodeURIComponent');
  });

  test('R-2: header.html and raneto.css use responsive flex layout and preserve semantic controls', () => {
    const header = fs.readFileSync(path.join(root, 'theme/templates/partials/header.html'), 'utf8');
    expect(header).toContain('id="search-and-login"');
    expect(header).toContain('d-flex flex-wrap align-items-center justify-content-end gap-2');
    expect(header).not.toContain('float-end');
    expect(header).not.toContain('size="30"');
    expect(header).toContain('id="quick-open"');
    expect(header).toContain('aria-label="Quick Open"');
    expect(header).toContain('/_tags');
    expect(header).toContain('id="search"');
    expect(header).toContain('aria-label="Search"');
    expect(header).toContain('btn-outline-light');
    expect(header).toContain('btn-light');

    const css = fs.readFileSync(path.join(root, 'public/styles/raneto.css'), 'utf8');
    expect(css).toContain('.page-home .header .search-form{display:none}');
    expect(css).toContain('.header .search-form .input-group{flex-wrap:nowrap;max-width:250px}');

    const bundled = fs.readFileSync(path.join(root, 'src/generated/bundledAssets.js'), 'utf8');
    expect(bundled).toContain('d-flex flex-wrap align-items-center justify-content-end gap-2');
  });

  test('R-3: acde.config.jsonc declares fs.downloads and kb-features.js writes via acde:fs', () => {
    const rawConfig = fs.readFileSync(path.join(root, 'acde.config.jsonc'), 'utf8');
    expect(rawConfig).toContain('"capabilities": { "fs": { "roots": ["downloads"] } }');
    for (const action of [
      'list_articles',
      'read_article',
      'search_articles',
      'create_article',
      'update_article',
      'delete_article',
      'create_category',
    ]) {
      expect(rawConfig).toContain(`"${action}"`);
    }

    const kb = fs.readFileSync(path.join(root, 'public/scripts/kb-features.js'), 'utf8');
    expect(kb).toContain("['acde', 'fs'].join(':')");
    expect(kb).toContain("writeFile('downloads'");
    expect(kb).toContain("create: 'new'");
    expect(kb).toContain('Export ready — Saved to Downloads:');
    expect(kb).toContain('setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)');
  });
});
