---
name: pixel-art
description: Create or change Lernwelten pixel art – text sprites for avatar items (figure layers, pets, mounts, backgrounds), icons, map decorations, landmarks, learn card illustrations or a whole new biome tileset. Use whenever new sprites are needed (new item, new biome for a world, new UI icon, picture for a learn card). Argument: what to draw, e.g. "item pirate-hat", "biome ocean" or "illustration rom domus".
---

# Pixel art

All game art is **text**: rows of characters, one character = one palette colour, `.` = transparent. No image files, no external assets.

## 1. Read first
- `src/pixel/palette.js` (32 colours with single-char keys; UI tokens; `PRIMARY_KEYS`/`ACCENT_KEYS`).
- `src/pixel/schema.js` (`Sprite`, `sprite()`, `recolor()`), one existing module of the same kind (`src/pixel/sprites/icons.js`, `src/pixel/sprites/avatar.js`, `src/pixel/sprites/gear.js`, `src/pixel/biomes/jungle.js`).
- For avatar items: `src/content/items.js` (slots, unlock kinds) and `src/pixel/avatar.js` (scene anchors `FIGURE_X`, `FIGURE_Y`, `MOUNT_LIFT`, `MOUNT_X`, `PET_X`).
- `docs/architecture.md` → "Pixel system".

## 2. Format
```js
export const flag = sprite('flag-red', `
  0RR.
  0RRR
  0RR.
  0...
`)               // more frames = more template strings; set `flag.fps = 4` to animate
```
- Ids: lowercase kebab-case, globally unique, prefixed by kind (`avatar-hat-…`, `<biome>-…`).
- Every frame has exactly `h` rows of `w` characters; only palette keys and `.`.
- Never invent colours. Need a variation? Use a colour swap at render time (`swap: { a: 'E' }`) or `recolor()` instead of a copy.

## 3. Sizes
| Kind | Size | Notes |
|---|---|---|
| Map tile (ground, path, water, decoration, node) | 16×16 | decoration stands on the bottom rows |
| Landmark | 32×32 | centred on its anchor tile, bottom aligned; door in the middle |
| Avatar layer (figure) | 32×32 | slots hair, top, bottom, hat, accessory; same canvas for every layer; head rows 4–16, torso 17–24, legs 24–30 |
| Avatar pet | 16×16 | slot `pet`; bottom aligned, drawn at scene x 46 over the figure |
| Avatar mount | 48×16 | slot `mount`; drawn at scene x 8, bottom row on the last scene row; the figure is lifted by `MOUNT_LIFT` (6) |
| Avatar background | 64×48 | slot `background`; the whole scene, floor from row 40 |
| UI icon | 8×8 (or 16×16) | shown at ×2 to ×5 |
| Area badge symbol | 16×16 | drawn unscaled in the badge centre |
| Learn card illustration | 64×48 | 1 frame, no animation; shown at ×2–×5 above the card title |

## 4. Style rules
- Light from the **top left**: highlight top/left, shade bottom/right (one step darker key).
- **1 px dark outline** (`0`) for characters, items, decorations, landmarks and icons. **No outline** for ground, path and water tiles (they must tile seamlessly; avoid features on the outer pixel rows).
- Few colours per sprite (3–5 plus outline). No dithering gradients, no anti-aliasing.
- Avatar: skin uses `a` (base) / `A` (shade), hair uses `N` (base) / `n` (shade) — they are swapped per skin tone / hair colour. Do not use these keys for other parts of hair/body layers.
- Effects (sparkle) may skip the outline.
- Avatar scene (64×48, layer order background → mount → figure → pet): the figure (32×32) stands at x 16 with its feet on row 44, on a mount on row 38.

## 5. Consistency rules (binding)
New art must look like it belongs to the existing set. Before drawing, render the existing sprites of the same kind (style guide or a contact sheet) and compare side by side; after drawing, compare again. `test/pixel.test.js` checks the measurable parts.

**Biome** (compare with all files in `src/pixel/biomes/`)
- `background`: a light palette key with AA contrast to ink that **no other biome uses** (test). It is also the page background and the inner field of every badge of the world.
- 3 ground variants of one base colour (variant 0 is plain, ~60 % of the map; 1–2 add small details), no outline, seamless, no features on the outer rows.
- `path` and `water` (or a stand-in such as a rug) seamless, no outline; `pathEdge` a darker key that frames the path.
- ≥ 4 decorations (16×16, 1 px `0` outline, standing on the bottom rows, 3–5 colours, light top left), each a different object typical of the place.
- Landmark 32×32: one building/object, bottom aligned, door in the middle, outline.
- Nodes: never draw new ones. `open` and `locked` are the `roman` sprites unchanged (via `recolor(..., {})`); `done` is the same shape with the **red flag unchanged** and only the stone recoloured to the biome colour (base, shade, highlight), e.g. `recolor(desert.tiles.node.done, { O: 'V', o: 'v', Y: '4' })` (test).

**Area badge symbol** (compare with all of `src/pixel/sprites/area-icons.js` and look at the composed badges in the style guide)
- One object, centred, filling the 16×16 field (≥ 12 px in its larger dimension, test), chunky shapes, no thin 1 px details except an outline-like line (string, rope).
- 1 px `0` outline around the whole silhouette (only effects like steam or sparkles may skip it); 2–5 colours besides the outline (max 7, test); highlight top left, shade bottom right.
- Main colour must stand out against the biome `background` (the inner field) and must not be the world's `accent` (the ring around it), so the symbol does not melt into the badge (test).
- The motif matches the area's emoji (change the emoji if you change the motif) and is **not used by any other area** in any world (e.g. bricks are taken by `html/first-page`).
- Symbols of one world are clearly different in shape **and** main colour. Main colour = the most frequent colour besides the outline; it must be unique within the world, must not be the world's `accent` and must not be the biome `background` (test).
- At 16×16 many round objects with a handle look alike (hand mirror, magnifier, light bulb, lollipop). Compare the silhouette with all existing symbols, not only the motif name; if it can be mistaken for another symbol, pick another motif.

**Avatar items** (compare with all items of the same slot in the style guide, sections „Avatare“ and „Ausrüstung …“)
- Figure items (32×32) cover only their body part (hat rows 0–8, top rows 16–27, bottom rows 24–30, accessory anywhere but must not hide the face); light top left, 1 px `0` outline, 3–5 colours.
- **Pets** (16×16): one animal or creature, bottom aligned (feet on row 15), facing **left** (towards the figure), 1 px `0` outline, 3–5 colours, at least 9 px tall so it reads at ×2.
- **Mounts** (48×16): vehicles or magical objects the figure **stands on** – never ridden animals (no sitting pose; fits the animal welfare world). Their top surface is sprite row 7 (= scene row 39, directly below the lifted feet on row 38) under the feet columns 19–28; parts may rise higher only left of column 15 (handlebar, front panel). 1 px `0` outline; effects (flame, glow, sparkles) may skip it.
- **Backgrounds** (64×48): no outline, simple flat shapes like learn card illustrations; floor or ground from row 40 down; keep the area behind the figure (x 16–47, rows 8–44) calm (few, small details), so the figure stays readable; no text.
- **Names:** German, unique among all items (test); a similar idea to an existing item differs in colour **and** name (e.g. „Sternenhut“ next to „Zauberhut“).

**Achievement icon** (`ach-*` in `src/pixel/sprites/icons.js`)
- One icon per category, 16×16, same rules as badge symbols.
- Colours only `R`/`r`/`Y`/`y` plus neutrals and outline, because the unearned version is the `GREY` recolour (`R→3, r→2, Y→4, y→3`); a colour outside this map would stay coloured when unearned.
- New achievements reuse an existing category (and its icon) unless the owner decides on a new category; achievements stay derived from the save only (see `CLAUDE.md`).

## 6. Register
- **Avatar item:** figure layers in `src/pixel/sprites/avatar.js` (+ `avatarSprites` list), pets/mounts/backgrounds in `src/pixel/sprites/gear.js` (+ `gearSprites` list); sprite ids `avatar-<hat|top|bottom|acc|pet|mount|bg>-<name>`. Item in `src/content/items.js` (`{ id, slot, name, minLevel | achievement | area, sprite }`, German name; exactly one unlock). **Area items** (`area: "<world>/<area>"`, one per area, id `<world>-<name>`) are only added after the owner approved them in `/welt-gliedern`; the items of one world use different slots and never `hair`. Item ids are stored in saves: never rename one.
- **Icon:** `src/pixel/sprites/icons.js` (+ `icons` list).
- **Area badge symbol:** 16×16, id `area-<world>-<area>`, in `src/pixel/sprites/area-icons.js` (+ `areaIcons` list), modelled on the area's emoji; set `"badgeIcon"` in that `area.json`. It sits on the biome background inside the badge, so keep the dark outline. Check it in the style guide section „Abzeichen“.
- **Biome:** (rules in section 5) new file `src/pixel/biomes/<id>.js` exporting `{ id, name, background, pathEdge, tiles: { ground: [≥3], path, water, decorations: [≥4], landmark, node: { open, done, locked } } }`; add it to `src/pixel/biomes/index.js` and its id to `BIOMES` in `src/content/schema.js`. `background` must give AA contrast with dark text (test). Node sprites via `recolor` as described in section 5.
- **Learn card illustration:** id `ill-<world>-<name>`, in `src/pixel/sprites/illustrations/<world>.js` (create the file if missing: `import { sprite } from '../../schema.js'` and `export const illustrations = [ … ]`; the loader finds it automatically). Never add illustrations to `sprites/index.js` (they are lazy-loaded per world). Reference it from a learn card as `"image": { "sprite": "<id>", "alt": "<German description>" }`. `demo.js` is for the style guide and tests only.
  - Composition: one clear motif, filling most of the canvas, recognisable at ×2; a simple background (sky/ground band or one flat colour, no outline) so the motif stands out; motif with 1 px `0` outline and light from the top left. Up to ~8 colours. No text or letters in the picture (it must not carry information the alt text lacks).
  - Draw it with a small script (rectangles, circles into a 64×48 grid) when that is easier than typing rows; commit only the resulting text sprite.
- Map layout is generated (`src/map/generate.js`); never hand-place tiles.

## 7. Check
1. `npm test` — sprite schema, sizes, biome completeness, item ↔ sprite wiring.
2. `npm run dev` → `#/styleguide`: look at the sprite at ×4 (illustrations ×3 in „Illustrationen“), the avatar combinations (new items in „Ausrüstung ab Level 11 und Gebiets-Items“, whole world sets in „Welt-Sets“) and the biome sample map. Adjust until it reads clearly at small size.
3. Commit (`art: …`) and tell the owner what to look at in the style guide.
