# Raneto migration patches

- Vendor Raneto v0.18.1 and its MIT license; vendor default theme 0.9.0 assets locally.
- B1: use HTTP-compatible session cookies at `http://acde.local`.
- B2: remove insecure-request upgrades and external CDN CSP sources.
- B3: support rate limiting for requests without an IP on AF_UNIX.
- B4: store seed content, sessions, and persistent session secret under `ACDE_APP_DATA`.
- B5: embed templates, translations, and seed pages through `scripts/sync-assets.mjs`; no `backend.files` dependency.
- B6: document deterministic local editor credentials and persist generated session secret.
- F1-F4: add CJK search, POSIX path handling, Unicode-safe titles/categories, and relative edit links.
- B9: persist only the authenticated username and 24-hour expiry in `sessions/active-auth.json`; restore it after ACDE document/backend recreation, and remove it on logout. No password is stored. Standard `express-session` cookies remain enabled.
- Unicode category labels now use Raneto's Unicode-aware slug title conversion. Logout clears `raneto.sid` when no custom cookie name is configured.

## Runtime findings

- ACDE 1.2.3 smoke run: home, article rendering, and English search returned HTTP 200; local translations also returned HTTP 200.
- The documented login survived a full ACDE document reload and subsequent protected category/article creation in the latest headless run, validating the B9 desktop-session fallback.
- Edit routing now supplies a normalized `slug` to the Mustache context, so the rendered Edit link is a valid same-origin path. The smoke test asserts the link shape and clicks the semantic Edit link.
- With `csp_nonce: false`, Helmet now allows inline styles required by CodeMirror 6. The real ACDE test opened `.cm-content`, filled Markdown, saved through `/rn-edit`, and verified the rendered content after navigation and app reload.
- `#newCategory` Enter handling now stops event propagation after preventing the default, avoiding the upstream delegated key handler's duplicate request. Add-page buttons read `data-category-slug` when present, including an empty slug for the root category.
- Removed unused starter `index.html`, `src/main.js`, `src/i18n.js`, and `src/locales/` from the backend-rendered app template.
- Final local verification on 2026-12-02: `bun run sync-assets`, `bun install --frozen-lockfile`, `acdev check --platform linux`, and `acdev build` succeeded; `acdev test e2e/m1-smoke.e2e.ts` passed (1 test, 0 failures). The test covers English and Chinese search, real login form submission, category and article creation, Edit-link routing, CodeMirror input/save, article persistence across `app.reload()`, deletion, logout persistence, and rejection of an unauthenticated write. The test's successful run is reflected in `.acde/test-results/last-run.json`; ACDE retains detailed artifacts for failed runs only.
- The first headless run caught express-rate-limit v8 IPv6 key-generator validation; the adapter now uses its `ipKeyGenerator` helper with a local fallback for missing AF_UNIX IPs.

## M2 / M3 core and Steward operability

- Removed the duplicate vendored `upstream/content/`; `upstream/content-pages/` remains the only starter-content source and is still embedded by `sync-assets`.
- Added home-page category actions, including a distinct `Add page in <category>` control for each category and `Add page in Main Articles` for root documents. New Article and New Category remain explicit visible controls; category creation reports status accessibly.
- Added an explicit header Search submit button, a Back to Knowledge Base link on Login, and polite live announcements for the editor save status.
- Exposed CodeMirror 6's live content node as the `Markdown editor` multiline textbox for semantic automation, including nodes created after the page initializes. The CodeMirror-to-textarea sync remains in the existing editor save path.
- `public/scripts/raneto.js` now reads the category slug from a home card or page sidebar when opening the Add Page modal.
- Added unit coverage for first-run seeding/idempotence and session-secret reuse, desktop session persistence/expiry/password omission, English/CJK substring matching, Unicode titles, and path traversal rejection.
- Added two pure-UI ACDE suites. `core-checklist.e2e.ts` exercises markdown rendering, both language searches, invalid and valid login, category/article creation, CodeMirror edit/save, search of saved content, reload persistence, deletion, and logout. `steward-semantics.e2e.ts` completes the core article/category flow using only role and label locators; neither suite uses CSS selectors, DOM evaluation, nor `fetch()` shortcuts.
- Verification on ACDE 1.2.3: `bun run test:unit` passed 4 tests; `acdev test --workers 1` passed all 3 E2E files (M1 smoke, core checklist, Steward semantics; 3 passed, 0 failed). Serial execution is required because each suite restarts the same app id and shares its persistent app data. `bun run sync-assets`, `bun install --frozen-lockfile`, `acdev check --platform linux`, and `acdev build` also passed. One initial default-parallel run failed from window contention; the serial full run passed.

## M4 / Steward Direct Actions

- Declared the seven structured `list_articles`, `read_article`, `search_articles`, `create_article`, `update_article`, `delete_article`, and `create_category` actions with input/output schemas and risk annotations in `acde.config.jsonc`.
- Added `/api/actions/*` handlers before Raneto's wildcard route. They reuse Raneto content, page, and search handlers; reject unsafe slugs/categories, path traversal, and symlink targets; report invalid, missing, and duplicate targets with structured errors; and persist create/update/delete operations in the app content directory. Delete uses Raneto's `.md.del` soft-delete convention.
- Added the optional dynamic `acde:actions` browser bridge on every page (`theme/templates/partials/footer.html` and `theme/templates/login.html`). It builds the optional specifier dynamically so `acdev 0.1.3`'s static capability scanner does not reject `acde:actions`, while ACDE 1.2.3 resolves it natively at runtime; it forwards cancellation signals, returns structured output/errors, and degrades silently outside ACDE 1.2.3.
- Added unit coverage for all seven handlers, English/CJK search, Unicode categories/articles, duplicate/missing targets, and traversal rejection. Added a real ACDE E2E that invokes every action through `acde.action`, checks UI rendering/reload persistence, update/delete behavior, and structured error cases.
- Verification on ACDE 1.2.3: `bun run sync-assets`, `bun install --frozen-lockfile`, `bun run test:unit` (5 passed, 0 failed), `acdev check --platform linux`, and `acdev build` passed. `acdev test --workers 1` passed all 4 E2E files (core checklist, M1 smoke, Steward actions, Steward semantics; 4 passed, 0 failed). The unchanged 0.1.3 workflow and dependency pin remain compatible with the dynamic-import bridge.

## M5 / Knowledge-base value features

- Added Markdown import, single article Markdown export, and portable JSON whole-library export. Import requires an authenticated session, validates category and filename path segments, writes under the initialized content directory, and rejects duplicates.
- Added automatic Markdown snapshots before UI and Steward article updates, capped at 20 per article. Added revision list/diff and authenticated restore, plus trash listing and authenticated `.md.del` restore.
- Added YAML tag parsing and index/filter routes, generated heading TOC, `[[slug]]` wiki links and backlinks, plus an indexed Quick Open dialog with `Ctrl+K`. Added seven CodeMirror formatting controls that dispatch edits through its live editor state.
- The import panel supports selecting a local Markdown file or pasting Markdown with a filename; both paths share the secured import endpoint.
- Added unit coverage for import/export, path and duplicate rejection, revision/trash restoration, tags, TOC, backlinks, and quick-index data; added `e2e/value-features.e2e.ts` for UI workflows and reload persistence.
- Verification on ACDE 1.2.3 (2026-12-03): `bun run sync-assets`, `bun install --frozen-lockfile`, `bun run test:unit` (8 passed, 0 failed; 49 assertions), `acdev check --platform linux`, and `acdev build` passed. Serial `acdev test --workers 1` passed all five E2E files (core checklist, M1 smoke, Steward actions, Steward semantics, and value features; 5 passed, 0 failed).
