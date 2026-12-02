import { describe, expect, test } from 'bun:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createDesktopSession } from '../src/desktopSession.js';

describe('desktop session persistence', () => {
  test('persists, restores, clears, expires and rejects unknown users without storing passwords', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'raneto-auth-'));
    const sessionsDir = path.join(dataDir, 'sessions');
    await fs.mkdir(sessionsDir);
    const auth = createDesktopSession(dataDir, [{ username: 'editor', password: 'never-write-this' }]);
    const file = path.join(sessionsDir, 'active-auth.json');
    try {
      await expect(auth.persist('intruder')).rejects.toThrow('Unknown desktop user');
      await auth.persist('editor');
      const contents = await fs.readFile(file, 'utf8');
      expect(contents).toContain('editor');
      expect(contents).not.toContain('never-write-this');
      const req = { session: {} };
      await auth.restore(req);
      expect(req.session).toMatchObject({ loggedIn: true, username: 'editor' });
      await auth.clear();
      expect(await fs.stat(file).catch(() => null)).toBeNull();
      await fs.writeFile(file, JSON.stringify({ username: 'editor', expiresAt: Date.now() - 1 }));
      await auth.restore({ session: {} });
      expect(await fs.stat(file).catch(() => null)).toBeNull();
    } finally {
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });
});
