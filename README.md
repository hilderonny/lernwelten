# Lernwelten

A gamified learning PWA (German UI) with themed worlds for programming, school
subjects, languages, AI literacy and more. Lessons are written by Claude Code
sessions (project skills), reviewed and shipped as static JSON — no API key in
the app, works offline. Deployed to GitHub Pages on push to `main`.

## Stack
Vue 3 · Vite · Pinia · Vue Router · vite-plugin-pwa · Zod

## Commands
```bash
npm install
npm run dev        # dev server
npm run build      # production build (dist/)
npm test           # vitest
npm run validate   # validate all content against the schemas
npm run generate -- --world <worldId> --area <areaId> --id <lessonId> --topic "<topic>" [--age 12-14] [--exercises 8] [--add]
```
`generate` is optional and needs `ANTHROPIC_API_KEY`. Normal authoring uses the skills (see `docs/inhalte-erstellen.md`).
Review all content on the dev server at `#/review?world=<id>&area=<id>` (not part of the production build).

## Documentation
- `CLAUDE.md` – conventions and workflow for Claude Code sessions
- `docs/architecture.md` – modules, mechanisms, decisions, progress
- `docs/assumptions.md` – numbered assumptions
- `docs/content-guide.md` – rules for lesson content (also the generator's instructions)
- `docs/inhalte-erstellen.md` – how to have worlds and lessons created (German)
- `.claude/skills/` – authoring skills `/welt-gliedern`, `/gebiet-gliedern`, `/lektionen-erstellen`
- `plans/` – milestone plans (English), one fresh session per plan

## Structure
```
src/content/schema.js        Zod schemas (shared by app + scripts)
src/content/worlds/<w>/      world.json + areas/<a>/{area.json, outline.json, lessons/<lessonId>.json}
src/content/items.js         cosmetic avatar items (SVG fragments)
src/lib/progression.js       XP, levels, hearts, streak rules
src/lib/grade.js             answer checking
src/stores/game.js           single-profile save game (localStorage, export/import)
src/views/, src/components/  UI
scripts/                     content generation + validation
```

## Game rules
- **XP & levels:** 10 XP per correct answer, +20 for a perfect lesson. Levels can unlock areas and avatar items.
- **Hearts:** 5 per lesson. Wrong answer −1, 5 correct in a row +1. At 0 the lesson restarts — no timers, no purchases.
- **Wrong answers** are re-queued at the end of the lesson.
- **Streak:** days learned in a row; one missed day is forgiven.
- **Structure:** world (subject) → area (learning path, may require other areas) → lessons.
- **Age:** areas/lessons carry a recommended age range. It is advisory only, never a lock.
- **Exercise types:** choice, multi, truefalse, gap (word bank), order, match, input — each optionally with a code block.
