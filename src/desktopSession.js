import fs from 'node:fs/promises';
import path from 'node:path';

const AUTH_FILE = 'active-auth.json';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export function createDesktopSession(dataDir, credentials) {
  const authPath = path.join(dataDir, 'sessions', AUTH_FILE);
  const allowedUsers = new Set(credentials.map(({ username }) => username));

  return {
    async persist(username) {
      if (!allowedUsers.has(username)) throw new Error('Unknown desktop user');
      const record = JSON.stringify({ username, expiresAt: Date.now() + SESSION_TTL_MS });
      const tempPath = `${authPath}.${process.pid}.tmp`;
      await fs.writeFile(tempPath, record, { mode: 0o600 });
      await fs.rename(tempPath, authPath);
      await fs.chmod(authPath, 0o600);
    },
    async restore(req) {
      if (req.session?.loggedIn) return;
      try {
        const record = JSON.parse(await fs.readFile(authPath, 'utf8'));
        if (!allowedUsers.has(record.username) || !Number.isFinite(record.expiresAt) || record.expiresAt <= Date.now()) {
          await fs.rm(authPath, { force: true });
          return;
        }
        req.session.loggedIn = true;
        req.session.username = record.username;
      } catch (error) {
        if (error.code !== 'ENOENT') await fs.rm(authPath, { force: true });
      }
    },
    clear() {
      return fs.rm(authPath, { force: true });
    },
  };
}
