# M8: Level hearts, new gear slots and area items

> How to run: fresh session, "Setze `plans/M8-hearts-and-gear.md` um". Decisions in section 1 are final.

Why: level 10 (4,500 XP) is reached after ~46–58 lessons (~5–7 areas, ~1–1.5 worlds), but all content gives ~20,000–25,000 XP (level 20–22). After level 10 nothing new unlocks. M8 adds rewards for the rest of the content without changing the XP or level formulas.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `plans/M5-achievements.md` (reward pattern), `.claude/skills/pixel-art/SKILL.md`, `.claude/skills/welt-gliedern/SKILL.md`.
2. Affected files: `src/lib/progression.js`, `src/content/items.js`, `src/pixel/avatar.js`, `src/pixel/sprites/avatar.js` (+ new sprite modules if it grows too large), `src/components/pixel/PixelAvatar.vue`, `src/components/pixel/AreaMap.vue`, `src/components/RewardDialog.vue`, `src/components/BadgeDialog.vue`, `src/views/LessonView.vue`, `src/views/MeView.vue`, `src/views/AreaView.vue`, `src/views/StyleguideView.vue`, `src/App.vue`, `src/stores/game.js`, `test/`, `.claude/skills/welt-gliedern/SKILL.md`, `.claude/skills/pixel-art/SKILL.md`, `docs/inhalte-erstellen.md`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| XP / levels | **Unchanged**: `lessonXp`, `xpForLevel`, `levelFromXp` stay as they are. |
| Hearts | Max hearts per lesson depend on the level: **3** from level 1, **4** from level 5, **5** from level 10, never more. Rule in `progression.js`: `HEART_LEVELS = [5, 10]`, `BASE_HEARTS = 3`, `maxHearts(level)`, `levelUpHearts(from, to)` → new max or `null`. `MAX_HEARTS` (5) stays as the absolute cap. Hearts stay lesson-local and refill by learning (`HEART_REGEN_RUN` unchanged, up to `maxHearts(level)`). The level when the lesson starts counts (the level only changes in `finishLesson`). Owner decision: beginners should start with easy worlds. |
| Heart reward | Part of the level-up: `pendingRewards` gets `hearts` (new max or `null`); `RewardDialog` shows „+1 Herz: Du hast jetzt 4 Herzen pro Lektion.“ (heart sprite + text). „Ich“ shows „Herzen pro Lektion: 3 · nächstes Herz ab Level 5“ (after level 10: „5 (Maximum)“). Not a surprise. |
| New slots | Three new optional slots, after the existing ones: `pet` („Begleiter“), `mount` („Fahrzeug“), `background` („Hintergrund“). `SLOTS` and `OPTIONAL_SLOTS` get them. Only one item per slot can be worn (as before). |
| Scene (canvas) | **Option B, 64×48** (same size as learn card illustrations). *Owner confirmation pending after the screenshot review; if the owner picks another option, update this row and the sizes below before starting.* Layer order: background → mount → figure (body, bottom, top, hair, hat, accessory) → pet. Anchors: figure (32×32) at x 16; without a mount its feet stand on y 44 (figure y 14), with a mount the figure is lifted by `MOUNT_LIFT = 6` px (figure y 8). Mount 48×16 at x 8, bottom row on y 47. Pet 16×16 at x 46, bottom row on y 47. Background 64×48 at 0,0, floor from y 40 down. Only the figure bobs (as now). |
| Sprite sizes | pet 16×16, mount 48×16, background 64×48 (1 frame each, palette keys only, pet and mount with dark outline, background without outline like map tiles). Mounts are vehicles or magical objects the figure **stands on** (skateboard, carpet, chariot …), no ridden animals (the figure has no sitting pose; fits the animal welfare world). |
| Where what is shown | `PixelAvatar` gets prop `view`: `'figure'` (32×32, as today), `'companions'` (64×48 without background), `'scene'` (64×48 with background). Top bar: `figure`. Map: `companions`, anchored so the figure stands where it stands today. „Ich“ stage: `scene` ×4. Wardrobe tiles: slots hair/top/bottom/hat/accessory `figure` ×2 (as today), slots pet/mount/background `scene` ×2. Reward and badge dialog: the view of the item's slot. Helper `previewView(slot)` in `items.js`. |
| Level items 11–20 | One new item per level in the new slots (table in section 2). Levels 11–20 because all current content reaches level 20–22; more come with more content (later milestone). Same surprise rule as before (`visibleRewards`: only the next level shows „???“). |
| Area items | New unlock kind: item field `area: "<world>/<area>"`. An item has **exactly one** of `minLevel`, `achievement`, `area`. Unlocked when the area badge exists (`badges[ref]`), so it is never taken away and nothing new is stored. `isItemUnlocked(item, { level, achievements, badges })`. |
| One item per area | **Every** area has exactly one area item, side areas (e.g. `deutsch/chat`) included. Within one world all area items use **different slots**, so the whole world set can be worn at once (max 6 areas per world ≤ 7 non-hair slots). Area items never use the `hair` slot. Table in section 2. |
| Area item visibility | Not a surprise: always listed in the wardrobe, locked with lock icon and „Gebiet: <Gebietstitel>“ (`aria-label` „Gesperrt – Gebiet „…““). Area page (`AreaView`) shows below the area title „Belohnung: <Itemname>“ (with a lock icon until earned). |
| Area item celebration | `BadgeDialog` additionally shows „Freigeschaltet: <Itemname>“ with the player wearing it. No new dialog. |
| Duplicates | No item may repeat an existing name; similar ideas differ by colour and name (e.g. existing violet „Zauberhut“ vs. new dark blue „Sternenhut“, existing „Toga“ vs. new „Tunika“). Test: item names unique. |
| Save version | `SAVE_VERSION` 6 → 7: `avatar.equipped` gets `pet`, `mount`, `background` (`null`). Migration 6 → 7 adds them. Old badges unlock their area items silently (no celebration, badges are `seen`). |
| Skills | `/welt-gliedern` proposes one area item per new area (name, slot, short idea) and asks the owner **before** drawing; after approval it draws the sprites via `/pixel-art` and adds the items. `/pixel-art` gets the new sizes, anchors and consistency rules. |
| Item ids | Permanent (stored in saves). New ids are short kebab-case English, area items prefixed with the world id (e.g. `deutsch-cloak`). |

## 2. Target state

### Hearts
| Level | Hearts per lesson |
|---|---|
| 1–4 | 3 |
| 5–9 | 4 |
| 10+ | 5 |

`LessonView` starts with `maxHearts(game.level)` and shows that many heart slots (`aria-label` „2 von 3 Herzen“).

### Items (`items.js`)
`{ id, slot, name, sprite, minLevel? | achievement? | area? }`; `slot` ∈ `hair, top, bottom, hat, accessory, pet, mount, background`.

**Level items 11–20** (sprite ids `avatar-<slot>-<name>`, e.g. `avatar-pet-dog`):
| Level | id | slot | name | idea |
|---|---|---|---|---|
| 11 | `bg-night-sky` | background | Sternenhimmel | dark blue sky, stars, hill silhouette |
| 12 | `dog` | pet | Hund | small brown dog |
| 13 | `skateboard` | mount | Skateboard | red board, two wheels |
| 14 | `bg-beach` | background | Strand | sea, sand, palm |
| 15 | `parrot` | pet | Papagei | green-red parrot on the ground |
| 16 | `cloud` | mount | Wolke | white cloud with light shade |
| 17 | `bg-mountain` | background | Berggipfel | snowy peaks, blue sky |
| 18 | `baby-dragon` | pet | Babydrache | small green dragon |
| 19 | `scooter` | mount | Tretroller | blue scooter |
| 20 | `bg-space` | background | Weltall | black space, planets, comet |

**Area items** (one per area, slots differ within a world):
| Area | id | slot | name | idea |
|---|---|---|---|---|
| `deutsch/wortarten` | `deutsch-library` | background | Verhexte Bibliothek | shelves with colourful books, violet wall |
| `deutsch/verben` | `deutsch-pocket-watch` | accessory | Zeitenuhr | golden pocket watch on a chain |
| `deutsch/faelle` | `deutsch-star-hat` | hat | Sternenhut | dark blue wizard hat with yellow stars |
| `deutsch/satzbau` | `deutsch-kasimir` | pet | Kasimir | the wizard's companion from the lessons (check the lesson texts for the animal; cat if unclear) |
| `deutsch/satzzeichen` | `deutsch-cloak` | top | Zauberumhang | violet cloak with golden hem |
| `deutsch/chat` | `deutsch-flying-book` | mount | Fliegendes Buch | big open book, the figure stands on it |
| `html/first-page` | `html-hard-hat` | hat | Bauhelm | yellow hard hat |
| `html/links-images` | `html-mouse` | pet | Computermaus | computer mouse with cable tail and eyes |
| `html/css-style` | `html-smock` | top | Malerkittel | white smock with paint blobs |
| `html/site-plan` | `html-blueprint` | background | Bauplan | blue blueprint with white lines |
| `ki/how-ai-learns` | `ki-robodog` | pet | Robo-Hund | grey robot dog |
| `ki/language-models` | `ki-visor` | accessory | Datenbrille | cyan visor (differs from „Brille“) |
| `ki/working-with-ai` | `ki-hoverboard` | mount | Hoverboard | board with glowing underside |
| `ki/ai-society` | `ki-data-city` | background | Datenstadt | city skyline with network lines |
| `latein/salve` | `latein-tunic` | top | Tunika | red tunic with belt (differs from white „Toga“) |
| `latein/forum` | `latein-wax-tablet` | accessory | Wachstafel | wax tablet with stylus |
| `latein/thermae` | `latein-baths` | background | Thermen | pool, columns, steam |
| `latein/fabulae` | `latein-winged-helmet` | hat | Flügelhelm | silver helmet with wings |
| `rom/origins` | `rom-wolf-cub` | pet | Wölfchen | grey wolf cub |
| `rom/daily-life` | `rom-sandals` | bottom | Sandalen | short tunic hem and laced sandals |
| `rom/republic` | `rom-scroll` | accessory | Schriftrolle | scroll in hand |
| `rom/empire` | `rom-legion-helmet` | hat | Legionärshelm | helmet with red crest |
| `rom/legacy` | `rom-colosseum` | background | Kolosseum | arches under a sky |
| `rom/inscriptions` | `rom-chariot` | mount | Streitwagen | two-wheeled chariot without horses |
| `python/basics` | `python-rocket-board` | mount | Raketenbrett | board with a small rocket flame |
| `python/data-structures` | `python-keyring` | accessory | Schlüsselbund | key ring (dictionary keys) |
| `python/functions` | `python-lab-coat` | top | Laborkittel | white lab coat with green collar |
| `python/algorithms` | `python-snake` | pet | Python | friendly green snake |
| `tierschutz/basics` | `tierschutz-paw-shirt` | top | Pfotenshirt | orange shirt with paw print |
| `tierschutz/everyday` | `tierschutz-hedgehog` | pet | Igel | hedgehog |
| `tierschutz/society` | `tierschutz-meadow` | background | Naturschutzgebiet | meadow, pond, birds |

### Save (v7)
`avatar.equipped = { hair, top, bottom, hat, accessory, pet, mount, background }`, new slots nullable. Everything else as v6.

### Player flow
- Level-up to 5 or 10 → reward dialog shows „+1 Herz“ next to the level items.
- Finishing an area → badge dialog shows the badge and „Freigeschaltet: <Item>“ worn by the avatar.
- „Ich“: stage shows the full scene; wardrobe has the sections „Begleiter“, „Fahrzeug“, „Hintergrund“ (each with „Nichts“); area items are listed locked with „Gebiet: …“.
- Map: the avatar walks with mount and pet, without background.

## 3. Steps
1. `progression.js` (tests first): `BASE_HEARTS`, `HEART_LEVELS`, `maxHearts`, `levelUpHearts`; `isItemUnlocked` with `badges`; `visibleRewards` unchanged (only `minLevel` items).
2. `items.js`: new slots, `previewView(slot)`, `area` field, level items 11–20, area items; slot names for the editor move here (`SLOT_NAMES`) so dialogs can use them.
3. Sprites via `/pixel-art` (follow its rules; first extend the skill as in step 9 so the new sizes are documented): 10 level items + 31 area items. Put pets, mounts and backgrounds in a new module `src/pixel/sprites/gear.js` (eager registry, they are small enough) and new figure items in `avatar.js`.
4. `pixel/avatar.js`: `composeAvatar` stays (figure); new `composeScene(avatar, { background })` → 64×48 sprite with 2 frames using the anchors from section 1; constants `SCENE_W`, `SCENE_H`, `MOUNT_LIFT` exported. `PixelAvatar` prop `view`.
5. Store: save v7 + migration; `equip` accepts the new slots; `isItemUnlocked` passes `badges`; `visibleItems` adds area items (locked with area title); `pendingRewards.hearts`; getter `maxHearts`.
6. `LessonView`: hearts from `game.maxHearts`. `RewardDialog`: hearts line and `previewView`. `BadgeDialog`: area item. `AreaView`: „Belohnung: …“. `MeView`: hearts line, new slots, scene stage, tile views. `AreaMap`: `companions` view with unchanged figure position. `App.vue` top bar: `figure`.
7. Style guide: all new items (figure ×3, pets/mounts/backgrounds in a sample scene ×3), one full world set per world worn together, the reward dialog sample with a heart.
8. Hearts text for children in `README.md` and the in-app wording checked at 360 px.
9. Skills:
   - `pixel-art/SKILL.md`: sizes table rows „Pet“, „Mount“, „Background“ (sizes, anchors, `MOUNT_LIFT`, layer order); new section in „Consistency rules“: pets stand on the bottom row and face left, mounts are flat enough for a standing figure (their top surface is scene row 39 = sprite row 7, directly below the lifted feet on row 38) and contain no animals, backgrounds keep the floor from row 40 and leave the figure readable (darker or calmer colours behind the figure area x 16–47); compare with existing items, no repeated names.
   - `welt-gliedern/SKILL.md`: in „Clarify“ and „Present“ add the area item: for every new area propose name, slot and idea (respecting: one per area, slots differ within the world, no hair, no existing name), **wait for the owner's approval**, then draw it via `/pixel-art`, add it to `items.js` with `area: "<world>/<area>"` and show it in the style guide. Commit with the world.
   - `docs/inhalte-erstellen.md`: same in German for humans.

## 4. Tests
- `progression`: `maxHearts` at 1, 4, 5, 9, 10, 30; `levelUpHearts` (4→5, 3→12 = 5, 5→9 = null); `isItemUnlocked` for all three kinds.
- `items`: every item has exactly one of `minLevel`/`achievement`/`area`; ids and names unique; every `area` ref exists in the content; **every area in the content has exactly one area item** (fails for a new area without item, like the badge symbol test); area items of one world have different slots and none is `hair`; every item sprite exists with the size of its slot (figure 32×32, pet 16×16, mount 48×16, background 64×48).
- `avatar`: `composeScene` size 64×48, layer order (pet over figure, figure over mount), lift with mount, no background in `companions`.
- Store: migration v6 → v7 (new slots `null`, old badges unlock area items, no pending rewards), `equip` refuses a locked area item and accepts it after the badge, `pendingRewards.hearts` at level 5.
- Wiring: `LessonView` uses `maxHearts`, `BadgeDialog` shows area items.

## 5. Docs
- `docs/architecture.md`: progress (M8 ✔), modules Progression (hearts), Profile and avatar (slots, scene, area items), Save v7, Pixel system (scene sizes), decisions M8.
- `docs/assumptions.md`: entries for every assumption made (e.g. Kasimir's animal).
- `CLAUDE.md`: status (M8), Fairness rules (hearts depend on level: 3/4/5), Avatar convention (scene 64×48, new slots, area items, one per area), skills line.
- `README.md`: „Spielregeln“ (Herzen je Level, Ausrüstung, Gebiets-Items), structure.
- `docs/inhalte-erstellen.md` (step 9).

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at phone width (360 and 390 px): lesson with 3 hearts, reward dialog with heart, badge dialog with area item, „Ich“ with scene and new slots, map with mount and pet, top bar
- [ ] An old v6 save loads, keeps its avatar and has the area items of its badges unlocked
- [ ] Docs, skills and README updated in the same commit

## 7. Do not build
Changes to XP/level formulas, more than 5 hearts, hearts carried between lessons, buying or trading items, item sets with bonus effects, animations for pets/mounts/backgrounds, ridden animals, level items above 20, achievements for collecting sets.
