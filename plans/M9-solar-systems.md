# M9: Solar systems (grouping of worlds)

> How to run: fresh session, "Setze `plans/M9-solar-systems.md` um". Decisions in section 1 are final.
> **When:** only once there are more than 12 worlds (the skill `/welt-gliedern` reminds the owner). Before starting, the owner confirms or edits the mapping table in section 2 for the worlds that exist then.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `docs/inhalte-erstellen.md`.
2. Affected files: `src/content/schema.js` (`World.category`), `src/content/index.js`, all `src/content/worlds/*/world.json`, `src/views/HomeView.vue`, `src/views/WorldView.vue` (back link), `src/main.js` (routes), `src/nav.js`, `test/content.test.js`, `scripts/validate*`, `.claude/skills/welt-gliedern/SKILL.md`, `README.md`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Purpose | A **solar system** (UI „Sonnensystem“) only groups worlds for navigation. It has **no game rules**: no unlocks, no badges, no items, no achievements, no XP. `progression.js` stays unchanged. |
| Data | New module `src/content/systems.js`: ordered list `{ id, title, description, icon, color }` (`id` short kebab-case English, German `title`/`description`, `icon` emoji, `color` = palette key from `PRIMARY_KEYS`). Zod schema `System` in `src/content/schema.js`. |
| Membership | `world.json` gets a required field `system` (a system id); every world belongs to **exactly one** system. The field **replaces `category`** (same role, today shown as a tag on the home page); remove `category` from schema, worlds, views and docs. |
| Saves | Unchanged. Save keys stay `world/area/lesson`; no `SAVE_VERSION` bump. Moving a world to another system is a pure content change. |
| No empty systems | Every system in `systems.js` has at least one world (test). A system with one world is allowed but should be avoided when choosing the mapping. |
| Home page | `#/` shows „Weiterspielen“ (worlds with ≥ 1 completed lesson and not all lessons done, derived from the save, max. 3, world order) and below it the systems as cards (icon, title, description, world icons as „planets“, „n Welten · done/total Lektionen“). If there is only one system, the home page lists its worlds directly (no extra tap). |
| System page | New route `#/system/:systemId` (`SystemView.vue`): heading with icon + title, the world cards exactly as the home page shows them today (move the card into a component `WorldCard.vue`). Unknown id → back to home. |
| World page | Route `#/world/:worldId` unchanged; its back link goes to the world's system page. |
| Look | No new sprites required. System card frame and heading use `color` (CSS variable via `themeStyle`-like helper); status (progress) as text. Optional later: a 16×16 sun sprite per system via `/pixel-art`, not part of M9. |
| Achievements | Unchanged (`worlds-3`, `worlds-all` count worlds, not systems). No system achievements. |
| Bottom nav | Unchanged; the „Welten“ tab points to `#/` and is active on `/system/*` and `/world/*`. |

## 2. Target state
Mapping proposal (state Dec 2026, 7 worlds; re-confirm with the owner when the plan is started):

| System id | Title | Icon | Worlds |
|---|---|---|---|
| `code` | Programmieren | 💻 | `python`, `html` |
| `tech` | Technik & KI | 🤖 | `ki` |
| `languages` | Sprachen | 🗣️ | `latein`, `deutsch` |
| `history` | Geschichte | 🏛️ | `rom` |
| `nature` | Natur & Tiere | 🌿 | `tierschutz` |

Grey-area rule: a world goes where a learner would look for it first (`latein` → languages, `rom` → history).

Schema:
```js
System = z.object({ id, title, description, icon, color })   // color ∈ PRIMARY_KEYS
World  = { …, system: z.string() }                            // replaces category; validator checks the id exists
```
`src/content/index.js` exports `systems` (only systems with worlds, in list order) and `worldsOf(systemId)`.

## 3. Steps
1. `systems.js` + `System` schema; `World.system` replaces `category`; update every `world.json`.
2. Validator (`npm run validate`): unknown `system` id is an error; system without worlds is an error.
3. `index.js`: `systems`, `worldsOf`, `systemOf(world)`.
4. Extract `WorldCard.vue` from `HomeView.vue` (drop the category tag).
5. `SystemView.vue` + route; `HomeView.vue` with „Weiterspielen“ + system cards (single-system fallback); `WorldView.vue` back link; nav active state.
6. Skill `/welt-gliedern`: in „Clarify“ ask for the system (propose one from `systems.js`, or a new system entry if none fits); in „Write“ set `system` instead of `category`; replace the M9 reminder in „Read first“ by a note that systems exist.
7. Style guide: list systems with their colour and worlds.

## 4. Tests
- `test/content.test.js`: every world has a known `system`; every system has ≥ 1 world; system ids unique; `color` is a primary key.
- Component/unit test for `systems`/`worldsOf` (order, no empty systems) and the „Weiterspielen“ selection (pure helper, e.g. in `src/lib/` or `index.js`, not in the component).

## 5. Docs
`docs/architecture.md` (content model: system; modules: home/system/world views; progress M9; remove `category`), `docs/assumptions.md`, `CLAUDE.md` (Content convention: `system` field; status), `docs/inhalte-erstellen.md` (Hierarchie Sonnensystem → Welt → Gebiet → Lektion), `README.md` (Welten nach Sonnensystemen).

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at phone width (390 px): home → system → world → area and back
- [ ] Old save loads unchanged, progress shown correctly
- [ ] Docs updated in the same commit

## 7. Do not build
System badges, system items, system achievements, system unlocks, worlds in several systems, tags/filters/search, a separate save field for „last played“, new biomes.
