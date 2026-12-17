# M10: Own instances for teachers + world `lehrwerkstatt`

> How to run: fresh session, "Setze `plans/M10-lehrwerkstatt.md` um". Decisions in section 1 are final.
> Two parts: **Part A** (code, guide, skill) is implemented and committed in one go. **Part B** (the world) follows the normal content workflow and stops at every owner approval (`/welt-gliedern` → approval → area sessions).

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `docs/content-guide.md`, `docs/inhalte-erstellen.md`, `README.md`.
2. Affected files (Part A): `src/content/index.js` (world loading), new `src/instance.json`, `src/lib/share.js` (`APP_URL`), `src/views/MoreView.vue` (share/QR), `scripts/make-qr.mjs`, `src/content/achievements.js` / views that list items (only if they read worlds directly), `.github/workflows/deploy.yml` (comment only), new `.claude/skills/instanz-einrichten/SKILL.md`, new `docs/eigene-instanz.md`, tests in `test/`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Goal | Teachers fork the repository, run their own copy on GitHub Pages and write their own worlds with Claude Code. Lernwelten supports this with (A) a small instance config, a setup skill and a German guide, and (B) a world `lehrwerkstatt` that teaches the process. |
| Instance config | New file `src/instance.json`, validated by a Zod schema `Instance` in `src/content/schema.js`: `{ "worlds": "all" \| string[], "tagline": string? }`. Upstream ships `{ "worlds": "all" }`. `worlds` is an allowlist in display order; unknown ids fail `npm run validate`. |
| Hiding, not deleting | Worlds not in the allowlist stay in the repository but are **not loaded** (`src/content/index.js` filters once; everything downstream, i.e. home page, achievements such as `worlds-all`, area items, review page, sees only active worlds). Reason: deleting upstream folders causes modify/delete conflicts on every "Sync fork". Tests keep running on **all** worlds (content tests read the folders, not the filtered list); add one test for the filter itself. |
| Hidden area items | Items whose `area` belongs to a hidden world are not shown in the wardrobe (not obtainable). Saved item ids stay valid (no save change, no `SAVE_VERSION` bump). |
| Tagline | Optional `tagline` (≤ 60 chars, e.g. „Klasse 7b – Biologie“) shown under the brand in the header. Name stays „Lernwelten“ (attribution, licence). No personal data in examples. |
| App URL | `APP_URL` is no longer hard-coded: derived at runtime from `new URL('./', location.href)` (strip hash). The share text stays. |
| QR code | `scripts/make-qr.mjs` takes the URL as argument (`npm run qr -- <url>`; default: upstream URL). The setup skill regenerates the `app-qr` sprite for the fork's Pages URL. |
| Setup skill | New project skill `/instanz-einrichten` (English, instructions for sessions). Steps: ask for the Pages URL (`https://<user>.github.io/<repo>/`), which existing worlds to keep, an optional tagline; write `src/instance.json`; regenerate the QR; run test/validate/build; commit and push to the branch the session is told to use; then tell the teacher in German, in short steps, to merge to `main` (or which button to press) and where the app appears. It never edits `CLAUDE.md`, `README.md` or content of upstream worlds. |
| Guide | New German guide `docs/eigene-instanz.md` (written for humans, informal „du“): GitHub account + 2FA → fork → enable Actions in the fork → Settings → Pages → Source „GitHub Actions“ → Claude subscription and claude.ai/code → connect GitHub, install the Claude GitHub App for the fork → first session → `/instanz-einrichten` → first own world (`/welt-gliedern`, `/gebiet-gliedern`, `/lektionen-erstellen`) → review at `#/review` → publish → „Sync fork“ for updates. Click paths are written as text (no screenshots). Each section ends with „Woran du merkst, dass es geklappt hat“. Verify current GitHub/Claude UI names with a web search while writing and add the date of the check at the top. `README.md` gets a short section „Eigene Lernwelten für deine Klasse“ linking to it. |
| Costs, data protection | Guide and world state honestly: GitHub is free; Claude Code needs a paid Claude plan; the app itself stores nothing on a server; **no pupil data in prompts or content**. |
| World id / title | `lehrwerkstatt`, title „Lehrwerkstatt“, subtitle about building your own Lernwelten. Running image: **having your own textbook printed** (repository = master copy, fork = your copy, commit = saved page, branch = draft folder, pull request = handing in a draft, Pages = the print shop, Claude = typesetter, you = editor). Add the image to `docs/content-guide.md`. |
| Audience | Adults (teachers). Areas use `minAge: 18`, `maxAge: 99` (recommendation only). |
| Biome | New biome `werkstatt` (print shop / workshop) via `/pixel-art`, following its consistency rules; `primary`/`accent` chosen there. |
| Areas | As in section 2, in this order, unlocked linearly via `after` (no `minLevel`). Each area has exactly one area item (proposed by `/welt-gliedern`, drawn after approval). |
| Lesson style | Lessons teach concepts and decisions; concrete click paths live in the guide, which lessons name („Schritt-für-Schritt: Anleitung *Eigene Instanz* im Repository“). No URLs other than github.com, claude.ai and the upstream repository. First lesson says: best done on a computer with two tabs (app + GitHub). Existing exercise types only. |

## 2. Target state
- Upstream behaves exactly as before (`worlds: "all"`).
- A fork with `src/instance.json` = `{ "worlds": ["lehrwerkstatt", "<own>"], "tagline": "Klasse 7b" }` shows only those worlds, its own share link and QR code.
- World `lehrwerkstatt` (areas proposed to `/welt-gliedern` as input, the skill may refine names):

| # | Area id | Title | Content |
|---|---|---|---|
| 1 | `grundbegriffe` | Grundbegriffe | What Lernwelten is (world → area → lesson, learn cards, exercises, local profile); repository, fork, commit, branch, pull request, GitHub Pages, with the running image |
| 2 | `fork` | Konto & Fork | GitHub account, 2FA, forking, enabling Actions in a fork, Pages source „GitHub Actions“, finding your URL, „Sync fork“ |
| 3 | `claude` | Claude einrichten | Plans and costs, claude.ai/code, connecting GitHub, Claude GitHub App, sessions and branches, environment basics, data protection |
| 4 | `steuern` | Claude steuern | Good requests, the project skills, plan first, check proposals instead of approving blindly, correcting, typical mistakes (invented facts, too hard, too long), when to start a fresh session |
| 5 | `eigene-welt` | Deine eigene Welt | From curriculum to outline, `/instanz-einrichten`, `/welt-gliedern` → `/gebiet-gliedern` → `/lektionen-erstellen`, reviewing at `#/review`, merging to `main`, deployment |
| 6 | `unterricht` | Im Unterricht | Sharing link/QR, installing as app, local profiles, export/import, fairness rules, no accounts or grades in the app (it is practice, not assessment) |

## 3. Steps
**Part A**
1. Schema `Instance`, `src/instance.json`, filter in `src/content/index.js`; validator checks the allowlist.
2. Hide items of hidden worlds in the wardrobe; check achievements count only active worlds.
3. `APP_URL` at runtime; `make-qr.mjs` with URL argument + `npm run qr` script.
4. Tagline in the header (≥ 16 px, works at 360 px).
5. Skill `.claude/skills/instanz-einrichten/SKILL.md`.
6. Guide `docs/eigene-instanz.md`, README section, comment in `deploy.yml` pointing to it.
7. Tests (section 4), docs (section 5), commit + push.

**Part B**
8. Run `/welt-gliedern lehrwerkstatt` with the table above and the decisions in section 1 as input; draw the biome `werkstatt` via `/pixel-art`. Stop for owner approval (areas, item proposals) as the skill requires.
9. After approval: area sessions as described in `CLAUDE.md` → Workflow.

## 4. Tests
- `Instance` schema: `"all"`, valid list, unknown id rejected.
- Filter: with a list, only those worlds (in list order) are returned; `"all"` returns all in the existing order.
- Hidden world's area item not offered; save with that item id still loads.
- `APP_URL` derivation (strips hash and file name).
- Existing content tests unchanged and still cover every world folder.

## 5. Docs
`docs/architecture.md` (modules: content loading + instance config; deployment: forks; progress; decisions M10), `docs/assumptions.md`, `CLAUDE.md` (status, conventions: `src/instance.json`, skill list), `docs/inhalte-erstellen.md` (pointer to the guide), `docs/content-guide.md` (running image for `lehrwerkstatt`, Part B), `README.md`.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at phone width (390 px): upstream unchanged; with a test allowlist only the listed worlds, tagline visible
- [ ] Guide read end to end against the current GitHub/Claude UI (date noted)
- [ ] Docs updated in the same commit
- [ ] Part B: world approved by the owner before lessons are written

## 7. Do not build
Accounts, teacher dashboards, class management or result collection; a hosted „create your instance“ service; in-app editing of content; screenshots in lessons; automatic syncing of forks; any change to game rules.
