# Technical Design Document — Raneto for Dopame OS

- **Project**: Raneto for Dopame OS (`app-raneto-craby2006`)
- **Upstream Baseline**: `ryanlelek/Raneto` `v0.18.1` (MIT License) + `@raneto/theme-default@0.9.0`
- **Target Runtime**: Dopame OS (`libacde` / `acdev` on Linux x86_64; local dev & headless E2E on Windows x64)
- **Author**: MausBot (Chief Engineer & Product Manager)
- **Date**: 2026-12-02

---

## 1. Architecture Overview & Reuse Strategy

Following Karpathy Guidelines (**Think Before Coding**, **Simplicity First**, **Surgical Changes**, **Goal-Driven Execution**), we **reuse upstream Raneto directly** rather than rewriting it:

- **Backend**: Upstream Express `5.2.1` + `mustache` / `mustache-express` + `marked` `17.0.4` + `lunr` `2.3.9` + `sanitize-html` `2.17.1` + `fs-extra` `11.3.4` + `express-session` `1.19.0` + `session-file-store` `1.5.0`.
- **Frontend**: Upstream server-rendered HTML via `@raneto/theme-default@0.9.0` (which already bundles Bootstrap 5, jQuery, SweetAlert2, Highlight.js, Marked, DOMPurify, and CodeMirror 6 locally — zero CDN runtime dependencies and zero `window.confirm()` / `window.prompt()` calls).
- **ACDE Entry Mode**: `"entry": "/"` with `"backend": { "entry": "src/server.js", "port": 3000 }` and `"public": "public"`. Dopame OS routes all window navigations, HTML forms, cookies, and same-origin `fetch()` calls directly to the Express backend over the app's private AF_UNIX socket (`$ACDE_APP_SOCKETS/3000.sock`, or Windows `ACDE_APP_CHANNEL=fd` / Bun socket), while serving `public/` static assets at the app root.
- **Dual-Version Compatibility Strategy (`acdev 0.1.3` CI + `acdev 1.2.3` Local Runtime)**:
  - Verified on 2026-12-02: Official `0x00-Migration/app-template` and all current contest repos still pin `ACDEV_VERSION: 0.1.3` in `.github/workflows/check.yml` and `@acde/api@0.1.3` in `package.json`, while `pkgs.dopame.ai/acdev/latest` and our local runtime are `1.2.3`.
  - `acdev 0.1.3` supports `"entry": "/"`, `"backend": { "entry", "port" }`, and `"public": "public"`, but rejects `backend.files` and `actions`.
  - Therefore, **for M1–M3 (P0 + P1)** we leave `.github/workflows/check.yml` and `@acde/api` untouched at `0.1.3`, place all theme browser assets in `public/`, and bundle backend text assets (Mustache templates, translations JSON, and starter seed Markdown pages) via a generated ES module (`src/generated/bundledAssets.js`) imported directly by `src/server.js`. This passes **both** untouched `0.1.3` GitHub Actions CI **and** local `1.2.3` `acdev build`/`acdev dev`/`acdev test` with zero `backend.files` needed.
  - Before **M4 (P2 Steward Direct Actions, `acde:actions`)**, we will check the 2026-12-04 locked OS/CI version and confirm with winston whether bumping `ACDEV_VERSION` to `1.2.3` in `.github/workflows/check.yml` is permitted/required.

```text
Dopame OS Window (http://acde.local)
  │  Static assets (/styles/*, /scripts/*, /lib/*, /images/* -> public/)
  │  HTML pages (/ , /<slug> , /<slug>/edit , /login , /?search=...)
  │  Same-origin APIs (/rn-login, /rn-add-page, /rn-edit, /rn-delete, /rn-add-category, /api/*)
  │  ES Module Bridge (/acde-bridge.js -> import('acde:actions') in M4)
  ▼
ACDE Socket Bridge ($ACDE_APP_SOCKETS/3000.sock)
  ▼
src/server.js (Thin Dopame OS Adapter + Embedded Assets)
  ├── Initializes $ACDE_APP_DATA (seed content/pages from bundled SEED_PAGES, sessions, history, .session_secret)
  ├── Renders Mustache templates in-memory from bundled TEMPLATES + serves TRANSLATIONS directly
  ├── Mounts upstream Raneto Express app (with surgical Dopame OS patches)
  └── Mounts thin JSON API & value-add routes (/api/actions/*, /api/history/*, /api/export, /tags)
  ▼
$ACDE_APP_DATA/
  ├── content/pages/      (User & seeded Markdown knowledge base)
  ├── sessions/           (express-session FileStore)
  ├── history/            (Automatic Markdown revision snapshots)
  └── .session_secret     (Persisted 32-byte random secret)
```

---

## 2. Source Audit Findings & Surgical Adaptation Plan

Every item below was verified directly against `ryanlelek/Raneto@a42f280` (`v0.18.1`), `@raneto/theme-default@0.9.0`, `app-raneto-craby2006`, `0x00-Migration/enroll`, and `@acde/api` (`0.1.3` & `1.2.3`) sources.

### 2.1 Critical Blockers Caught in Source Audit

| # | Area & Upstream Source | Verified Defect in Dopame OS | Surgical Fix |
| --- | --- | --- | --- |
| **B1** | Session cookie `secure` flag (`upstream/app/index.js:158`) | Sets `cookie.secure: process.env.NODE_ENV === 'production'`. Dopame OS always launches backends with `NODE_ENV=production` while app pages use `http://acde.local` (HTTP). Cookies are silently rejected, **completely breaking login**. | Override `cookie.secure = false` (or `Boolean(config.cookie_secure)`) for `http://acde.local`. |
| **B2** | Helmet CSP (`upstream/app/index.js:107-130`) | Sets `upgradeInsecureRequests: []` (breaks/upgrades HTTP subresources on `http://acde.local`) and whitelists `cdnjs.cloudflare.com`. Also verify inline styles injected by SweetAlert2/CodeMirror 6. | Remove `upgradeInsecureRequests` (`null`), remove external CDN hosts, verify nonce + styleSrc compatibility in real `libacde` with zero CSP console errors. |
| **B3** | `express-rate-limit` v8 over AF_UNIX (`upstream/app/index.js:94-101`) | Over AF_UNIX sockets, `req.ip` / `req.socket.remoteAddress` can be `undefined`, causing `express-rate-limit` v8 to throw `ValidationError` on requests. | Configure safe `keyGenerator: (req) => req.ip || 'acde-local'` and `validate: { ip: false }` (or disable via `config.disable_rate_limit` for local single-user socket). |
| **B4** | Install-dir writes (`upstream/config/config.js:84`) | Defaults `content_dir` to `<install_dir>/content/pages`, violating Dopame OS's requirement that all mutable data live in `$ACDE_APP_DATA`. | On startup, ensure `$ACDE_APP_DATA/content/pages` exists; seed bundled starter pages only on first launch (using a `.initialized` marker so deleting all articles doesn't re-seed unintentionally). Point `SessionFileStore` to `path.join(ACDE_APP_DATA, 'sessions')`. |
| **B5** | Single-file backend bundling paths (`upstream/app/core/language.js:12`, `upstream/app/index.js:140`, `config.js:14`) | `acdev build` bundles the backend entry into one file (`backend/src/server.js`), shifting `import.meta.dirname` / `import.meta.url` so relative `fs.readFileSync` lookups for translations, templates, and static assets break. | Put static browser assets (`@raneto/theme-default/public/*`) in `public/`. Generate `src/generated/bundledAssets.js` embedding Mustache templates (`TEMPLATES`), translation JSONs (`TRANSLATIONS`), and starter pages (`SEED_PAGES`) as ES module exports. Render Mustache views in-memory via `mustache.render`, pass `config.lang` preloaded, and serve `/translations/:lang.json` from `TRANSLATIONS`. Works with **zero `backend.files`** on both `0.1.3` and `1.2.3`. |
| **B6** | Random log-only credentials & `session_secret` (`upstream/app/core/configValidation.js:65-149`) | Upstream throws if `session_secret` is missing (<32 chars / <64 bits entropy), and generates random credentials printed only to stdout. | Persist a cryptographically random 32-byte hex `session_secret` in `$ACDE_APP_DATA/.session_secret`. Configure deterministic default credentials (`raneto_editor` / `Raneto@Dopame2026!`, ~118 bits entropy, passes >=60-bit check), document in `README.md`, and display on `/login`. |
| **B7** | CI `actions/checkout` without submodules (`.github/workflows/check.yml:18`) | Official CI runs `actions/checkout` **without** `submodules: recursive`. A git submodule in `upstream/` would check out empty in CI and official clean-room rebuilds! | Commit pinned upstream Raneto `v0.18.1` source directly under `upstream/` (preserving original `LICENSE` & attribution) and track our surgical changes cleanly in `patches/` + `src/` so a plain `git clone` always builds self-contained. |
| **B8** | **`acdev` Version Mismatch (`0.1.3` vs `1.2.3`)** (`.github/workflows/check.yml:14` & `package.json`) | Verified 2026-12-02: `app-template` and all 15+ active contest repos still pin `ACDEV_VERSION: 0.1.3` (which rejects `backend.files` and `actions`), while `pkgs.dopame.ai/acdev/latest` is `1.2.3` (`apiLevel: 1` on both). Official `enroll/AGENTS.md` notes already-generated repos do not auto-update. | **Resolved for M1–M3**: Keep `.github/workflows/check.yml` and `@acde/api@0.1.3` untouched; use `public/` + `src/generated/bundledAssets.js` so P0 + P1 pass both `0.1.3` CI and local `1.2.3` runtime cleanly. Re-check locked OS/CI version after 2026-12-04 00:00 and confirm with winston before touching `check.yml` for M4 (`actions`). |
| **B9** | **Full-page navigation resets web storage/cookies in `libacde` (`entry: "/"`)** (verified in `acdev 1.2.3`) | Real ACDE runtime testing proved that with `entry: "/"`, every full-page navigation (`<a href>`, `window.location`, `app.reload()`) tears down the webview and restarts `[raneto#backend]`, dropping both `raneto.sid` cookies and `localStorage` across navigations while `$ACDE_APP_DATA` on disk persists reliably. | Keep standard `express-session` + `SessionFileStore` + `raneto.sid` cookie intact, and add a local desktop session fallback (`$ACDE_APP_DATA/sessions/active-auth.json`, mode `0600`, 24h TTL, username + expiry only) written strictly on successful `POST /rn-login` and deleted on `GET /logout`. Because the Dopame OS backend runs on a private per-app socket/channel unreachable by other programs or users, this preserves true login/logout enforcement while surviving webview teardown and backend restarts across both Windows and Linux runtimes. |

### 2.2 Functional & Compatibility Refinements Caught in Audit

| # | Area | Finding | Planned Fix |
| --- | --- | --- | --- |
| **F1** | CJK Full-Text Search (`upstream/app/core/search.js`, `lunr.js`) | Upstream omits Chinese Lunr support because `lunr.zh.js` requires native `@node-rs/jieba`. Chinese search queries return 0 matches. | Add a pure-JS case-insensitive substring / CJK token fallback in `search.js` whenever Lunr returns 0 matches (or merge CJK matches), keeping zero native dependencies. |
| **F2** | Cross-Platform `glob` Paths (`contents.js`, `search.js`, `contentProcessors.js`) | `path.join(contentDir, '**', '*.md')` produces backslashes on Windows, which `glob` v13 treats as escape characters; `filePath.replaceAll(contentDir, '')` fails when slashes differ. | Normalize `glob` patterns and returned paths to POSIX `/` so Windows local `acdev test` and Linux Dopame OS behave identically. |
| **F3** | Non-ASCII Slugs (`contentProcessors.js:32`, `raneto.js:161`) | `lodash/startCase` strips/mangles CJK characters; `.add-page` derives category slug from displayed `h5` text instead of real directory slug. | Preserve CJK characters in `slugToTitle` fallback; store exact `data-category-slug="{{slug}}"` on category headings. |
| **F4** | Absolute `current_url` Edit Links (`wildcard.route.js:126`, `page.html:328`) | Uses `${req.protocol}://${req.get('host')}${req.originalUrl}/edit` which can misbehave behind AF_UNIX proxies. | Use relative paths (`{{config.base_url}}/{{slug}}/edit`). |
| **F5** | CodeMirror 6 `contenteditable` in `libacde` (`theme-default/src/scripts/editor.js`) | `libacde` is a custom renderer (not Chromium). `contenteditable` editors can have subtle focus/IME/typing quirks and hide `#entry-markdown`. | **Run real `acdev dev` experiment in M1** to verify CodeMirror 6 input, selection, and `acdev act` typing. Provide an accessible ARIA label + synced plain-Markdown mode toggle (or direct accessible `<textarea>` fallback if `libacde` exhibits issues). |
| **F6** | Steward AI UI Operability (`home.html`, `page.html`, `footer.html`) | Home page lacks "New Article" and "New Category" controls; `#newCategory` is Enter-only with no submit button; all `+` buttons share identical `aria-label="Add Page"`. | Add clean Home & Sidebar controls with explicit buttons, unique `aria-label="Add page in {{title}}"`, semantic `<nav>`/`<main>`/`role="status"` landmarks, and visible status messages. |
| **F7** | External Links (`footer.html`, `login.html`, Markdown bodies) | Dopame OS app windows have no address bar. | Ensure external links open cleanly via browser/system handler (`target="_blank" rel="noopener"`) without trapping the user away from Raneto. |

---

## 3. Repository & Packaging Layout

```text
app-raneto-craby2006/
├── .github/workflows/check.yml   # Official CI (kept intact; untouched in M1-M3)
├── acde.config.jsonc             # Dopame OS app config (id: "raneto", entry: "/", backend, icon.svg)
├── acde.config.schema.json       # Matching active acdev schema
├── icon.svg                      # Clean custom SVG app icon (portable across 0.1.3 & 1.2.3)
├── package.json                  # Bun project + Raneto runtime deps + @acde/api
├── bun.lock                      # Deterministic lockfile (--frozen-lockfile in CI)
├── LICENSE                       # Upstream Raneto MIT License (preserved verbatim)
├── README.md                     # Official competition template README
├── PRD.md                        # Product Requirements Document
├── TECHNICAL_DESIGN.md           # This document
├── ROADMAP.md                    # Single source of truth for milestones & status
├── scripts/
│   └── sync-assets.mjs           # Generates src/generated/bundledAssets.js from theme/ + upstream/
├── upstream/                     # Pinned Raneto v0.18.1 source (app/, content/pages/, LICENSE)
├── patches/                      # Documented surgical patch notes / diffs for upstream adjustments
├── theme/                        # Customized copy of @raneto/theme-default@0.9.0 templates
├── public/                       # Static browser assets from @raneto/theme-default/public + acde-bridge.js
├── src/
│   ├── server.js                 # ACDE backend entrypoint (init data dir, mount Raneto + API routes)
│   ├── dataInit.js               # First-run content seeding from bundled SEED_PAGES & .session_secret
│   ├── templateEngine.js         # In-memory Mustache view engine backed by bundled TEMPLATES
│   ├── generated/
│   │   └── bundledAssets.js      # Generated static ES module (TEMPLATES, TRANSLATIONS, SEED_PAGES)
│   └── api/
│       ├── actionsApi.js         # Clean JSON endpoints backing Steward actions (M4)
│       ├── historyApi.js         # Revision snapshot, diff & trash restore service (M5)
│       ├── importExportApi.js    # Local .md import & KB export service (M5)
│       └── knowledgeApi.js       # Tags, backlinks, TOC & command palette index (M5)
├── test/                         # Unit tests (search, persistence, history, tags, actions API)
└── e2e/                          # Real ACDE headless E2E tests (*.e2e.ts via `acdev test`)
```

---

## 4. `acde.config.jsonc` Design

### M1–M3 Config (Dual-Compatible with `acdev 0.1.3` CI & `acdev 1.2.3` Local Runtime)

```jsonc
{
  "$schema": "./acde.config.schema.json",
  "type": "app",
  "id": "raneto",
  "label": "Raneto",
  "icon": "icon.svg",
  "entry": "/",
  "public": "public",
  "size": [1200, 800],
  "multiple": true,
  "capabilities": {},
  "backend": {
    "entry": "src/server.js",
    "port": 3000
  }
}
```

### M4 Extension (`acde:actions` — Requires `acdev 1.2.3` Confirmation)
- Add `"actions": [...]` (7 structured actions covering CF-1..CF-4: `list_articles`, `read_article`, `search_articles`, `create_article`, `update_article`, `delete_article`, `create_category`).
- Every rendered page includes `<script type="module" src="/acde-bridge.js"></script>` which dynamically imports `acde:actions`, registers handlers calling `/api/actions/<name>` with `signal: call.signal`, and triggers non-intrusive UI refresh after mutations.
- **Security note**: `/api/actions/*` executes strictly within the app's private AF_UNIX socket, while human UI editing continues to enforce Raneto's `/login` session authentication (preserving CF-3 authentication semantics).

---

## 5. Data Persistence & File Layout

All runtime writes occur strictly under `const DATA_DIR = process.env.ACDE_APP_DATA || process.cwd()`:

| Path | Purpose | Lifecycle |
| --- | --- | --- |
| `$ACDE_APP_DATA/content/pages/` | Markdown articles & category folders (`*.md`, `*.md.del`, `sort`, `meta`) | Seeded once from bundled `SEED_PAGES` when `.initialized` marker does not exist; persists across restarts. |
| `$ACDE_APP_DATA/sessions/` | `session-file-store` session files | Created on demand; persists login across reloads/restarts. |
| `$ACDE_APP_DATA/.session_secret` | 64-char random hex secret (mode `0600`) | Generated once on first boot; keeps cookies valid across backend restarts. |
| `$ACDE_APP_DATA/history/` | Revision snapshots (`<slug>/<iso-timestamp>.md`) | Written before every online edit (NF-2); capped (e.g., last 50 revisions per article). |
| `$ACDE_APP_DATA/.initialized` | Sentinel file preventing re-seeding after user edits/deletes | Created after initial seed copy completes. |

---

## 6. Dependency & License Audit

- **Raneto `0.18.1` runtime dependencies**: 100% pure JavaScript (`express`, `mustache`, `marked`, `marked-gfm-heading-id`, `@fixhq/markdown-toc`, `lunr`, `lunr-languages`, `sanitize-html`, `sanitize-filename`, `js-yaml`, `fs-extra`, `glob`, `lodash`, `moment`, `helmet`, `express-rate-limit`, `express-session`, `session-file-store`, `body-parser`, `cookie-parser`, `morgan`, `debug`, `validator`, `passport`, `passport-google-oauth20`).
- **Native extensions**: **0** (no `node-gyp`, no `nan`, no V8 `.node` bindings).
- **External daemons**: **0** (no DB, cache, search daemon, or Python/Go/Rust subprocesses).
- **License**: MIT License (`Copyright (c) 2014-2024 Gilbert Pellegrom, Ryan Lelek, and Raneto Contributors`). Preserved verbatim in root `LICENSE` and referenced in `README.md`.

---

## 7. Testing & Verification Architecture

**Principle**: Ordinary browser success or CI green alone is **not** acceptance. Real ACDE runtime verification (`acdev dev` / `acdev test`) is authoritative.

1. **Tier 1 — Unit & API Tests (`bun test`)**:
   - Config validation & deterministic default credential entropy.
   - First-run seeding idempotency (deleting an article does not re-seed on restart).
   - CJK + English full-text search accuracy.
   - Path traversal protection (`getFilepath`, history, import/export).
2. **Tier 2 — Build & Static Checks**:
   - `acdev doctor` (host runtime + GPU check — verified 0 errors on 2026-12-02).
   - `acdev check --platform linux` (verifies target Dopame OS compatibility).
   - `acdev build` (verifies single-file backend bundle + `public/` static packaging in `.acde/`).
3. **Tier 3 — Real ACDE Runtime E2E Suite (`acdev test`, `e2e/*.e2e.ts`)**:
   - `e2e/core-checklist.e2e.ts`: Verifies CF-1, CF-2 (EN + CJK), CF-3 (login with README creds, create, edit, verify file on disk, reload/restart persistence, delete), CF-4 (create category, verify in nav & persistence), plus 0 `console.error` and 0 failed network requests.
   - `e2e/steward-semantics.e2e.ts`: Completes CF-1..CF-4 strictly via semantic locators (`getByRole`, `getByLabel`, `getByText` — zero CSS/coordinate selectors) and audits `acdev inspect` output.
   - `e2e/steward-actions.e2e.ts`: Invokes all 7 declared actions via `acdev action` / runtime harness and verifies both structured output and on-disk/UI effects.
   - `e2e/new-features.e2e.ts`: Verifies selected P3 features without regressions to P0–P2.
4. **Independent QA Review**:
   - @Ziggy independently executes the verification suites, inspects runtime screenshots (`acdev shot`) and semantic trees (`acdev inspect`), tests edge cases (Unicode names, empty search, invalid login, app restart), and issues an explicit Pass/Fail verdict per milestone.

---

## 8. Resolved M0/M1 Decisions Log

1. **Toolchain Ready (2026-12-02)**: Bun `1.4.5` and `acdev 1.2.3` (runtime `1.2.3`, contract level 1, Intel Arc DX12 GPU verified) installed cleanly; `acdev doctor` reports 0 errors.
2. **Dual-Version Strategy (`0.1.3` CI + `1.2.3` Local Runtime, 2026-12-02)**: Keep `.github/workflows/check.yml` (`ACDEV_VERSION: 0.1.3`) and `@acde/api@0.1.3` untouched through M1–M3 by embedding backend text assets in `src/generated/bundledAssets.js` and putting static frontend assets in `public/`. Confirm `1.2.3` CI upgrade policy with winston after 2026-12-04 00:00 lock before M4 (`actions`).
3. **Anti-Reclaim First Push**: Push verified M1 baseline well before **2026-12-04 20:00 (UTC+8)**.
