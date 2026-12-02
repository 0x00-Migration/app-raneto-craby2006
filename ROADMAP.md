# Project Roadmap — Raneto for Dopame OS

- **Project**: Raneto for Dopame OS (`0x00-Migration/app-raneto-craby2006`)
- **Workspace**: `C:\Users\freen\.openmausbot\workspaces\a1a77bb1-7c5f-4960-8ef6-02c08b5f9dc4\raneto-workspace\app-raneto-craby2006`
- **Priority Order (Approved 2026-12-02)**:
  - **P0**: 100% of official core checklist items (CF-1..CF-4) passing on real ACDE runtime with file persistence & restart verification.
  - **P1**: Steward AI UI semantic operability (+10).
  - **P2**: Steward AI direct actions (+15).
  - **P3**: Genuine, practical value-add new features (+5 each, only where cleanly justified — no complexity bloat for point chasing).
- **Hard Deadlines**:
  - **Anti-Reclaim First Push**: **2026-12-04 20:00 (UTC+8)** (within 48h of claiming on 2026-12-02)
  - **Official Competition Start / OS Version Lock**: **2026-12-04 00:00 (UTC+8)**
  - **Final Submission Cutoff (`main` snapshot)**: **2026-12-10 23:59:59 (UTC+8)**
- **Governance Constraints**:
  - Never modify global Git proxy or shared PhilReader environment; use repo-local `.git/config` or per-command config only.
  - Keep all official CI checks intact; leave `.github/workflows/check.yml` (`ACDEV_VERSION: 0.1.3`) untouched through M1–M3, and confirm with winston after 2026-12-04 OS lock before changing `ACDEV_VERSION` for M4 (`actions`).
  - Never force-push, delete `main`, or commit secrets.
  - Zero new paid budget; explicit user authorization required before final competition freeze.

---

## Status Overview

| Milestone | Priority | Scope | Owner(s) | Dependencies | Status |
| --- | --- | --- | --- | --- | --- |
| **M0** | P0 | Discovery, Source Audit & Migration Design Review (`PRD.md`, `TECHNICAL_DESIGN.md`, `ROADMAP.md`) | MausBot | None | **PASSED (2026-12-02)** |
| **M1** | P0 | Toolchain Setup (Bun + `acdev 1.2.3`), CI Version Verification, Runtime Experiments, Minimal Runnable Baseline & Anti-Reclaim Push | MausBot + Cosmo | M0 passed | **READY FOR PUSH / CI (2026-12-02)** |
| **M2** | P0 | Core Functional Parity (CF-1..CF-4), File Persistence, Restart Verification & CJK Search | Cosmo → Ziggy → MausBot | M1 passed | **NEXT** |
| **M3** | P1 | Steward AI Semantic Operability (+10 Bonus) | Cosmo → Ziggy → MausBot | M2 passed | **NOT STARTED** |
| **M4** | P2 | Steward AI Direct Actions (+15 Bonus) | Cosmo → Ziggy → MausBot | M3 passed, SDK/CI confirmed | **NOT STARTED** |
| **M5** | P3 | Practical Value-Add New Features (No Bloat) | Cosmo → Ziggy → MausBot | M2–M4 passed | **NOT STARTED** |
| **M6** | P0 | Clean-Room Final Audit, Competition `README.md` & Release Readiness | Ziggy + MausBot → winston | M1–M5 passed | **NOT STARTED** |

---

## Milestone Details & Acceptance Gates

### M0 — Discovery, Audit & Design Review
- **Status**: **PASSED** (Conditionally approved by winston on 2026-12-02)
- **Deliverables**: `PRD.md`, `TECHNICAL_DESIGN.md`, `ROADMAP.md`.

---

### M1 — Toolchain Setup, Runtime Experiments & Runnable Baseline (Anti-Reclaim Gate)
- **Status**: **READY FOR PUSH / CI** (2026-12-02 — local build, Linux check, and full real ACDE 1.2.3 E2E smoke passed)
- **Target Completion**: Well before **2026-12-04 20:00 (UTC+8)**
- **Tasks**:
  1. **[DONE 2026-12-02]** Installed official Bun `1.4.5` and `acdev 1.2.3` (runtime `1.2.3`, contract level 1); `acdev doctor` passed with 0 errors (Intel Arc DX12 GPU verified).
  2. **[DONE 2026-12-02]** Audited `0x00-Migration/enroll` (`AGENTS.md`, `idle.py`) and 15+ active contest repos: confirmed all repos pin `ACDEV_VERSION: 0.1.3` and `@acde/api@0.1.3`. Adopted Dual-Version Bundling (`public/` + `src/generated/bundledAssets.js`) so M1–M3 pass **both** untouched `0.1.3` CI and local `1.2.3` runtime without touching `.github/workflows/check.yml`.
  3. **[DONE 2026-12-02]** Vendored pinned `ryanlelek/Raneto@v0.18.1` under `upstream/` (preserving MIT `LICENSE` at root and `upstream/LICENSE`) and `@raneto/theme-default@0.9.0` templates under `theme/` + static assets under `public/`; documented all surgical patches in `patches/PATCHES.md`.
  4. **[DONE 2026-12-02]** Implemented `scripts/sync-assets.mjs`, `src/generated/bundledAssets.js`, `src/templateEngine.js`, `src/dataInit.js`, `src/desktopSession.js`, and `src/server.js` resolving blockers **B1–B6, B9** and refinements **F1–F5** (`cookie.secure`, Helmet CSP incl. CodeMirror 6 inline styles, `express-rate-limit` AF_UNIX IPv6-safe key generator, `$ACDE_APP_DATA` seeding/sessions/secret, desktop session persistence across ACDE webview/backend recreation, bundled in-memory Mustache/translations, deterministic default credentials `raneto_editor` / `Raneto@Dopame2026!` shown on `/login`, CJK search fallback, POSIX `glob` paths, normalized `slug` relative edit links).
  5. **[DONE 2026-12-02]** Verified `bun run sync-assets`, `bun install --frozen-lockfile`, `acdev check --platform linux`, `acdev build`, and `acdev test e2e/m1-smoke.e2e.ts` (1 passed, 0 failed in 35.08s on real ACDE 1.2.3 runtime): home/Markdown rendering, English + Chinese search, real form login, reload persistence, Unicode category & article CRUD, semantic Edit-link routing, CodeMirror 6 editing & save, deletion, logout persistence, and unauthenticated write rejection.
  6. **[IN PROGRESS 2026-12-02]** Push first real engineering commit to `main` (satisfying the 48h anti-reclaim rule) and verify GitHub Actions CI passes on untouched `.github/workflows/check.yml`.
- **Exit Gate**: `acdev check --platform linux`, `acdev build`, and real ACDE headless launch succeed with 0 console/network errors; first valid commit pushed to `main` with green CI.

---

### M2 — Core Functional Parity & Persistence Hardening (P0 — Official Core Checklist)
- **Status**: **NEXT**
- **Dependencies**: M1 passed
- **Tasks**:
  1. Deliver and harden all 4 official checklist items:
     - **CF-1**: Home category listing + full Markdown rendering (GFM tables, code highlighting, headings, images, frontmatter).
     - **CF-2**: Full-text search for English (Lunr) and Chinese/CJK body text + cross-platform POSIX `glob` normalization.
     - **CF-3**: Documented default login (`raneto_editor` / `Raneto@Dopame2026!`) shown on `/login` + online create/edit/delete persisted to `$ACDE_APP_DATA/content/pages`.
     - **CF-4**: Create category directory + immediate visibility in navigation & home listing.
  2. Write unit tests (`test/*.test.js`) and real ACDE headless E2E suite (`e2e/core-checklist.e2e.ts`) covering all 4 items including full app restart persistence (separate process / persistent `$ACDE_APP_DATA` check) and real UI modals/controls (not `fetch` shortcuts).
  3. Independent QA by **@Ziggy** on real ACDE runtime (persistence, restart, clean build, edge cases, 0 console/network errors).
- **Exit Gate**: @Ziggy issues explicit **PASS** on CF-1..CF-4 with reproducible E2E evidence and runtime screenshots.

---

### M3 — Steward AI Semantic Operability (P1 — +10 Bonus)
- **Status**: **NOT STARTED**
- **Dependencies**: M2 passed
- **Tasks**:
  1. Audit `acdev inspect` semantic tree across Home, Article, Search, Login, and Edit pages.
  2. Ensure Home-page "+ New Article" and "+ New Category" controls and per-category "+ Add Article" controls are all operable via explicit clickable buttons (no Enter-only workflows).
  3. Assign unique, descriptive `aria-label`s to every category's Add Page button (`Add page in <Category>`), icon buttons, modals, and status banners (`role="status"` / `role="alert"`).
  4. Verify Markdown editor is cleanly operable via semantic locators (`getByRole` / `getByLabel`) in `libacde`.
  5. Write `e2e/steward-semantics.e2e.ts` completing CF-1..CF-4 using **only** semantic locators.
  6. Independent QA by **@Ziggy**.
- **Exit Gate**: @Ziggy confirms semantic-only Steward walkthrough passes 100%.

---

### M4 — Steward AI Direct Actions (P2 — +15 Bonus)
- **Status**: **NOT STARTED**
- **Dependencies**: M3 passed, `acdev 1.2.3` CI/acceptance compatibility confirmed with winston
- **Tasks**:
  1. Declare structured `actions` in `acde.config.jsonc` covering all 4 core items (`list_articles`, `read_article`, `search_articles`, `create_article`, `update_article`, `delete_article`, `create_category`) with strict JSON Schemas and accurate `toolRisk`/`destructive` annotations.
  2. Implement `/api/actions/*` backend handlers and `public/acde-bridge.js` (`acde:actions`).
  3. Verify all actions via `acdev action` and `e2e/steward-actions.e2e.ts`.
  4. Independent QA by **@Ziggy**.
- **Exit Gate**: All actions registered without warnings and independently verified **PASS** by @Ziggy.

---

### M5 — Practical Value-Add New Features (P3 — Up to +20 Bonus)
- **Status**: **NOT STARTED**
- **Dependencies**: M2–M4 passed (select only high-value, low-complexity features that keep core rock-solid)
- **Candidate Features**:
  1. **NF-1**: Local `.md` import & single-article / full-KB export.
  2. **NF-2**: Automatic Markdown revision history, diff preview, one-click restore, and Deleted Trash restore view.
  3. **NF-3**: YAML `tags` filter view, automatic `[[wikilink]]`/internal Backlinks panel, and interactive Table of Contents.
  4. **NF-4**: Quick Command Palette (`Ctrl+K`) + accessible Markdown Formatting Toolbar.
- **Exit Gate**: Implemented features independently verified **PASS** by @Ziggy with zero regressions to P0–P2.

---

### M6 — Clean-Room Final Audit, Competition README & Submission Readiness
- **Status**: **NOT STARTED**
- **Dependencies**: M1–M5 passed; 2026-12-04 locked Dopame OS version re-verified
- **Tasks**:
  1. Author complete competition `README.md` following the official template (upstream version/license, itemized patches, storage/service notes, CF-1..CF-4 verification steps, new features, Steward semantics & actions, AI tools disclosure, default login credentials).
  2. Verify clean-clone build (`bun install --frozen-lockfile`, `acdev check --platform linux`, `acdev build`), MIT `LICENSE`, no `.acde/`, no secrets, green CI on `main`.
  3. Independent final QA sign-off by **@Ziggy**.
  4. Request **winston** explicit authorization before final competition freeze (`2026-12-10 23:59:59`).
- **Exit Gate**: @Ziggy final **PASS**, CI green on `main`, and winston sign-off.
