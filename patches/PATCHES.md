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
