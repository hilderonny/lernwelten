---
name: welt-gliedern
description: Create or revise a Lernwelten world (subject area such as Python or Geschichte) – world.json (title, theme) and its areas (learning paths such as "Einsteiger", "Fortgeschritten") as area.json files with audience, unlock rules and a pixel badge symbol per area. No lesson outlines. Use when the owner asks for a new world, a new area in a world, or changes to a world's set of areas. Argument: the world id, e.g. "python".
---

# Welt gliedern

Goal: a reviewed world with its list of areas. **No outlines and no lessons here** – outlines per area come from `/gebiet-gliedern`, lessons from `/lektionen-erstellen`.

Terms: **world** (Welt) = subject area · **area** (Gebiet) = one learning path in a world · **lesson** (Lektion).

## 1. Read first
- `docs/inhalte-erstellen.md` (terms, ids, extending worlds).
- `CLAUDE.md`, `docs/content-guide.md` (subject section under "Subject rules"), `src/content/schema.js` (`World`, `Area`).
- If the world already exists: its `world.json` and every `areas/*/area.json`. Existing world and area ids must stay unchanged (saves reference them). Never remove an area that has lessons unless the owner explicitly says so.
- Other worlds' areas if an area could build on them (cross-world `unlock.after`).

## 2. Clarify (short)
Ask the owner in **one** message, offering sensible defaults they can just confirm:
- Focus of the world and which areas it should have (default for a new world: 1–3 areas, e.g. „Einsteiger“ → „Fortgeschritten“; at most 6 areas per world, the badge pip limit)
- Recommended age per area (default from `docs/assumptions.md`, currently 12 → range 11–14; follow-up areas may be older)
- Prerequisites: which area builds on which (also across worlds)
- Name/theme idea and map look (biome) (otherwise propose one)
If the owner already gave this information, skip the question.

## 3. Write
- `src/content/worlds/<world>/world.json`: id = folder name; German `title` and `description`; `category`; `theme` (`primary` and `accent` as palette keys from `PRIMARY_KEYS` / `ACCENT_KEYS` in `src/pixel/palette.js`, `biome` from `BIOMES` in `src/content/schema.js`, `icon` as emoji); `areas` = area ids in display order (simple → advanced).
- Per area `src/content/worlds/<world>/areas/<area>/area.json`: id = folder name (short kebab-case English, e.g. `basics`, `advanced`); German `title` and `description` (one or two sentences: what you can do afterwards); `audience`; `theme` with at least an `icon` emoji for the area (plus only the fields that differ from the world); `badgeIcon` = `"area-<world>-<area>"` (required, see „Badge symbols“); `unlock` (default `{}`; follow-up area: `{ "after": ["<world>/<area>"] }`, optional `minLevel`); `"lessons": []` for a new area.
- Never write `outline.json` or lessons here.
- **Badge symbols (always, for every new area):** draw the area's 16×16 badge symbol following `.claude/skills/pixel-art/SKILL.md` („Area badge symbol“): id `area-<world>-<area>` in `src/pixel/sprites/area-icons.js` (+ `areaIcons` list), modelled on the area's emoji, dark outline, 3–5 colours, readable on the biome background. Symbols of one world must clearly differ from each other and should not repeat a symbol of another area. `npm test` fails if an area has no symbol.
- **Biome:** pick the fitting map tileset (`jungle`, `roman`, `desert`, `tech`, … see `BIOMES`). An area may override `biome` in its partial `theme`. If no existing biome fits the subject, use the closest one for now and tell the owner in step 5 that a new biome is needed (`/pixel-art biome <id>`).

## 4. Check
`npm run validate` and `npm test` must be green (the validator checks area folders ↔ `areas`, unlock refs and cycles). Fix and repeat.

## 5. Present
Show the world compactly as a table (area → emoji → description → age → prerequisites) and ask for approval or changes. Ask the owner to check the badge symbols in the style guide (`npm run dev` → `#/styleguide`, section „Abzeichen“); redraw symbols the owner does not like. Apply changes and show again until approved.

## 6. Finish
Commit (`content: world <world>`, including the badge symbols), push to the working branch. Tell the owner the next step: `/gebiet-gliedern <world> <area>` for each area, starting with the first one.
