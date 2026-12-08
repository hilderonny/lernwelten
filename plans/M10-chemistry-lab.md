# M10: Chemistry lab (interactive exercises, free lab, tutorials)

> How to run: fresh session, "Setze `plans/M10-chemistry-lab.md` um". Decisions in section 1 are final.
> Mockups (look and layout, not pixel-exact): `plans/M10-chemistry-lab-mockups.png` (1 molecule builder, 2 lab bench in a lesson, 3 free lab, 4 equation balance, 5 reaction book; screens 3 and 5 show a separate bottom-nav tab, which decision „Entry“ below replaces).

## 0. Read first
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (next free number), `docs/content-guide.md`, `docs/inhalte-erstellen.md`, `.claude/skills/pixel-art/SKILL.md`.
2. Affected files: `src/content/schema.js`, `src/content/index.js`, `src/lib/grade.js`, `src/lib/progression.js`, `src/stores/game.js`, `src/components/exercises/ExerciseView.vue`, `src/views/LessonView.vue`, `src/views/WorldView.vue`, `src/main.js` (routes), `src/nav.js` (`isNavActive`), `src/pixel/raster.js`, `src/pixel/sprites/`, `src/pixel/biomes/`, `src/content/achievements.js`, `src/content/items.js`, `scripts/validate*`, `test/*`, `.claude/skills/*/SKILL.md`, `README.md`.
3. Baseline: `git status` clean; `npm test`, `npm run validate`, `npm run build` green; note the test count.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Product | Part of Lernwelten, **not** a separate app: a new world `chemie` (UI „Chemie“, ages 10–14) plus three new **interactive exercise types** usable by any world. All existing rules (hearts, XP, stars, badges, area items, achievements, fairness) apply unchanged unless stated here. |
| Simulation | **No physics/chemistry simulation.** Chemistry is data: elements, substances, molecules and reactions as static JSON, checked by the validator. A pure module `src/lib/chem.js` matches beaker contents + conditions to a reaction. Deterministic, no randomness, no timers. |
| Exercise types | `build` (molecule builder), `lab` (lab bench), `balance` (equation balance). Each follows the CLAUDE.md rule for new types (schema + `ExerciseView.vue` + `grade.js` `grade`/`solutionText` + `docs/content-guide.md` + sample in `test/grade.test.js`). The interactive UI lives in `src/components/exercises/BuildExercise.vue`, `LabExercise.vue`, `BalanceExercise.vue`; `ExerciseView.vue` only dispatches. |
| Tutorials | **Integrated into areas**, no separate tutorial screen. Two parts: (a) the first area of `chemie` is `labor` („Laborführerschein“), short lessons that introduce every control step by step; (b) a **coach** field on any interactive exercise shows guided steps (highlight a control, short text, wait for the action). Coached exercises **cost no hearts** and give normal XP. A „?“ button on every interactive exercise replays its coach steps or shows the type's short help; never a penalty. |
| Tutorial guard | Each interactive control has a tool id (section 2). The validator fails if, in a world's path order (areas in `world.json` order, lessons in `area.json` order, steps in order), an exercise uses a tool that no earlier or the same exercise introduced via a coach step targeting it. New tools in later areas (e.g. catalyst) therefore always come with a coach step. |
| Free lab | One lab bench without a task: route `#/world/chemie/lab` (`FreeLabView.vue`), opened from a card „Freies Labor“ on the `chemie` world page (rendered when `world.lab === true`). **No new bottom-nav tab**; the „Welten“ tab stays active on it. No hearts, no XP, no grading. Locked until area `chemie/labor` is done (shown with lock + reason, like areas). |
| Free lab shelf | Contains every substance used in a lab or build exercise of a **completed** lesson of that world (derived, rule `labShelf` in `progression.js`). Learning fills the shelf; no other unlock. |
| Reaction book | Every reaction triggered in the free lab or in a lab exercise is recorded once in the save (`lab.discovered`). Page „Reaktionsbuch“ inside the free lab (button, route `#/world/chemie/lab/book`), grouped by reaction `kind`, undiscovered entries shown as „?“ with the kind only. Count shown as text „n / total“. Never taken away. |
| No reaction | A combination without a matching rule shows „Nichts passiert.“ plus the most specific `noReaction` hint from the data (e.g. „Edelgase reagieren kaum.“), else a generic one. No penalty in the free lab. |
| Save | `SAVE_VERSION` 7 → 8: new `lab: { discovered: Record<reactionId, { at: datetime }> }`, migration adds `lab: { discovered: {} }`. Nothing else changes. |
| Achievements | Three new ones, derived from the save: `reactions-1` („Erstes Experiment“), `reactions-10`, `reactions-all` (all reactions of the data set). Icons via `/pixel-art` following its consistency rules. |
| Look | Pixel art only. New sprites via `/pixel-art`: 16×16 atom template (palette-swapped per element by `color`/`shade`, like skin tones), beaker, flask, bottle (liquid colour swapped), burner (off/on, 2 flame frames), stirrer, catalyst, thermometer, balance beam/pans, effects (bubble, smoke puff, precipitate, glow). Biome `lab` (tiles, page background) for the world. Bonds are pixel lines: add `rasterLine(x0, y0, x1, y1, key, width)` to `src/pixel/raster.js` (still the only rasteriser). Stage scale integer (×3 at 360 px). |
| Motion | Effects animate (bubbles rise, flame flickers, colour change in 4 steps) with sprite frames; with `prefers-reduced-motion` the final state is shown at once. No sounds. |
| Input | Every drag has a tap alternative (tap item in tray, then tap target), and keyboard (focusable controls, Enter/Space). Touch targets ≥ 44 px. The stage has an `aria-live` text summary („Im Glas: Salzsäure, Kalk. Es sprudelt.“). Status never by colour alone. |
| Chemistry scope | School level, ages 10–14. Builder: covalent molecules of H, C, N, O, Cl, F, S with fixed main valence (H 1, O 2, N 3, C 4, Cl 1, F 1, S 2); no charges, no lone pairs shown, no 3D. Salts and ions appear only as lab substances with formula and name. Formulas use Unicode subscripts in UI. |
| Safety | Learn cards that relate to real experiments add „Nur zusammen mit Erwachsenen ausprobieren.“; dangerous reactions (e.g. sodium + water) only virtual, with a card saying why. Rule goes into `docs/content-guide.md` → „Chemistry“. |
| Content in M10 | Data set + world `chemie` with area `labor` (5–6 lessons, all controls) and area `molekuele` (first real subject area, ~8 lessons). Further areas (`reaktionen`, `saeuren-basen`, `kueche`, …) later via the skills. All content is reviewed by the owner before publishing (as always). |

## 2. Target state

### Chemistry data (`src/content/chem/`, JSON, Zod schemas in `src/content/schema.js`)
- `elements.json`: `[{ symbol, name, valence, color, shade }]` (`color`/`shade` palette keys for the atom template; H uses `5`/`3`, C `1`/`0`, O `R`/`r`, N `B`/`b`, Cl `G`/`g`, …).
- `substances.json`: `[{ id, name, formula, state: "solid"|"liquid"|"gas"|"solution", look: { kind: "bottle"|"powder"|"lump"|"gas", color } , molecule? }]`. `molecule` is a graph `{ atoms: ["C","C","O","H",…], bonds: [[i, j, order]] }` (order 1–3) for substances the builder can produce.
- `reactions.json`: `[{ id, kind, name, reactants: [substanceId], conditions: { heat?: "low"|"high", stir?: true, catalyst?: substanceId, light?: true }, products: [substanceId], equation: { left: [[coef, substanceId]], right: [[coef, substanceId]] }, effects: [ "bubbles"|"color:<key>"|"precipitate:<key>"|"flame"|"glow"|"smoke"|"warm"|"cold" ], text }]`. `kind` ∈ `burning|acid-base|precipitation|redox|decomposition|dissolving|indicator`. `text` = German explanation shown after the reaction.
- `no-reaction.json`: `[{ when: { anyOf?: [substanceId], kind?: … }, text }]`, most specific first.
- Validator checks: unique ids; every referenced id exists; every `molecule` has valences exactly filled and matches `formula`; every `equation` is balanced (atom counts from formulas) and uses the reaction's reactants/products; reactant sets + conditions are unambiguous (no two reactions match the same input).

### Rules (`src/lib/chem.js`, pure, tested)
- `parseFormula("CaCO3") → { Ca: 1, C: 1, O: 3 }` (parentheses supported, e.g. `Ca(OH)2`).
- `moleculeFormula(graph)`, `freeValences(graph, elements)`, `isComplete(graph)`, `sameMolecule(a, b)` (graph isomorphism by canonical form; graphs stay ≤ 12 atoms).
- `react(contents, conditions, data) → { reaction } | { none: text }`: a reaction matches when its reactants ⊆ contents and its conditions are met (heat `high` also satisfies `low`). Ties are impossible by validation.
- `isBalanced(left, right)`, `atomCounts(side)`.

### Exercise types (schema)
```js
build:   { id, type: 'build', prompt, elements: [symbol],          // tray
           target: { formula } | { substance },                    // what to build
           accept?: [substanceId],                                 // with formula: only these isomers count (default: any complete molecule with that formula)
           coach?, hint? }
lab:     { id, type: 'lab', prompt, shelf: [substanceId], tools: ['heat','stir','catalyst','light'],
           goal: { reaction: [reactionId] }                        // one of these must happen
               | { question: { options: [..], answer: n } },       // experiment freely, then answer (choice)
           coach?, hint? }
balance: { id, type: 'balance', prompt, reaction: reactionId, coach?, hint? }
coach:   [{ target: toolId, text, until: event }]   // 1–5 steps
```
- Tool ids (coach targets): `tray`, `stage`, `bond`, `shelf`, `beaker`, `heat`, `stir`, `catalyst`, `light`, `coef`, `check`. Events (`until`): `tap` (button „Weiter“), `atom-placed`, `bond-changed`, `added`, `heat-on`, `stirred`, `catalyst-added`, `reaction`, `coef-changed`.
- A tool is „used“ by an exercise when it appears in its UI: `build` uses `tray, stage, bond, check`; `lab` uses `shelf, beaker, check` + its `tools`; `balance` uses `coef, check`.
- Grading (`grade.js`): `build` correct ⇔ molecule complete and `moleculeFormula` = target formula (and `sameMolecule` with one of `accept`/`substance` if given). `lab` with `reaction` goal ⇔ one listed reaction happened; with `question` ⇔ chosen option. `balance` ⇔ coefficients equal the reaction's (smallest whole numbers; `1` may stay empty). `solutionText`: names/formulas of accepted molecules, the reaction equation, or the balanced equation.
- Coach steps: an overlay bubble near the target (pixel frame, text ≥ 16 px, „Schritt n/m“, buttons „Weiter“ when `until: tap`, always „Überspringen“). The target gets a blinking pixel frame (static with reduced motion). Other controls stay usable. `progression.js`: `heartCost(step) = step.coach ? 0 : 1` and the lesson player uses it.

### World `chemie`
- `world.json`: title „Chemie“, biome `lab`, `lab: true`, areas `labor`, `molekuele`. Theme: primary `t`, accent `T`.
- `labor` („Laborführerschein“, 10–14, unlock none): lessons e.g. `atome-andocken` (tray, stage), `bindungen` (bond), `regal-und-glas` (shelf, beaker), `hitze-und-ruehren` (heat, stir), `waage` (coef), `pruefung` (mixed, no coach). Learn cards first, then coached exercises, then the same action uncoached.
- `molekuele` („Moleküle bauen“, after `chemie/labor`): water, oxygen, methane → ethane, ethanol vs. dimethyl ether (isomers), CO₂ double bonds, N₂ triple bond, ammonia, recap.
- Each area: badge symbol + area item (proposals by `/welt-gliedern`, drawn after owner approval).
- Outline via `/gebiet-gliedern`, lessons via `/lektionen-erstellen` (skills learn the new types, section 3).

## 3. Steps
1. Schemas for chem data and the three exercise types (+ `coach`, `world.lab`); `src/lib/chem.js` with tests.
2. Data set `src/content/chem/*.json`: ~15 elements, ~40 substances, ~30 reactions covering every `kind` and effect; validator extended (section 2) incl. the tutorial guard.
3. Sprites + biome `lab` via `/pixel-art` (consistency rules), `rasterLine` in `raster.js`.
4. Components: shared `LabStage.vue` (canvas stage via `raster.js`, effects, aria-live), `BuildExercise.vue`, `LabExercise.vue`, `BalanceExercise.vue`, `CoachOverlay.vue`; wire into `ExerciseView.vue`; `heartCost` in `progression.js` and the lesson player.
5. `grade.js` `grade`/`solutionText` for the types; samples in `test/grade.test.js`.
6. Save v8 + migration (`lab.discovered`), store action `discoverReaction(id)` called by lab exercises and the free lab.
7. `FreeLabView.vue`, `ReactionBookView.vue`, routes, `isNavActive` covers `/world/*` already (check), world card „Freies Labor“ with lock state, `labShelf` rule.
8. Achievements `reactions-1/10/all` + icons.
9. Skills: `welt-gliedern` (world flag `lab`), `gebiet-gliedern` (plan coach steps when a tool appears first), `lektionen-erstellen` (new types, coach, safety line); `docs/content-guide.md` sections „Exercise type rules“ (build/lab/balance/coach) and „Chemistry“; `docs/inhalte-erstellen.md` (German, short).
10. Content: world `chemie`, areas `labor` and `molekuele` with outlines and lessons via the skills; `npm run validate`.
11. Styleguide page: atoms of all elements, lab sprites, effects.
12. Docs, README, status (section 5).

## 4. Tests
- `test/chem.test.js`: `parseFormula` (incl. parentheses), `moleculeFormula`, `freeValences`, `sameMolecule` (ethanol ≠ dimethyl ether, atom order irrelevant), `react` (match, conditions, heat low/high, no reaction → hint), `isBalanced`.
- `test/grade.test.js`: samples for `build` (both isomers accepted without `accept`, only one with), `lab` (reaction goal, question goal), `balance` (correct, scaled ×2 wrong, unbalanced wrong).
- `test/content.test.js`: chem data valid (all validator checks); tutorial guard fails on a fixture world without coach; every interactive type is wired in all required places (existing guard).
- `test/progression.test.js`: `heartCost`, `labShelf`, free-lab unlock.
- `test/store.test.js` (or existing save tests): v7 save migrates to v8; `discoverReaction` idempotent; achievements derived.
- `test/pixel.test.js`: atom template renders for every element, biome `lab` complete, new achievement icons and area items exist.

## 5. Docs
`docs/architecture.md`: Progress row M10, module sections „Chemistry data and rules“, „Interactive exercises and coach“, „Free lab and reaction book“, save v8, decisions M10. `docs/assumptions.md`: every assumption made. `CLAUDE.md`: status (M10 ✔, world `chemie`), conventions (chemistry is data + `chem.js`; tutorials via `coach`, tutorial guard; coached exercises cost no hearts). `docs/content-guide.md`, `docs/inhalte-erstellen.md`, skills (step 9). `README.md`: world Chemie, free lab, reaction book, new exercise types.

## 6. Acceptance
- [ ] `npm test`, `npm run validate`, `npm run build` green
- [ ] Checked in the browser at 360 px and 390 px: all three types playable by drag, by tap and by keyboard; coach steps lead through `labor` without prior knowledge; reduced motion shows final states
- [ ] Free lab locked before `chemie/labor` is done, open after; shelf grows with completed lessons; reaction book fills and survives export/import
- [ ] An old v7 save loads
- [ ] Docs and `README.md` updated in the same commit

## 7. Do not build
Real chemistry simulation (kinetics, energies, 3D models), randomness or timed reactions, a periodic-table collection as separate feature (may come later), sounds, a new bottom-nav tab, currency or unlocks bought with anything, real-world experiment instructions with dangerous substances, multiplayer or sharing of discoveries.
