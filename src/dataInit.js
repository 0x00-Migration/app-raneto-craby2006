import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { SEED_PAGES, TEMPLATES } from './generated/bundledAssets.js';

export const DATA_DIR = path.resolve(process.env.ACDE_APP_DATA || process.cwd());
export const CONTENT_DIR = path.join(DATA_DIR, 'content', 'pages');
export async function initializeData() {
  await fs.mkdir(CONTENT_DIR, { recursive: true });
  await fs.mkdir(path.join(DATA_DIR, 'sessions'), { recursive: true });
  const viewsDir = path.join(DATA_DIR, '.views');
  await fs.mkdir(path.join(viewsDir, 'partials'), { recursive: true });
  for (const [name, source] of Object.entries(TEMPLATES)) {
    await fs.writeFile(path.join(viewsDir, name), source);
  }
  const marker = path.join(DATA_DIR, '.initialized');
  try { await fs.access(marker); } catch {
    for (const [relative, content] of Object.entries(SEED_PAGES)) {
      const target = path.resolve(CONTENT_DIR, relative);
      if (!target.startsWith(CONTENT_DIR + path.sep)) throw new Error('Invalid seed path');
      await fs.mkdir(path.dirname(target), { recursive: true });
      try { await fs.writeFile(target, content, { flag: 'wx' }); } catch (error) { if (error.code !== 'EEXIST') throw error; }
    }
    await fs.writeFile(marker, 'initialized\n');
  }
  const secretPath = path.join(DATA_DIR, '.session_secret');
  try { await fs.access(secretPath); } catch { await fs.writeFile(secretPath, crypto.randomBytes(32).toString('hex'), { mode: 0o600, flag: 'wx' }); }
  return { contentDir: CONTENT_DIR, viewsDir, sessionSecret: (await fs.readFile(secretPath, 'utf8')).trim() };
}
