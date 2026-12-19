# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Wifebook: an offline-first household-manager PWA (meals, grocery, pantry, chores, budget/bills, family calendar, kids, health, notes, to-dos). Plain HTML/CSS/ES-module JS: **no build step, no package.json, no linter, no test suite**. All data lives in the user's `localStorage`; there is no backend.

## Commands

- Run locally: `python3 -m http.server 8000` (must be served over HTTP; ES modules and the service worker do not work from `file://`).
- Syntax check: `node --check js/app.js` (same for the other JS files).
- Browser smoke tests: Playwright (preinstalled; `require('playwright')`) against the local server. Write throwaway scripts outside the repo (scratchpad), seed state via `localStorage['wifebook:v1']`, and assert on DOM/`pageerror`.
- Deploy: GitHub Pages serves `main` / root at `https://fareezizzudinothman.github.io/wifebook/`. Pushing to `main` deploys. Development branch for sessions is `claude/elegant-gates-qr36em`; the owner has asked for changes to be pushed to both that branch and `main` (`git push origin <branch>:main`).
- Test-preview artifact (claude.ai artifact, slug `43f614d0-4587-495b-8863-03f38d4af511`) is republished with `publish_files` after changes. Sandbox limits there: no service worker, no downloads, no native `confirm`/`alert`.

## Architecture

- `index.html` is a shell: `#view` (re-rendered), `#nav`, `#modal` (bottom sheet), `#toast`. Everything else is rendered by `js/app.js`.
- `js/store.js`: single mutable `state` object (exported `let`, rebound by `replaceAll`/`resetAll`, so always import and read `state` live), `load()/save()` to localStorage key `wifebook:v1`, `defaults()` schema (documented inline), date helpers (`ymd`, `fromYmd`, `addDays`, …, all local time, `'YYYY-MM-DD'`), and one-off migrations run in `load()` (`migrateChores`).
- `js/i18n.js`: `en` and `ms` dictionaries + `t(key, vars)` (`{var}` interpolation, falls back to `en`, then the key) and locale-aware date helpers. **Every user-visible string must be added to both dictionaries.** Dynamic keys are built like `t('cat.' + c)`, `t('meal.' + s)`, `t('ev.' + type)`, so a key-usage grep will miss them.
- `js/app.js` (the bulk), in order: domain logic (`choresFor`, `upcomingBills`, `eventsOn`, `medsFor`, `monthTotals`) → views (`viewHome/Kitchen/Chores/Money/More` in `TABS`; `pageFamily/Kids/Health/Notes/Todo/Settings` in `PAGES`, reached from More) → `render()` → generic form sheet → `A` action map → notifications → PWA install/service worker.
- Rendering model: views return HTML strings; `render()` replaces `#view` and `#nav` wholesale and restores scroll. `mutate(fn)` = run fn, `save()`, `render()`. The first-run `viewWelcome` replaces everything until `settings.onboarded`/`name` is set.
- Events: one delegated `click` listener dispatches on `data-a="<action>"` to the `A` map (params via `data-*`); `submit` handles `#sheet-form` and inline forms by `data-form`; `change` handles settings inputs (`data-change`) and restore file.
- Forms: `openForm({title, fields, values, onSave, onDelete})` renders the bottom sheet. Most collections use `editor(key, id, cfg)` registered in `EDITORS`, which auto-generates `add-<name>` / `edit-<name>` actions in `A`. Optional `showIf: [field, value]` on a field toggles visibility. Use `askConfirm()` (in-app dialog, returns a Promise) instead of `confirm()`/`alert()`.
- Data conventions: items have `uid()` string ids; per-day/per-month completion is stored as booleans or maps keyed by date (`medTaken[date]['medId|HH:MM']`, `bills[].paid['YYYY-MM']`); meals are keyed by date; chores are single-date items (`{title, date, done}`), not recurring. Theme is `data-theme`/`data-accent`/`data-font` on `<html>`, driven by CSS variables in `css/style.css` (`--ac` accent, `color-mix` for tints).
- Install prompt: `maybeShowInstall()` (end of `app.js`) opens a bottom sheet on phones that aren't running standalone or inside a frame. It uses the captured `beforeinstallprompt` event for one-tap install, else shows manual iOS/Android steps. Snooze is `localStorage['wifebook:installUntil']`, permanent opt-out is `wifebook:noinstall`. The Home banner is separate.
- Notifications: no server push. `tick()` runs every 30s while the page is alive and fires medicine/daily-summary notifications inside a catch-up window, de-duplicated via `localStorage['wifebook:sent']`.

## Gotchas

- **Service worker cache:** `sw.js` precaches the app shell and uses stale-while-revalidate. Bump `CACHE` (`wifebook-vN`) on every change to app files, and add any new file to `ASSETS`, otherwise installed phones keep serving stale code.
- All paths must stay **relative** (`./sw.js`, `icons/...`, manifest `start_url: "./"`) because the site is served from the `/wifebook/` subpath.
- Changing the shape of `state` requires keeping old saved data loadable: extend `defaults()` (merged on load) and/or add a migration in `store.js`.
- Escape all user text with `esc()` when building HTML strings; `money()` already escapes the currency symbol.
- The footer `POWERED` ("Powered by fareezio") is appended to every view in `render()`.
