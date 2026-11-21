# AI Agent Guide

## Purpose and scope

This is a **local-only** companion site for the owner's World of Warcraft Forever character. Preserve that privacy boundary: do not publish, deploy, expose a LAN address, add analytics, or add sign-in flows unless the owner expressly asks.

The default character is Goramu Deadhand on NA. The public Blizzard Armory page is the only live character-data source currently used. Never request, store, or transmit Battle.net credentials, API client secrets, or account tokens.

## Repository layout

- `dist/` is the web app served to the browser. Keep it dependency-free and usable as a static saved-snapshot view when opened from disk.
- `serve.cjs` serves only `dist/` on `127.0.0.1:8031` and owns the `/api/character` and `/api/health` endpoints.
- `sync-character.cjs` fetches and saves the snapshot; `armory.cjs` parses the public Armory response.
- `dist/character-data.js` is generated, local player state. It is intentionally ignored by Git.
- `dist/assets/maps/` holds locally stored route images and `SOURCES.md` attribution.
- `check-*.cjs` are lightweight Node regression checks; keep them free of network calls where possible.

## Working conventions

1. Read the relevant files and preserve existing user changes. Do not discard or overwrite unrelated work.
2. Use plain HTML, CSS, and browser JavaScript—there is no bundler, framework, or package install step.
3. Keep visual additions consistent with the existing WoW-inspired theme and make them usable on narrow screens.
4. Keep gameplay claims clearly labeled when they are Classic-based, beta-based, inferred, or not verified for Forever.
5. Attribute externally sourced maps, data, and icons in the UI or `dist/assets/maps/SOURCES.md` as appropriate. Do not hotlink assets when a local asset is already available.
6. Treat Armory content as untrusted input. Preserve the parser's size/time limits and the server's loopback host/origin checks.
7. Do not commit generated snapshots, logs, raw Armory responses, `node_modules`, or secrets.

## Validation

After a change, run the smallest relevant checks, then the full suite for broad changes:

```bash
node check.cjs
node check-armory.cjs
node check-sync-ui.cjs
node check-route-maps.cjs
node check-server.cjs
```

For UI work, start `node serve.cjs`, inspect `http://127.0.0.1:8031`, and test both manual profession inputs and **Use Armory profession skills**. Confirm that the server continues to reject non-loopback hosts and cross-origin refresh requests.

## Git workflow

Use small, focused commits. Before committing, review `git status` and `git diff`; do not add ignored/generated files with force flags. If Git identity is not configured, ask the owner which name and email to use rather than inventing one.
