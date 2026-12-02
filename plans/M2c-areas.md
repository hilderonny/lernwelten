# M2c: Worlds and areas

> How to run: "Setze `plans/M2c-areas.md` um". Decisions in section 1 are final (agreed with the owner). Missing details → assumption in `docs/assumptions.md`. Prerequisite: M2b done. Must be done before M3.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `docs/inhalte-erstellen.md`, `docs/content-guide.md` (sections on worlds/outline).
2. Affected files: `src/content/schema.js`, `checks.js`, `index.js`, `outlines.dev.js`, `src/stores/game.js`, `src/lib/progression.js`, `src/main.js`, all of `src/views/`, `scripts/` (generator, validator, `lib/check-content.mjs`), `test/` (incl. `fixtures/`), `.claude/skills/*`, `plans/M3-pixel-map.md`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Hierarchy | **World** (`world`, UI „Welt“) = subject area, e.g. Python, Geschichte, KI. **Area** (`area`, UI „Gebiet“) = one learning path inside a world, e.g. „Einsteiger“, „Fortgeschritten“. **Lesson** unchanged. **Units are removed**: an area has a flat, ordered lesson list. |
| Folders | `src/content/worlds/<worldId>/world.json`, `…/<worldId>/areas/<areaId>/area.json`, `…/areas/<areaId>/outline.json`, `…/areas/<areaId>/lessons/<lessonId>.json`. Folder/file name = id. Ids short kebab-case English. Lesson ids unique within their area (the same id in another area is allowed). |
| World schema | `World { id, title, description, category, theme { primary, accent, background, icon }, areas: string[] }` – `areas` = area ids in display order; every listed area must have a folder and every folder must be listed. No `audience`, no `unlock` on worlds: **worlds are always open**. |
| Area schema | `Area { id, title, description, audience, theme?, unlock, lessons: string[] }`. `theme` optional and partial (any of `primary`, `accent`, `background`, `icon`) – overrides the world theme field by field. `unlock { minLevel?, after?: string[] }`, `after` = refs `"<worldId>/<areaId>"` (may point into another world); default `{}`. `lessons` = only lessons whose file exists, in outline order. |
| Outline schema | `Outline { worldId, areaId, lessons: [{ id, title, topic, goals[] }] }` (per area, no units). Optional for an area, but the skills always write one. |
| Effective theme | `areaTheme(world, area) = { ...world.theme, ...area.theme }` in `src/content/index.js`. |
| Unlocking | Pure function `isAreaUnlocked(area, { level, isAreaDone })` in `src/lib/progression.js` (moved out of the store): `minLevel ≤ level` and every `after` area fully done. Inside an area lessons unlock sequentially (done lessons + first undone one), as today. Lock reasons: „Ab Level N“ / „Erst „<Welt> · <Gebiet>“ abschließen“. |
| Validator | Additionally checks: world `areas` ↔ area folders (both directions); area/outline ids = folder names, `outline.worldId/areaId` match; `unlock.after` refs exist, no self-reference, **no cycles**; outline ↔ `area.lessons` rules as before (subsequence of outline order, no lesson file without outline entry, unique outline ids). |
| Save game | Completed key becomes `"<worldId>/<areaId>/<lessonId>"`. `SAVE_VERSION` 1 → 2. Content is rebuilt from scratch, so the only migration is: a v1 save (localStorage or import) keeps `profile`, `xp`, `streak`, `avatar` and drops `completed`. No mapping of old lesson keys. |
| Existing content | **Delete** all three worlds (`python`, `web-basics`, `physics-mechanics`). Worlds are rebuilt via the skills afterwards. The app must show a friendly empty state on Home („Noch keine Welten – sie entstehen gerade.“). Validator and tests must pass with zero worlds; checker tests use fixtures. |
| Routes | `#/` worlds · `#/world/:worldId` areas of a world · `#/world/:worldId/:areaId` lesson path · `#/world/:worldId/:areaId/lesson/:lessonId` player · dev: `#/review?world=<w>&area=<a>` (without `area`: list of the world's areas with links). |
| Views | `HomeView`: world cards (icon, title, description, category tag, „X/Y Lektionen“ over all areas, age span derived from its areas as min–max). New `WorldView`: area cards in `world.areas` order (title, description, age tag with advisory hint, progress, lock reason), styled with each area's effective theme. `AreaView` (former `WorldView`, without unit headings): lesson path, back link to the world. `LessonView`: route params incl. `areaId`; „Zurück“ goes to the area. |
| Skills | Three skills: `/welt-gliedern <world>` – world.json + list of areas (area.json with title, description, audience, unlock, `lessons: []`); asks owner, presents areas as a table, no outlines. `/gebiet-gliedern <world> <area>` (new) – outline.json for one area (former outline part of `welt-gliedern`). `/lektionen-erstellen <world> <area> [lessonIds]` – as today, per area. Defaults for a new area: 6–10 lessons. |
| Generator | `npm run generate -- --world <w> --area <a> --id <lessonId> --topic "…" [--age] [--exercises] [--add]` – `--add` appends the id to `area.lessons` (replaces `--add-to`). Uses the area outline as context. |
| Age | `audience` lives on the area (lesson may still override). Advisory only, never a lock. |

## 2. Target state
Home shows the worlds. A world shows its areas (e.g. Python → „Einsteiger“, „Fortgeschritten“ – the latter locked until „Einsteiger“ is done). An area shows a winding lesson path. Progress, stars, XP, hearts unchanged. An old save loads with name, avatar, XP and streak kept and no lesson progress.

## 3. Steps
1. **Schema + checks:** `World`, `Area`, `Outline` in `schema.js`; `checkOutline(area, outline, lessonFileIds)`; new `checkAreaGraph(areas)` (refs, cycles) in `checks.js`.
2. **Content loader:** `index.js` (eager `world.json` + `area.json`, lazy lessons via `import.meta.glob('./worlds/*/areas/*/lessons/*.json')`; `getWorld`, `getArea(worldId, areaId)`, `areasOf(world)`, `areaTheme`, `loadLesson(worldId, areaId, lessonId)`, `lessonFileIds(worldId, areaId)`), `outlines.dev.js` keyed `"world/area"`.
3. **Validator** `scripts/lib/check-content.mjs` per section 1; new fixtures in `test/fixtures/` (one world with two areas, one `after` ref).
4. **Progression + store:** `isAreaUnlocked` in `progression.js`; store keys, `isLessonDone(w, a, l)`, `isAreaDone`, `finishLesson(w, a, l, …)`, save v2 + v1 migration (load and import).
5. **Router + views** per section 1; empty state on Home; review page with `area` param.
6. **Generator** args per section 1.
7. **Delete content** of the three worlds.
8. **Skills:** rewrite `welt-gliedern`, add `gebiet-gliedern`, adapt `lektionen-erstellen` (paths, args, „register in `area.json`“).
9. **M3 plan** (`plans/M3-pixel-map.md`): `theme.biome` on the world (area may override via `theme`); map per **area**; „landmark at the end of each unit“ → one landmark at the end of the area path; `WorldView` in M3 = pixel area cards (no world map); biome list for sample worlds removed. Add a note that M2c changed the structure.
10. Browser check at 390 px with a temporary local test world (not committed): Home → World → Area → Lesson → back; locked area shows reason.

## 4. Tests
- Checker (fixtures): consistent world passes; area folder not listed / listed area without folder; wrong outline ids; `after` to unknown area; self-ref; cycle A→B→A; outline order rules (port existing cases).
- `isAreaUnlocked`: no rule, `minLevel`, `after` done/not done, cross-world ref.
- `areaTheme` override field by field.
- Save: v1 fixture loads → `completed` empty, profile/xp/streak/avatar kept; v2 round trip.
- `content.test.js`: works with zero worlds; exercise-type wiring guards unchanged.

## 5. Docs
`docs/architecture.md` (Modules „Worlds and path“ → „Worlds, areas and path“, save shape, content tooling, progress table with M2c row, decisions), `docs/assumptions.md` (structure decision; worlds always open; content reset), `CLAUDE.md` (Goal wording, Commands incl. generate args and review URL, Content convention with new folders, skills list, Status), `docs/inhalte-erstellen.md` (German: Welt/Gebiet/Lektion, three-skill workflow, ids, adding an area to an existing world), `docs/content-guide.md` (outline section per area, analogies stay per world), `README.md` if it describes the structure.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at 390 px (Home, world, area, lesson, empty state)
- [ ] v1 save loads without error
- [ ] No reference to `units`/`afterWorld` left (`grep`)
- [ ] Docs, skills and M3 plan updated in the same commit

## 7. Do not build
Units/sections inside areas, unlocks on world level, map graphics (M3), new content (comes afterwards via skills), mapping old progress to new lessons.
