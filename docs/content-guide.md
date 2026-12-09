# Content guide

Binding rules for all learning content (hand-written or AI-generated).
`scripts/generate-lesson.mjs` sends this file to the model as its instructions,
so changes here directly change generated content. Change deliberately.

## Language and tone
- All learner-facing text is **German**, natural and correct, informal address **„du“**.
- Friendly, encouraging, never condescending. No sarcasm, no pressure ("schnell!", "nur noch heute").
- Match vocabulary and sentence length to the target age (see „Age-appropriate teaching“).
- Technical terms are introduced before they are tested.
- **Teach before you test:** every fact, term or rule an exercise asks for must have been taught on a learn card of this lesson or in an earlier lesson. Explanations after answering only deepen; they never introduce what is tested.

## Age-appropriate teaching
Write for the **lower end** of the area's age range. What the learner can be expected to know and think:
| Age | Thinking | How to teach |
|---|---|---|
| 8–10 | Concrete; abstract terms need something tangible. | One idea per card, sentences ≤ 12 words. Every new concept gets an everyday **analogy** (box, note, light switch). Avoid symbols and jargon beyond what is taught. |
| 11–13 | Starts handling abstractions when anchored in something familiar. | Introduce every abstract concept (type, condition, case, tense) with an analogy, then the exact term. Name where a word comes from as a memory aid. Hide technical noise (e.g. explain `<class 'int'>` as „nur das Wort zählt“). |
| 14+ | Abstract reasoning, rules and exceptions. | Analogies optional; may state rules directly and compare cases. |
- **Analogies:** list them per world under „Subject rules“. Taken from the learner's everyday life (school, sport, kitchen, games), not from adult work life. One analogy per concept and **reuse it** across lessons of the world (e.g. variable = Kiste, `str` = Zettel); never switch images for the same thing. Say where the analogy stops if that matters for the exercises.
- **Cognitive load:** at most one new term per card; new symbols or syntax always next to an example. Exercises on a new idea start with recognising (`choice`, `truefalse`) before recall (`input`, `gap`).
- **Prior knowledge:** assume only what earlier lessons taught and what the school curriculum gives by that age (e.g. no negative numbers, percentages or English grammar terms at 10).
- **Abstract output or notation** (error messages, technical formats, grammar tables) is shown once and explained in plain words; exercises ask for the essential part only.

## Accuracy
- Only well-established facts. No contested claims, no edge cases presented as rules.
- If a simplification is needed for the age group, it must not be wrong (simplify, don't falsify).
- Numbers, dates and names must be exact. Physics uses SI units with German notation (Komma als Dezimaltrenner).
- Programming content: code snippets must be valid for the stated language/version.

## Lesson structure
- One lesson = one focused topic, 3–5 learn cards and 6–10 exercises, playable in about 5–8 minutes.
- `intro`: one sentence on the start screen saying what the learner will learn („Du lernst, …"). It teaches nothing; teaching happens on learn cards.
- `steps` interleave **learn cards** and exercises: teach one idea on a card, then test it with 1–3 exercises, then the next card. The lesson starts with a learn card and ends with an exercise; at most 4 exercises in a row.
- Difficulty rises gradually: recognise → recall → apply.
- Mix at least 4 different exercise types per lesson. Don't use the same type more than twice in a row.

### Learn cards (`type: "learn"`)
- `title`: short heading. `text`: 2–5 short sentences (max. 600 characters) explaining **one** idea with an everyday example; a blank line (`\n\n`) starts a new paragraph, `` `backticks` `` mark inline code. There is no other markup: no bold (`**` shows literally), a single `\n` renders as a space; write short lists as one paragraph per line (separated by `\n\n`). Backticks also work in a lesson's `intro`, every `prompt`, `truefalse.statement`, `choice`/`multi` options and `explanation` (not when the exercise has `format: "code"`: then options and statement are shown literally in monospace).
- `code` (optional): an example snippet shown below the text — show what you explain.
- `tip` (optional): the one key fact as a „Merke"-sentence; this is what the following exercises check.
- `image` (optional): `{ "sprite": "ill-<world>-<name>", "alt": "…" }`, a 64×48 pixel illustration above the title. Only where a picture clearly helps understanding (a building, an animal, a scene, a structure), never as decoration; at most 1 per card, as a guideline ≤ 2 per lesson. Only reference illustrations that exist in `src/pixel/sprites/illustrations/<world>.js` (new ones are drawn with `/pixel-art illustration <world> <name>`; the API generator must not set `image`). `alt` (German, 3–120 characters) says what the picture shows, not what it means („Eine römische Domus mit Atrium und Garten“).
- Cards are read once, are not graded and cost no hearts. Write them for someone who has never heard of the topic.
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

### Code in exercises
- Every type may have `code`: a snippet shown as a code block below the prompt (no syntax highlighting; keep lines ≤ 40 characters where possible, long lines scroll inside the block).
- `format: "code"` renders the answer elements (options, gap text and chips, order items, match items, statement, input) in monospace. Use it whenever answers are code or program output; otherwise omit it (default `text`).
- Put the snippet in `code`, not in `prompt`. In `gap` exercises with code, the `___` placeholders go into `text` (which then holds the code).
- Use `\n` for line breaks and spaces (never tabs) for indentation in JSON strings.

## Safety and appropriateness
- No violence, discrimination, frightening or adult content, also not in examples.
- History: describe difficult topics factually and age-appropriately, no glorification.
- No real persons in invented anecdotes. No brands as examples unless the topic requires it.
- AI-literacy worlds teach responsible use (fact checking, privacy, no sharing of personal data).

## World and area design (for authors)
- A **world** is one subject area (Python, Geschichte, …) with its own theme: `primary`/`accent` palette keys, an emoji `icon` and a `biome` – the map tileset of its areas (`jungle`, `roman`, `desert`, `tech`, `library` (building interiors); list in `BIOMES`, `src/content/schema.js`). Pick the biome that fits the subject; if none fits, use the closest and ask the owner for a new one (`/pixel-art`).
- An **area** is one learning path in a world (e.g. „Einsteiger“, „Fortgeschritten“) with a recommended age range (advisory only) and optional prerequisites (`unlock.after`, also areas of other worlds). An area may override single theme fields (e.g. a different `biome` for one path).
- Order areas from basic to advanced; a follow-up area starts where its prerequisites end and does not repeat them.

## Outline
The curriculum of an area lives in `areas/<area>/outline.json` (schema `Outline`) and is approved by the owner before lessons are written.
- **Learning path:** the first lesson needs only the prerequisite areas (or no prior knowledge); every lesson builds only on earlier ones.
- **Progression:** one new idea per lesson; later lessons combine earlier ideas. Plan a review lesson every 5–8 lessons and at the end of the area.
- **Size:** 6–10 lessons per new area; extend later rather than planning everything at once.
- **Ids:** short kebab-case English, unique within the area, never changed once a lesson file exists (save games reference them).
- `topic`: one sentence what the lesson covers. `goals`: 2–4 checkable statements starting with „Du kannst …" (e.g. „Du kannst vorhersagen, was `print("Hi")` ausgibt."). Every goal must be testable by exercises.
- `area.json` `lessons` lists only lessons whose file exists, in outline order.

## Subject rules

### Python
- Python 3 only. Learners **read, understand and predict** code; they never have to type or run whole programs.
- Expected outputs must be exact (spaces, quotes, line breaks, `True`/`False`, `3.0` vs `3`). Trace every snippet line by line before writing the answer.
- Start with `print`, variables and data types (`int`, `float`, `str`, `bool`); then operators, input/strings, conditions, loops, lists, functions.
- Use `code` + `format: "code"` for all code and outputs. Use German example values (names, words) but English Python keywords and built-ins.
- Typical tasks: predict output (`choice`/`input`), find the bug, complete code (`gap`), order lines (`order`), match code to output (`match`).
- Run every snippet without `input` in a real Python 3 interpreter and compare with the stated output.
- **Analogies in use** (world `python`, all areas; reuse them, add new ones here):
  | Concept | Analogy |
  |---|---|
  | Program | recipe (Rezept), executed top to bottom |
  | Variable | box with a name tag (Kiste mit Namensschild); a new value replaces the old one; `b = a` puts a copy in `b` |
  | `int` / `float` / `str` / `bool` | counting apples / weighing flour / a note with text (Zettel) / a light switch |
  | `//` and `%` | sharing 7 biscuits between 2 children: 3 each, 1 left over |
  | `input` / `int()` | the answer arrives as a note; you can't calculate with a note |
  | Comparison | yes/no question, answered with the light switch |
  | `and` / `or` / `not` | pool only with sun *and* holidays / ice cream if strawberry *or* chocolate / flip the switch |
  | `if` / `else` / `elif` | bouncer (Türsteher) / second door / several doors, the first that opens |
  | Binary search | looking up a word in a dictionary (Wörterbuch): open in the middle, discard one half |
  | Bubble sort / insertion sort | largest element rises like a bubble / sorting playing cards in your hand |

### HTML and CSS (world `html`)
- HTML5 and plain CSS only; no JavaScript, no frameworks. Learners **read, complete and predict** markup („Was zeigt der Browser?“); they never need an editor.
- Use `code` + `format: "code"` for all markup. Lowercase tags, double-quoted attributes, 2-space indentation, valid nesting; German example texts.
- Teach semantic tags (`header`, `nav`, `main`, `footer`) instead of `div` soup; images always with a meaningful `alt`.
- Describe browser output in words or as a short text sketch; never claim pixel-exact rendering.
- Running image: **building a house** – HTML is the frame/walls (Gerüst), tags are building blocks with an opening and a closing part, links are doors, images are windows, CSS is paint and furniture, the site plan is the floor plan (Bauplan).
- **Analogies in use** (reuse them, add new ones here):
  | Concept | Analogy |
  |---|---|
  | Tag pair | box with lid: `<p>` opens, `</p>` closes |
  | Nesting | boxes inside boxes; the inner one must close first |
  | Attribute | label on the box with extra information |
  | Heading levels `h1`–`h6` | table of contents in a school book: chapter → sub-chapter |
  | Empty element (`br`, `img`) | a single building block, not a box: nothing inside, so no lid |
  | `ul` / `ol` | shopping list (order doesn't matter) / steps of a recipe (order matters) |
  | `head` / `body` | sign at the building site with information about the house / the rooms you walk through |
  | External / internal link | front door to another house (full address with `https://`) / room door inside your own house (file name) |
  | Image link (`img` in `a`) | a window that is also a door |
  | `alt` text | describing the picture to a friend on the phone |
  | Table (`table`, `tr`, `td`) | school timetable (Stundenplan): rows, columns, boxes |
  | CSS rule (selector, property, value) | an order to the painter: which parts / what to change / how |
  | Hex colour `#rrggbb` | three paint pots red, green, blue: `00` = nothing, `ff` = full (screen mixes light, so all full = white) |
  | Class (`class`, `.name`) | a sticker on the box; the painter only paints boxes with that sticker |
  | Box model (`padding`, `border`, `margin`) | a parcel: padding inside, cardboard wall, space to the next parcel on the shelf |
  | `%` widths | pizza: 100 % whole, 50 % half, 25 % quarter of the surrounding box |
  | Cascade (later rule wins) | painting a wall twice: the last coat is on top; a more exact order (sticker) beats a general one |
  | `header` / `main` / `footer` | entrance with name plate / living area / small print at the bottom of a poster |
  | `section` / `article` | a room with one topic / a newspaper article you could cut out and pin up |
  | `nav` | hallway leading to all rooms |
  | Form (`form`, `label`, `button`) | letterbox: name plate on it, dropping the letter in |
  | `checkbox` / `radio` | survey sheet with several crosses / old radio buttons: pressing one pops the other out |
  | `select` / `textarea` | menu card, pick one dish / blank sheet of letter paper |
  | Accessibility | a ramp next to the stairs |

### Python, area ages 15+
- The world `python` targets ages 15–18: state rules directly, compare cases, analogies optional (the table below is for younger audiences). Faster pace: one lesson may cover a small group of related ideas (e.g. `while` and `for`).
- Include typical pitfalls as exercises: mutable default values, integer vs float division, off-by-one in `range`, aliasing of lists.

### Latin
- World `latein`: lessons follow the invented siblings **Quintus and Livia** (about 12 years old) and their family in Rome around 100 n. Chr.; their parents are **Marcus** and **Cornelia**, the slave **Syrus**, the dog **Ferox**. Example sentences use these characters where it fits. Never take characters or texts from published textbooks.
- School Latin, first year of learning (vocabulary and grammar as in common German textbooks for year 1). No macrons (write `amare`, not `amāre`).
- Translations are `input` exercises with **several accepted variants** in `answers` (synonyms, word order, with/without article: "der Sklave", "Sklave").
- Grammar terms in German school terminology (Nominativ, Akkusativ, a-Deklination, Infinitiv …).
- Introduce every word before testing it; repeat vocabulary from earlier lessons.
- Address forms: avoid the vocative of names in -us (it would be `Quinte`, `Marce`); address Livia/Cornelia or use no name.
- **Analogies in use** (world `latein`, all areas; reuse them, add new ones here):
  | Concept | Analogy |
  |---|---|
  | Declension / conjugation | word family (Familie): words with the same ending change by the same rules |
  | Cases as roles | football match: Nominativ = player at the ball (Wer?), Akkusativ = the ball (Wen/was?), Dativ = teammate who receives the pass (Wem?) |
  | Genitiv | name tag on your gym bag (Turnbeutel): whose is it? |
  | Ablativ | toolbox (Werkzeugkasten): womit? |
  | Personal endings | signature (Unterschrift) under a message: the ending tells who acts |
  | Adjective agreement | partner look (Partnerlook) |
  | Neuter Nom = Akk | twins (Zwillinge) |
  | `-ne` | a question mark hung on the first word |
  | Imperativ | coach shouting commands (Trainer) |
  | Preposition + case | sign on the door that decides the case; `in` + Akk = arrow (Pfeil, wohin?), `in` + Abl = point (Punkt, wo?) |
  | Perfekt / Imperfekt | photo (one event) / film running in the background |

### German grammar (world `deutsch`)
- Ages 9–14, German school grammar for native speakers (grades 4–8). Areas: `wortarten` (9–11) → `verben` and `faelle` (10–12/13, both after `wortarten`) → `satzbau` (11–14) → `satzzeichen` (12–14). Content is based on the help pages of the project `computerlinguistik` (`app/hilfe/*.md`), simplified for the age.
- Side area `chat` („Der Plapperspiegel“, 10–14, open from the start): Grammatikus' great-niece **Mila** (13) gives him a magic mirror showing chats; he takes slang literally (hat off at „no cap“, scissors at „Schere“, cheese at „gute Käse“). Teaches German and English chat abbreviations and youth words with their meaning, the register idea (slang fits chats with friends, not essays) and handling Ragebait. Only meanings confirmed by current sources (Langenscheidt Jugendwort lists, press articles, Wikipedia netjargon list; state 2026); vulgar or sexual terms are excluded (e.g. goonen, sybau, wtf). Update when words go out of use or a new Jugendwort is chosen.
- Story: the absent-minded wizard **Meister Grammatikus** botched a spell and lost his grammar; he mixes up word classes, endings and word order in his library. The learner helps him get it back (each lesson restores a piece). His owl **Kasimir** comments now and then. Example sentences may use them, but most examples are everyday sentences from the learner's life. Grammatikus' wrong sentences are clearly marked as wrong.
- Terms: German school terms first, the Latin term next to it on the first use: „Nomen (Namenwort)“, „Nominativ (1. Fall, Wer oder was?)“. Use the terms of the help pages (Nomen, Verb, Adjektiv, Artikel, Pronomen, Präposition, Konjunktion, Subjunktion, Adverb …). Field model terms (Vorfeld, Mittelfeld, Satzklammer) only in `satzbau`, explained with the analogy.
- Correct standard German (current official spelling, new comma rules). Where two variants are correct (e.g. „spiel!“ / „spiele!“, optional comma), accept both or avoid the case.
- `input` answers: single words or short forms, all correct variants in `answers`; never require whole sentences to be typed exactly.
- **Analogies in use** (world `deutsch`, all areas; reuse them, add new ones here):
  | Concept | Analogy |
  |---|---|
  | Word classes | shelves (Regalfächer) of the word shelf: every word has its compartment |
  | Open / closed word classes | a shelf that keeps growing / a box with a fixed set (like the pieces of a chess set) |
  | Article | companion (Begleiter) walking in front of the noun |
  | Personal endings | signature (Unterschrift): the ending tells who acts |
  | Strong verbs (Ablaut) | a spell that changes the vowel (Verwandlung); weak verbs follow a recipe (Rezept) |
  | Cases as roles | football match: Nominativ = player at the ball (Wer?), Akkusativ = the ball (Wen/was?), Dativ = teammate who receives the pass (Wem?) |
  | Genitiv | name tag on your gym bag (Turnbeutel): whose is it? |
  | Agreement (Kongruenz) | partner look (Partnerlook) |
  | Adjective endings (weak / strong) | the flag (Fahne) of the case: whoever goes first carries it; after der/dem/den the adjective only needs -e/-en, without article (or after ein without ending) the adjective carries it |
  | Preposition + case | sign on the door that decides the case; Wechselpräposition: arrow (Pfeil, wohin? → Akkusativ) / point (Punkt, wo? → Dativ) |
  | Valency | a spell's recipe: the verb says which ingredients (Ergänzungen) it needs |
  | Adverbials vs. complements | spices (Gewürze): optional extras, the ingredients are required |
  | Choosing a reading | a detective checking all suspects: keep the reading all rules fit |
  | Tenses (Präsens / Präteritum / Futur) | candles: one burning now, one already burnt down, one still new |
  | Imperativ | Grammatikus commanding his magic broom (Zauberbesen) |
  | Sentence bracket (Satzklammer), separable verbs | bookends (Buchstützen) holding the books of the Mittelfeld: „ruft … an“ |
  | Sentence parts (Satzglieder) | train carriages: they move as a whole (Umstellprobe) |
  | Subordinate clause | a bike trailer (Fahrradanhänger): cannot drive alone |
  | Readings (Lesarten) | one word, several costumes (Verkleidungen) |
  | Youth language / register | a secret code among friends; sportswear: fine on the football pitch, not at a wedding |
  | Ragebait | a bait (Köder) for anger: whoever bites helps the post |

### History
- World `rom` (ancient Rome, ages 12–16): areas are chronological (`origins` → `republic` → `empire` → `legacy`) plus the parallel `daily-life`. Clearly separate **legend** (Romulus and Remus, Aeneas) from **archaeological evidence**. Slavery, violence and war are treated factually and without glorification (see Safety). Area `inscriptions` uses only Latin taught in area `latein/salve` plus abbreviations taught on its learn cards; quote real inscriptions only with exact, verified wording (e.g. SPQR, D M = Dis Manibus).
- **Analogies in use** (world `rom`, all areas; reuse them, add new ones here):
  | Concept | Analogy |
  |---|---|
  | Legend (Sage) | Stille Post |
  | Ford (Furt) / soil layers / post hole | stepping stones in a brook / a stack of exercise books / a footprint in the sand |
  | Republic, annual and paired offices, dictator | class representative elected for one year |
  | Senate / veto / cursus honorum | council of former class representatives / referee's whistle / rungs of a ladder |
  | pater familias / toga | team captain / club jersey |
  | Insula / impluvium / hypocaust | apartment block / rain barrel / underfloor heating |
  | Garum / wax tablet | ketchup or soy sauce / whiteboard |
  | Circus factions | football fans |
  | Legion and centuria / three battle lines / camp | school and classes / substitutions in sport / class trip with a fixed room plan |
  | Roads / allies | veins / the captain sets the line-up |
  | Soldiers loyal to their general | players loyal to their coach rather than the club |
  | Principate | captain who is also coach, referee and treasurer |
  | Biased sources | match report written by the opposing fans |
  | Limes / currency debasement / tetrarchy | stadium entrance control / watered-down juice / shared class duties |
  | Roman numerals / interpunct | paying with notes and coins / the space bar |
- German curriculum, grades 6/7. Start with early civilisations (Stone Age to early advanced civilisations, Egypt) and Ancient Greece; Rome comes later.
- Dates use the German convention „v. Chr." / „n. Chr."; give approximate dates as such („um 3000 v. Chr.").
- Only well-established facts; mark uncertainty in the explanation („Forscher vermuten …"). No legends presented as facts.
- `order` exercises are good for chronology; only use events whose order is undisputed.

### AI basics
- Topics: what AI is (and isn't), how models learn — intuitively, with examples, no maths —, limits (errors, invented facts, bias), responsible use: fact checking, privacy, copyright.
- **Vendor-neutral:** no product or company names unless needed for understanding; then neutral.
- Encourage critical but not fearful use. No claims about AI consciousness or feelings.
- Privacy rules are concrete and age-appropriate („Gib keine Adresse, Telefonnummer oder Passwörter ein.").
- World `ki` („KI verstehen“, ages 16–19, Gymnasium upper school): areas `how-ai-learns` → `language-models` → `working-with-ai` → `ai-society`, each requires the previous one. State concepts directly with exact terms (German term first, English in brackets where common: Überanpassung (overfitting)); simple arithmetic is fine (accuracy, weighted sum), no formulas beyond that.
- Legal content (EU AI Act, German copyright, Recht am eigenen Bild) stays at the level of established principles; hedge with „in der Regel“ where courts are still deciding; no legal advice for individual cases.
- **Analogies in use** (world `ki`, all areas; optional at 16+, reuse them):
  | Concept | Analogy |
  |---|---|
  | Test data vs. training data | a class test that only repeats the practice tasks measures memorising |
  | Reinforcement learning | training a dog with treats |
  | Shortcut learning | cows recognised by the green meadow, not by the animal |
  | Temperature | particles moving more wildly when hot |

### Animal welfare (world `tierschutz`)
- Ages 10–16 in three consecutive areas: `basics` (10–12, what animal welfare is), `everyday` (10–13, what you can do yourself), `society` (13–16, a shared task of society). Write `basics`/`everyday` for 10-year-olds (short sentences, analogies), `society` for 13.
- Factual and calm, never graphic: no images or descriptions of cruelty or slaughter in detail; no shock tactics. Contested topics (zoos, circus, meat, animal testing) show arguments of both sides; never tell learners what to eat or believe.
- Safety first: learners never confront people or touch injured wild animals alone; they involve a trusted adult, the Veterinäramt or, in emergencies, the police (110).
- German law and rules as established facts only (TierSchG §1, „Tiere sind keine Sachen“ 1990, Art. 20a GG 2002, puppies > 8 weeks, egg code, EU cosmetics ban 2013, chick culling ban 2022, CITES 1973).
- **Analogies in use** (world `tierschutz`, all areas; reuse them, add new ones here):
  | Concept | Analogy |
  |---|---|
  | Animal / species / nature protection | school: caring for each child / keeping the whole school / keeping the school building |
  | Five freedoms | what you need yourself to feel well |
  | Animal welfare law / Veterinäramt | rules of a football match / referee |
  | Animals are not things | a bicycle can be replaced, an animal feels |
  | Species-appropriate | shoes that fit your feet |
  | Group animal kept alone | living alone on an island; rabbit and guinea pig „speak different languages“ |
  | Egg code | a profile (Steckbrief) of the hens |
  | Native wild flowers / double flowers | a buffet for insects / an empty package |

### Geography (world `europa`)
- Ages 11–15. Write for 11-year-olds in `basics`, `countries`, `landscapes`, `records`; for 12 in `climate` and `people`.
- Only well-established facts. Where geographers draw lines differently (the eastern border of Europe, the borders of the large regions, which countries belong to which region), say so („meist“, „eine übliche Einteilung“) and only test unambiguous cases (e.g. no Greece in a Süd- vs. Südosteuropa question).
- Numbers rounded and marked as such („etwa 10 Millionen Quadratkilometer“); scales with spaces as thousands separators („1 : 1 000 000“).
- **Analogies in use** (world `europa`, all areas; reuse them, add new ones here):
  | Concept | Analogy |
  |---|---|
  | Eastern border of Europe / borders of large regions | a chalk line on the schoolyard / the quarters of a town |
  | Map / legend / colour steps of a physical map | view from an aeroplane window / key to a secret code / steps of a staircase |
  | Compass rose | clock face (N 12, O 3, S 6, W 9) |
  | Scale | model car 1 : 18 |
  | Grid (Gradnetz) / parallels / meridians | row and seat in the cinema / rings around a ball / lines between orange segments |
  | Ocean / marginal sea / inland sea | a large hall / an alcove open to the hall / a side room with a narrow door |
  | Peninsula | a jetty reaching into the water |
  | Scandinavia inside the Nordic countries | a class inside its school year (Klasse / Jahrgang) |
  | Plates of the earth's crust / their speed | puzzle pieces / as fast as fingernails grow |
  | Fold mountains | a tablecloth pushed together |
  | Mountain pass | the lowest point of a wall you climb over |
  | Glacier (flowing / carving and pushing rock) | a very thick, slow river / a giant snow shovel |
  | River system (main river, tributaries) | a tree (trunk and branches) |
  | Weather / climate | a single test grade / the report card grade |
  | Steep vs. flat sun rays | a torch held straight vs. slanted over a table |
  | Gulf Stream | a hot-water heating system |
  | Sea (stores heat, maritime climate) | a hot-water bottle |
  | Altitude zones | floors of a building |
  | Wax layer of hard-leaved plants | cling film keeping bread from drying out |
  | CO₂ in the air | a thicker blanket |
  | Language family | siblings who look alike |
  | Population density | the same number of children on a small or a large schoolyard |
  | Conurbation (Ballungsraum) | raindrops on a window running together into one puddle |
  | Industry next to the coal | a bakery right next to the mill |
  | Rotterdam | the entrance gate to Europe |
  | European cooperation (EU) | teams joining one club with common rules |
  | Schengen area | moving from room to room in the same flat |
  | Area vs. depth of a lake | paddling pool (large, shallow) vs. diving pool (small, deep) |
  | Flag | a team jersey (Trikot): colours and pattern show who it belongs to |
  | Coat of arms on a flag | the club badge on the jersey |
