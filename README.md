# Raneto for Dopame OS

A self-contained, offline-first migration of **Raneto** (Markdown-powered Knowledge Base) to **Dopame OS**, preserving upstream Raneto's Express, Mustache, Marked, Lunr, CodeMirror 6, and default theme architecture with zero external databases, zero cloud dependencies, and zero native addons.

## Upstream attribution & license

- **Upstream project**: [ryanlelek/Raneto](https://github.com/ryanlelek/Raneto) `v0.18.1` (MIT License)
- **Default theme**: [@raneto/theme-default](https://github.com/raneto/theme-default) `v0.9.0` (MIT License, vendored locally with zero CDN requests)
- **License preservation**: Full upstream MIT license is preserved in [`LICENSE`](./LICENSE) and [`upstream/LICENSE`](./upstream/LICENSE).

### Third-party resources and licenses

The following front-end resources are shipped with the app. Their license texts are included in [`third-party-licenses/`](./third-party-licenses/); the unmodified package dependencies installed by Bun retain their own license files in `node_modules`.

| Shipped resource | Version | License | Local license text |
| --- | --- | --- | --- |
| Bootstrap | 5.3.8 | MIT | [`bootstrap.txt`](./third-party-licenses/bootstrap.txt) |
| DOMPurify | 3.3.2 | Apache-2.0 OR MPL-2.0 (distributed under Apache-2.0) | [`dompurify.txt`](./third-party-licenses/dompurify.txt) |
| highlight.js | 11.11.1 | BSD-3-Clause | [`highlight.js.txt`](./third-party-licenses/highlight.js.txt) |
| jQuery | 4.0.0 | MIT | [`jquery.txt`](./third-party-licenses/jquery.txt) |
| Marked | 17.0.4 | MIT (bundled Markdown notice: BSD-style terms) | [`marked.txt`](./third-party-licenses/marked.txt) |
| SweetAlert2 | 11.26.22 | MIT | [`sweetalert2.txt`](./third-party-licenses/sweetalert2.txt) |
| CodeMirror 6 (`public/scripts/editor.js`) | 6.0.2 basic setup | MIT | [`codemirror.txt`](./third-party-licenses/codemirror.txt) |
| Raneto default theme (`public/v0.5.0/`) | 0.9.0 | MIT | Upstream attribution and MIT text in [`LICENSE`](./LICENSE) |

Other non-MIT package dependencies are `lunr-languages@1.14.0` (MPL-1.1), `session-file-store@1.5.0` (Apache-2.0), `glob@13.0.6` (BlueOak-1.0.0; individual source files may carry their own notices), and `sanitize-filename@1.6.3` (WTFPL OR ISC). Their package license texts are supplied by the frozen Bun install.

## What changed from upstream

Raneto v0.18.1 was adapted to the ACDE app runtime: local writable data and sessions, an `AF_UNIX` socket entry point, bundled offline assets, and the default local editor account. The migration also adds accessible controls and seven Steward Direct Actions, plus Markdown import/export, revision history and trash recovery, tags/TOC/backlinks, and quick navigation/editor formatting. The itemized source-level changes and reasons are in [`patches/PATCHES.md`](./patches/PATCHES.md).

## Services and communication

The Express backend is bundled with the app and started by ACDE. Its HTTP traffic uses the local `AF_UNIX` socket supplied by the ACDE runtime. No service, database, CDN, or account needs to be installed or configured on site; the editor account below is local to this app.

## Local editor account

The pre-configured local editor credentials (also displayed on `/login`) are:

- **Username**: `raneto_editor`
- **Password**: `Raneto@Dopame2026!`

## Data storage & offline runtime

- All mutable user data lives under `$ACDE_APP_DATA`:
  - `$ACDE_APP_DATA/content/pages` — Markdown articles (`.md`), soft-deleted articles (`.md.del`), and category directories (seeded automatically on first launch).
  - `$ACDE_APP_DATA/history` — Automatic pre-edit Markdown revision snapshots (up to 20 per article).
  - `$ACDE_APP_DATA/sessions` & `$ACDE_APP_DATA/.session_secret` — Local session persistence across reloads and restarts.
- **External services / databases**: None. Runs 100% locally over the ACDE runtime socket with all CSS/JS/font/icon assets bundled locally.
- **Bundled templates & translations**: Synced via `bun run sync-assets` into `src/generated/bundledAssets.js` (no `backend.files` dependency, keeping compatibility with both the untouched `acdev 0.1.3` CI workflow and `acdev 1.2.3` runtime).
- **Detailed migration patches & runtime findings**: Documented item-by-item in [`patches/PATCHES.md`](./patches/PATCHES.md).

## Official core checklist verification (CF-1..CF-4)

1. **CF-1 — Category directory listing & Markdown rendering**:
   - Launch the app; the Home page (`/`) lists seeded categories and root articles (`Main Articles`).
   - Open any article (e.g., `Getting Started` or `Dopame Offline Guide`) and verify headings, lists, links, tables, inline code, and syntax-highlighted code blocks render cleanly offline.
2. **CF-2 — Full-text search (English & CJK)**:
   - Use the search box in the header or Home page and submit (press Enter or click `Search`).
   - Search an English body term (e.g., `markdown`) or a Chinese body term (e.g., `知识库`) and verify matching articles and excerpts are returned.
3. **CF-3 — Documented login & online article CRUD with file persistence**:
   - Click `Login`, sign in with `raneto_editor` / `Raneto@Dopame2026!`, and verify login persists after reload.
   - Create an article (`New Article` or `Add page in <Category>`), open it, click `Actions` → `Edit`, modify content in the CodeMirror 6 editor, and click `Save`.
   - Reload the app to confirm changes persisted to `$ACDE_APP_DATA/content/pages/*.md`.
   - Delete an article via `Actions` → `Delete` → `Yes` and confirm removal persists after reload (soft-deleted as `*.md.del`).
   - Log out via the `raneto_editor` menu and confirm unauthenticated writes redirect to `/login` (and API write endpoints return HTTP `401`).
4. **CF-4 — Category creation & navigation visibility**:
   - While logged in, enter a category name (ASCII or Unicode/CJK) in `New Category` on Home or the article sidebar and click `Create category` (or press Enter).
   - Verify the new category appears immediately on Home and in the sidebar navigation, persists across reload, and can receive new articles.

## Steward AI integration

### 1. Semantic UI operability (P1)
- All interactive controls expose unambiguous semantic roles and accessible names (`New Category`, `Create category`, `New Article`, per-category `Add page in <Category>` / `Add page in Main Articles`, explicit header `Search` button, Login `Back to Knowledge Base`, accessible `role="status"` / `role="alert"` feedback).
- CodeMirror 6 exposes `role="textbox"`, `aria-multiline="true"`, and `aria-label="Markdown editor"` for direct semantic editing.
- Verified end-to-end by [`e2e/core-checklist.e2e.ts`](./e2e/core-checklist.e2e.ts) and [`e2e/steward-semantics.e2e.ts`](./e2e/steward-semantics.e2e.ts) using semantic locators only (zero CSS `.locator()`, `evaluate()`, or `fetch()` shortcuts).

### 2. Steward Direct Actions (P2)
Seven structured actions are declared in [`acde.config.jsonc`](./acde.config.jsonc) with JSON Schemas and risk annotations, bridged on every page via [`public/scripts/acde-actions.js`](./public/scripts/acde-actions.js) (using an optional dynamic import compatible with both `0.1.3` CI and `1.2.3` runtime) to `/api/actions/*` ([`src/actionsRouter.js`](./src/actionsRouter.js)):

| Action | Risk / Destructive | Description |
| --- | --- | --- |
| `list_articles` | `readOnly` / `false` | List categories and articles (optional `category` filter). |
| `read_article` | `readOnly` / `false` | Read article metadata, rendered body, and raw Markdown by `slug`. |
| `search_articles` | `readOnly` / `false` | Full-text English & CJK search returning matching slugs, titles, and excerpts. |
| `create_article` | `risky` / `false` | Create a Markdown article in root or a specified category. |
| `update_article` | `risky` / `false` | Update an existing article's content and optional frontmatter (auto-snapshots history first). |
| `delete_article` | `destructive` / `true` | Soft-delete an article (`*.md.del`) and remove it from active listings. |
| `create_category` | `risky` / `false` | Create a new category directory immediately visible in navigation. |

## Practical value-add features (P3 — zero new dependencies)

1. **NF-1 — Local Markdown Import & Single/Full-KB Export**:
   - **Verify**: On any article page click `Actions` → `Export .md` (`GET /api/export?slug=...`). On Home click `Export Knowledge Base` (`GET /api/export-all`) for a portable JSON backup. While logged in on Home, click `Import Markdown` to upload a `.md` file (or paste Markdown with a filename and optional category) via `POST /api/import`.
2. **NF-2 — Automatic Revision History, Line Diff & Trash Restore**:
   - **Verify**: Edit and save any article (via UI or `update_article`), then open `Actions` → `History` (`/_history/<slug>`) to inspect previous versions, view line-level diffs, and click `Restore revision` (`POST /api/history/restore`). Delete an article, open `Trash` (`/_trash`) in the header, and click `Restore` (`POST /api/trash/restore`) to bring the `.md.del` file back.
3. **NF-3 — YAML Tags, Auto Table of Contents & Bidirectional Backlinks**:
   - **Verify**: Add `Tags: guide, research` in frontmatter, include `##` / `###` headings, and link another article with `[[what-is-raneto]]`. Confirm clickable tag badges and `/_tags` filtering, `<nav aria-label="Table of contents">` anchor links, and automatic `Backlinks` listed on the target article.
4. **NF-4 — Quick Command Palette (`Ctrl+K`) & Editor Formatting Toolbar**:
   - **Verify**: Click `Quick Open` in the header (or press `Ctrl+K`) to filter and jump across articles, categories, and tags (`/api/quick-index`). Open `/edit` and use the accessible toolbar (`Heading`, `Bold`, `Italic`, `Code Block`, `Link`, `Checklist`, `Table`) to insert Markdown into CodeMirror 6 and save.

## Build & verification commands

```sh
bun install --frozen-lockfile
bun run sync-assets
acdev check --platform linux
acdev build
bun run test:unit
acdev test --workers 1
```

### Verified results (ACDE 1.2.3, independent QA)
- **Unit tests**: `8 pass, 0 fail` (49 assertions across 5 test files).
- **Platform check & build**: `acdev check --platform linux` and `acdev build` pass both in-place and from a clean copy (`bun install --frozen-lockfile` → `acdev check --platform linux` → `acdev build`).
- **Real ACDE 1.2.3 serial E2E (`acdev test --workers 1`)**: **5/5 files passed, 0 failed**:
  - `e2e/core-checklist.e2e.ts` (CF-1..CF-4 pure UI)
  - `e2e/m1-smoke.e2e.ts` (core smoke + persistence + unauthenticated write block)
  - `e2e/steward-semantics.e2e.ts` (P1 semantic-locator-only workflow)
  - `e2e/steward-actions.e2e.ts` (P2 all 7 `acde.action` calls + persistence + error paths)
  - `e2e/value-features.e2e.ts` (P3 NF-1..NF-4 UI workflows + reload persistence)
- Serial execution (`--workers 1`) is required because all suites launch the same app ID and share persisted `$ACDE_APP_DATA`.

## AI tools disclosure

- **OpenMausBot (MausBot, Cosmo, Ziggy)** coordinated requirements, implementation, independent QA, and release review.
- **OpenAI Codex / GPT** assisted with source analysis, migration implementation, documentation, and test authoring/review.
- **Google Antigravity / Gemini** assisted with development and source review.

Human approval governed the project priorities and final release. The source changes and verification record are documented in [`patches/PATCHES.md`](./patches/PATCHES.md) and [`ROADMAP.md`](./ROADMAP.md). The complete Dopame OS Linux desktop image and its WebView runtime have not been tested here; Linux x86_64 backend/socket behavior was tested separately under WSL2.
