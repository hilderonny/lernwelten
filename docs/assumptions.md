# Assumptions

Numbered, append-only. Each row states what was assumed and why. Reference by number in plans and commits.

| # | Assumption | Reason / consequence |
|---|---|---|
| 1 | Hearts exist only inside a lesson (5 per run); at 0 the lesson restarts immediately. | Tension without artificial scarcity; no waiting, no purchases. |
| 2 | 5 correct answers in a row restore one heart. | Rewards focus; recovery through learning. |
| 3 | Wrong answers are repeated at the end of the same lesson. | Immediate correction of mistakes. |
| 4 | A streak tolerates one missed day; it is never used to pressure the player (no warnings or notifications). | Habit support without stress. |
| 5 | Replaying a lesson grants XP again; stars keep the best result. | Practice is never punished. |
| 6 | Age range on worlds/lessons is a recommendation only; the profile age is optional. | Owner decision: everyone may play everything. |
| 7 | Lessons unlock sequentially across the whole world, not per unit. | Simple, clear path. |
| 8 | Only one profile per device. | Owner decision. |
| 9 | UI uses informal "du". | Target groups include children; tone of a game. |
| 10 | AI content is generated at build time and reviewed by a human before commit. | Quality and safety; no key in the app. |
| 11 | Avatar items are unlocked by level only (no currency for now). | No shop mechanics; a currency would be a separate decision. |
| 12 | Visual style is **pixel art** (UI, avatar, items, world maps). Introduced in M3; until then new UI uses design tokens only. | Owner decision. |
| 13 | Start worlds: Python, Latin, History, AI basics, recommended age 12 (range 11–14). | Owner decision. |
| 14 | There will be an in-game currency, earned only by learning, spent only on cosmetics. It must not be farmable by replaying the easiest content (diminishing returns). Rules are fixed in M5. | Owner decision; supersedes the "level only" part of #11 from M5 on. |
| 15 | Hosting on GitHub Pages via GitHub Actions. | Owner decision. |
| 16 | XP is awarded only for the first successful completion of a lesson; replays earn no XP. Supersedes #5 (stars still keep the best result). | Owner decision: levels must not be farmable. |
| 17 | Content is authored by Claude Code sessions via project skills (`/welt-gliedern`, `/lektionen-erstellen`) instead of API scripts; the API generator stays optional. Owner reviews the outline first, then lessons. | Owner decision: no API key or extra cost; sessions can validate and fix their own output. |
| 18 | `checkExercise`/`checkOutline` live in `src/content/checks.js` (pure, no Node APIs) so the dev review page can show the same warnings as the validator; `scripts/lib/check-content.mjs` re-exports `checkExercise`. | Plan M2 needs checker warnings in the browser. |
| 19 | `format: "code"` also renders the `truefalse` statement and the `input` field in monospace (plan lists options, gap, order, match). | Consistent look when the whole exercise is about code. |
| 20 | Checker fixtures: one consistent fixture world under `test/fixtures/ok/`; the failing cases are copies of it mutated in a temp dir by the test. | Less duplicated fixture JSON; each case changes exactly one thing. |
| 21 | A lesson file may exist without being listed in `world.json` (e.g. mid-authoring); the review page marks it "nicht in world.json eingetragen". Listed lessons must have a file. | Plan only requires listed ⇒ file, not file ⇒ listed. |
| 22 | Pixel art is stored as text sprites (character grid + fixed own palette) and written by sessions; no external art assets. | Owner decision (M3): consistent look, sessions can create art like content. |
| 23 | No dark mode from M3 on; the game has one fixed look. | Owner decision: games usually have their own fixed style. |
| 24 | World maps are generated deterministically from a biome tileset and the outline, not drawn by hand. | Owner decision: scales to many worlds. |
| 25 | Learn cards are passed once and cannot be reopened during the lesson; the explanation after each answer serves as reminder. Re-reading means replaying the lesson. | Keeps the player simple; revisit in M4 (practice). |
| 26 | A learn card's progress counts like an exercise in the progress bar; XP is still based on exercises only. | Progress should move while reading, XP must not be farmable by reading. |
| 27 | A world is a subject area and contains areas (learning paths, e.g. Einsteiger → Fortgeschritten); an area is a flat lesson list without units. | Owner decision (M2c): related paths stay together, home stays clear. |
| 28 | Worlds are always open; only areas can be locked (`minLevel`, `after` other areas, also across worlds). | Prerequisites belong to learning paths, not to whole subjects. |
| 29 | All content before M2c was deleted; old saves keep profile, XP, streak and avatar but lose lesson progress. | Owner decision: worlds are rebuilt from scratch, no mapping of old lessons. |
| 30 | World `ki` targets ages 16–19 with Gymnasium background (supersedes the age of #13 for this world); four consecutive areas of 7 lessons each (6 + review). | Owner decision. |
| 31 | World `tierschutz` (animal welfare) targets ages 10–16 in three consecutive areas matching the owner's three questions (what it is / what you can do / a task for society), with rising age ranges. | Owner decision (questions and age span); split of ages per area assumed. |
| 32 | Streaks are removed (supersedes #4): no daily counter in the UI or save game; v2 saves lose `streak` on migration. | Owner decision: no pressure to play daily. |
| 33 | The wardrobe shows only the rewards of the next level that unlocks something, as „???“ with the level; rewards of later levels are hidden. | Owner decision: suspense without overview of all future rewards. |
| 34 | The pixel avatar migration is `SAVE_VERSION` 3 → 4 (plan M3 said 2 → 3, but v3 was already used for removing streaks). Unknown old item ids or skin colours fall back to the default avatar parts. | Old saves keep loading; version numbers stay monotonic. |
| 35 | `theme.background` is removed; the page background comes from the biome (`biome.background`). `theme.primary`/`accent` are palette keys from fixed lists (`PRIMARY_KEYS` with white text, `ACCENT_KEYS` with dark text). | One fixed palette, contrast guaranteed by tests instead of per-world hex values. |
| 36 | Biome assignment of the start worlds: `python`, `tierschutz` → jungle; `latein` → roman; `rom` → desert; `html`, `ki` → tech. | Plan lists the four biomes for Python, Latin, History, AI. |
| 37 | Walking on the map takes ~250 ms per tile but at most ~3 s in total (longer walks speed up). | Replaying an early lesson from the end of a 40-lesson path must not take 20 s. |
| 38 | The avatar stands just above the current node (first open lesson, or the last lesson when all are done), so the node stays visible; on a locked area no avatar is shown. After a lesson (`?done=`) the avatar starts on the finished node and walks to the newly revealed one. | Plan: avatar "stands on the current node"; covering the node would hide its status. |
| 39 | Top and bottom are required avatar slots (no „Nichts“); hair, hat and accessory may be empty. Skin tones and hair colours are swaps, the plan's starter tops/bottoms are `tee-blue`, `tee-yellow`, `pants-blue`, `skirt-red`. Extra unlockables: `explorer-hat`, `shorts-brown`, `medal`. | Avoids an underdressed avatar; more rewards for later levels. |
| 40 | Lesson titles for the map come from a small Vite plugin (`lesson.json?title` → `export const title`) instead of `import.meta.glob(..., { import: 'title' })`, because the plain variant pulled every lesson into the main bundle. | Plan required verifying that only titles are bundled. |
| 41 | Stars per lesson are a game rule in `progression.js` (`lessonStars`), used by the store and the result screen. | Components must not compute game rules (CLAUDE.md). |
| 42 | World icons stay emoji in M3 (content field); all UI icons are pixel sprites. | Plan does not cover world icons; replacing them needs a sprite per world. |
| 43 | Fonts: Jersey 10 for headings, Handjet for body text, JetBrains Mono for code (supersedes Pixelify Sans / VT323 of plan M3). Body text 20 px because Handjet is narrow. | Owner decision after a side-by-side comparison. |
| 44 | Area badges are composed (frame + theme colours + scaled biome landmark), not drawn per area; with four biomes, badges of one world differ mainly by an area's theme override and its title. | Plan M3b: no per-area art; world icons are still emoji (42). |
| 45 | The profile lists badges only for areas with lessons (plus earned ones); the world view shows the earned badge at 1× inside a tag, not 2× as in the plan, so the card stays compact at 360 px. | Areas without lessons cannot be completed; a 64 px badge in the tag row broke the card layout. |
| 46 | The celebration appears the next time the area map opens with an unseen badge (normally right after „Zurück zur Karte“), also if the player left the lesson screen another way. | Ensures the celebration is never lost; still shown only once. |
| 47 | No practice mode (M4 dropped): no mistake pool, no spaced repetition, no practice rounds. Wrong answers are only re-asked at the end of the same lesson; assumption 25 stays as is. | Owner decision: the in-lesson re-queue is enough. |
| 48 | No currency, shop or in-game economy (supersedes 14); items unlock by level or by an achievement (extends 11). The unused `coin` icon was removed. | Owner decision (M5). |
| 49 | Achievement items are always visible in the wardrobe (locked with the achievement title), unlike level items which stay a surprise until the next level. Equipping a locked item is refused by the store. | Plan M5: achievements are visible from the start; hiding their items would be inconsistent. |
| 50 | Pending rewards are shown on the lesson result screen right away (over the result); the fallback in `App.vue` covers every other route except the lesson. | Plan M5 "when shown"; keeps the result visible behind the modal. |
| 51 | Area badges carry an own 16×16 symbol per area (`badgeIcon`, modelled on the area's emoji) and one pip per tier (position in the world); supersedes the "badges of one world differ mainly by title" part of 44. Areas without `badgeIcon` fall back to the biome landmark; a world may have at most 6 areas (pip limit, tested). | Owner feedback: badges of one world all looked the same. |
| 52 | No audio (no speech synthesis, listening exercises or read-aloud); M6 media = pixel illustrations on learn cards only. | Owner decision (M6): the app is used on the go in noisy places. |
| 53 | Unused illustrations are validator warnings, not errors; the demo module is never warned about outside the fixture world `demo`. | Art may be drawn before the lesson that uses it; warnings keep it visible without blocking. |
| 54 | `ILLUSTRATION_W/H` live in `src/pixel/schema.js` (not in `illustrations.js`), because the loader uses `import.meta.glob` and cannot be imported by Node scripts. | Plan M6 step 3 left the place open. |
| 55 | Biome `library` (building interiors) reuses the node sprites via `recolor` (open/locked from `roman`, done from `desert` with a violet stone and the shared red flag); its "water" is a blue rug; page background `4` (light lilac), because `s` is taken by `desert`. | Nodes look the same in every biome; an interior has no ponds. |
| 56 | `test/content.test.js` picks the first area with lessons for the map-title check, because a new world (`deutsch`) starts without lessons. | The test used `worlds[0]`, which is now the empty world. |
| 57 | Area `deutsch/chat` uses only slang meanings confirmed by sources in 2026 (Langenscheidt Jugendwort lists 2021–2026, press, Wikipedia netjargon list); the owner's example „jdk“ could not be confirmed and is not taught; vulgar or sexual terms are left out. | Slang changes fast and must not be guessed; content is for ages 10–14. |
| 58 | The QR code is generated once at development time (`scripts/make-qr.mjs`, error correction M) and shipped as a text sprite; no QR library in the app. `APP_URL` is hard-coded (GitHub Pages URL with trailing slash), not derived from `location`, so a code shown from a dev or preview server still points to the real app. | Fits the pixel look, works offline, no runtime dependency. |
| 59 | Hearts per lesson grow with the level: 3, 4 from level 5, 5 from level 10 (owner decision M8, extends 1: still lesson-local, refilled by learning). The level when a lesson starts counts. | Beginners should start with easy worlds; more hearts are a reward for progress that never limits play. |
| 60 | Kasimir (area item of `deutsch/satzbau`) is an owl, as in `docs/content-guide.md` (deutsch story). | Plan M8 said „check the lesson texts; cat if unclear“; the content guide names him. |
| 61 | The avatar stage on „Ich“ shows the scene at ×3, not ×4 as planned. | 64×48 ×4 = 256 px does not fit the card at 360 px width; integer scale only. |
| 62 | Area items and the new level items were drawn by script-generated text sprites (shapes into a grid) and reviewed on a contact sheet; only the resulting text sprites are committed. | Same practice as illustrations (pixel-art skill); 41 sprites at once. |
| 63 | Hidden worlds (M10, `src/instance.json`): area items of hidden worlds that are already unlocked stay visible and wearable; only locked ones are left out. Badges already earned in a hidden world still count for `areas`. | Never take rewards away; a teacher may hide a world after testing it. |
| 64 | The fork guide `docs/eigene-instanz.md` was checked against GitHub's docs and the Claude Code on the web docs on 17.12.2026; plan eligibility for Claude Code is only described as „kostenpflichtiger Claude-Tarif“. | The docs do not list tiers clearly; the guide must not promise a specific plan. |
