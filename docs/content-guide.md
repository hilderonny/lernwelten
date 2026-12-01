# Content guide

Binding rules for all learning content (hand-written or AI-generated).
`scripts/generate-lesson.mjs` sends this file to the model as its instructions,
so changes here directly change generated content. Change deliberately.

## Language and tone
- All learner-facing text is **German**, natural and correct, informal address **„du“**.
- Friendly, encouraging, never condescending. No sarcasm, no pressure ("schnell!", "nur noch heute").
- Match vocabulary and sentence length to the target age. Under 12: short sentences, everyday examples.
- Technical terms are introduced before they are tested.

## Accuracy
- Only well-established facts. No contested claims, no edge cases presented as rules.
- If a simplification is needed for the age group, it must not be wrong (simplify, don't falsify).
- Numbers, dates and names must be exact. Physics uses SI units with German notation (Komma als Dezimaltrenner).
- Programming content: code snippets must be valid for the stated language/version.

## Lesson structure
- One lesson = one focused topic, 6–10 exercises, playable in about 3–5 minutes.
- `intro`: 1–3 sentences that teach the core idea before the first exercise.
- Difficulty rises gradually: recognise → recall → apply.
- Mix at least 4 different exercise types per lesson. Don't use the same type more than twice in a row.
- Every exercise has an `explanation` (1–2 sentences) that teaches *why*, not just repeats the answer.

## Exercise type rules
| Type | Rules |
|---|---|
| `choice` | 3–4 options, exactly one correct, plausible distractors of similar length. No "alle oben genannten". |
| `multi` | 4–5 options, 2–3 correct. Prompt makes clear that several answers are possible. |
| `truefalse` | A single, unambiguous statement. No double negations. |
| `gap` | Exactly one `___` per entry in `answers`. 2–3 distractors that fit grammatically but are wrong. |
| `order` | 3–6 items listed in the **correct** order (the app shuffles). The order must be objectively determined. |
| `match` | 3–5 pairs, every right side unique. |
| `input` | Answer is 1–3 words. List common spelling variants in `answers` (grading ignores case and extra spaces). |

## Safety and appropriateness
- No violence, discrimination, frightening or adult content, also not in examples.
- History: describe difficult topics factually and age-appropriately, no glorification.
- No real persons in invented anecdotes. No brands as examples unless the topic requires it.
- AI-literacy worlds teach responsible use (fact checking, privacy, no sharing of personal data).

## World design (for authors)
- A world has one subject area, a recommended age range (advisory only) and its own theme colours/icon.
- Units group 3–8 lessons along a learning path; the last lesson of a unit may be a review.
