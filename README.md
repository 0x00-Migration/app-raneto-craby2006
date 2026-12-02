# Raneto for Dopame OS

Raneto is a Markdown-powered knowledge base. This project migrates upstream Raneto v0.18.1 to Dopame OS and keeps its Express, Mustache, Marked, and Lunr architecture. Upstream source and the MIT license are preserved in `upstream/` and `LICENSE`; the default theme v0.9.0 is included locally.

## Local editor account

The initial local account is:

- Username: `raneto_editor`
- Password: `Raneto@Dopame2026!`

The same credentials are shown on the login page. This account is for the local competition app.

## Data and runtime

Markdown pages, sessions, and the generated session secret are stored under `$ACDE_APP_DATA`. The app has no database or external service dependency. Theme browser assets are local; backend templates, translations, and starter pages are bundled by `bun run sync-assets`.

## Development checks

```sh
bun install --frozen-lockfile
bun run sync-assets
acdev check --platform linux
acdev build
acdev test e2e/m1-smoke.e2e.ts
```

The M1 headless smoke test passed on the real ACDE 1.2.3 runtime (1 test, 0 failures). It exercised English and Chinese search, login through the actual form, category and article creation, semantic Edit-link navigation, CodeMirror 6 editing and save, article visibility after `app.reload()`, deletion, logout persistence, and rejection of an unauthenticated write. The Linux platform check and app build also passed. The current smoke test verifies persistence across ACDE document reloads; clean-room rebuild and independent QA remain later roadmap gates.

## Attribution and AI disclosure

Upstream project: [Raneto](https://github.com/ryanlelek/Raneto), copyright the Raneto contributors, MIT License. Default theme: [@raneto/theme-default](https://github.com/raneto/theme-default), MIT License.

AI tools assisted with source review, migration implementation, and test authoring. All runtime findings are recorded in `patches/PATCHES.md`.
