---
name: gebiet-gliedern
description: Create or revise the curriculum (outline.json) of one area (learning path) of a Lernwelten world – the ordered lessons with topic and goals. Use when the owner asks to plan, extend or change the lessons of an area. Arguments: world id and area id, e.g. "python basics".
---

# Gebiet gliedern

Goal: a reviewed outline for one area. **No lesson files are written here** – that is `/lektionen-erstellen`.

## 1. Read first
- `docs/inhalte-erstellen.md`, `CLAUDE.md`, `docs/content-guide.md` (especially "Outline", "Age-appropriate teaching" and the subject section under "Subject rules"), `src/content/schema.js` (`Area`, `Outline`).
- The world's `world.json`, this area's `area.json` and, if present, its `outline.json` and the list of existing lesson files.
- Outlines of the areas listed in `unlock.after` (and earlier areas of the same world): this area starts where they end; do not repeat their lessons, build on their goals.
- If the area does not exist: stop and tell the owner to run `/welt-gliedern <world>` first.
- Existing lesson ids must stay unchanged (saves reference them); never reorder or remove lessons that already have a file unless the owner explicitly says so.

## 2. Clarify (short)
Ask the owner in **one** message, offering defaults they can just confirm: focus and order of topics, number of lessons (default 6–10 for a new area). Skip if already given.

## 3. Write
`src/content/worlds/<world>/areas/<area>/outline.json`: `worldId`, `areaId`, `lessons: [{ id, title, topic, goals[] }]` in path order.
- Lesson ids: short kebab-case English, unique in the area, stable.
- `topic`: one sentence what the lesson covers. `goals`: 2–4 checkable statements „Du kannst …“.
- Progression: each lesson builds only on earlier lessons of this area and on the prerequisite areas; the first lesson needs only those.
- Fit the age of `area.audience` (content guide, „Age-appropriate teaching“): the younger, the smaller the steps (one concept per lesson, more lessons rather than denser ones) and the more concrete the goals.
- Do not change `area.json` `lessons` here (it lists only lessons whose file exists).

## 4. Check
`npm run validate` and `npm test` must be green. Optional: `npm run dev`, then `#/review?world=<world>&area=<area>` shows the outline with all lessons as „fehlt noch“.

## 5. Present
Show the outline compactly as a table (lesson title → goals) and ask for approval or changes. Apply changes and show again until approved.

## 6. Finish
Commit (`content: outline <world>/<area>`), push to the working branch. Then continue in the same session with the skill `lektionen-erstellen` for this area (the approval of the outline is the go-ahead; no new session needed). Only if the owner wants to stop here, tell them the next step: `/lektionen-erstellen <world> <area>`.
