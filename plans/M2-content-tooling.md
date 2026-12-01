# M2: Content tooling

> How to run: start a fresh Claude Code session and say "Setze `plans/M2-content-tooling.md` um" (or "Implement …"). Decisions in section 1 are final and not renegotiated. Anything missing → record an assumption in `docs/assumptions.md`.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `docs/content-guide.md`, `docs/inhalte-erstellen.md` (owner guide, German).
2. `.claude/skills/welt-gliedern/SKILL.md`, `.claude/skills/lektionen-erstellen/SKILL.md` (already exist, see step 6).
3. `src/content/schema.js`, `src/content/index.js`, `src/components/exercises/ExerciseView.vue`, `src/lib/grade.js`, `scripts/lib/check-content.mjs`, `scripts/generate-lesson.mjs`, `test/*.test.js`.
4. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Content author | **Claude Code sessions write content directly** as JSON into the repo, driven by the project skills `/welt-gliedern` and `/lektionen-erstellen`. No API key required. |
| API script | `scripts/generate-lesson.mjs` stays as an optional tool (bulk generation later) and is not extended, except: it includes the outline as extra prompt context when one exists. |
| Content in M2 | M2 builds tooling only. The start worlds (`python`, `latein`, `geschichte`, `ki-grundlagen`) are created **afterwards** in separate sessions via the skills (see `docs/inhalte-erstellen.md`). |
| Outline | New file `src/content/worlds/<id>/outline.json`, schema `Outline` in `schema.js`: `{ worldId, units: [{ id, title, lessons: [{ id, title, topic, goals: string[] }] }] }`. **Not** loaded by the app (except the dev review page). |
| Outline ↔ world | `world.json` has the same unit ids in the same order as the outline. Each unit in `world.json` lists **only lessons whose file exists**, in outline order (a subsequence of the outline's lesson ids). Every listed lesson has a file. No lesson file without an outline entry once an outline exists. Worlds without an outline (old samples) are still valid. |
| Code in exercises | Every exercise type gets optional `code` (string, rendered as a code block below the prompt) and optional `format: 'text' \| 'code'` (default `text`; `code` renders answer elements — options, gap text and chips, order items, match items — in monospace). No syntax highlighting. The code block scrolls horizontally inside itself; the page never scrolls horizontally. |
| Review page | Route `#/review`, registered **only** when `import.meta.env.DEV` (absent from the production bundle). Shows worlds → units → lessons (outline lessons without a file are shown as "fehlt noch") → all exercises with solution, explanation and `checkExercise` warnings. Filter via query `#/review?world=python`. UI text German. |
| Subject rules | One section per subject in the content guide: **Python** (Python 3; reading/understanding/predicting only; outputs exact; starts with `print`, variables, data types), **Latin** (school Latin, first year; no macrons; translations as `input` with several accepted variants), **History** (German curriculum grades 6/7; start with early civilisations/Egypt and Ancient Greece; Rome later), **AI basics** (what AI is, how models learn — intuitively, limits, responsible use: fact checking, privacy, copyright; vendor-neutral). Plus a section "Outline" (learning path, progression, 3–8 lessons per unit, goals as checkable "Du kannst …" statements). |
| Deployment | GitHub Pages via `.github/workflows/deploy.yml`: on push to `main` → `npm ci`, `npm test`, `npm run validate`, `npm run build`, then `actions/upload-pages-artifact` + `actions/deploy-pages`. Owner enables Pages ("Source: GitHub Actions"). |
| Look | No pixel art yet (M3). New UI only uses design tokens from `style.css`. |
| Sample worlds | `web-basics` and `physics-mechanics` stay until the owner asks to remove them. |

## 2. Target state
- Fresh session: `/welt-gliedern python` → asks briefly for preferences, writes `world.json` + `outline.json`, shows the outline, revises on feedback, commits.
- Fresh session: `/lektionen-erstellen python` → writes all missing lessons, validates (`validate`, `test`), fixes, registers them in `world.json`, commits.
- `npm run dev` → `#/review?world=python` to review.
- Code exercises are readable at 390 px width.

## 3. Steps
1. **Schema:** `code`/`format` on all exercise types; `Outline` schema. `ExerciseView.vue`: code block (`<pre><code>`) and monospace for `format: 'code'`. Add one exercise with code to `web-basics`.
2. **`check-content.mjs`:** validate outlines; consistency rules from section 1; fixtures under `test/fixtures/` (the checker takes the worlds root as a parameter).
3. **Content guide:** subject sections + "Outline" section.
4. **Review page** `src/views/ReviewView.vue` (dev-only route). Load outlines in dev only via `import.meta.glob('./worlds/*/outline.json')` from a dev-only module.
5. **`generate-lesson.mjs`:** add outline context when present; otherwise unchanged.
6. **Check and adapt skills:** both `SKILL.md` files and `docs/inhalte-erstellen.md` were written before this milestone. After implementing, align them with the actual schema, commands and review route.
7. **Deployment workflow.**
8. **Dry run:** create a tiny world `test-probe` by following `/welt-gliedern` and `/lektionen-erstellen` (1 unit, 1 lesson), validate, open the review page, then delete the probe world. Fix anything in the skills that was unclear.

## 4. Tests
- Schema/rendering: `code`/`format` accepted by all types; wiring test stays green; new test asserts `ExerciseView.vue` renders `code` and handles `format`.
- `check-content` with fixtures: consistent world, wrong unit order, lesson file without outline entry, listed lesson without file, lesson order not a subsequence.
- Review route is dev-only (e.g. build output does not contain `ReviewView`, or the route registration is guarded by `import.meta.env.DEV`).

## 5. Docs
`docs/architecture.md` (content tooling, outline, review page, deployment, progress, decisions M2), `docs/content-guide.md`, `docs/inhalte-erstellen.md`, `docs/assumptions.md`, `CLAUDE.md` (commands, status), `README.md`.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Review route absent from production build
- [ ] Code exercise readable at 390 px
- [ ] Skills and owner guide match the implementation
- [ ] Docs updated in the same commit

## 7. Do not build
Pixel art, map, currency, audio/image exercises, code execution, runtime AI, start world content (separate sessions).
