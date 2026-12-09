# CLAUDE.md – Lernwelten

## Goal
Gamified learning PWA with our own content and look. Themed **worlds** (subject areas: programming, school subjects, languages, AI literacy and more) contain **areas** (learning paths, e.g. beginner → advanced) made of lessons. One local profile per device, no server. Content is written by Claude Code sessions (project skills, no API key) and shipped as static JSON.

## Tech stack
Vue 3 (`<script setup>`) · Vite · Pinia · Vue Router (hash history) · vite-plugin-pwa · Zod · Vitest · `@anthropic-ai/sdk` (scripts only, never in `src/`). Node ≥ 22.

## Commands
```
npm install
npm run dev        # dev server
npm run build      # production build → dist/
npm test           # vitest run
npm run validate   # schema + cross-reference check of all content
npm run generate -- --world <id> --area <id> --id <lessonId> --topic "<topic>" [--age 10-12] [--exercises 8] [--add]
```
Content review: `npm run dev` → `#/review?world=<id>&area=<id>`; style guide (palette, sprites, biomes): `#/styleguide` (both dev server only). Deployment: push to `main` → GitHub Pages (`.github/workflows/deploy.yml`).
Content authoring: skills `/welt-gliedern <world>` (world + areas + area items), `/gebiet-gliedern <world> <area>` (outline) and `/lektionen-erstellen <world> <area>` (lessons) in `.claude/skills/`; art: `/pixel-art <what>`; guide `docs/inhalte-erstellen.md`. `generate` (Anthropic API, needs `ANTHROPIC_API_KEY`) is optional. All content is reviewed by the owner before publishing.

## Conventions
- **Language:** UI German with informal **„du“**. Code, identifiers, comments, commits and `docs/` in English. Plans in `plans/` and skills in English (they are instructions for sessions); guides written for humans (`docs/inhalte-erstellen.md`) and `README.md` in German.
- **Schemas are the single source of truth** for content shape: `src/content/schema.js` (Zod), used by the app, the generator (structured output) and the validator. New field → schema first, then `docs/architecture.md`.
- **Game rules only in `src/lib/progression.js`** (pure, deterministic, tested). Components never compute XP, levels, hearts or reward visibility themselves.
- **Answer checking only in `src/lib/grade.js`.** New exercise type → schema + `ExerciseView.vue` + `grade.js` (`grade` and `solutionText`) + `docs/content-guide.md` + test sample in `test/grade.test.js`. `test/content.test.js` fails if a place is missing.
- **Fairness rules (non-negotiable):** no artificial scarcity, no daily limits, no timers that block play, no purchases, no punishment for pausing. Hearts are lesson-local and refill by learning; hearts per lesson grow with the level (3, 4 from level 5, 5 from level 10, never more). Area badges are earned once by completing an area and never taken away. No streaks (removed: no pressure to play daily). Age ranges (per area) are **recommendations only, never locks**.
- **Save game:** Pinia store `src/stores/game.js`, persisted in `localStorage`, validated with Zod on load and import. Changing the save shape → bump `SAVE_VERSION` and add a migration in the store (old saves must still load). Export/import via JSON file is the only device transfer.
- **Content:** `src/content/worlds/<worldId>/world.json` (lists its areas) + `areas/<areaId>/area.json` + `areas/<areaId>/outline.json` (curriculum, not loaded by the app) + `areas/<areaId>/lessons/<lessonId>.json`; folder/file name = id. `area.json` `lessons` lists only existing lessons in outline order. Worlds are always open; areas unlock via `minLevel`/`after` (rule in `progression.js`). Each area is shown as a generated map (`src/map/generate.js`, deterministic per `world/area`). Save keys are `world/area/lesson`. A lesson's `steps` interleave learn cards (`type: "learn"`) and exercises: **teach before you test**. Content rules in `docs/content-guide.md` (also the generator's instructions). Never ship an API key or call the Claude API from `src/`.
- **Avatar:** 32×32 figure layers (body, bottom, top, hair, hat, accessory) plus scene layers pet (16×16), mount (48×16) and background (64×48), composed by `src/pixel/avatar.js` (`composeAvatar` figure, `composeScene` 64×48 scene), shown by `PixelAvatar.vue` (`view`: figure/companions/scene); skin tones and hair colours are palette swaps; items in `src/content/items.js` reference sprite ids, cosmetic only, unlocked by level (`minLevel`), an achievement (`achievement`) or an area badge (`area`), never bought. **Every area has exactly one area item** (slots differ within a world; proposed by `/welt-gliedern`, drawn only after owner approval; tested). Item ids are stored in saves: never rename.
- **Theming:** a world's `theme` sets `primary`/`accent` (palette keys) and `biome` (map tileset, also the page background); an area may override single fields (`themeStyle` in `src/pixel/theme.js`). Colours exist only in `src/pixel/palette.js` (exposed as CSS variables); no dark mode. Status is never shown by colour alone (icon or text too).
- **Look:** pixel art: sprites are text (rows of palette keys, `.` = transparent) in `src/pixel/sprites/` and `src/pixel/biomes/`, rasterised only by `src/pixel/raster.js`, shown at integer scale with `image-rendering: pixelated`. Fonts Jersey 10 (headings), Handjet (text) and JetBrains Mono (code), self-hosted. Pixel frames, no `border-radius`, gradients, blur or soft shadows; text ≥ 16 px. Learn cards may show a 64×48 illustration (`image`, sprites in `src/pixel/sprites/illustrations/<world>.js`, lazy-loaded, never in the eager registry). No audio. New art → skill `/pixel-art`; new biomes, badge symbols and achievement icons must follow its „Consistency rules“ (compared with the existing set, partly tested). Animations off with `prefers-reduced-motion`.
- **No currency, no shop, no in-game economy** (owner decision M5). Achievements (`src/content/achievements.js`) are derived from the save only, never time/speed/day based, never taken away.
- **Hosting:** GitHub Pages (static, hash routing, relative `base`).
- **Accessibility/mobile:** works at 360 px width, touch targets ≥ 44 px, buttons have text or `aria-label`.

## Orientation
For the current state or how something works, read **`docs/architecture.md` first** (sections "Modules" and "Cross-cutting mechanisms"), then the code. Assumptions are numbered in `docs/assumptions.md` (append, never renumber). When fields, rules or modules change, update these docs **in the same commit**. Also check whether `README.md` (German, user-facing: worlds, game rules, commands, structure) is affected and update it in the same commit.

## Workflow
**Area sessions:** after a world is approved, `/welt-gliedern` can start one cloud session per area (title `<n>. <World>: <area>`, numbered in `world.json` order, same branch). Each only reports ready and waits for the owner's go (no writing, committing or pushing before). After the go it fetches and merges the branch first, then outlines its area (`/gebiet-gliedern`) and, after the owner's approval, writes its lessons (`/lektionen-erstellen`) including their learn card illustrations in the same session; before every commit it fetches and merges again. The owner gives the go in number order.

Features are planned in discussion and written to `plans/Mx-<name>.md` (template: `plans/README.md`). A fresh session implements a plan with "Setze `plans/Mx-….md` um" without further questions (the owner may phrase requests in German). At the end of a milestone: tests + validate + build green, docs and `README.md` updated, status below and "Progress" in `docs/architecture.md` updated.

## Status / milestones
M1 Scaffold ✔ · M2 Content tooling ✔ · M2b Learn cards ✔ · M2c Worlds and areas ✔ · Start worlds ✔ (`python`, `latein`, `rom`, `html`, `ki`, `tierschutz`; 202 lessons, all reviewed by the owner) · World `deutsch` (German grammar, biome `library`, 54 lessons incl. side area `chat` (youth language), owner review pending) · World `europa` (geography of Europe, biome `reiseland`, 6 areas; `basics` 10 lessons (owner review pending), `countries` 10 lessons (reviewed), `landscapes` 10 lessons (reviewed), `climate` 11 lessons (reviewed), `people` 10 lessons (reviewed), `records` 10 lessons (records and flags, owner review pending)) · M3 Pixel art + area maps ✔ · M3b Area badges ✔ · M4 practice dropped (owner decision) · M5 Achievements + level-up ✔ · M6 Pixel illustrations on learn cards ✔ (no audio) · M7 Bottom navigation (profile split into pages) ✔ · M8 Level hearts, scene slots (pet, mount, background), level items 11–20, area items ✔ · M9 Solar systems (grouping of worlds) planned, starts at more than 12 worlds (see `docs/architecture.md` → Progress) · M10 Chemistry lab (world `chemie`, interactive exercises, coach tutorials, free lab) planned (see `docs/architecture.md` → Progress).
Do not build: accounts/login, backend/cloud sync, payments/ads, push notifications, multiplayer, running real code in the browser (for now).
