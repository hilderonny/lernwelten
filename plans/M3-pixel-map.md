# M3: Pixel-art look and world map

> How to run: fresh session, "Setze `plans/M3-pixel-map.md` um". Decisions in section 1 are final (agreed with the owner). Missing details → assumption in `docs/assumptions.md`. Prerequisite: M2c done.

> **Updated after M2c:** content is now world (subject) → area (learning path) → lessons, without units. Maps are per **area**; biomes are chosen per world.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number).
2. `src/style.css`, `src/App.vue`, all of `src/views/`, `src/components/`, `src/content/items.js`, `src/content/schema.js`, `src/content/index.js`, `src/stores/game.js`, `.claude/skills/welt-gliedern/SKILL.md`, `plans/M2c-areas.md`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Art source | **Sprites as text** in code: rows of characters, one character = one palette colour, `.` = transparent. Written by sessions (no external assets, no image files for game art). |
| Sprite format | `{ id, w, h, frames: string[][], fps? }` in `src/pixel/sprites/*.js`; Zod schema `Sprite` in `src/pixel/schema.js` (every frame has `h` rows of `w` chars, chars must exist in the palette). Optional colour swaps at render time via a map `{ char: char }` (used for skin/hair/item colours). |
| Rendering | One rasteriser `src/pixel/raster.js`: sprite (+frame, +swap) → canvas → cached data URL / `ImageBitmap`. UI sprites: component `PixelSprite.vue` renders an `<img>` with `image-rendering: pixelated`, integer scale. Map: one `<canvas>` with `imageSmoothingEnabled = false`. No SVG for game art anymore (`AvatarFigure.vue` is replaced). |
| Palette | Own fixed palette of 24–32 colours in `src/pixel/palette.js` (designed in this milestone; not a copy of a known palette). Single-char keys. Worlds pick their UI colours from the palette (`theme.primary`/`accent` become palette keys, see schema change). Text colours must meet WCAG AA on their backgrounds; a test checks the defined text/background pairs. |
| Dark mode | Removed. The game has one fixed look independent of the system theme. |
| Fonts | "Pixelify Sans" for all UI text, a pixel monospace font (e.g. "VT323") for code. Both self-hosted via `@fontsource/*` (offline, precached). Check that both cover German umlauts and ß; OFL licence noted in `docs/architecture.md`. Minimum body text size 16 px. |
| UI style | Pixel frames via stepped `box-shadow`/borders (no `border-radius`, no gradients, no blur, no soft shadows). Buttons, cards, progress/XP bars, hearts, stars, lock, checkmark as sprites or pixel CSS. Status never by colour alone. |
| Avatar | 32×32, layers in this order: body (skin via swap), bottom, top, hair (style + colour via swap), hat, accessory. Idle animation (2 frames, slow). Slots: `hair`, `top`, `bottom`, `hat`, `accessory`; skin tones and hair colours are palette swaps, not items. Starter set (all level 1): 4 skin tones, 3 hair styles × 4 colours, 2 tops, 2 bottoms. Unlockable by level: at least 3 hats, 3 accessories, 2 tops (replaces the old SVG items). |
| Save migration | `SAVE_VERSION` 2 → 3: avatar shape `{ skin, hairColor, equipped: { hair, top, bottom, hat, accessory } }`. Migration maps old item ids to the new equivalents (shirt → top, cap/wizard-hat/crown → hats, glasses → accessory) and old SVG skin hex values to the new skin keys. Old saves and imported v1/v2 files must load (v1 goes through the existing v1 → v2 step first). |
| Biomes | Each world has `theme.biome` (enum in `schema.js`, required); an area may override it via its partial `theme`. Initial biomes: `jungle`, `roman`, `desert`, `tech` (intended for Python, Latin, History, AI; assign to whatever worlds exist then). A biome = tileset in `src/pixel/biomes/<biome>.js`: ground (≥ 3 variants), path (straight/curve or auto-tiled), water/edge, ≥ 4 decorations, 1 landmark (end of the area path), node sprites (open/done/locked). Tiles 16×16. |
| Map layout | Pure, deterministic generator `src/map/generate.js`: input `(area, lessonCount, biome, seed = "world/area")` → grid 8 tiles wide, height grows with lesson count; winding path from bottom (start) to top; one node per lesson; a landmark tile at the end of the path; decorations never on path or nodes. Same input → same map. |
| Map view | `AreaView` renders the canvas map, scrolled so the current lesson is visible. **Nodes are real `<button>` elements positioned over the canvas** (accessible: `aria-label` "Lektion 3: <Titel> – abgeschlossen, 2 Sterne" / "gesperrt"). The avatar stands on the current node; tapping an available node walks the avatar along the path (~250 ms per tile, `prefers-reduced-motion` → jump), then opens the lesson. Tapping a locked node shows a short hint, no navigation. Landmarks are decoration only (no own lesson in M3). `WorldView` shows the areas as pixel cards (no world map). |
| Lesson titles on the map | `src/content/index.js` loads lesson titles eagerly via `import.meta.glob('./worlds/*/areas/*/lessons/*.json', { eager: true, import: 'title' })` (only titles end up in the main bundle; verify in build output). |
| Unlock animation | After finishing a lesson, "Zurück zur Karte" navigates to `#/world/<w>/<a>?done=<lessonId>`; if this unlocked the next node, it reveals with a short fog/sparkle animation (reduced motion → none). No save change needed. |
| Home | World cards in pixel style with a small cropped preview of the map of the world's first area (rendered by the same generator). Global overworld map: not in M3. |
| Lesson UI | Pixel frames for options/chips; feedback animations: shake on wrong, sparkle on correct, heart-loss animation; all disabled with `prefers-reduced-motion`. |
| Dev style guide | Route `#/styleguide` (dev only, like `#/review`): palette with keys, fonts, every sprite (all frames, scaled ×4), avatar with random combinations, every biome as a sample map, UI components. |
| Pixel-art skill | New skill `.claude/skills/pixel-art/SKILL.md`: format, palette rules, size conventions (16×16 tiles, 32×32 avatar layers, 8×8/16×16 icons), shading style (light from top-left, 1 px dark outline for characters/items, no outline for ground tiles), how to register and check sprites (`npm test`, style guide). Used whenever new sprites are needed (items, decorations, biomes). `welt-gliedern` must set `theme.biome` and, if no fitting biome exists, tell the owner a new biome is needed (via `/pixel-art`). |

## 2. Target state
The whole app looks like a coherent pixel-art game. Each area has its own walkable map with its world's biome, a landmark at the end of the path, and the player's avatar on it. The avatar editor shows the new 32×32 avatar. Old saves still load.

## 3. Steps
1. **Pixel core:** `palette.js`, `schema.js` (Sprite), `raster.js`, `PixelSprite.vue`, fonts, base CSS (`style.css` rewritten: tokens from palette, pixel frames, no dark mode). Style guide route with palette/fonts.
2. **UI sprites and components:** icons (heart, star, lock, check, flame, coin placeholder for M5, arrow), buttons, cards, bars. Restyle `App.vue`, `HomeView`, `WorldView`, `LessonView`, `LearnCard`, `ExerciseView`, `ProfileView`, `ReviewView`.
3. **Avatar:** layer sprites, `PixelAvatar.vue` (replaces `AvatarFigure.vue`), items in `items.js` reference sprite ids, profile editor (skin, hair style/colour, slots), save v3 + migration.
4. **Biomes:** four tilesets + decorations + landmarks + node sprites; schema `theme.biome` (+ palette keys for `theme.primary`/`accent`, `theme.background` removed or derived from the biome — decide and document); update all `world.json` files and the `welt-gliedern` skill.
5. **Map generator** with tests, then **map view** in `AreaView` (canvas + node buttons + avatar walk + scroll to current + unlock animation), then **home previews**.
6. **Lesson feedback animations.**
7. **Pixel-art skill.**
8. Screenshots at 390 px of home, map, lesson, profile → check by eye; fix overflow/contrast.

## 4. Tests
- All sprites valid (schema, palette chars, frame sizes) – iterate over every sprite module.
- Palette contrast for the defined text/background pairs (AA).
- Map generator: deterministic; node count = lesson count; nodes in order along a connected path; landmark at the path end; no decoration on path/nodes; works for 1 and 40 lessons.
- Save migration v2 → v3 and v1 → v3 (fixtures of old saves, incl. every old item id).
- Wiring: every biome in the schema enum has a tileset with all required parts; every item references an existing sprite; every world (and area override) uses a valid biome.

## 5. Docs
`docs/architecture.md` (pixel system, avatar, biomes, map, style guide, progress, decisions M3, font licences), `docs/assumptions.md`, `CLAUDE.md` (update conventions: Avatar, Theming, Look — replace SVG avatar rules with pixel system; commands/skills), `docs/content-guide.md` (world design: biome), `docs/inhalte-erstellen.md` (biome choice, new skill `/pixel-art` mentioned briefly), `README.md`.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] No horizontal page scroll at 360 px; text ≥ 16 px; touch targets ≥ 44 px (map nodes included)
- [ ] Map usable with keyboard/screen reader (node buttons with labels)
- [ ] `prefers-reduced-motion` disables walking/animations
- [ ] Old v1/v2 saves (fixtures) load and show a sensible avatar
- [ ] Style guide and review routes absent from production build
- [ ] Docs updated in the same commit

## 7. Do not build
Global overworld map, area exams as a lesson type (M4), currency/shop (M5), sounds (M5), new exercise types.
