# M5: Achievements and level-up

> How to run: fresh session, "Setze `plans/M5-achievements.md` um". Decisions in section 1 are final.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `plans/M3b-area-badges.md` (same celebration pattern).
2. Affected files: `src/lib/progression.js`, `src/stores/game.js`, `src/content/items.js`, new `src/content/achievements.js`, `src/views/LessonView.vue`, `src/views/AreaView.vue`, `src/views/ProfileView.vue`, `src/views/StyleguideView.vue`, `src/App.vue`, `src/components/BadgeDialog.vue` (pattern), `src/pixel/sprites/icons.js`, `src/pixel/sprites/avatar.js`, `test/`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Scope | **Achievements** and a **level-up celebration**. **No currency, no shop, no in-game economy** (owner decision; supersedes assumption 14 and the CLAUDE.md "Currency" convention). |
| Achievements | Fixed list in `src/content/achievements.js` (table in section 2): milestones, perfection, explorer. All are derived from the save (`completed`, `badges`, `xp`); nothing new is tracked. None depend on time, speed, days or streaks. |
| Persistence | Earned achievements are stored: `achievements: Record<id, { earnedAt: ISO string, seen: boolean }>`. Once earned, never taken away (even if a goal like "every world" grows with new content). |
| Level-up | Save stores `seenLevel: number` (highest level already celebrated). Pending level-up = `level > seenLevel`. |
| Save version | `SAVE_VERSION` 5 → 6. Migration: `achievements` = everything earned by the current save, all `seen: true`; `seenLevel` = current level. No celebration for old progress. |
| Rules | Pure functions in `progression.js`: `gameStats({ completed, badges, xp, worlds })`, `achievementProgress(def, stats)` → `{ current, goal, done }`, `newAchievements(defs, stats, earned)` → ids, `levelUpRewards(items, fromLevel, toLevel)` → items with `minLevel` in `(fromLevel, toLevel]`. Components never compute these. |
| Item rewards | Some achievements unlock an avatar item. Items get either `minLevel` **or** `achievement: <id>` (exactly one). Three new items (sprites via `/pixel-art`): `star-shirt` (top, „Sternenshirt“, achievement `perfect-10`), `laurel` (hat, „Lorbeerkranz“, `perfect-area`), `backpack` (accessory, „Rucksack“, `worlds-all`). Item ids are permanent. |
| Visibility | All achievements are visible in the profile from the start: earned in colour, unearned grey with lock icon and progress text („23/50 Lektionen“) — not colour alone. Achievement items in the wardrobe: locked with text „Erfolg: <Titel>“ (no surprise, unlike level items). Level items keep the „???“ rule (`visibleRewards`). |
| Celebration | **One combined dialog** `RewardDialog.vue` (native modal `<dialog>`, like `BadgeDialog`): optional section „Level <n>!“ with the items unlocked by the level-up (sprite + name), then every new achievement (icon, title, description, unlocked item if any). One „Weiter“ button closes it and marks everything shown as seen (`markRewardsSeen`). Reduced motion → no sparkle. |
| When shown | On the lesson result screen (`state === 'done'`) right after `finishLesson`, if rewards are pending. Fallback so nothing is lost: `App.vue` shows it on any route except the lesson route when rewards are pending. On the area map, the area badge dialog (M3b) waits until no rewards are pending (order: rewards → badge). |
| Achievement icons | 16×16 sprites, one per category: `ach-milestone` (flag), `ach-perfect` (star), `ach-explorer` (compass), recoloured grey when unearned (`recolor`). Shown by a small `PixelAchievement.vue` (`aria-label` „Erfolg <Titel>[ – noch nicht erreicht, 23/50]“). |
| XP | Achievements and level-ups give no XP (no loops). |

## 2. Target state

### Achievements (`achievements.js`)
`{ id, category: 'milestone'|'perfect'|'explorer', title, description, stat, goal }` — `goal` is a number or `'all'` (resolved from `stats`, e.g. number of worlds with lessons).

| id | category | title | description | stat | goal |
|---|---|---|---|---|---|
| `first-lesson` | milestone | Erste Schritte | Schließe deine erste Lektion ab. | `lessons` | 1 |
| `lessons-10` | milestone | Fleißig | Schließe 10 Lektionen ab. | `lessons` | 10 |
| `lessons-50` | milestone | Wissensdurst | Schließe 50 Lektionen ab. | `lessons` | 50 |
| `lessons-100` | milestone | Hundert! | Schließe 100 Lektionen ab. | `lessons` | 100 |
| `first-area` | milestone | Gebiet erobert | Verdiene dein erstes Gebiets-Abzeichen. | `areas` | 1 |
| `areas-5` | milestone | Abzeichen-Sammlung | Verdiene 5 Gebiets-Abzeichen. | `areas` | 5 |
| `level-5` | milestone | Level 5 | Erreiche Level 5. | `level` | 5 |
| `level-10` | milestone | Level 10 | Erreiche Level 10. | `level` | 10 |
| `perfect-10` | perfect | Sternensammler | Schließe 10 Lektionen mit 3 Sternen ab. | `perfectLessons` | 10 |
| `perfect-area` | perfect | Makellos | Hol in allen Lektionen eines Gebiets 3 Sterne. | `perfectAreas` | 1 |
| `worlds-3` | explorer | Entdecker | Schließe Lektionen in 3 verschiedenen Welten ab. | `worlds` | 3 |
| `worlds-all` | explorer | Weltenbummler | Schließe in jeder Welt mindestens eine Lektion ab. | `worlds` | `'all'` |

Stats (`gameStats`): `lessons` = completed lessons that still exist in content; `perfectLessons` = those with 3 stars; `areas` = number of badges; `perfectAreas` = areas with lessons where every lesson has 3 stars; `worlds` = worlds with ≥ 1 completed lesson; `worldsTotal` = worlds that have ≥ 1 lesson (for `'all'`); `level` = `levelFromXp(xp)`.

### Save (v6)
`{ version: 6, profile, xp, completed, badges, achievements{id: {earnedAt, seen}}, seenLevel, avatar }`. Unknown achievement ids in an imported save are dropped on load (content may change), not an error.

### Player flow
- Finishing a lesson that crosses a level and/or completes achievements → result screen shows XP and stars, then the reward dialog opens. „Weiter“ closes it; „Zurück zur Karte“ works as before; if the area is now done, the badge dialog follows on the map.
- Profile: new section „Erfolge“ (after „Abzeichen“): count „n/12 erreicht“, grouped by category (Meilensteine, Perfektion, Entdecker), each with icon, title, description, progress or „erreicht“.
- Wardrobe: achievement items appear (locked with „Erfolg: Makellos“ until earned, then normal).

## 3. Steps
1. `progression.js`: `gameStats`, `achievementProgress`, `newAchievements`, `levelUpRewards`; `visibleRewards` ignores items without `minLevel`; new `isItemUnlocked(item, { level, achievements })`. Tests first.
2. `achievements.js` + schema check in tests (unique ids, valid stat, goal > 0 or `'all'`).
3. `items.js`: `achievement` field, three new items; sprites via `/pixel-art` (`avatar-top-star-shirt`, `avatar-hat-laurel`, `avatar-acc-backpack`) and the three achievement icons.
4. Store: save v6 + migration 5 → 6; in `finishLesson` compute new achievements after XP/badges (store with `seen: false`); getters `pendingRewards` (`{ level|null, levelItems[], achievements[] }` or null), `unlockedItems`; action `markRewardsSeen` (sets `seenLevel` = level, all shown achievements `seen`). Editor/equip only allows unlocked items.
5. `RewardDialog.vue`, `PixelAchievement.vue`; wire into `LessonView` (done state), `App.vue` (fallback), `AreaView` (badge waits).
6. `ProfileView`: section „Erfolge“, wardrobe with achievement items.
7. Style guide: all achievement icons (earned/unearned), the new items, a button that opens the reward dialog with sample data.
8. Remove leftovers of the currency idea: `coin placeholder` icon stays unused or is removed (check usages), CLAUDE.md "Currency" convention and avatar line ("from M5 also bought with in-game currency") rewritten.

## 4. Tests
- `progression`: stats from a fixture save (incl. deleted lessons ignored), each stat kind, `'all'` goal, `newAchievements` skips earned ids, `levelUpRewards` across multiple levels, `isItemUnlocked` for both item kinds.
- Store: migration v5 → v6 (achievements seen, `seenLevel` = level, no pending rewards), `finishLesson` creating a pending level-up + achievement, `markRewardsSeen`, unknown achievement ids dropped on import.
- Wiring: every item has exactly one of `minLevel`/`achievement`; every `achievement` reference exists; every achievement category has an icon sprite; `RewardDialog` is used in `LessonView` and `App.vue`.

## 5. Docs
- `docs/architecture.md`: progress (M5 renamed „Achievements + level-up“, ✔), modules (Progression, Save v6, Profile, new „Achievements“ subsection), decisions M5.
- `docs/assumptions.md`: new entry „No currency/shop/in-game economy (supersedes 14, extends 11: items unlock by level or achievement)“, plus any assumptions made.
- `CLAUDE.md`: status, remove/replace the "Currency" convention, avatar line.
- `README.md`: „Spielregeln“ (Erfolge, Level-up, keine Währung), `progression.js` line in the structure.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at phone width (390 px): reward dialog after a level-up lesson, profile „Erfolge“, wardrobe with achievement items, order reward dialog → badge dialog
- [ ] An old v5 save loads without celebration
- [ ] Docs and README updated in the same commit

## 7. Do not build
Currency, shop, prices, achievements based on time/days/speed/streaks, hidden/secret achievements, XP for achievements, sharing, sounds, notifications outside the app.
