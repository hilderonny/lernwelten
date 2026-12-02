# Architecture

## Progress
| Milestone | Status | Plan |
|---|---|---|
| M1 Scaffold: app shell, schemas, lesson player, avatar, save export/import, generator, tests | ✔ | (built before plans existed; decisions below) |
| M2 Content tooling: outline, code exercises, review page, authoring skills, deployment | ✔ | `plans/M2-content-tooling.md` |
| — Start worlds Python, Latin, History, AI basics (age 12), created via skills after M2 | open | `docs/inhalte-erstellen.md` |
| M2b Teaching: learn cards between exercises | ✔ | `plans/M2b-teaching.md` |
| M3 Pixel-art look + world map (whole UI, avatar and items as pixel art) | planned | `plans/M3-pixel-map.md` |
| M4 Practice & review (mistake pool, spaced repetition light) | open | |
| M5 Rewards: currency (anti-farming), shop for cosmetics, achievements, level-up | open | |
| M6 Media exercises (pixel illustrations, speech synthesis for listening) | open | |
| M7 Release polish (install/update UX, a11y, save migrations) — deployed to GitHub Pages from M2 on | open | |
| later | Run real code in the browser, runtime AI with own key, QR save transfer | |

## Modules

### Worlds and path (`HomeView`, `WorldView`)
- A **world** (`world.json`): `id`, `title`, `description`, `category` (`programming|school|language|ai|other`), `audience {minAge,maxAge}`, `theme {primary, accent, background, icon}`, `unlock {minLevel?, afterWorld?}`, `units[] {id, title, lessons[]}`.
- Home lists all worlds; locked worlds show the reason. Age outside the range only shows a hint.
- World view shows units as a winding path. Lessons unlock **sequentially across the whole world**: done lessons and the first undone one are playable.
- Unlock rules (`game.isWorldUnlocked`): `minLevel` ≤ level and all lessons of `afterWorld` done.

### Lesson player (`LessonView`, `ExerciseView`)
- States: `intro → play → done | failed`. Lesson JSON is lazy-loaded per world (code splitting via `import.meta.glob`).
- A lesson (`Lesson`): `id`, `title`, `intro` (one sentence on the start screen), `audience?`, `steps[]` = learn cards and exercises in play order.
- **Learn cards** (`type: 'learn'`, `LearnCard.vue`): `id`, `title?`, `text` (blank line = paragraph, `` `x` `` = inline code, rendered as text nodes only), `code?`, `tip?` („Merke"). Shown with a „Verstanden" button; never re-queued, no hearts, no XP, not counted as exercises (`exercisesOf(lesson)` in `schema.js`).
- Queue of steps; a wrong exercise is re-queued at the end. Lesson is done when the queue is empty. Progress bar counts all steps.
- Hearts: start 5, wrong −1, every 5 correct in a row +1 (max 5). At 0 → `failed`, restart immediately.
- Result: XP (first clear only) and stars (0 mistakes = 3, ≤ 2 = 2, else 1); best stars are kept on replay.
- `ExerciseView` renders all types and emits `change(response | null)`; the player grades with `grade.js`.
- Every type may carry `code` (rendered as `<pre><code>` below the prompt, scrolls horizontally inside itself, no highlighting) and `format: 'text' | 'code'` (`code` → class `fmt-code`, answer elements in monospace).

### Exercise types (`schema.js`, `grade.js`)
| Type | Response shape | Correct when |
|---|---|---|
| `choice` | index | equals `answer` |
| `multi` | index[] | same set as `answers` |
| `truefalse` | boolean | equals `answer` |
| `gap` | string[] (word bank) | equals `answers` in order (normalised) |
| `order` | string[] | equals `items` (stored in correct order, shuffled in UI) |
| `match` | string[] (right side per left) | equals `pairs[].right` |
| `input` | string | matches any of `answers` (case/space-insensitive) |

### Progression (`progression.js`)
- XP (`lessonXp`): only for the **first** successful completion of a lesson: 10 per exercise, +20 if flawless. Replays earn no XP (assumption 16); they can still improve stars.
- Level from total XP: `xpForLevel(n) = 50·(n−1)·n` (L2 = 100, L3 = 300, L4 = 600 …).
- Streak: counts learning days; a gap of one missed day keeps it; displayed as 0 once lapsed; `best` is kept.

### Profile and avatar (`ProfileView`, `AvatarFigure`, `items.js`)
- One profile: name, optional age (only for recommendations), skin tone, equipped item per slot (`hat`, `shirt`, `accessory`).
- Items are SVG fragments unlocked by level.

### Save game (`stores/game.js`)
- Shape: `{ version, profile, xp, streak, completed{"world/lesson": {stars}}, avatar }`, Zod-validated on load/import.
- Persisted to `localStorage` key `lernwelten.save` on every change. Export downloads JSON; import replaces the state after validation. Reset asks for confirmation.

### Content tooling
- **Authoring:** Claude Code sessions write content via the project skills `/welt-gliedern` (world.json + outline.json) and `/lektionen-erstellen` (lesson files) in `.claude/skills/`; owner guide `docs/inhalte-erstellen.md`, developer guide (ids, extending worlds, analogy registry) `docs/content-workflow.md`.
- **Outline** (`outline.json`, schema `Outline`): `{ worldId, units: [{ id, title, lessons: [{ id, title, topic, goals[] }] }] }`. Not loaded by the app (only checker, generator, review page). Optional; worlds without one stay valid.
- **Outline ↔ world rules** (`checkOutline` in `src/content/checks.js`): same unit ids in the same order; each world unit lists a subsequence of its outline unit's lesson ids; no lesson file without outline entry; outline lesson ids unique. Listed lessons must have a file (`check-content.mjs`).
- `generate-lesson.mjs` (optional, needs API key): Claude (structured output against `Lesson`, `docs/content-guide.md` as instructions, outline + this lesson's entry as context when present) → validated JSON → optionally appended to a unit.
- `validate-content.mjs` / `lib/check-content.mjs`: schema, id/file consistency, lesson rules (`checkLesson`: unique step ids, starts with a learn card, ends with an exercise, ≥ 2 learn cards, ≥ 4 exercises, ≤ 4 exercises in a row, learn text ≤ 600 chars), answer indices, gap placeholders, outline rules. Takes the worlds root as parameter (fixtures in `test/fixtures/`). Also run by the tests.
- **Review page** `#/review[?world=<id>]` (`ReviewView.vue`): registered only when `import.meta.env.DEV`, so it and the outlines (`src/content/outlines.dev.js`) are absent from the production bundle. Shows worlds → units → lessons ("fehlt noch" for outline lessons without file) → exercises with solution, explanation and `checkExercise` warnings.

### Deployment
- `.github/workflows/deploy.yml`: push to `main` (or manual run) → `npm ci`, `npm test`, `npm run validate`, `npm run build` → `actions/upload-pages-artifact` + `actions/deploy-pages`. Repository setting: Pages source "GitHub Actions".

## Cross-cutting mechanisms
- **Schema-first:** every content shape lives in `schema.js`; the same schema drives generation, validation and runtime parsing.
- **Wiring tests:** `test/content.test.js` checks that every exercise type is rendered and graded, accepts `code`/`format`, that content is valid, that the review route is dev-only, and that avatar items are consistent. `test/check-content.test.js` covers the outline rules with fixtures.
- **PWA/offline:** `vite-plugin-pwa` precaches all built assets including lesson chunks; `registerType: autoUpdate`. Hash routing, relative `base` → deployable to any static host.
- **Theming:** world theme sets CSS variables on the page root; global tokens + dark mode in `style.css`.

## Directory structure
```
src/
  content/schema.js      Zod schemas (content)
  content/index.js       world list + lazy lesson loader
  content/checks.js      pure content checks (exercise, outline)
  content/outlines.dev.js  outlines for the dev review page
  content/items.js       avatar items
  content/worlds/<id>/   world.json, outline.json, lessons/*.json
  lib/progression.js     game rules (pure)
  lib/grade.js           answer checking (pure)
  stores/game.js         save game
  components/            AvatarFigure, exercises/ExerciseView
  views/                 Home, World, Lesson, Profile, Review (dev only)
scripts/                 generate-lesson, validate-content, lib/check-content
test/                    vitest (+ fixtures/)
.claude/skills/          authoring skills
.github/workflows/       GitHub Pages deployment
docs/                    architecture, assumptions, content-guide, content-workflow, inhalte-erstellen
plans/                   milestone plans (English)
```

## Decisions per milestone

### M1
- Vue 3 + Pinia instead of vanilla JS: stateful UI (player, avatar, map) with little boilerplate.
- Build-time generation (variant A): no API key in the client, content reviewable, offline-capable, no running costs for players.
- Single profile, browser storage only; device transfer by JSON file.
- Hash history so the PWA works on static hosting without rewrites.
- Avatar as layered SVG for crisp scaling and easy item combination.

### M2
- Content is written by Claude Code sessions via skills; the API generator stays optional (assumption 17).
- Outline as a separate file reviewed before lessons; consistency enforced by the validator, not by the app.
- Code in exercises via optional `code`/`format` on every type instead of a new exercise type; no syntax highlighting.
- Review page dev-only (guarded route, tree-shaken from the build) instead of a separate tool.
- Checks shared between Node validator and browser (`src/content/checks.js`, assumption 18).
- Deployment by GitHub Actions to Pages on push to `main`.

### M2b
- Teaching via interleaved learn cards (`steps` with `type: 'learn'`) instead of a longer intro: teach one idea, test it right away.
- `exercises` renamed to `steps`; no save change (saves store only lesson ids). Learn cards stay out of `Exercise`/`EXERCISE_TYPES`, so grading and type wiring are unchanged.
