# Product Requirements Document (PRD) — Raneto for Dopame OS

- **Project**: Raneto for Dopame OS (`app-raneto-craby2006`)
- **Competition**: STAR HUNTER 2026 (0x00 Community / BoHack)
- **Competition Repository**: `https://github.com/0x00-Migration/app-raneto-craby2006`
- **Upstream Project**: `https://github.com/ryanlelek/Raneto` (`v0.18.1`, commit `e90e2bc` / `main` `a42f280`, MIT License, 2,906 GitHub stars)
- **Owner**: MausBot (Chief Engineer & Product Manager)
- **Status**: Draft for M0 Design Review (2026-12-02)

---

## 1. Product Vision & Objectives

Deliver a faithful, self-contained, offline-capable migration of **Raneto** (Markdown-powered Knowledge Base) to **Dopame OS** that installs cleanly, runs reliably on a clean Dopame OS Linux x86_64 environment, passes 100% of the official core functional acceptance checklist, and maximizes competition scoring through Steward AI operability, Steward direct actions, and high-value knowledge-base features.

### Priority Order
1. **Must-Pass Foundation (10 base pts)**: Complete, stable core migration passing all 4 official checklist items on real ACDE runtime with persistent storage in `$ACDE_APP_DATA`.
2. **Steward AI UI Operability (+10 bonus pts)**: Clean semantic DOM and accessible controls so Dopame OS Steward AI can execute the entire core checklist without pixel coordinates.
3. **Steward AI Direct Actions (+15 bonus pts)**: Structured `acde.config.jsonc` `actions` + `acde:actions` handlers covering all 4 core checklist workflows.
4. **High-Value New Features (+5 pts each, up to +20 bonus pts)**: Four practical, non-trivial desktop knowledge-base capabilities clearly documented and verifiable.

**Total Target Score**: **55 points** (10 base + 10 Steward UI + 15 Steward Actions + 20 New Features).

---

## 2. Official Competition Rules & Governance (Verified 2026-12-02)

Source: `0x00.community/zh-CN/events/star-hunter/`, `/projects/`, and `/guide/`.

| Rule / Milestone | Verified Detail | Operational Impact |
| --- | --- | --- |
| **Difficulty Tier** | **C Tier — 10 base pts** (`raneto`: Backend 0, Data 0, External 0, Process 0, Page 0, UI 0, Feature Adaptation 1, Scale 0 = 1) | Bonus points are gated on passing ALL 4 core checklist items. |
| **Claim & Pre-Contest Push** | Claiming opened 2026-12-02 20:00; pre-contest development & pushing to `main` is explicitly allowed before 2026-12-04. | We can push verified milestones immediately after M0 confirmation. |
| **2-Day No-Push Reclaim** | A claimed project with **zero pushes for 2 days** is automatically returned to the public pool. | **Hard deadline**: push at least one valid commit to `main` before **2026-12-04 20:00 (UTC+8)**. |
| **Submission Freeze** | Final deadline: **2026-12-10 23:59:59**. The `main` branch snapshot at cutoff is locked read-only; no resubmission after evaluation. | Every milestone merge to `main` must keep CI green and app bootable. |
| **Official Acceptance** | 2026-12-11 – 12-13 on a clean Dopame OS Linux x86_64 image (locked to 2026-12-04 OS version); rebuilt from `main` source (CI artifacts are not trusted). Evaluator Agent tests item-by-item, followed by 2 engineers' manual review. | Must work on a clean Linux x86_64 Dopame OS build with zero host-local assumptions. |
| **Git & Compliance** | Never force-push or delete `main`. Preserve official `.github/workflows/check.yml`, MIT `LICENSE`, and upstream attribution. Disclose AI tools used in `README.md`. | Enforced as hard release gates in M6. |

---

## 3. Core Functional Requirements (Official Must-Pass Checklist)

Every item below maps 1:1 to the official Raneto project card. Partial pass = 0 points.

### CF-1: Category Directory Listing & Markdown Rendering
- **Official Criterion**: *首页按目录列出文章，点开 Markdown 渲染正常* (Home page lists articles by category/directory; opening an article renders Markdown properly.)
- **Requirements**:
  - On first launch in a clean `$ACDE_APP_DATA`, seed starter Markdown articles and categories so the knowledge base is immediately populated and browsable.
  - Home page (`/`) lists root articles and categorized articles grouped by directory, preserving Raneto's `sort` / `meta` ordering and nested subdirectories.
  - Clicking any article opens its rendered page with headings, paragraphs, links, lists, tables, blockquotes, inline code, fenced code blocks with local syntax highlighting, images, and YAML/comment frontmatter (`Title`, `Description`, `Sort`).
  - Zero external CDN dependencies required for rendering or syntax highlighting.

### CF-2: Full-Text Search
- **Official Criterion**: *全文搜索能搜到文章正文里的词* (Full-text search finds words inside article body text.)
- **Requirements**:
  - Search bar is accessible from Home, Article, and Search pages (`/?search=<query>`).
  - Matches terms inside both article titles and Markdown body text, displaying matching articles with highlighted excerpts and clickable links.
  - Supports **both English (Lunr stemmer/fuzzy) and Chinese/CJK body text** purely in JavaScript with zero native addons.
  - Newly created or edited articles are immediately searchable without restarting the app.

### CF-3: Documented Authentication & Online Article CRUD with File Persistence
- **Official Criterion**: *用应用说明里给出的账号登录后，在线新建、编辑、删除文章，改动写回文件* (After logging in with the account documented in README, create, edit, and delete articles online, with changes written back to files.)
- **Official Card Note**: *默认账号是随机生成、只打在日志里的，要写进配置或在界面上显示出来。* (Upstream generates random credentials logged only to stdout; must be configured explicitly or displayed in the UI.)
- **Requirements**:
  - Configure deterministic local default credentials meeting Raneto's entropy validation (>=60 bits): e.g., `raneto_editor` / `Raneto@Dopame2026!`, documented prominently in `README.md` AND displayed in a clean local-account hint panel on `/login` (with optional one-click fill button).
  - Session cookies work reliably over `http://acde.local` (`NODE_ENV=production`) and persist across window reloads and backend restarts via `$ACDE_APP_DATA/sessions` and a persisted `$ACDE_APP_DATA/.session_secret`.
  - Authenticated users can:
    - **Create** a new article (in root or any category) from both Home and Article views; creates a real `.md` file under `$ACDE_APP_DATA/content/pages`.
    - **Edit** article Markdown body and metadata (`Title`, `Description`, `Sort`) with live preview and save status feedback; writes directly back to the `.md` file on disk.
    - **Delete** an article via an in-page confirmation modal (never `window.confirm()`); removes it from listings by renaming/archiving on disk (`*.md.del`) and persists across full app restarts.

### CF-4: Category (Directory) Creation & Navigation Visibility
- **Official Criterion**: *新建分类（目录），导航里出现* (Create a new category/directory and verify it appears in the navigation.)
- **Requirements**:
  - Authenticated users can create a new category (including nested or Unicode/CJK-safe slugs) from **both** the Home page and the Article sidebar using an input + explicit submit button (and Enter key).
  - Creates a real directory under `$ACDE_APP_DATA/content/pages/<category>`.
  - Immediately appears in both the Home page category cards and the Article sidebar navigation, ready to accept new articles, and persists across restarts.

---

## 4. Steward AI Integration Requirements (Bonus Tiers 1 & 2)

### SA-1: Steward UI Operability (+10 Bonus Points)
Dopame OS Steward AI inspects the accessibility/semantic tree (`role` + accessible `name`) rather than pixel coordinates.
- Every interactive control (`<button>`, `<a>`, `<input>`, `<textarea>`, modal dialogs) has a clear, unique, unambiguous accessible name (`textContent`, `<label for>`, or `aria-label`).
- Each category's "Add Page" button has a distinct label naming its category (e.g., `Add page in Usage`, `Add page in Main Articles`) instead of duplicate `Add Page` labels.
- No Enter-only hidden workflows: category creation, search, login, and modals all expose explicit clickable buttons.
- Home page exposes clear primary controls when logged in (`New Category`, `New Article`) so Steward AI does not have to guess to navigate into an article first.
- Status feedback (login success/error, article saved/error, category created/error, article deleted) is rendered as visible semantic text (`role="status"` / `role="alert"`).
- Markdown editor must accept programmatic text entry cleanly in `libacde` (verified in real `acdev` runtime; provide an accessible `<textarea>` / verified editor semantics so `acdev act` and Steward AI can reliably write Markdown content).

### SA-2: Steward Direct Actions (+15 Bonus Points)
Declare structured `actions` in `acde.config.jsonc` and register handlers via `acde:actions`, covering all 4 core checklist items (exceeding the minimum of 3):

| Action Name | Core Checklist Coverage | Risk / Destructive | Summary |
| --- | --- | --- | --- |
| `list_articles` | CF-1 | `readOnly` (`destructive: false`) | Return categories and articles with slugs, titles, and paths. |
| `read_article` | CF-1 | `readOnly` (`destructive: false`) | Read a specific article's metadata, raw Markdown, and rendered summary. |
| `search_articles` | CF-2 | `readOnly` (`destructive: false`) | Full-text search across titles and bodies; returns matched slugs, titles, and excerpts. |
| `create_article` | CF-3 | `risky` (`destructive: false`) | Create a new Markdown article in root or a given category with title and body. |
| `update_article` | CF-3 | `risky` (`destructive: false`) | Update an existing article's Markdown content and optional metadata (`title`, `description`, `sort`). |
| `delete_article` | CF-3 | `destructive` (`destructive: true`) | Soft-delete an article (`*.md.del`) and remove it from active listings. |
| `create_category` | CF-4 | `risky` (`destructive: false`) | Create a new category directory visible immediately in navigation. |

- All handlers validate untrusted `args`, respect `call.signal` (`AbortSignal`), return `{ ok: true, output }` or `{ error: { code, message } }`, and refresh the active page view when appropriate so UI and disk stay synchronized.

---

## 5. Planned Value-Add New Features (Bonus Tier 3 — Up to +20 Points)

Each feature is genuinely useful in a local Dopame OS knowledge base, requires zero external services or native modules, and has clear README verification steps (+5 pts each, 4 features = +20 pts max):

1. **NF-1: Local Markdown Import & Knowledge Base Export**
   - Import one or more local `.md` files from the user's machine into a selected category via standard file picker (`<input type="file" accept=".md,.markdown,text/markdown">`).
   - Export any single article as a `.md` download, or export the entire knowledge base as a portable Markdown bundle (JSON/ZIP archive) directly from the UI.
2. **NF-2: Article Revision History, Diff Preview & Trash Restore**
   - Automatically snapshot prior Markdown content into `$ACDE_APP_DATA/history/<slug>/<timestamp>.md` on every edit.
   - Article History drawer/page lets users inspect previous versions, view line-level changes, and restore any revision in one click.
   - Trash view lists soft-deleted (`*.md.del`) articles with one-click Restore (turning Raneto's hidden `.del` behavior into a real safety net).
3. **NF-3: YAML Tags, Auto Table of Contents & Bidirectional Backlinks**
   - Parse YAML `tags` metadata (`tags: [guide, ops]` or comma-separated) and render clickable tag badges + a `/tags` filter view.
   - Parse internal article links and `[[slug]]` wiki-links to automatically render an "Incoming Backlinks" panel and an interactive "On This Page" Table of Contents on every article.
4. **NF-4: Quick Command Palette (`Ctrl+K`) & Markdown Formatting Toolbar**
   - In-app `Ctrl+K` (and header button) command palette for instant live filtering across articles, categories, and tags, plus quick-create shortcuts.
   - Accessible Markdown formatting toolbar above the editor (Heading, Bold, Italic, Code Block, Link, Table, Checklist) that works smoothly without memorizing syntax.

---

## 6. Non-Goals & Explicit Boundaries

- **No framework rewrite**: Keep Raneto's Express backend, Mustache templates, Marked renderer, Lunr search, and `@raneto/theme-default` foundation.
- **No external services or databases**: Flat-file Markdown storage only; no SQLite/PostgreSQL/Redis/MongoDB.
- **No native binary addons**: Zero `better-sqlite3`, `bcrypt`, `@node-rs/jieba`, or platform-specific `.node` modules.
- **No cloud auth or telemetry**: Disable Google OAuth2 and Google Analytics by default; 100% functional offline.
- **No multi-user RBAC / SaaS hosting**: Single local Dopame OS desktop user with documented local editing credentials.
- **No unrequested spending**: Zero paid APIs, cloud boxes, or external subscriptions.

---

## 7. Acceptance Gate Summary

| Gate | Requirement | Verification Owner |
| --- | --- | --- |
| **G0 (M0)** | PRD, Technical Design, Roadmap reviewed and approved by winston. | MausBot + winston |
| **G1 (M1)** | Bun + `acdev` installed; `acdev check --platform linux`, `acdev build`, and headless `acdev dev` boot cleanly; initial push made before 48h reclaim window. | Cosmo + MausBot |
| **G2 (M2)** | CF-1..CF-4 pass 100% in real `acdev test` E2E (including restart persistence & CJK search) with 0 console/network errors. | Ziggy (independent) |
| **G3 (M3)** | Full semantic-only E2E walkthrough passes (`getByRole`/`getByLabel` only); `acdev inspect` clean. | Ziggy (independent) |
| **G4 (M4)** | All 7 `acde:actions` verified via `acdev action` & E2E tests. | Ziggy (independent) |
| **G5 (M5)** | NF-1..NF-4 verified end-to-end with zero regressions to CF-1..CF-4. | Ziggy (independent) |
| **G6 (M6)** | Competition `README.md`, MIT `LICENSE`, CI green, clean rebuild verified; user approval before final freeze. | Ziggy + MausBot + winston |
