---
name: welt-gliedern
description: Create or revise a Lernwelten world (subject area such as Python or Geschichte) – world.json (title, theme) and its areas (learning paths such as "Einsteiger", "Fortgeschritten") as area.json files with audience, unlock rules, a pixel badge symbol and an area item (avatar reward, after the owner's approval) per area. No lesson outlines. Use when the owner asks for a new world, a new area in a world, or changes to a world's set of areas. Argument: the world id, e.g. "python".
---

# Welt gliedern

Goal: a reviewed world with its list of areas. **No outlines and no lessons here** – outlines per area come from `/gebiet-gliedern`, lessons from `/lektionen-erstellen`.

Terms: **world** (Welt) = subject area · **area** (Gebiet) = one learning path in a world · **lesson** (Lektion).

## 1. Read first
- `docs/inhalte-erstellen.md` (terms, ids, extending worlds).
- `CLAUDE.md`, `docs/content-guide.md` (subject section under "Subject rules"), `src/content/schema.js` (`World`, `Area`).
- If the world already exists: its `world.json` and every `areas/*/area.json`. Existing world and area ids must stay unchanged (saves reference them). Never remove an area that has lessons unless the owner explicitly says so.
- Other worlds' areas if an area could build on them (cross-world `unlock.after`).
- **Solar systems check (M9):** count the folders in `src/content/worlds/` (including a world you are about to create). If there are **more than 12 worlds** and `src/content/systems.js` does not exist yet, remind the owner at the start of your clarify message: „Es gibt dann mehr als 12 Welten – Zeit für die Sonnensysteme? Plan: `plans/M9-solar-systems.md`.“ Mention it once; continue with the world either way.

## 2. Clarify (short)
Ask the owner in **one** message, offering sensible defaults they can just confirm:
- Focus of the world and which areas it should have (default for a new world: 1–3 areas, e.g. „Einsteiger“ → „Fortgeschritten“; at most 6 areas per world, the badge pip limit)
- Recommended age per area (default from `docs/assumptions.md`, currently 12 → range 11–14; follow-up areas may be older)
- Prerequisites: which area builds on which (also across worlds)
- Name/theme idea and map look (biome) (otherwise propose one)
- **Area items** (one avatar reward per new area, unlocked with its badge): propose a table area → name (German) → slot → short idea, following these rules: exactly one item per area (side areas too); within the world every item has a **different slot** (`top`, `bottom`, `hat`, `accessory`, `pet`, `mount`, `background`; never `hair`); the motif fits the area's story or subject; the name is not used by any item in `src/content/items.js` (similar ideas differ by colour and name); mounts are vehicles or magical objects the figure stands on, no ridden animals. For a whole new world, aim for a set that looks good worn together.
If the owner already gave this information, skip the question. **Do not draw or add area items before the owner approved the table** (changes allowed: show it again until approved).

## 3. Write
- `src/content/worlds/<world>/world.json`: id = folder name; German `title` and `description`; `category`; `theme` (`primary` and `accent` as palette keys from `PRIMARY_KEYS` / `ACCENT_KEYS` in `src/pixel/palette.js`, `biome` from `BIOMES` in `src/content/schema.js`, `icon` as emoji); `areas` = area ids in display order (simple → advanced).
- Per area `src/content/worlds/<world>/areas/<area>/area.json`: id = folder name (short kebab-case English, e.g. `basics`, `advanced`); German `title` and `description` (one or two sentences: what you can do afterwards); `audience`; `theme` with at least an `icon` emoji for the area (plus only the fields that differ from the world); `badgeIcon` = `"area-<world>-<area>"` (required, see „Badge symbols“); `unlock` (default `{}`; follow-up area: `{ "after": ["<world>/<area>"] }`, optional `minLevel`); `"lessons": []` for a new area.
- Never write `outline.json` or lessons here.
- **Badge symbols (always, for every new area):** draw the area's 16×16 badge symbol following `.claude/skills/pixel-art/SKILL.md` („Area badge symbol“): id `area-<world>-<area>` in `src/pixel/sprites/area-icons.js` (+ `areaIcons` list), modelled on the area's emoji, dark outline, 3–5 colours, readable on the biome background. Symbols of one world must clearly differ from each other and should not repeat a symbol of another area. `npm test` fails if an area has no symbol.
- **Area items (after approval only):** draw each sprite following `.claude/skills/pixel-art/SKILL.md` (sizes and „Avatar items“ consistency rules; figure items in `src/pixel/sprites/avatar.js`, pets/mounts/backgrounds in `src/pixel/sprites/gear.js`) and add the item to `src/content/items.js`: `{ id: '<world>-<name>', slot, name, area: '<world>/<area>', sprite }`, in the block „Area items“, grouped by world. Item ids are permanent. `npm test` fails if an area has no item, two items of a world share a slot or a name repeats.
- **Biome:** pick the fitting map tileset (`jungle`, `roman`, `desert`, `tech`, … see `BIOMES`). An area may override `biome` in its partial `theme`. If no existing biome fits the subject, use the closest one for now and tell the owner in step 5 that a new biome is needed (`/pixel-art biome <id>`).

## 4. Check
`npm run validate` and `npm test` must be green (the validator checks area folders ↔ `areas`, unlock refs and cycles). Fix and repeat.

## 5. Present
Show the world compactly as a table (area → emoji → description → age → prerequisites → area item) and ask for approval or changes. Ask the owner to check the badge symbols in the style guide (`npm run dev` → `#/styleguide`, section „Abzeichen“) and the area items (sections „Ausrüstung ab Level 11 und Gebiets-Items“ and „Welt-Sets“); redraw symbols and items the owner does not like. Apply changes and show again until approved.

## 6. Finish
Commit (`content: world <world>`, including the badge symbols and area items), push to the working branch. Then offer one **area session** per new area (see `CLAUDE.md` → „Area sessions“). If you can create sessions (cloud: `create_session`), start them after the owner agrees: title `<n>. <World title>: <area id>` numbered in `world.json` order, same repository and working branch (`source_revision` and `outcome_branch`), prompt in plain words (must not start with `/`): „You are the area session for area `<area>` of world `<world>`. Do nothing yet: reply only that you are ready and wait for the owner's go. After the go: first run `git fetch origin <branch> && git merge --no-edit FETCH_HEAD` (other area sessions may have pushed meanwhile), then outline the area with the project skill `gebiet-gliedern` and, after the owner approved the outline, write its lessons with the skill `lektionen-erstellen` in this same session. Fetch and merge again right before every commit, then push to `<branch>`.“ The sessions start at the same time, so they must not write, commit or push before the owner's go. Otherwise tell the owner the next step: `/gebiet-gliedern <world> <area>` for each area, starting with the first one.
