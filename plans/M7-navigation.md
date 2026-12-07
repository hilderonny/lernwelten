# M7: Bottom navigation, profile split into pages

> How to run: fresh session, "Setze `plans/M7-navigation.md` um". Decisions in section 1 are final.

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number).
2. Affected files: `src/main.js` (routes), `src/App.vue`, `src/views/ProfileView.vue` (removed), `src/style.css`, `src/pixel/sprites/icons.js`, `src/components/BadgeDialog.vue`, `test/content.test.js`, `README.md`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Pattern | App-wide navigation bar fixed to the bottom of the screen (like `nav.bottom` in the owner's repo „kleinprojekte“): five entries, pixel icon above a text label. |
| Entries | `Welten` (`/`), `Ich` (`/me`: name, age, level, avatar editor), `Abzeichen` (`/badges`), `Erfolge` (`/achievements`), `Mehr` (`/more`: pass the app on + save game). |
| Routes | One route per entry (back button and deep links work). `/profile` redirects to `/me` (old bookmarks). Paths are English like all other routes. |
| Single source | Entries live in `src/nav.js` (`NAV_ITEMS`: `{ path, label, icon, component }`); `main.js` builds the routes from it, `BottomNav.vue` renders it. |
| Active entry | `aria-current="page"`; the entry is active for its path and, for `Welten`, also for `/world/…`. Shown by bold label, accent background and a raised bar above the icon (never colour alone). |
| Visibility | Hidden in the lesson player (like the top bar). Visible everywhere else, including dev pages. |
| Top bar | Stays (brand, level bar). The avatar link now points to `/me`. |
| Icons | Five new 8×8 UI icons in `icons.js` (`nav-worlds`, `nav-me`, `nav-badges`, `nav-achievements`, `nav-more`), same style as the existing icons (outline `0`, light top left), shown ×3. |
| Look | Pixel frame on top edge, `--paper` background, no radius/shadow blur; each entry ≥ 44 px high, text ≥ 16 px; works at 360 px (5 × 72 px). Pages get bottom padding so the bar never covers content; respects `env(safe-area-inset-bottom)`. |
| Save | No change (`SAVE_VERSION` stays). |

## 2. Target state
- The profile page is gone; its six sections are spread over four views: `MeView.vue` (profile card + „Aussehen“), `BadgesView.vue`, `AchievementsView.vue`, `MoreView.vue` („Lernwelten weitergeben“ + „Spielstand“). Each has its own `<h1>`.
- `BottomNav.vue` in `App.vue` under `<RouterView>`.
- `BadgeDialog` text points to „Abzeichen“ instead of „Profil“.

## 3. Steps
1. Icons in `icons.js`, add to `icons` export.
2. `src/nav.js`, routes in `main.js` (plus `/profile` redirect).
3. Split `ProfileView.vue` into the four views; delete it.
4. `BottomNav.vue`, wire into `App.vue`; CSS in `style.css`.
5. Texts (`BadgeDialog`), docs, README.

## 4. Tests
`test/content.test.js`: every `NAV_ITEMS` entry has a unique path, a label, an existing sprite and a view file; `App.vue` renders `BottomNav` and hides it in lessons; `main.js` keeps the `/profile` redirect.

## 5. Docs
`docs/architecture.md` (modules „Profile and avatar“ → navigation + pages, directory structure, progress, decisions M7), `docs/assumptions.md` if needed, `CLAUDE.md` status, `README.md` (Profil → new pages).

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at phone width (360/390 px)
- [ ] Docs updated in the same commit

## 7. Do not build
Badge counts/notification dots on nav entries (pressure), swipe gestures between tabs, a settings page beyond the existing sections.
