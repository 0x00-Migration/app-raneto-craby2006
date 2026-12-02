# Raneto for Dopame OS

Raneto is a Markdown-powered knowledge base. This project migrates upstream Raneto v0.18.1 to Dopame OS and keeps its Express, Mustache, Marked, and Lunr architecture. Upstream source and the MIT license are preserved in `upstream/` and `LICENSE`; the default theme v0.9.0 is included locally.

## Local editor account

The initial local account is:

- Username: `raneto_editor`
- Password: `Raneto@Dopame2026!`

The same credentials are shown on the login page. This account is for the local competition app.

## Data and runtime

Markdown pages, sessions, and the generated session secret are stored under `$ACDE_APP_DATA`. The app has no database or external service dependency. Theme browser assets are local; backend templates, translations, and starter pages are bundled by `bun run sync-assets`.

## Steward AI integration

- **Semantic UI operability**: Home and page editor controls, per-category `Add page in <Category>` buttons, header `Search` button, CodeMirror 6 (`role="textbox"`, `aria-label="Markdown editor"`), and status/alert live regions are operable purely via semantic roles and labels.
- **Direct actions**: `acde.config.jsonc` declares seven structured actions (`list_articles`, `read_article`, `search_articles`, `create_article`, `update_article`, `delete_article`, `create_category`) with JSON schemas and risk annotations, backed by `/api/actions/*` and an optional dynamic `import('acde:actions')` browser bridge (`public/scripts/acde-actions.js`) loaded on every page.

## Development checks

```sh
bun install --frozen-lockfile
bun run sync-assets
acdev check --platform linux
acdev build
bun run test:unit
acdev test --workers 1
```

Unit tests pass (5 tests, 0 failures, 30 assertions). All four headless E2E files pass on the real ACDE 1.2.3 runtime when run serially (4 passed, 0 failed): the original M1 smoke, a full visible-UI CF-1..CF-4 workflow, a semantic-locator-only Steward workflow, and a Steward direct-actions workflow. They cover category/article creation, English and Chinese body search, CodeMirror 6 editing, persistence across ACDE reloads, deletion, logout, and all seven direct actions. Serial execution avoids concurrent windows sharing the same app id and persisted data. Independent QA has verified M2 (P0 core checklist), M3 (P1 Steward semantic operability), and M4 (P2 Steward direct actions) as PASS, including clean-directory `bun install --frozen-lockfile`, `acdev check --platform linux`, and `acdev build`.

## Attribution and AI disclosure

Upstream project: [Raneto](https://github.com/ryanlelek/Raneto), copyright the Raneto contributors, MIT License. Default theme: [@raneto/theme-default](https://github.com/raneto/theme-default), MIT License.

AI tools assisted with source review, migration implementation, and test authoring. All runtime findings are recorded in `patches/PATCHES.md`.
