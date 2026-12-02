---
name: welt-gliedern
description: Create or revise a learning world for Lernwelten – world.json (title, theme, audience) and outline.json (units and lesson topics with goals). Use when the owner asks for a new world, a new unit, or changes to a world's curriculum. Argument: the world id, e.g. "python".
---

# Welt gliedern

Goal: a reviewed curriculum (outline) for one world. **No lesson files are written here** – that is `/lektionen-erstellen`.

## 1. Read first
- `docs/inhalte-erstellen.md` (ids, extending worlds).
- `CLAUDE.md`, `docs/content-guide.md` (especially "Outline" and the subject section under "Subject rules"), `src/content/schema.js` (`World`, `Outline`).
- If the world already exists: its `world.json`, `outline.json` and the list of existing lesson files. Existing lesson ids must stay unchanged (saves reference them); never reorder or remove lessons that already have a file unless the owner explicitly says so.
- One existing world as a format example.

## 2. Clarify (short)
Ask the owner in **one** message, offering sensible defaults they can just confirm:
- Topic focus and what should be learned first
- Recommended age (default from `docs/assumptions.md`, currently 12 → range 11–14)
- Size: number of units and lessons per unit (default 2 × 4 for a new world)
- Name/theme idea (otherwise propose one)
If the owner already gave this information, skip the question.

## 3. Write
- `src/content/worlds/<id>/world.json`: id = folder name; German title and description; `category`; `audience`; `theme` (`primary`, `accent`, `background`, `icon` as emoji; colours with enough contrast for dark text); `unlock` (default none; for a follow-up world `afterWorld`); `units` with the **same ids in the same order as the outline**, each listing **only lessons whose file exists**, in outline order (new world: every unit has `"lessons": []`).
- `src/content/worlds/<id>/outline.json`: `worldId`, units `{ id: "u1"…, title, lessons: [{ id, title, topic, goals[] }] }`.
  - Lesson ids: short kebab-case English, unique in the world, stable.
  - `topic`: one sentence what the lesson covers. `goals`: 2–4 checkable statements "Du kannst …".
  - Progression: each lesson builds only on earlier ones; first lesson needs no prior knowledge.
  - Fit the age (content guide, „Age-appropriate teaching“): the younger the audience, the smaller the steps (one concept per lesson, more lessons rather than denser ones) and the more concrete the goals. Only plan topics the youngest learner can grasp with the prior knowledge of that age.

## 4. Check
`npm run validate` and `npm test` must be green (the validator checks outline ↔ world consistency). Fix and repeat. Optional: `npm run dev`, then `#/review?world=<id>` shows the outline with all lessons as "fehlt noch".

## 5. Present
Show the outline compactly as a table (unit → lesson title → goals) and ask for approval or changes. Apply changes and show again until approved.

## 6. Finish
Commit (`content: outline for <world>`), push to the working branch. Tell the owner the next step: new session, `/lektionen-erstellen <id>`.
