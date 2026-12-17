// Content schemas shared by the app (runtime validation) and the
// build scripts (AI generation + validation).
import { z } from 'zod'
import { PRIMARY_KEYS, ACCENT_KEYS } from '../pixel/palette.js'

const base = {
  id: z.string().describe('Unique id within the lesson, e.g. "e1"'),
  explanation: z.string().describe('Short explanation shown after answering'),
  code: z.string().optional().describe('Code snippet shown as a code block below the prompt'),
  format: z.enum(['text', 'code']).optional().describe('"code" renders answer elements (options, gap text and chips, order and match items) in monospace; default "text"'),
}

export const ChoiceExercise = z.object({
  ...base,
  type: z.literal('choice'),
  prompt: z.string(),
  options: z.array(z.string()).min(2).max(5),
  answer: z.number().int().describe('Index of the correct option'),
})

export const MultiExercise = z.object({
  ...base,
  type: z.literal('multi'),
  prompt: z.string(),
  options: z.array(z.string()).min(3).max(6),
  answers: z.array(z.number().int()).min(1).describe('Indices of all correct options'),
})

export const TrueFalseExercise = z.object({
  ...base,
  type: z.literal('truefalse'),
  statement: z.string(),
  answer: z.boolean(),
})

export const GapExercise = z.object({
  ...base,
  type: z.literal('gap'),
  prompt: z.string(),
  text: z.string().describe('Text with one or more "___" placeholders'),
  answers: z.array(z.string()).min(1).describe('Correct word per placeholder, in order'),
  distractors: z.array(z.string()).describe('Wrong words added to the word bank'),
})

export const OrderExercise = z.object({
  ...base,
  type: z.literal('order'),
  prompt: z.string(),
  items: z.array(z.string()).min(3).max(7).describe('Items in the CORRECT order'),
})

export const MatchExercise = z.object({
  ...base,
  type: z.literal('match'),
  prompt: z.string(),
  pairs: z.array(z.object({ left: z.string(), right: z.string() })).min(3).max(5),
})

export const InputExercise = z.object({
  ...base,
  type: z.literal('input'),
  prompt: z.string(),
  answers: z.array(z.string()).min(1).describe('Accepted answers (case-insensitive)'),
})

export const Exercise = z.discriminatedUnion('type', [
  ChoiceExercise, MultiExercise, TrueFalseExercise, GapExercise,
  OrderExercise, MatchExercise, InputExercise,
])

export const EXERCISE_TYPES = Exercise.options.map((o) => o.shape.type.value)

// Teaching card shown between exercises; not graded, no hearts, no XP.
export const LearnStep = z.object({
  id: z.string().describe('Unique id within the lesson, e.g. "l1"'),
  type: z.literal('learn'),
  title: z.string().optional().describe('Short heading of the card'),
  text: z.string().describe('Teaching text. A blank line starts a new paragraph; `backticks` mark inline code'),
  code: z.string().optional().describe('Example code shown as a code block below the text'),
  tip: z.string().optional().describe('"Merke" box: the one key fact of this card'),
  image: z.object({
    sprite: z.string().regex(/^ill-[a-z0-9-]+$/).describe('Id of an existing 64×48 illustration of this world, "ill-<world>-<name>"'),
    alt: z.string().min(3).max(120).describe('German description of the picture for screen readers'),
  }).optional().describe('Pixel illustration above the title; only an illustration that already exists, only where it helps understanding'),
})

// A lesson is a sequence of learn cards and exercises.
export const Step = z.discriminatedUnion('type', [LearnStep, ...Exercise.options])

export const isExercise = (step) => step.type !== 'learn'
export const exercisesOf = (lesson) => lesson.steps.filter(isExercise)

export const Audience = z.object({
  minAge: z.number().int(),
  maxAge: z.number().int(),
}).describe('Recommended age range; informational only, never a lock')

export const Lesson = z.object({
  id: z.string(),
  title: z.string(),
  intro: z.string().describe('One sentence on the start screen: what you will learn'),
  audience: Audience.optional(),
  steps: z.array(Step).min(5).describe('Learn cards and exercises in play order; starts with a learn card'),
})

// Map tilesets (src/pixel/biomes/<id>.js). New biome → tileset first, then add it here.
export const BIOMES = ['jungle', 'roman', 'desert', 'tech', 'library', 'reiseland']

const Theme = z.object({
  primary: z.enum(PRIMARY_KEYS).describe('Palette key; buttons with white text'),
  accent: z.enum(ACCENT_KEYS).describe('Palette key; bars and highlights with dark text'),
  biome: z.enum(BIOMES).describe('Map tileset; also sets the page background'),
  icon: z.string().describe('Emoji'),
})

// A world is a subject area (e.g. Python, Geschichte). Worlds are always open.
export const World = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.enum(['programming', 'school', 'language', 'ai', 'other']),
  theme: Theme,
  areas: z.array(z.string()).describe('Area ids in display order'),
})

// Instance config of a deployment (src/instance.json): which worlds a fork
// shows and an optional tagline under the brand. Upstream: { "worlds": "all" }.
export const Instance = z.object({
  worlds: z.union([z.literal('all'), z.array(z.string()).min(1)]).describe('"all" or world ids in display order'),
  tagline: z.string().max(60).optional().describe('Shown under "Lernwelten" in the header, e.g. "Klasse 7b – Biologie"'),
}).strict()

// An area is one learning path inside a world (e.g. "Einsteiger").
export const Area = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  audience: Audience,
  theme: Theme.partial().optional().describe('Overrides the world theme field by field'),
  badgeIcon: z.string().optional().describe('Sprite id of the 16×16 badge symbol (src/pixel/sprites/area-icons.js); default: biome landmark'),
  unlock: z.object({
    minLevel: z.number().int().optional(),
    after: z.array(z.string()).optional().describe('Areas that must be done first, as "<worldId>/<areaId>"'),
  }).default({}),
  lessons: z.array(z.string()).describe('Lesson ids in path order (only lessons whose file exists)'),
})

// Curriculum of an area (outline.json). Not loaded by the app at runtime,
// only by the content checker, the generator and the dev review page.
export const Outline = z.object({
  worldId: z.string(),
  areaId: z.string(),
  lessons: z.array(z.object({
    id: z.string(),
    title: z.string(),
    topic: z.string().describe('One sentence: what the lesson covers'),
    goals: z.array(z.string()).min(1).describe('Checkable "Du kannst …" statements'),
  })).min(1),
})
