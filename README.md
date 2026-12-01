# Horde Field Guide

A World of Warcraft Forever profession companion (defaulting to **Goramu Deadhand** NA locally). It presents Horde Herbalism routes and brackets, an Alchemy leveling/AH guide, collection-route maps, and an optional local Blizzard Armory skill refresh.

A static manual-mode edition is published on GitHub Pages at [https://goramu-deadhand.github.io/WoW-gather-and-craft-guide/](https://goramu-deadhand.github.io/WoW-gather-and-craft-guide/) (progress saves in browser local storage; no Armory backend runs there). Run the guide locally on `127.0.0.1:8031` for automatic Blizzard Armory skill sync.

## Quick start

Pick one way to run the guide. Every option serves the same local-only site at [http://127.0.0.1:8031](http://127.0.0.1:8031).

### Docker

From the project folder, run:

```bash
docker compose up -d --build
```

Then open [http://127.0.0.1:8031](http://127.0.0.1:8031) in a browser. The container bundles Node 22, so no local Node install is needed. On Ubuntu/WSL install Docker first (`sudo apt-get install -y docker.io docker-compose-v2`, then add your user to the `docker` group and open a new shell); on Windows use Docker Desktop with WSL 2 integration.

The container runs on host networking, so it keeps the same loopback-only boundary as a bare Node process, and it mounts the project folder so Armory snapshots, sync logs, and edits to `dist/` persist on your machine and appear on browser reload. Stop it with `docker compose stop` (or `docker compose down` to also remove the container). After a reboot, `docker compose start` is enough — the Docker daemon starts automatically under WSL systemd.

### Windows without Docker

Double-click `Start Field Guide.cmd`. It starts the local service and opens [http://127.0.0.1:8031](http://127.0.0.1:8031).

### WSL / Ubuntu without Docker

From the project folder, run:

```bash
node serve.cjs
```

Then open [http://127.0.0.1:8031](http://127.0.0.1:8031) in a Windows browser. Stop the server with `Ctrl+C`.

Node 18+ is required because the refresh script uses the built-in `fetch` API.

## How it works

`serve.cjs` serves the static files in `dist/` on loopback only (`127.0.0.1:8031`). At startup and every 30 minutes while it runs, it reads the public Blizzard Armory page for the configured character and writes a local snapshot. The **Refresh from Blizzard** button triggers that same refresh immediately. The guide follows Goramu Deadhand (NA) by default; use **Change character…** on the Professions page to point it at another character — your name and surname are saved in `character.json` (local, not committed), and every automatic refresh uses them.

The updater reads Goramu Deadhand's public US Blizzard Armory page immediately and every 30 minutes while the PC is awake. No API key, login, or Battle.net password is used. Re-run the launcher after restarting Windows; no Windows startup task is installed. Logs are in `sync.log` and `sync-errors.log`.

“Refresh from Blizzard” now sends an immediate request to the local service, which fetches Blizzard's public Armory page and applies the returned skills. It shows a busy state, reports whether data changed, and retains previous values on failure. The automatic refresh interval remains 30 minutes; the page reads the latest result every minute. Turn off “Use Armory profession skills” for manual editing.

Opening `dist/index.html` directly is a saved-snapshot view. Its button opens the live local guide instead. Browser preferences from the file view and localhost view use separate local storage.

Blizzard's public page format may change, and its data may lag behind logout. A failed update keeps the last good snapshot and its timestamp. The guide warns when that snapshot is over 65 minutes old. This is public Armory extraction, not a supported Forever API integration. Only profile summary, profession skills/caps, and overview stats are saved; bags and bank contents are unavailable.

Includes Horde Herbalism brackets, an Alchemy crafting guide, secondary profession guides (Fishing, Cooking, and First Aid), profession skill sync, search, current-bracket filters, trainer checkpoints & secondary rank unlocks, and route maps.

Progress preferences use browser local storage. Keep using the same browser and local address to retain them. The updater reads your public character page, not your private WoW account.

The original chart was recovered from the wow2 conversation; its later faction-specific revision was unavailable. The site adapts it for Horde and labels Classic-based guidance and Forever recipe uncertainties.

## Development and checks

The site has no package manager or build step. Edit the source files directly and reload the browser.

Run the focused checks after relevant changes:

```bash
node check.cjs
node check-armory.cjs
node check-sync-ui.cjs
node check-route-maps.cjs
node check-server.cjs
```

`check-server.cjs` starts a temporary local server on an ephemeral loopback port, so it can run even while the guide is running on port 8031. See `AGENTS.md` for change guidelines and project conventions.

## Project map

| Path | Purpose |
| --- | --- |
| `dist/` | Browser-facing HTML, CSS, JavaScript, image assets, and route maps. |
| `serve.cjs` | Local-only HTTP server and refresh endpoint. |
| `sync-character.cjs` | Fetches and persists the public Armory snapshot. |
| `armory.cjs` | Extracts character data from Blizzard's page response. |
| `check-*.cjs` | Dependency-free regression checks. |
| `start-local.ps1` | Windows launcher. |
| `character.json` | Saved character target (name + surname); local, not committed. Generated on first UI save. |
| `Dockerfile`, `.dockerignore` | Container build on the `node:22-slim` runtime; no packages or build step. |
| `docker-compose.yml` | Runs the container on the host network (`127.0.0.1:8031`) with the project folder mounted for snapshots and logs. |
| `.github/workflows/pages.yml` | Deploys `dist/` to GitHub Pages on pushes to `main`. |

## Herb route maps

The Route maps section supports 22 herbs across ten Horde or contested zones. Choose an herb and then a zone, or use “Choose for my skill.” The full-size button opens a larger map. Herb and zone choices are remembered in this browser. All map images are saved locally under `dist/assets/maps`; attribution and source links are included on the page.

Maps come from the WoW-Professions Forever Herbalism guide. Early routes were tested in beta by that author; high-level routes use the Classic baseline. They are mixed-herb circuits, not proven optimal per-herb routes. Grave Moss, Arthas’ Tears, Blindweed, and Icecap lack a verified map from this source and remain in the profession chart. See `dist/assets/maps/SOURCES.md`.

Route checks: `node check-route-maps.cjs`.

## Alchemy leveling and AH decisions

The Alchemy leveling tab has its own skill brackets, ingredient search, current-bracket filter, and a next-craft recommendation based on the synced Alchemy skill. Its default route favors herbs you can gather; optional fish/oil paths and utility consumables are listed separately. Materials are per craft, with vials and multi-item outputs included. Recipe skill colors come from the Forever client-data recipe table; the leveling baseline is beta-based.

The AH notes infer possible buyers from item uses. They do not measure NA demand or use live price/sales data. The margin calculator accepts manually entered prices in gold, includes the resale value of gathered herbs, and lets you change the AH cut assumption. It excludes deposits, relisting losses, recipe acquisition costs, and expected crafts per skill point. Prices are not saved.

Sources checked November 16, 2026:
- https://www.wow-professions.com/forever/alchemy-leveling-guide
- https://wowfdb.com/professions/alchemy/recipes/
- https://www.wowhead.com/forever/spell=3171/elixir-of-wisdom
- https://www.wowhead.com/forever/spell=17554/elixir-of-greater-defense

The main route’s 235–265 and 265–300 skill-color values follow the recipe dataset rather than assumptions from Classic. In Forever the Greater Defense craft is taught by a recipe item retaining the name “Elixir of Superior Defense.”
