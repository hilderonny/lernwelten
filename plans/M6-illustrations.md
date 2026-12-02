# M6: Pixel illustrations on learn cards

> How to run: fresh session, "Setze `plans/M6-illustrations.md` um". Decisions in section 1 are final.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md` (Lesson player, Pixel system, Content tooling), `docs/assumptions.md` (next free number: 52), `docs/content-guide.md`.
2. Affected files: `src/content/schema.js` (`LearnStep`), `src/components/LearnCard.vue`, `src/pixel/sprites/` (new `illustrations/`), `src/pixel/raster.js` (only if needed), `src/views/StyleguideView.vue`, `src/views/ReviewView.vue`, `scripts/lib/check-content.mjs`, `.claude/skills/pixel-art/`, `.claude/skills/lektionen-erstellen/`, `docs/content-guide.md`, `docs/inhalte-erstellen.md`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Scope | M6 = pixel illustrations on **learn cards only**. Not on exercises, not as answer options. |
| Audio | **No audio at all** (no speech synthesis, no listening exercises, no read-aloud). Reason: the app is used on the go in noisy places. Roadmap entry changes accordingly. |
| Size | Illustrations are **64×48** pixels, 1 frame (no animation), palette keys only. |
| Data | Optional field on `LearnStep`: `image: { sprite: string, alt: string }`. `sprite` = illustration id, `alt` = German description (required, ≥ 3 chars, ≤ 120). |
| Ids | Illustration id `ill-<world>-<name>` (kebab case), e.g. `ill-rom-kolosseum`. Unique across all worlds. |
| Storage | One module per world: `src/pixel/sprites/illustrations/<worldId>.js`, exporting an array of sprites built with `sprite()`. Not part of the eager registry (`sprites/index.js`). |
| Loading | Lazy per world via `import.meta.glob('./illustrations/*.js')` in a helper `loadIllustration(id)` (`src/pixel/illustrations.js`), so the main bundle does not grow with art. Node scripts/tests import the modules directly. |
| Placement | Above the card title, centred, integer scale = ⌊available width / 64⌋ clamped to 2–5, `image-rendering: pixelated`, pixel frame like other cards. `alt` becomes the `<img alt>`. While loading: reserved space (no layout jump). |
| Missing sprite at runtime | Card renders without image (no error UI); the validator prevents this case for shipped content. |
| Content | **No content changes** in M6: no existing lesson gets an image. Only technique, tooling, skills, docs. |
| Demo art | Exactly **2 demo illustrations** in `src/pixel/sprites/illustrations/demo.js` (`ill-demo-castle`, `ill-demo-tree`), shown only in the styleguide and used by test fixtures. Excluded from the production bundle like the review page (only loaded in DEV / tests). |
| Authoring | `/pixel-art illustration <world> <name>` draws one; `/lektionen-erstellen` may add `image` to learn cards where a picture clearly helps understanding (max. 1 per card, guideline ≤ 2 per lesson), drawing the illustration via the `/pixel-art` rules in the same session. Images are optional; never decorative filler. |

## 2. Target state
- A learn card with `image` shows the pixel illustration above its title; screen readers read the `alt` text. Cards without `image` look as before.
- Styleguide (`#/styleguide`) has a section „Illustrationen“ listing all illustrations of all worlds (plus demo) with id and size at scale 3.
- Review page shows the image (and `alt`) on learn cards; a missing sprite is shown as a warning.
- Validator: every `image.sprite` exists in the world's illustration module, belongs to the lesson's world (`ill-<world>-…`) and the sprite is exactly 64×48. Unused illustrations produce a warning, not an error.
- `test/pixel.test.js` (or a new `test/illustrations.test.js`): every illustration parses with schema `Sprite`, is 64×48, has 1 frame, id matches `ill-<file name>-…`, ids are unique.

## 3. Steps
1. Schema: `LearnStep.image` optional (`z.object({ sprite: z.string().regex(/^ill-[a-z0-9-]+$/), alt: z.string().min(3).max(120) })`) with `.describe()` for the generator.
2. `src/pixel/sprites/illustrations/demo.js` with the 2 demo sprites (follow `/pixel-art` palette rules; recognisable motif, 1 px dark outline).
3. `src/pixel/illustrations.js`: `loadIllustration(id)` → sprite or null (lazy glob by world prefix; demo module only when `import.meta.env.DEV`), plus a node-side `allIllustrations()` helper for scripts/tests (direct imports via `fs`/dynamic import in `scripts/lib`).
4. `LearnCard.vue`: render `PixelSprite` (or a variant accepting a sprite object) with scale computed from the card width (`ResizeObserver`), reserved height `48·scale`.
5. `check-content.mjs`: image rules from section 2; error messages German-free (English, as existing ones).
6. Styleguide section and review page display.
7. Skills: `/pixel-art` gets an „illustration“ recipe (canvas 64×48, composition tips, file location, id rule, check with styleguide); `/lektionen-erstellen` gets the „when to add an image“ rule and the alt-text rule.
8. Docs (section 5).

## 4. Tests
- Schema: learn card with/without `image`; invalid id/alt rejected.
- Validator fixtures in `test/fixtures/`: valid image (demo sprite), unknown sprite, foreign-world sprite, wrong size → errors as expected.
- Illustration sprite test (section 2).
- `LearnCard` component test if component tests exist; otherwise covered by the browser check.

## 5. Docs
`docs/architecture.md`: Lesson player (learn card `image`), Pixel system (illustrations module, lazy loading), Content tooling (validator rules), Progress (M6 ✔, roadmap row text „Pixel illustrations on learn cards“; remove speech synthesis), Decisions M6. `docs/assumptions.md`: no audio (owner decision, on-the-go use in noisy places), plus any assumptions made. `docs/content-guide.md`: `image` field, when to use it, alt-text rules. `docs/inhalte-erstellen.md` (German): how to add an illustration. `CLAUDE.md`: status line, conventions (illustrations under Look). `README.md` if the structure section lists sprite folders.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Main bundle contains no illustration data (check the build output: illustrations only in lazy chunks; demo absent from `dist/`)
- [ ] Checked in the browser at phone width (360 and 390 px) with a temporary local lesson using a demo image (not committed): image sharp, no layout jump, alt text present
- [ ] Docs updated in the same commit

## 7. Do not build
Audio of any kind, images on exercises or as answer options, image exercise types, animated illustrations, photos/external images, retrofitting existing lessons (later per area via `/lektionen-erstellen`).
