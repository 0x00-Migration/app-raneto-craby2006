import { describe, expect, test } from 'bun:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

describe('data initialization', () => {
  test('seeds once and reuses the session secret', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'raneto-data-'));
    const previous = process.env.ACDE_APP_DATA;
    process.env.ACDE_APP_DATA = dataDir;
    try {
      const { initializeData } = await import(`../src/dataInit.js?test=${Date.now()}`);
      const { contentDir, sessionSecret } = await initializeData();
      expect(sessionSecret).toMatch(/^[a-f0-9]{64}$/);
      const seeded = path.join(contentDir, 'getting-started.md');
      await fs.writeFile(seeded, 'user edit');
      const removed = path.join(contentDir, 'community', 'credits.md');
      await fs.rm(removed, { force: true });
      const second = await initializeData();
      expect(second.sessionSecret).toBe(sessionSecret);
      expect(await fs.readFile(seeded, 'utf8')).toBe('user edit');
      await expect(fs.access(removed)).rejects.toThrow();
      expect(await fs.stat(path.join(dataDir, 'sessions'))).toBeTruthy();
    } finally {
      if (previous === undefined) delete process.env.ACDE_APP_DATA;
      else process.env.ACDE_APP_DATA = previous;
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });
});
