# M2b: Teaching with learn cards

> Implemented in the same session it was planned (owner feedback after testing the HTML world on GitHub Pages). Kept as record of the decisions.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Problem | After a 1–3 sentence intro, lessons asked for knowledge that was never taught. |
| Teaching form | New step type `learn` (learn card) **interleaved** with exercises: one idea per card, then 1–3 exercises on it. Not a longer intro up front. |
| Lesson shape | `exercises` → `steps` (learn cards + exercises in play order). `intro` stays as one-sentence „Du lernst, …" on the start screen. |
| Learn card | `id`, `title?`, `text` (blank line = paragraph, `` `x` `` = inline code), `code?`, `tip?` („Merke"). Rendered as text nodes only (no HTML from content). |
| Game rules | Cards: „Verstanden" button, never re-queued, no hearts, no XP, count in progress bar. XP counts exercises only. No save change. |
| Checker (`checkLesson`) | unique step ids; first step learn; last step exercise; ≥ 2 learn cards; ≥ 4 exercises; ≤ 4 exercises in a row; learn text ≤ 600 chars. |
| Content rule | Teach before you test: everything an exercise asks was taught on a card of this or an earlier lesson. 3–5 cards, 6–10 exercises per lesson. |
| Existing content | The 3 sample lessons are rewritten with cards. |

## 2. Steps (done)
1. `schema.js`: `LearnStep`, `Step`, `Lesson.steps`, `exercisesOf`. `checks.js`: `checkLesson`; used by validator, review page, generator.
2. `LearnCard.vue`; `LessonView` plays cards; `ReviewView` shows cards and lesson warnings.
3. Content guide, skill `lektionen-erstellen` (coverage check), owner guide, architecture, assumptions 25–26.
4. Rewrite sample lessons; fixtures; tests for checker rules and wiring.

## 3. Do not build
Reopening earlier cards during a lesson (assumption 25), images on cards (M6), audio.
