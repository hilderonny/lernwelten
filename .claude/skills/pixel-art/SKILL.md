---
name: pixel-art
description: Create or change Lernwelten pixel art – text sprites for avatar items, icons, map decorations, landmarks or a whole new biome tileset. Use whenever new sprites are needed (new item, new biome for a world, new UI icon). Argument: what to draw, e.g. "item pirate-hat" or "biome ocean".
---

# Pixel art

All game art is **text**: rows of characters, one character = one palette colour, `.` = transparent. No image files, no external assets.

## 1. Read first
- `src/pixel/palette.js` (32 colours with single-char keys; UI tokens; `PRIMARY_KEYS`/`ACCENT_KEYS`).
- `src/pixel/schema.js` (`Sprite`, `sprite()`, `recolor()`), one existing module of the same kind (`src/pixel/sprites/icons.js`, `src/pixel/sprites/avatar.js`, `src/pixel/biomes/jungle.js`).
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
| Avatar layer | 32×32 | same canvas for every layer; head rows 4–16, torso 17–24, legs 24–30 |
| UI icon | 8×8 (or 16×16) | shown at ×2 to ×5 |
| Area badge symbol | 16×16 | drawn unscaled in the badge centre |

## 4. Style rules
- Light from the **top left**: highlight top/left, shade bottom/right (one step darker key).
- **1 px dark outline** (`0`) for characters, items, decorations, landmarks and icons. **No outline** for ground, path and water tiles (they must tile seamlessly; avoid features on the outer pixel rows).
- Few colours per sprite (3–5 plus outline). No dithering gradients, no anti-aliasing.
- Avatar: skin uses `a` (base) / `A` (shade), hair uses `N` (base) / `n` (shade) — they are swapped per skin tone / hair colour. Do not use these keys for other parts of hair/body layers.
- Effects (sparkle) may skip the outline.

## 5. Register
- **Avatar item:** sprite in `src/pixel/sprites/avatar.js` (+ `avatarSprites` list), item in `src/content/items.js` (`{ id, slot, name, minLevel | achievement, sprite }`, German name; exactly one unlock). Item ids are stored in saves: never rename one.
- **Icon:** `src/pixel/sprites/icons.js` (+ `icons` list).
- **Area badge symbol:** 16×16, id `area-<world>-<area>`, in `src/pixel/sprites/area-icons.js` (+ `areaIcons` list), modelled on the area's emoji; set `"badgeIcon"` in that `area.json`. It sits on the biome background inside the badge, so keep the dark outline. Check it in the style guide section „Abzeichen“.
- **Biome:** new file `src/pixel/biomes/<id>.js` exporting `{ id, name, background, pathEdge, tiles: { ground: [≥3], path, water, decorations: [≥4], landmark, node: { open, done, locked } } }`; add it to `src/pixel/biomes/index.js` and its id to `BIOMES` in `src/content/schema.js`. `background` must give AA contrast with dark text (test). Node sprites: copy the shape of an existing biome via `recolor` with your colours (open = yellow, locked = grey stay the same everywhere).
- Map layout is generated (`src/map/generate.js`); never hand-place tiles.

## 6. Check
1. `npm test` — sprite schema, sizes, biome completeness, item ↔ sprite wiring.
2. `npm run dev` → `#/styleguide`: look at the sprite at ×4, the avatar combinations and the biome sample map. Adjust until it reads clearly at small size.
3. Commit (`art: …`) and tell the owner what to look at in the style guide.
