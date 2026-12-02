# Project Roadmap — Raneto for Dopame OS

- **Project**: Raneto for Dopame OS (`0x00-Migration/app-raneto-craby2006`)
- **Workspace**: `C:\Users\freen\.openmausbot\workspaces\a1a77bb1-7c5f-4960-8ef6-02c08b5f9dc4\raneto-workspace\app-raneto-craby2006`
- **Priority Order (Approved 2026-12-02)**:
  - **P0**: 100% of official core checklist items (CF-1..CF-4) passing on real ACDE runtime with file persistence & restart verification.
  - **P1**: Steward AI UI semantic operability (+10).
  - **P2**: Steward AI direct actions (+15).
  - **P3**: Genuine, practical value-add new features (+5 each, only where cleanly justified — no complexity bloat for point chasing).
- **Hard Deadlines**:
  - **Anti-Reclaim First Push**: **2026-12-04 20:00 (UTC+8)** — **MET (2026-12-02, commit `0f1f3b7`)**
  - **Official Competition Start / OS Version Lock**: **2026-12-04 00:00 (UTC+8)**
  - **Final Submission Cutoff (`main` snapshot)**: **2026-12-10 23:59:59 (UTC+8)**
- **Governance Constraints**:
  - Never modify global Git proxy or shared PhilReader environment; use repo-local `.git/config` or per-command config only.
  - Keep all official CI checks intact; leave `.github/workflows/check.yml` (`ACDEV_VERSION: 0.1.3`) and `@acde/api@0.1.3` untouched (dynamic `import('acde:actions')` allows M4 Steward Direct Actions to remain compatible with both untouched `0.1.3` CI and `1.2.3` runtime).
  - Never force-push, delete `main`, or commit secrets.
  - Zero new paid budget; explicit user authorization required before final competition freeze.

---

## Status Overview

| Milestone | Priority | Scope | Owner(s) | Dependencies | Status |
| --- | --- | --- | --- | --- | --- |
| **M0** | P0 | Discovery, Source Audit & Migration Design Review (`PRD.md`, `TECHNICAL_DESIGN.md`, `ROADMAP.md`) | MausBot | None | **PASSED (2026-12-02)** |
| **M1** | P0 | Toolchain Setup (Bun + `acdev 1.2.3`), CI Version Verification, Runtime Experiments, Minimal Runnable Baseline & Anti-Reclaim Push | MausBot + Cosmo | M0 passed | **PASSED (2026-12-02, commit `0f1f3b7`, CI #46901468428)** |
| **M2** | P0 | Core Functional Parity (CF-1..CF-4), File Persistence, Restart Verification & CJK Search | Cosmo → Ziggy → MausBot | M1 passed | **PASSED (2026-12-02, commit `06e0200`, CI #46910136701)** |
| **M3** | P1 | Steward AI Semantic Operability (+10 Bonus) | Cosmo → Ziggy → MausBot | M2 passed | **PASSED (2026-12-02, commit `06e0200`, CI #46910136701)** |
| **M4** | P2 | Steward AI Direct Actions (+15 Bonus) | Cosmo → Ziggy → MausBot | M3 passed | **PASSED (2026-12-02, Ziggy Independent QA PASS)** |
| **M5** | P3 | Practical Value-Add New Features (No Bloat) | Cosmo → Ziggy → MausBot | M2–M4 passed | **NEXT** |
| **M6** | P0 | Clean-Room Final Audit, Competition `README.md` & Release Readiness | Ziggy + MausBot → winston | M1–M5 passed | **NOT STARTED** |

---

## Milestone Details & Acceptance Gates

### M0 — Discovery, Audit & Design Review
- **Status**: **PASSED** (Conditionally approved by winston on 2026-12-02)
- **Deliverables**: `PRD.md`, `TECHNICAL_DESIGN.md`, `ROADMAP.md`.

---

### M1 — Toolchain Setup, Runtime Experiments & Runnable Baseline (Anti-Reclaim Gate)
- **Status**: **PASSED** (2026-12-02 — pushed commit `0f1f3b7` to `main`; GitHub Actions Check and build run `#46901468428` succeeded on untouched `.github/workflows/check.yml`)
- **Completed**:
  1. Installed official Bun `1.4.5` and `acdev 1.2.3` (`acdev doctor` 0 errors, DX12 verified).
  2. Vendored pinned `ryanlelek/Raneto@v0.18.1` and `@raneto/theme-default@0.9.0` with MIT `LICENSE` at root and `upstream/LICENSE`.
  3. Resolved blockers **B1–B6, B9** and refinements **F1–F5**; bundled templates/translations/seeds via `scripts/sync-assets.mjs` for dual `0.1.3` CI + `1.2.3` runtime compatibility.
  4. Verified `bun run sync-assets`, `bun install --frozen-lockfile`, `acdev check --platform linux`, `acdev build`, and `acdev test e2e/m1-smoke.e2e.ts` (1/1 PASS).
  5. Pushed `0f1f3b7` to `main` (45+ hours ahead of the 48h reclaim deadline); CI green.

---

### M2 — Core Functional Parity & Persistence Hardening (P0 — Official Core Checklist)
- **Status**: **PASSED** (2026-12-02 — @Ziggy Independent QA **PASS**, commit `06e0200`, CI `#46910136701`)
- **Verified Deliverables**:
  1. All 4 official checklist items (**CF-1..CF-4**) verified end-to-end via pure-UI real ACDE 1.2.3 suite `e2e/core-checklist.e2e.ts` (zero `fetch`/`evaluate`/CSS shortcuts): category listing & Markdown rendering, English + Chinese body search, invalid & valid default login (`raneto_editor` / `Raneto@Dopame2026!`), online create/edit/save/delete with `app.reload()` persistence, category creation & sidebar/home visibility, and logout persistence.
  2. Unit test suite (`test/dataInit.test.js`, `test/desktopSession.test.js`, `test/search-and-paths.test.js`): 4/4 PASS (17 assertions).
  3. Removed duplicate `upstream/content/`; kept `upstream/content-pages/` as single starter-content source.
  4. Clean-directory build check verified independently by @Ziggy (`bun install --frozen-lockfile`, `acdev check --platform linux`, `acdev build` all PASS).

---

### M3 — Steward AI Semantic Operability (P1 — +10 Bonus)
- **Status**: **PASSED** (2026-12-02 — @Ziggy Independent QA **PASS**, commit `06e0200`, CI `#46910136701`)
- **Verified Deliverables**:
  1. Home editor toolbar (`New Category`, `Create category`, `New Article`), distinct per-category `Add page in <Category>` & `Add page in Main Articles` controls, explicit header `Search` submit button, Login `Back to Knowledge Base` link, and accessible status/alert live regions (`#edit-status`, `#category-status`).
  2. CodeMirror 6 `.cm-content` exposed as `role="textbox"`, `aria-multiline="true"`, `aria-label="Markdown editor"` (including MutationObserver sync).
  3. Pure semantic-locator E2E `e2e/steward-semantics.e2e.ts` (0 CSS `.locator()`, 0 `evaluate()`, 0 `fetch()`): verified **PASS** in serial full regression (`acdev test --workers 1`: 3/3 files PASS, 0 failed) by @Ziggy.

---

### M4 — Steward AI Direct Actions (P2 — +15 Bonus)
- **Status**: **PASSED** (2026-12-02 — @Ziggy Independent QA **PASS** for M4 & M1–M3 full regression)
- **Verified Deliverables**:
  1. Declared 7 structured actions in `acde.config.jsonc` (`list_articles`, `read_article`, `search_articles`, `create_article`, `update_article`, `delete_article`, `create_category`) with strict JSON Schemas and accurate `readOnly` / `destructive` / `toolRisk` annotations.
  2. Implemented `src/actionsRouter.js` mounted at `/api/actions/*` ahead of Raneto's wildcard route, reusing Raneto's core content/page/search modules with path-traversal and symlink-escape guards, structured error responses (`invalid_args`, `not_found`, `already_exists`), and `.md.del` soft-delete convention without weakening existing `/rn-*` UI auth gates.
  3. Added optional dynamic `import('acde:actions')` browser bridge (`public/scripts/acde-actions.js`) loaded across all pages (including `login.html`), forwarding abort signals cleanly and degrading silently outside ACDE 1.2.3.
  4. Verified independently by @Ziggy: `bun run test:unit` (5/5 PASS, 30 assertions), `acdev check --platform linux`, `acdev build`, clean-directory build (`bun install --frozen-lockfile`, `acdev check --platform linux`, `acdev build`), and serial full E2E regression `acdev test --workers 1` (4/4 files PASS, 0 failed, including `e2e/steward-actions.e2e.ts`).

---

### M5 — Practical Value-Add New Features (P3 — Up to +20 Bonus)
- **Status**: **NEXT**
- **Dependencies**: M2–M4 passed (select only high-value, low-complexity features that keep core rock-solid and avoid bloat)
- **Candidate Features**:
  1. **NF-1**: Local `.md` import & single-article / full-KB export.
  2. **NF-2**: Automatic Markdown revision history, diff preview, one-click restore, and Deleted Trash restore view.
  3. **NF-3**: YAML `tags` filter view, automatic `[[wikilink]]`/internal Backlinks panel, and interactive Table of Contents.
  4. **NF-4**: Quick Command Palette (`Ctrl+K`) + accessible Markdown Formatting Toolbar.
- **Exit Gate**: Implemented features independently verified **PASS** by @Ziggy with zero regressions to P0–P2 and green official CI on `main`.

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
