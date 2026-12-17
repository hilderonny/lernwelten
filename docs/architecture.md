# Architecture

## Progress
| Milestone | Status | Plan |
|---|---|---|
| M1 Scaffold: app shell, schemas, lesson player, avatar, save export/import, generator, tests | ✔ | (built before plans existed; decisions below) |
| M2 Content tooling: outline, code exercises, review page, authoring skills, deployment | ✔ | `plans/M2-content-tooling.md` |
| M2b Teaching: learn cards between exercises | ✔ | `plans/M2b-teaching.md` |
| M2c Worlds and areas: world = subject, area = learning path; old content removed | ✔ | `plans/M2c-areas.md` |
| — Start worlds via skills: `python` (39 lessons), `latein` (32), `rom` (48), `html` (33), `ki` (AI literacy, ages 16–19, 28), `tierschutz` (animal welfare, ages 10–16, 22), `deutsch` (German grammar with the wizard Grammatikus, ages 9–14, 54 incl. side area `chat` on youth language and chat abbreviations; new biome `library`); `europa` (geography of Europe, ages 11–15, 6 areas incl. side area `records` (records and flags), `basics` 10 lessons (reviewed by the owner), `countries` 10 lessons (reviewed by the owner), `landscapes` 10 lessons (reviewed by the owner), `climate` 11 lessons (reviewed by the owner), `people` 10 lessons (reviewed by the owner), `records` 10 lessons (reviewed by the owner); new biome `reiseland`) | ✔ | `docs/inhalte-erstellen.md` |
| M3 Pixel-art look + area maps (whole UI, avatar and items as pixel art, four biomes) | ✔ | `plans/M3-pixel-map.md` |
| M3b Area badges: badge + celebration for a completed area | ✔ | `plans/M3b-area-badges.md` |
| M4 Practice & review | dropped (owner decision, assumption 47): wrong answers are only re-queued within the lesson | |
| M5 Achievements + level-up celebration (no currency, no shop) | ✔ | `plans/M5-achievements.md` |
| M6 Pixel illustrations on learn cards (no audio, owner decision) | ✔ | `plans/M6-illustrations.md` |
| — Passing the app on: QR code of the app URL + „Link teilen“ (now on page „Mehr“) | ✔ | (owner request, no plan) |
| M7 Bottom navigation; profile split into the pages „Ich“, „Abzeichen“, „Erfolge“, „Mehr“ | ✔ | `plans/M7-navigation.md` |
| M8 Level hearts (3/4/5), scene slots pet/mount/background (64×48 avatar scene), level items 11–20, one area item per area (world sets) | ✔ | `plans/M8-hearts-and-gear.md` |
| M9 Solar systems: grouping of worlds for navigation only (no game rules) | planned, starts when there are more than 12 worlds (`/welt-gliedern` reminds the owner) | `plans/M9-solar-systems.md` |
| M10 Own instances for teachers: `src/instance.json` (shown worlds, tagline), `APP_URL` from the page address, `npm run qr -- <url>`, skill `/instanz-einrichten`, guide `docs/eigene-instanz.md` (Part A ✔); world `lehrwerkstatt` (Part B) in progress | Part A ✔ | `plans/M10-lehrwerkstatt.md` |
| — Illustrations (only where a picture helps): `rom` 22 pictures on 23 learn cards, `latein` 13 (scenes, myths, „Pfeil/Punkt“ and „Foto/Film“ memory aids), `tierschutz` 10, `deutsch` 29 | ✔ | `/pixel-art`, `docs/content-guide.md` |

## Modules

### Worlds, areas and path (`HomeView`, `WorldView`, `AreaView`)
- Hierarchy: **world** (UI „Welt“, subject area) → **area** (UI „Gebiet“, one learning path, e.g. „Einsteiger“) → **lesson**. No units.
- A **world** (`world.json`): `id`, `title`, `description`, `category` (`programming|school|language|ai|other`), `theme {primary, accent, biome, icon}` (`primary`/`accent` = palette keys, `biome` = map tileset, also sets the page background; CSS variables via `themeStyle` in `pixel/theme.js`), `areas[]` (area ids in display order). Worlds are always open.
- An **area** (`areas/<id>/area.json`): `id`, `title`, `description`, `audience {minAge,maxAge}`, `theme?` (partial, overrides the world theme field by field: `areaTheme(world, area)` in `content/index.js`), `badgeIcon?` (sprite id of the 16×16 badge symbol, `area-<world>-<area>` in `pixel/sprites/area-icons.js`; required for every area by `test/pixel.test.js` and drawn by `/welt-gliedern` together with the area), `unlock {minLevel?, after?: ["world/area"]}`, `lessons[]` (path order, only lessons whose file exists).
- Home (`#/`) lists worlds as pixel cards with a cropped preview of their first area's map (`MapPreview`) plus lesson progress and age span; empty state when there are none. World view (`#/world/<w>`) lists areas as pixel cards with map previews; locked areas show a lock and the reason. Area view (`#/world/<w>/<a>`) shows the area map (below): done lessons and the first undone one are playable (none while the area is locked). Age outside the range only shows a hint (text, not colour only). The age tag on world view cards is coloured by `ageFit` (`progression.js`): green when the profile age is within the range, yellow when `minAge` is 1–2 years above it, otherwise neutral grey; the text is always „Empfohlen: a–b J.“ (owner decision: here the colour alone carries the fit, an exception to the colour rule since it is only a recommendation).
- **Instance config** (M10, `src/instance.json`, schema `Instance`): `{ worlds: "all" | [worldId…], tagline? }`. `content/index.js` loads every world folder but exports as `worlds` only the active ones (`selectWorlds` in `content/instance.js`, allowlist order), so home, store (`allAreaRefs`, achievements such as `worlds-all`), badges and review see only those; `isActiveRef(ref)` tells whether an area ref belongs to an active world. Locked area items of hidden worlds are left out of `visibleItems` (unlocked ones stay wearable). Hidden worlds stay in the repository so a fork's „Sync fork“ has no modify/delete conflicts; content tests still check every folder. `npm run validate` rejects unknown or duplicate ids and active areas whose `unlock.after` points into a hidden world (`checkInstance`). `tagline` (≤ 60 chars) is shown under the brand in `App.vue`. Upstream ships `"all"`. Set up in forks with `/instanz-einrichten` (guide `docs/eigene-instanz.md`).
- Unlock rule `isAreaUnlocked(area, { level, isAreaDone })` in `progression.js` (pure): `minLevel` ≤ level and every `after` area done (may be in another world). An area counts as done when it has lessons and all are completed (`game.isAreaDone`).

### Area map (`src/map/`, `AreaMap.vue`)
- `generateMap({ lessonCount, biome, seed: "world/area" })` (pure, seeded mulberry32): grid 8 tiles wide, height `2·n + 4`. Node i sits on row `H−2−2i` at a random column (≥ 2 columns from the previous one); the row between two nodes carries the horizontal connection, so the path winds from the bottom (start) to the top. After the last node the path leads to the landmark anchor (32×32 sprite centred on it). Ground variants, small ponds (water) and decorations are random but never on the path, the landmark area or the cells above nodes (where the avatar stands). Same input → same map.
- `drawMap` (`render.js`) paints ground, water, the auto-tiled path (8 px band, arms towards the previous/next cell, 1 px `pathEdge`), decorations and the landmark onto one canvas (`MapCanvas.vue`, integer scale × device pixel ratio, smoothing off).
- `AreaMap.vue`: scale = ⌊width / 128⌋ clamped to 2–4. Nodes are real `<button>`s over the canvas (≥ 44 px, node sprite open/done/locked, number, stars or lock; `aria-label` „Lektion 3: <Titel> – abgeschlossen, 2 Sterne“ / „offen“ / „gesperrt“). The avatar stands above the current node; tapping an available node walks the avatar along the path (250 ms per tile, max ~3 s, `prefers-reduced-motion` → jump) and opens the lesson; a locked node shows a hint in an `aria-live` line. The page scrolls the current node into view.
- **Area badge** (M3b): finishing the last lesson of an area earns its badge (stored in the save, never taken away, stars irrelevant). When the map opens with an unseen badge, the landmark sparkles (`.map-landmark`, after the unlock walk), then `BadgeDialog.vue` (native modal `<dialog>`, Esc/„Weiter“ close) shows „Gebiet abgeschlossen!“; closing sets `seen`. Reduced motion → dialog without sparkle. Earned badges show in the area view progress line, as a tag on the world view card and on the page „Abzeichen“ (`BadgesView`; all areas with lessons, grouped by world, unearned grey with lock + „noch nicht verdient“, count „n/m verdient“).
- Unlock animation: „Zurück zur Karte“ goes to `#/world/<w>/<a>?done=<lessonId>`; if the next node is now the current one it reveals with fog + sparkle and the avatar walks there (reduced motion → none). No save change.
- Lesson titles: `lessonTitle()` in `content/index.js` reads `lesson.json?title` modules (Vite plugin `lesson-titles` in `vite.config.js` exports only `title`), so lessons stay lazy chunks.

### Lesson player (`LessonView`, `ExerciseView`)
- States: `intro → play → done | failed`. Lesson JSON is lazy-loaded per lesson file (code splitting via `import.meta.glob`). Route `#/world/<w>/<a>/lesson/<l>`; leaving returns to the area.
- A lesson (`Lesson`): `id`, `title`, `intro` (one sentence on the start screen), `audience?`, `steps[]` = learn cards and exercises in play order.
- **Learn cards** (`type: 'learn'`, `LearnCard.vue`): `id`, `title?`, `text` (blank line = paragraph, `` `x` `` = inline code, rendered as text nodes only), `code?`, `tip?` („Merke"), `image? { sprite, alt }` (M6: 64×48 pixel illustration `ill-<world>-<name>` above the title, lazy-loaded via `loadIllustration`, integer scale ⌊(card width − 8) / 64⌋ clamped to 2–5, height reserved while loading, `alt` on the `<img>`; a missing sprite renders nothing). Shown with a „Verstanden" button; never re-queued, no hearts, no XP, not counted as exercises (`exercisesOf(lesson)` in `schema.js`).
- Queue of steps; a wrong exercise is re-queued at the end. Lesson is done when the queue is empty. Progress bar counts all steps.
- Hearts: start with `game.maxHearts` (level when the lesson starts: 3, from level 5 4, from level 10 5), wrong −1, every 5 correct in a row +1 (up to that maximum). At 0 → `failed`, restart immediately.
- Result: XP (first clear only) and stars (`lessonStars`: 0 mistakes = 3, ≤ 2 = 2, else 1, shown as star sprites); best stars are kept on replay.
- Feedback animations (CSS, off with reduced motion): card shake on a wrong answer, sparkles on a correct one, the lost heart pops; hearts are sprites with an `aria-label`.
- Inline code: `InlineText.vue` turns `` `x` `` into `<code>` (text nodes only) in learn cards, lesson intro, prompts, statements, choice/multi options, solution and explanation; with `format: 'code'` options and statement stay literal.
- `ExerciseView` renders all types and emits `change(response | null)`; the player grades with `grade.js`.
- `match`: tap left, then right. A formed pair shows the same number badge and background colour on both sides (pair colours `c l p s T`, dark text); the active left item has the accent colour, a thick frame and a `>` marker, plus a hint line.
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
- Area badges (`newBadges({ areas, isAreaDone, badges })`): refs of areas that are done and have no badge yet. Called by the store after every finished lesson (for that area) and by the v4 → v5 migration (for all areas).
- Level from total XP: `xpForLevel(n) = 50·(n−1)·n` (L2 = 100, L3 = 300, L4 = 600 …). All content (256 lessons) gives ~20,000–25,000 XP = level 20–22; level 10 (4,500 XP) comes after ~46–58 lessons.
- Hearts per lesson (M8): `maxHearts(level)` = `BASE_HEARTS` (3) + one per level in `HEART_LEVELS` ([5, 10]), capped at `MAX_HEARTS` (5). `levelUpHearts(from, to)` → new maximum or null (part of the level-up rewards).
- Items (`isItemUnlocked(item, { level, achievements, badges })`): level items need `minLevel` ≤ level, achievement items their achievement, area items (M8) the badge of their area. `levelUpRewards(items, from, to)` = level items with `minLevel` in `(from, to]`. `visibleRewards` only looks at level items.
- Achievements: `gameStats({ completed, badges, xp, worlds })` → `{ lessons, perfectLessons, areas, perfectAreas, worlds, worldsTotal, level }` (only lessons that exist in the content count; `perfectAreas` = areas with lessons, all 3 stars; `worldsTotal` = worlds with lessons). `achievementProgress(def, stats)` → `{ current, goal, done }` (`goal: 'all'` = `worldsTotal`). `newAchievements(defs, stats, earned)` → ids reached and not earned yet.

### Navigation (`src/nav.js`, `BottomNav.vue`, M7)
- `NAV_ITEMS` (`{ path, label, icon, view, component }`) is the single source: `main.js` builds the routes from it and `BottomNav.vue` renders a bar fixed to the bottom with five entries: „Welten“ (`/`, `HomeView`), „Ich“ (`/me`, `MeView`), „Abzeichen“ (`/badges`, `BadgesView`), „Erfolge“ (`/achievements`, `AchievementsView`), „Mehr“ (`/more`, `MoreView`). `/profile` (the old single profile page) redirects to `/me`.
- Active entry (`isNavActive`; „Welten“ also on `/world/…`): `aria-current="page"`, bold label, accent background and top frame. 8×8 icons `nav-*` in `sprites/icons.js`, shown ×3. Height `--nav-h` (64 px) + safe area (`--nav-space`); a spacer keeps content clear, the sticky map hint sits above the bar.
- „Welten“ remembers the last world/area page of the session (`router.afterEach` → `rememberWorldsPath`; a lesson counts as its area) and returns there from another tab (`navTarget`); tapped while already inside „Welten“ it goes to the overview.
- Hidden in the lesson player like the top bar. The top bar's avatar links to `/me`. No counters or dots on entries (no pressure).

### Profile and avatar (`MeView`, `PixelAvatar`, `items.js`)
- One profile: name, optional age (only for recommendations), avatar `{ skin, hairColor, equipped: { hair, top, bottom, hat, accessory, pet, mount, background } }`.
- Avatar = 32×32 sprite layers drawn in the order body, bottom, top, hair, hat, accessory (`composeAvatar` in `pixel/avatar.js` → one sprite with 2 frames: idle bob of the upper body, 1.5 fps). Skin tones (`a`/`A`) and hair colours (`N`/`n`) are palette swaps (`skinTones`, `hairColors` in `items.js`), not items.
- **Scene** (M8, `composeScene(avatar, { background })`): 64×48 sprite, layers background (64×48) → mount (48×16 at x 8, bottom aligned) → figure (32×32 at x 16, feet on row 44, lifted by `MOUNT_LIFT` = 6 on a mount; only the figure bobs) → pet (16×16 at x 46, bottom aligned). `PixelAvatar` prop `view`: `figure` (top bar, wardrobe tiles of figure slots), `companions` (scene without background: area map, positioned so the figure stands where it stood before; `.map-stage` clips it), `scene` (stage on „Ich“ at ×3 so it fits 360 px, wardrobe tiles of the scene slots, dialogs for scene items). `previewView(slot)` in `items.js` picks the view for an item.
- Items `{ id, slot, name, minLevel | achievement | area, sprite }` reference sprite ids (`SLOTS`, `SLOT_NAMES`, `SCENE_SLOTS` in `items.js`). Level items 11–20 are pets, mounts and backgrounds (one per level). **Area items** (M8): exactly one per area (`area: "<world>/<area>"`, id `<world>-<name>`), unlocked with the area badge, slots differ within a world and are never `hair` (a world's items form a wearable set); always listed in the wardrobe, locked with „<Name> · Gebiet: <Titel>“; the area page shows „Belohnung: <Name>“, the badge dialog „Freigeschaltet: <Name>“ with the player wearing it. Item names are unique (test). Starter (level 1): 3 hair styles, 2 tops, 2 bottoms; unlockable at levels 2–10: 4 hats, 4 accessories, 3 tops, 1 bottom. Top and bottom cannot be empty. The editor shows each option as a „try-on“ preview of the current avatar.
- Wardrobe shows unlocked items plus only the rewards of the **next** level that unlocks something, labelled „???“ with 🔒 and the level (surprise); later levels stay hidden. Rule `visibleRewards(items, level)` in `progression.js`, exposed as `game.visibleItems`. Items unlock by `minLevel` **or** `achievement` (exactly one). Achievement items (`star-shirt` ← `perfect-10`, `laurel` ← `perfect-area`, `backpack` ← `worlds-all`) are always listed, locked with „Erfolg: <Titel>“. `game.equip` refuses locked items.

### Achievements and level-up (`achievements.js`, `RewardDialog`, M5)
- 12 achievements `{ id, category: milestone|perfect|explorer, title, description, stat, goal }` (`goal` number or `'all'`); categories with name and icon sprite (`CATEGORIES`), units for the progress text (`STAT_UNITS`). Derived from the save only; nothing time-, speed- or day-based. No currency, no shop, no XP for achievements.
- The store checks for new achievements in `finishLesson` (after XP and badges) and stores them `seen: false`. Level-up = `level > seenLevel`. Getter `pendingRewards` → `{ level|null, levelItems, hearts|null, achievements (with unlocked item) }` or null („+1 Herz“ line in the dialog); action `markRewardsSeen` sets `seenLevel` and every achievement seen.
- `RewardDialog.vue` (modal `<dialog>` like `BadgeDialog`): „Level n!“ with the new level items worn by the player's avatar, then the new achievements (icon, title, description, item). Shown on the lesson result screen; fallback in `App.vue` on every non-lesson route so nothing is lost. On the area map the badge dialog waits until no rewards are pending (order rewards → badge).
- Page „Mehr“ (`MoreView`), section „Lernwelten weitergeben“ (above „Spielstand“): QR code of `APP_URL` (`src/lib/share.js`) as sprite `app-qr` (37×37 incl. quiet zone, shown ×6) so children can scan it from each other's screens, and a „Link teilen“ button: `shareApp()` uses the Web Share API, falls back to copying the link, and reports `shared|copied|cancelled|failed` (status text below the button; on failure the URL is shown as text).
- Page „Erfolge“ (`AchievementsView`): „n/12 erreicht“, grouped by category; unearned = grey icon + lock + „noch nicht erreicht · 23/50 Lektionen“ (`PixelAchievement.vue`, `aria-label` with progress).

### Save game (`stores/game.js`)
- Shape (`SAVE_VERSION` 7): `{ version, profile, xp, completed{"world/area/lesson": {stars}}, badges{"world/area": {earnedAt (ISO), seen}}, achievements{id: {earnedAt, seen}}, seenLevel, avatar{skin, hairColor, equipped{hair, top, bottom, hat, accessory, pet, mount, background}} }`, Zod-validated on load/import.
- `migrateSave` runs on load and import: v1 → v2 keeps profile, XP and avatar and drops `completed` (content was rebuilt in M2c); v2 → v3 drops `streak` (streaks removed); v3 → v4 maps the SVG avatar (`migrateAvatar`: hex skin → skin key, `shirt-*` → `tee-*`, `cap`/`cap-red`/`wizard-hat`/`crown` → hats, `glasses` → accessory, unknown → defaults); v4 → v5 adds `badges` for every area already done, `seen: true` (no celebration for old progress); v5 → v6 adds `achievements` already reached (`seen: true`) and `seenLevel` = current level; v6 → v7 adds the empty slots `pet`, `mount`, `background` (area items of old badges are unlocked silently, derived from `badges`). Unknown achievement ids are dropped on every load/import. Getters `isAreaDone` (via `areaDoneIn(completed)`), `hasBadge`, `unseenBadge`, `badgeCount`; action `markBadgeSeen`.
- Persisted to `localStorage` key `lernwelten.save` on every change. Export downloads JSON; import replaces the state after validation. Reset asks for confirmation.

### Content tooling
- **Authoring:** Claude Code sessions write content via the project skills `/welt-gliedern` (world.json + area.json files), `/gebiet-gliedern` (outline.json of one area) and `/lektionen-erstellen` (lesson files of one area) in `.claude/skills/`; guide (German, for humans: workflow, ids, extending worlds) `docs/inhalte-erstellen.md`; analogies per world in `docs/content-guide.md`.
- **Outline** (`areas/<id>/outline.json`, schema `Outline`): `{ worldId, areaId, lessons: [{ id, title, topic, goals[] }] }`. Not loaded by the app (only checker, generator, review page). Optional; areas without one stay valid.
- **Outline ↔ area rules** (`checkOutline` in `src/content/checks.js`): `worldId`/`areaId` match; `area.lessons` is a subsequence of the outline lesson ids; no lesson file without outline entry; outline lesson ids unique. Listed lessons must have a file (`check-content.mjs`).
- **World ↔ area rules** (`check-content.mjs`): every area folder is listed in `world.areas` and vice versa; ids match folder names. `checkAreaGraph` (`checks.js`): `unlock.after` refs exist, no self reference, no cycles.
- `generate-lesson.mjs` (optional, needs API key): Claude (structured output against `Lesson`, `docs/content-guide.md` as instructions, world, area, area outline + this lesson's entry as context when present) → validated JSON (any learn card `image` is dropped: the generator cannot draw illustrations) → optionally appended to `area.lessons` (`--add`).
- `validate-content.mjs` / `lib/check-content.mjs`: learn card images (M6: `image.sprite` exists in the lesson's own world module, else „unknown“ / „belongs to world …“; sprite is 64×48; unused illustrations of a checked world are **warnings**, printed with ⚠, not errors; `checkContent(root, { illustrations })` takes a map for tests), schema, id/file consistency, lesson rules (`checkLesson`: unique step ids, starts with a learn card, ends with an exercise, ≥ 2 learn cards, ≥ 4 exercises, ≤ 4 exercises in a row, learn text ≤ 600 chars), answer indices, gap placeholders, outline and area rules. Takes the worlds root as parameter (fixtures in `test/fixtures/`). Also run by the tests.
- **Review page** `#/review[?world=<id>[&area=<id>]]` (`ReviewView.vue`): registered only when `import.meta.env.DEV`, so it and the outlines (`src/content/outlines.dev.js`) are absent from the production bundle. Shows worlds → areas → lessons ("fehlt noch" for outline lessons without file) → exercises with solution, explanation and `checkExercise` warnings; learn cards with their image, sprite id, alt text and a warning when the illustration is missing. The style guide (`#/styleguide`) lists all illustrations (×3) and a sample learn card with image.

### Pixel system (`src/pixel/`)
- **Palette** (`palette.js`): 32 own colours, one character key each (`.` = transparent); UI tokens (`ui`), allowed theme keys (`PRIMARY_KEYS` for white text, `ACCENT_KEYS` for dark text), `TEXT_PAIRS` checked for WCAG AA by a test. `css.js` exposes them as CSS variables (`--c-<key>`, `--ink`, `--paper`, …); `style.css` contains no colour values.
- **Sprites as text** (`schema.js`): `{ id, w, h, frames: string[][], fps? }`, schema `Sprite` checks rows, widths and palette chars. Helpers `sprite(id, ...frames)`, `recolor(sprite, swap, id)`. Modules: `sprites/icons.js` (8×8 UI icons: heart, star, lock, check, cross, flame, arrows, book, sparkle, share; 16×16 achievement icons `ach-milestone` flag, `ach-perfect` star, `ach-explorer` compass, each with a `-grey` recolour for unearned), `sprites/avatar.js` (32×32 figure layers), `sprites/gear.js` (M8 scene layers: pets 16×16, mounts 48×16, backgrounds 64×48), `sprites/badges.js` (32×32 badge frame with placeholder keys `V` primary, `Y` accent, `S` inner field), `sprites/area-icons.js` (16×16 badge symbols, one per area, matching the area's emoji), `sprites/qr.js` (`app-qr` + `QR_URL`, generated by `npm run qr -- <url>` (`scripts/make-qr.mjs`, default the upstream URL) with the dev dependency `qrcode`; `test/share.test.js` fails if the sprite no longer matches `QR_URL`). `APP_URL` (`lib/share.js`) is derived from the page address (`appUrl`: hash and file name stripped, `UPSTREAM_URL` outside a browser), so sharing works in forks, `biomes/<id>.js`. Registry `sprites/index.js` (`allSprites`, `getSprite`).
- **Illustrations** (M6, `pixel/illustrations.js`): 64×48 single-frame sprites (`ILLUSTRATION_W/H` in `pixel/schema.js`), one module per world `sprites/illustrations/<worldId>.js` exporting `illustrations` (ids `ill-<world>-<name>`), **not** in the eager registry. `loadIllustration(id)` finds the module by id prefix (longest world id wins, `illustrationWorld`) via lazy `import.meta.glob`, so art lands in per-world chunks; `loadAllIllustrations()` for the style guide. `demo.js` (`ill-demo-castle`, `ill-demo-tree`) is only globbed when `import.meta.env.DEV` (style guide, test fixture world `demo`) and absent from `dist/`. Node side: `scripts/lib/illustrations.mjs` (`illustrationsByWorld`).
- **Rasteriser** (`raster.js`): `pixels()` (pure) → cached canvas per sprite/frame/swap → data URL (`spriteUrl`) or `drawSprite(ctx, …)`. `PixelSprite.vue` shows an `<img>` at integer scale (`image-rendering: pixelated`), animates frames by `fps` unless reduced motion; decorative unless `alt` is given.
- **Badges** (`badge.js`, pure): `badgeSprite(theme, { earned, tier, icon })` fills the frame with the area theme's `primary`/`accent` and the biome background and puts the area symbol (`icon`, 16×16, unscaled) or else the biome landmark (halved by `downscale2`, majority per 2×2 block), clipped to the inner field, in the middle. `tier` (1-based position of the area in `world.areas`, max `MAX_TIER` = 6) draws white pips on the primary-coloured bottom band (rows 27–28), so areas of one world differ even without a symbol. Unearned = grey frame with pips, without symbol. `badgeOf(world, area)` (`content/index.js`) → `{ theme, tier, icon }`, passed with `v-bind` to `PixelBadge.vue` (lock overlay when unearned, `aria-label` „Abzeichen <Gebiet>[ – noch nicht verdient]“) and `BadgeDialog`.
- **Biomes** (`biomes/`): `{ id, name, background, pathEdge, tiles: { ground[≥3], path, water, decorations[≥4], landmark (32×32), node { open, done, locked } } }`, tiles 16×16. Ids in `BIOMES` (`content/schema.js`): `jungle` (temple), `roman` (temple with columns), `desert` (pyramid), `tech` (tower), `library` (building interiors: parquet, carpet path, rugs as water, shelves; landmark library portal; node sprites recoloured from `roman`/`desert`), `reiseland` (Central European countryside: meadows, wheat fields, country road with centre line on the arms only, river, trees, half-timbered houses, signposts; landmark big-city skyline). All biomes share one pattern (unique `background`, identical node shapes, red flag on done nodes; rules in `.claude/skills/pixel-art/SKILL.md` → „Consistency rules“, checked in `test/pixel.test.js`).
- **Fonts:** Jersey 10 (headings, brand, exercise prompts, feedback titles), Handjet (400/700, body text) and JetBrains Mono (code), self-hosted via `@fontsource/*` (latin subset incl. ä ö ü ß „“, precached). All three under the SIL Open Font License 1.1. Chosen by the owner (assumption 43).
- **UI style** (`style.css`): pixel frames via stepped `box-shadow` (corners left open), hard bottom edge on buttons, no `border-radius`/gradients/blur; body text 20 px (Handjet is narrow), nothing below 16 px; no dark mode. All animations stop under `prefers-reduced-motion`.
- **Style guide** `#/styleguide` (`StyleguideView.vue`, dev only like `#/review`): palette with keys, fonts, every sprite and frame ×4, random avatars (scene view), every item from level 11 and every area item, one world set per world, one sample map per biome, the badge of every area (+ unearned) with a button for the celebration dialog, every achievement icon (+ unearned) with a button for a sample level-up dialog, UI components.

### Deployment
- `.github/workflows/deploy.yml`: push to `main` (or manual run) → `npm ci`, `npm test`, `npm run validate`, `npm run build` → `actions/upload-pages-artifact` + `actions/deploy-pages`. Repository setting: Pages source "GitHub Actions". Forks: enable workflows in the Actions tab first; full steps for teachers in `docs/eigene-instanz.md` (German).

## Cross-cutting mechanisms
- **Schema-first:** every content shape lives in `schema.js`; the same schema drives generation, validation and runtime parsing.
- **Wiring tests:** `test/content.test.js` checks that every exercise type is rendered and graded, accepts `code`/`format`, that content is valid, that the review route is dev-only and that map titles match the lessons. `test/pixel.test.js` checks palette size and contrast, every sprite against the schema, every biome tileset against `BIOMES`, every world/area biome, items ↔ sprites and the starter set, the map generator (deterministic, connected ordered path, landmark at the end, no decoration on path/water; 1–40 lessons) and that the style guide is dev-only. `test/check-content.test.js` covers area, outline and lesson rules with fixtures (`test/fixtures/ok`: one world, two areas). `test/areas.test.js` covers area unlocking, theme override, save migration (incl. v4 → v5 badges), `newBadges` and badge earning in the store. `test/pixel.test.js` also checks that every area's badge is a valid 32×32 sprite, that every area has its own existing 16×16 `badgeIcon`, that every badge symbol fills the field (≥ 12 px), has ≤ 7 colours and an outline, that its main colour is unique in its world and differs from the accent and the biome background, that the badges of one world all differ and that tier pips are drawn (worlds have at most `MAX_TIER` areas). `test/illustrations.test.js` checks every illustration (schema, 64×48, one frame, id prefix = file name, unique), the loader, the dev-only demo glob and the `image` field; `test/check-content.test.js` covers the image rules. `test/achievements.test.js` covers `gameStats`, achievement progress, item unlocks, pending rewards, the v5 → v6 migration and dropping unknown ids; `test/content.test.js` checks achievement definitions, icons, the item unlock field and that `RewardDialog` is wired into `LessonView` and `App.vue`. It also checks the bottom navigation (unique paths, labels, icons and views of `NAV_ITEMS`, the active rule, the return to the last world/area page, wiring in `App.vue`/`main.js` and the `/profile` redirect).
- **PWA/offline:** `vite-plugin-pwa` precaches all built assets including lesson chunks and fonts (`woff2`); `registerType: autoUpdate`. Hash routing, relative `base` → deployable to any static host.
- **Theming:** world theme (with area overrides on area and lesson pages) sets `--primary`, `--accent` and `--bg` (biome background) via `themeStyle`; colours only from the palette; one fixed look (no dark mode).

## Directory structure
```
src/
  content/schema.js      Zod schemas (content)
  content/index.js       worlds, areas, areaTheme + lazy lesson loader
  content/checks.js      pure content checks (exercise, lesson, outline, area graph)
  content/outlines.dev.js  outlines for the dev review page
  content/items.js       avatar items (sprite ids), skin tones, hair colours
  pixel/                 palette, sprite schema, raster, avatar composer, theme, illustrations loader, sprites/ (incl. illustrations/<world>.js), biomes/
  map/                   generate.js (pure map generator), render.js (canvas drawing)
  content/worlds/<w>/    world.json, areas/<a>/{area.json, outline.json, lessons/*.json}
  lib/progression.js     game rules (pure)
  lib/grade.js           answer checking (pure)
  stores/game.js         save game
  nav.js                 bottom navigation entries (routes + BottomNav)
  components/            LearnCard, BadgeDialog, RewardDialog, BottomNav, exercises/ExerciseView, pixel/ (PixelSprite, PixelAvatar, PixelBadge, MapCanvas, MapPreview, AreaMap)
  views/                 Home, World, Area, Lesson, Me, Badges, Achievements, More, Review + Styleguide (dev only)
scripts/                 generate-lesson, validate-content, lib/check-content, lib/illustrations
test/                    vitest (+ fixtures/)
.claude/skills/          authoring skills
.github/workflows/       GitHub Pages deployment
docs/                    architecture, assumptions, content-guide, inhalte-erstellen, screenshots/ (README images)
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

### M2c
- Two levels above lessons: world = subject area, area = learning path (assumption 27). Units removed; an area is a flat lesson list.
- Unlocking moved from worlds to areas; worlds are always open (assumption 28). Rule is pure (`isAreaUnlocked` in `progression.js`).
- Theme per world with optional field-wise area override; age recommendation per area.
- Old content deleted and rebuilt via skills; save v1 → v2 keeps the profile but drops lesson progress (assumption 29).
- Three skills: `/welt-gliedern` (world + areas), `/gebiet-gliedern` (outline per area), `/lektionen-erstellen` (lessons per area).

### M3
- Art as text sprites with one own palette (assumption 22): sessions draw art like content, everything is reviewable in diffs and the style guide; one rasteriser for UI (`<img>`) and maps (canvas).
- Area maps are generated deterministically from the lesson count and the biome (assumption 24) instead of drawn per area; node buttons are DOM elements over the canvas for accessibility.
- Dark mode removed (assumption 23); theme colours are palette keys, the page background comes from the biome (assumption 35).
- Avatar rebuilt as 32×32 layers with palette swaps; save v3 → v4 maps the old SVG avatar (assumption 34).
- Lesson titles via a tiny Vite plugin so lessons stay code-split (assumption 40).

### M3b
- Reward for a completed area: a badge + one-time celebration, no XP, items or currency (`plans/M3b-area-badges.md`). Badges are stored (save v5) so adding lessons later never takes one away; unlock rules still use `isAreaDone`.
- Badge art is composed from one frame sprite, the area theme colours and the biome landmark instead of one drawing per area (assumption 44).

### M5
- No currency, shop or in-game economy (assumption 48, supersedes 14); M4 practice dropped (assumption 47).
- Achievements are computed from the existing save (no new tracking), stored once earned (save v6) and celebrated together with the level-up in one dialog (`plans/M5-achievements.md`).

### M6
- Media = pixel illustrations on learn cards only; **no audio** of any kind (assumption 52): the app is used on the go in noisy places. No images on exercises or as answer options.
- Illustrations are 64×48 text sprites per world, lazy-loaded so the main bundle carries no art; existing lessons were not retrofitted (`plans/M6-illustrations.md`).

### M10
- Teachers should run their own copy without programming: a fork plus `src/instance.json` that **hides** worlds instead of deleting them (keeps „Sync fork“ conflict-free), the setup skill `/instanz-einrichten` and a German click guide; the world `lehrwerkstatt` teaches the concepts (`plans/M10-lehrwerkstatt.md`).

### M8
- Level 10 came after ~20 % of the content; XP and level formulas stay unchanged (owner decision). New rewards instead: hearts grow with the level (3 → 4 at level 5 → 5 at level 10; beginners should start with easy worlds), pets, mounts and backgrounds as level items 11–20, and one area item per area so every world gives a full set (`plans/M8-hearts-and-gear.md`).
- Avatar scene 64×48 (same as illustrations), chosen by the owner from mock-ups of 48×48, 64×48 and 32×32 (`plans/M8-scene-sizes.png`). Save v7.
- `/welt-gliedern` proposes the area items of new areas and draws them only after the owner's approval.

### M7
- The profile page had grown too long; it is split into four pages reached by an app-wide bottom navigation (pattern from the owner's „kleinprojekte“), one route each so the back button and links work. No save change (`plans/M7-navigation.md`).
