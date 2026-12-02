# Content workflow (developers)

How worlds and lessons are created and extended with the project skills. Owner-facing version in German: `docs/inhalte-erstellen.md`. Content rules: `docs/content-guide.md`. Data shape: `src/content/schema.js`.

## Two skills, two stages

| | `/welt-gliedern <worldId>` | `/lektionen-erstellen <worldId> [unitId \| lessonId …]` |
|---|---|---|
| Purpose | Decide **what** is learned (curriculum) | Write the **content** of each lesson |
| Writes | `world.json` (title, theme, audience, units) and `outline.json` (units → lessons with `id`, `title`, `topic`, `goals[]`) | `lessons/<lessonId>.json` (learn cards + exercises covering the outline goals); adds the id to its unit in `world.json` |
| Gate | Owner approves the outline | Owner reviews on `#/review?world=<id>` (dev server) |
| Commit | `content: outline for <world>` | `content: <world> lessons <ids>` |

The split keeps the expensive part (lessons) behind an approved, cheap-to-change plan. A lesson only appears in the app once its id is listed in `world.json`.

Both skills can run in the same session; a fresh session is only recommended to keep context (tokens) small.

## Ids

- **World id** (skill argument, e.g. `python`): folder name under `src/content/worlds/` and `world.json` → `id`. Short, lowercase, kebab-case English.
- **Lesson ids** (e.g. `if-else`): file name and key in save games. Unique within the world.
- **Unit ids**: `u1`, `u2`, … in outline order.
- Ids are **stable**: saves reference world and lesson ids, so never rename or remove an id once a lesson file exists (unless the owner explicitly accepts losing that progress). Display names (`title`) can change any time.

## Extending an existing world

| Goal | Steps |
|---|---|
| New unit | `/welt-gliedern <world>` with the wish (e.g. "new unit loops, 4 lessons") → outline + `world.json` get the unit with `"lessons": []` → approve → `/lektionen-erstellen <world> u3` |
| Insert a lesson into a unit | `/welt-gliedern <world>` ("after `comparisons` in u2 add …") → approve → `/lektionen-erstellen <world> <newId>`. The validator only requires `world.json` lessons to be a subsequence of the outline, so inserting between existing lessons is safe. |
| Rewrite a lesson | `/lektionen-erstellen <world> <lessonId>` and say explicitly that it should be overwritten. Id stays the same. |
| Follow-up world | `/welt-gliedern <newWorldId>`; set `unlock.afterWorld` to the previous world's id. |

Without arguments `/lektionen-erstellen <world>` writes every outline lesson that has no file yet, so after extending the outline it only produces the new lessons.

Rules that always apply (checked by `npm run validate`, see `checkOutline` in `src/content/checks.js`):
- `world.json` units = outline units, same ids, same order.
- Each `world.json` unit lists only lessons with a file, in outline order.
- Every lesson file has an outline entry.

## Age-appropriate content

Lessons target the **lower end** of the world's age range (`docs/content-guide.md` → "Age-appropriate teaching"). Below 14 every abstract concept gets an everyday analogy, and an analogy is **reused** across the world, never replaced by another image for the same concept. Before writing a lesson, read the earlier lessons of the world and continue their analogies.

Analogies in use in `python`:

| Concept | Analogy |
|---|---|
| Program | recipe, executed top to bottom |
| Variable | box with a name tag; new value replaces the old one; `b = a` puts a copy in `b` |
| `int` / `float` / `str` / `bool` | counting apples / weighing flour / a note with text / a light switch |
| `//` and `%` | sharing 7 biscuits between 2 children: 3 each, 1 left over |
| `input` / `int()` | the answer arrives as a note; you can't calculate with a note |
| Comparison | yes/no question, answered with the light switch |
| `and` / `or` / `not` | pool only with sun *and* holidays / ice cream if strawberry *or* chocolate / flip the switch |
| `if` / `else` / `elif` | bouncer / second door / several doors, the first that opens |

When a skill introduces a new analogy, add it to this table in the same commit.

## Checks before committing

```
npm run validate   # schema, lesson rules, outline ↔ world consistency
npm test
```
For code worlds, run every snippet without `input` in the real interpreter and compare with the stated output.
