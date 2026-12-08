---
name: lektionen-erstellen
description: Write the missing lesson files of one area (learning path) of a Lernwelten world from its approved outline.json, validate them and add them to area.json. Use when the owner asks to create, fill or regenerate lessons. Arguments: world id, area id, optionally lesson ids (e.g. "python basics", "latein verbs variables").
---

# Lektionen erstellen

Goal: complete, correct, validated lesson JSON files for an approved outline.

## 1. Read first
- `CLAUDE.md`, `docs/content-guide.md` (all of it, incl. the subject section), `src/content/schema.js` (`Lesson`, exercise types incl. `code`/`format`).
- The world's `world.json`, the area's `area.json` and `outline.json`, **all existing lessons of that area** and of the areas in its `unlock.after` (to know which terms were already introduced and to keep style consistent).
- If the area has no `outline.json`: stop and tell the owner to run `/gebiet-gliedern <world> <area>` first.

## 2. Scope
- Default: all outline lessons without a file, in path order.
- With lesson ids: only those. Overwrite an existing lesson only if the owner explicitly asked (lesson ids stay the same).
- More than 8 lessons: do them in batches of up to 4, validating after each batch.

## 3. Write each lesson
`src/content/worlds/<world>/areas/<area>/lessons/<lessonId>.json`, following the content guide exactly:
- `id` = file name, `title` from the outline, `intro` = one sentence „Du lernst, …", `audience` from the area unless the outline says otherwise.
- `steps`: **teach first, then test.** Start with a learn card (`type: "learn"`, ids `l1`, `l2`, …), follow each card with the 1–3 exercises that check it, then the next card. 3–5 learn cards, end with an exercise, never more than 4 exercises in a row (see "Learn cards" in the content guide).
- 6–10 exercises (ids `e1`, `e2`, …) covering **all goals** of the outline entry, rising difficulty, at least 4 different types, never the same type more than twice in a row.
- **Age check:** write for the lower end of the lesson's age range, following „Age-appropriate teaching“ in the content guide. Below 14, every abstract concept gets an everyday analogy; reuse the analogies already used in this world (all its areas; list under „Subject rules“ in `docs/content-guide.md`, plus earlier lessons) instead of inventing new ones; add any new analogy to that list. Ask yourself for each card: would the youngest learner understand every word and symbol without help?
- **Coverage check before saving:** for every exercise, name the learn card (this lesson) or earlier lesson that taught what it asks. If there is none, add it to a card or change the exercise. A learner who reads only the cards must be able to answer everything.
- **Images (optional):** add `"image": { "sprite": "ill-<world>-<name>", "alt": "…" }` to a learn card only where a picture clearly helps understanding (see `image` under „Learn cards“ in the content guide; ≤ 1 per card, guideline ≤ 2 per lesson). Reuse an existing illustration of the world or draw a new one yourself in this session following `.claude/skills/pixel-art/SKILL.md` („Learn card illustration“); the lessons and their pictures are committed together, never left for a separate art session. The `alt` text says in German what the picture shows.
- Every exercise has a teaching `explanation`. Put code snippets in `code` (`\n` line breaks, spaces for indentation) and set `format: "code"` whenever answers are code or program output (see "Code in exercises" in the content guide). In a code `gap`, the code with `___` goes into `text`.
- Double-check every answer yourself: for code, trace the output exactly; for languages, check grammar and all accepted variants; for facts, only use well-established knowledge.

## 4. Register and check
- Add the new lesson ids to `lessons` in the area's `area.json` in outline order (only lessons whose file exists). The validator rejects wrong order, listed lessons without file and lesson files without outline entry.
- `npm run validate` and `npm test` must be green. Fix and repeat.

## 5. Report
For each lesson: title, number of learn cards, new or reused illustrations (point the owner to `#/styleguide` → „Illustrationen“), number and types of exercises, the analogies used, anything uncertain (facts you were not fully sure about, ambiguous answers). Point the owner to the review page: `npm run dev`, then `http://localhost:5173/#/review?world=<world>&area=<area>` (dev server only; shows all exercises with solution, explanation and checker warnings).

## 6. Finish
Commit (`content: <world>/<area> lessons <ids>`), push to the working branch. Apply review feedback in the same session if the owner gives it.
