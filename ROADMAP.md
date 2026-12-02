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
  - Keep all official CI checks intact; leave `.github/workflows/check.yml` (`ACDEV_VERSION: 0.1.3`) and `@acde/api@0.1.3` untouched (dynamic `['acde', 'actions'].join(':')` import keeps M4 Steward Direct Actions compatible with both untouched `0.1.3` CI and `1.2.3` runtime).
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
| **M4** | P2 | Steward AI Direct Actions (+15 Bonus) | Cosmo → Ziggy → MausBot | M3 passed | **PASSED (2026-12-02, commit `9381a20`, CI #46916529938)** |
| **M5** | P3 | Practical Value-Add New Features (NF-1..NF-4, Zero New Dependencies) | Cosmo → Ziggy → MausBot | M2–M4 passed | **PASSED (2026-12-03, @Ziggy Independent QA PASS)** |
| **M6** | P0 | Clean-Room Final Audit, Competition `README.md` & Release Freeze Readiness | Ziggy + MausBot → winston | M1–M5 passed | **READY FOR USER REVIEW / FREEZE GATE** |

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
- **Status**: **PASSED** (2026-12-02 — @Ziggy Independent QA **PASS**, commit `9381a20`, official 0.1.3 CI `#46916529938` green)
- **Verified Deliverables**:
  1. Declared 7 structured actions in `acde.config.jsonc` (`list_articles`, `read_article`, `search_articles`, `create_article`, `update_article`, `delete_article`, `create_category`) with strict JSON Schemas and accurate `readOnly` / `destructive` / `toolRisk` annotations.
  2. Implemented `src/actionsRouter.js` mounted at `/api/actions/*` ahead of Raneto's wildcard route, reusing Raneto's core content/page/search modules with path-traversal and symlink-escape guards, structured error responses (`invalid_args`, `not_found`, `already_exists`), and `.md.del` soft-delete convention without weakening existing `/rn-*` UI auth gates.
  3. Added optional dynamic `import(['acde', 'actions'].join(':'))` browser bridge (`public/scripts/acde-actions.js`) loaded across all pages (including `login.html`), keeping untouched `0.1.3` CI green while resolving `acde:actions` natively on ACDE `1.2.3`.
  4. Verified independently by @Ziggy: `bun run test:unit` (5/5 PASS, 30 assertions), `acdev check --platform linux`, `acdev build`, clean-directory build, and serial full E2E regression `acdev test --workers 1` (4/4 files PASS, 0 failed, including `e2e/steward-actions.e2e.ts`).

---

### M5 — Practical Value-Add New Features (P3 — Up to +20 Bonus)
- **Status**: **PASSED** (2026-12-03 — @Ziggy Independent QA **PASS** for M5 & M1–M4 full regression; zero new dependencies added)
- **Verified Deliverables**:
  1. **NF-1 (Local Markdown Import & Single/Full-KB Export)**: Single-article `.md` export (`GET /api/export`), portable full-KB JSON export (`GET /api/export-all`), and authenticated Markdown import (`POST /api/import`, supporting both file picker and pasted Markdown with path/symlink/duplicate validation).
  2. **NF-2 (Revision History, Line Diff & Trash Restore)**: Automatic pre-edit Markdown snapshots under `$ACDE_APP_DATA/history/` (capped at 20 per article) covering both UI `/rn-edit` and Steward `update_article`, `/_history/*` revision & line-level diff view with authenticated one-click restore (`POST /api/history/restore`), and `/_trash` soft-deleted `.md.del` listing with authenticated restore (`POST /api/trash/restore`).
  3. **NF-3 (YAML Tags, Auto Table of Contents & Bidirectional Backlinks)**: Frontmatter `Tags` parsing with clickable badges and `/_tags` + `/_tags/:tag` index/filter views, auto-generated `<nav aria-label="Table of contents">` from headings with stable IDs, and `[[slug]]` wiki-link rendering with automatic incoming `Backlinks` panel.
  4. **NF-4 (Quick Open Palette & Editor Formatting Toolbar)**: Header `Quick Open` (`Ctrl+K`) dialog backed by `/api/quick-index` across articles, categories, and tags; accessible 7-control Markdown formatting toolbar above CodeMirror 6 (`Heading`, `Bold`, `Italic`, `Code Block`, `Link`, `Checklist`, `Table`) disabled until editor mount to prevent pre-mount race conditions.
  5. **Independent QA Evidence (@Ziggy)**: `bun run test:unit` (8/8 PASS, 49 assertions), `acdev check --platform linux`, `acdev build`, targeted `value-features.e2e.ts` (2/2 PASS), serial full regression `acdev test --workers 1` (5/5 files PASS, 0 failed), clean-directory rebuild (`bun install --frozen-lockfile`, `acdev check --platform linux`, `acdev build`), and zero changes to `.github/workflows/check.yml`, `package.json`, `bun.lock`, `acde.config.jsonc`, or `LICENSE`.

---

### M6 — Clean-Room Final Audit, Competition README & Release Freeze Readiness
- **Status**: **READY FOR USER REVIEW / FREEZE GATE** (awaiting 2026-12-04 OS version lock check & explicit **winston** authorization before final competition freeze)
- **Completed Pre-Freeze Work**:
  1. Authored complete competition `README.md` (upstream version/license attribution, itemized patches reference, storage/runtime notes, default login credentials, step-by-step CF-1..CF-4 verification, Steward P1/P2 documentation, NF-1..NF-4 walkthroughs, build/test commands, and AI tools disclosure).
  2. Hardened `e2e/m1-smoke.e2e.ts` navigation waits per @Ziggy's non-blocking stability observation.
  3. Verified zero `.acde/` or secret leakage, preserved MIT `LICENSE` at root and `upstream/LICENSE`, untouched official CI workflow.
- **Remaining Before Freeze (Requires User Authorization)**:
  1. Re-check locked Dopame OS / SDK version announcement on or after **2026-12-04 00:00 (UTC+8)** (decide with winston whether to keep `0.1.3` workflow or upgrade if competition rules explicitly update it).
  2. Obtain **winston** explicit authorization before declaring final competition version freeze (`2026-12-10 23:59:59`).
