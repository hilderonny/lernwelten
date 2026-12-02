# M3b: Area badges

> How to run: fresh session, "Setze `plans/M3b-area-badges.md` um". Decisions in section 1 are final.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number).
2. Affected files: `src/lib/progression.js`, `src/stores/game.js`, `src/views/AreaView.vue`, `src/components/pixel/AreaMap.vue`, `src/views/WorldView.vue`, `src/views/ProfileView.vue`, `src/views/StyleguideView.vue`, `src/pixel/sprites/icons.js`, `src/pixel/biomes/*.js`, `src/pixel/theme.js`, `test/`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Reward | Completing an area (all lessons in `area.json` done) earns a **badge** for that area, plus a one-time **celebration**. No XP bonus, no item, no currency. |
| Stars | Irrelevant. A badge has one tier only; it is earned by completion, not by stars. |
| Persistence | Earned badges are stored in the save: `badges: Record<"world/area", { earnedAt: ISO string, seen: boolean }>`. A badge, once earned, stays even if lessons are later added to the area. Unlock rules (`isAreaDone`) stay unchanged. |
| Save version | `SAVE_VERSION` 4 → 5. Migration: `badges` is computed from `completed` for every area that is done now, with `seen: true` (no celebrations for old progress) and `earnedAt` = migration time. |
| Rule location | `newBadges({ areas, isAreaDone, badges })` in `progression.js` (pure): returns refs of done areas without a badge. The store calls it after `finishLesson` and stores the result with `seen: false`. |
| Look | Badge sprite 32×32, composed at runtime: a pixel medal frame (new sprite `badge-frame`, `/pixel-art`) recoloured with the area theme's `primary`/`accent` (`areaTheme`), with the area biome's landmark scaled down to 16×16 in the middle. Rendering only via `raster.js` (add a 2:1 downscale helper if needed). Locked or unearned badge = grey frame + lock icon, with the text „noch nicht verdient“ (not colour alone). |
| Celebration | Shown on the area map when the store has an unseen badge for this area, after the existing unlock animation: the landmark gets a sparkle animation (reuse `sparkle` icon), then a pixel dialog „Gebiet abgeschlossen!“ with the badge, the area title and a „Weiter“ button. Closing it sets `seen: true`. `prefers-reduced-motion` → dialog without animation. The dialog is accessible (focus trap, `role="dialog"`, Esc closes). |
| Where badges show | Profile: new section „Abzeichen“ (grid of all areas of all worlds, earned in colour, others grey with lock; count „3/18“). World view: earned badge (small, 2×) on the area card. Area view: badge next to the progress line once earned. |
| Milestone | Own small milestone before M4. M5 achievements build on this later. |

## 2. Target state
- A player who finishes the last lesson of an area returns to the map, sees the landmark sparkle and the dialog with their new badge. The badge appears in the profile, on the world view card and in the area view.
- Replaying lessons of a finished area changes nothing (the badge exists already, no second celebration).
- Old saves load (v4 → v5) and get badges for areas they have already finished, without a celebration.
- Export/import carries badges (validated by the Zod save schema).

## 3. Steps
1. `progression.js`: `newBadges` + JSDoc. Tests first.
2. `game.js`: `SAVE_VERSION = 5`, schema field `badges`, `migrateSave` v4 → v5 (needs the content index to compute done areas), `hasBadge(ref)`, `unseenBadge(worldId, areaId)`, `markBadgeSeen(ref)`; `finishLesson` stores new badges.
3. Art: `badge-frame` sprite via `/pixel-art` (in `icons.js` or a new `src/pixel/sprites/badges.js`), plus a `badgeSprite(world, area)` composer in `src/pixel/` and a `PixelBadge.vue` component (integer scale, `aria-label` „Abzeichen <Gebiet>“ / „… – noch nicht verdient“).
4. `AreaMap.vue` / `AreaView.vue`: landmark sparkle + `BadgeDialog.vue`.
5. `ProfileView.vue` section „Abzeichen“, `WorldView.vue` card badge, `AreaView.vue` badge in the progress line.
6. Style guide: show the badge for every world/area and the dialog.
7. Docs (section 5).

## 4. Tests
- `newBadges`: no badge while lessons are missing; badge when all are done; none for areas that already have one; areas without lessons never get one.
- Migration v4 → v5: done areas get `seen: true` badges; unfinished ones none; v1–v3 saves still load.
- Store: finishing the last lesson creates an unseen badge; replaying does not; `markBadgeSeen` persists.
- Import of a v5 save with badges validates; an invalid `badges` entry is rejected.

## 5. Docs
`docs/architecture.md`: Progress row M3b ✔, module text (areas: badges; save game: `badges`, v5), decisions M3b. `docs/assumptions.md`: new entries for anything not decided here. `CLAUDE.md`: status line, save game note if needed. `README.md` (game rules: Abzeichen für abgeschlossene Gebiete).

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at phone width (390 px): finishing an area shows the celebration once; badge visible in profile, world and area view
- [ ] Reduced motion: no animation, dialog still appears
- [ ] An old v4 save loads with correct badges and no celebration
- [ ] Docs updated in the same commit

## 7. Do not build
XP or currency for badges, star-based tiers, world badges, achievements beyond area completion (M5), sharing badges, sounds.
