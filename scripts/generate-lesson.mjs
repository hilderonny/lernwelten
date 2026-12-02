#!/usr/bin/env node
// Generates a lesson JSON with Claude (build time only — no API key ships
// with the app). Output is validated against the shared Zod schema.
//
// Usage:
//   node scripts/generate-lesson.mjs --world physics-mechanics --id lever \
//     --topic "Das Hebelgesetz" --age 12-14 [--exercises 8] [--add-to u1]
//
// Requires ANTHROPIC_API_KEY (or an `ant auth login` profile).
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { join } from 'node:path'
import { Lesson, Outline, EXERCISE_TYPES, exercisesOf } from '../src/content/schema.js'
import { checkLesson } from '../src/content/checks.js'

const { values: args } = parseArgs({
  options: {
    world: { type: 'string' },
    id: { type: 'string' },
    topic: { type: 'string' },
    age: { type: 'string' },
    exercises: { type: 'string', default: '8' },
    'add-to': { type: 'string' },
    force: { type: 'boolean', default: false },
  },
})
if (!args.world || !args.id || !args.topic) {
  console.error('Usage: --world <id> --id <lessonId> --topic "<topic>" [--age 10-12] [--exercises 8] [--add-to <unitId>]')
  process.exit(1)
}

const worldDir = new URL(`../src/content/worlds/${args.world}/`, import.meta.url).pathname
const worldPath = join(worldDir, 'world.json')
if (!existsSync(worldPath)) throw new Error(`World not found: ${worldPath}`)
const world = JSON.parse(await readFile(worldPath, 'utf8'))
const outPath = join(worldDir, 'lessons', `${args.id}.json`)
if (existsSync(outPath) && !args.force) throw new Error(`${outPath} exists (use --force to overwrite)`)

const [minAge, maxAge] = (args.age ?? `${world.audience.minAge}-${world.audience.maxAge}`).split('-').map(Number)

const guide = await readFile(new URL('../docs/content-guide.md', import.meta.url), 'utf8')
const system = `You write short, game-like learning lessons for a mobile learning app.
A lesson is a sequence of steps: learn cards (type "learn") that teach, and exercises (types: ${EXERCISE_TYPES.join(', ')}) that test what the cards taught.
Follow this content guide exactly:

${guide}`

// Optional curriculum context: the whole outline plus this lesson's entry.
const outlinePath = join(worldDir, 'outline.json')
let outlineContext = ''
if (existsSync(outlinePath)) {
  const outline = Outline.parse(JSON.parse(await readFile(outlinePath, 'utf8')))
  const entry = outline.units.flatMap((u) => u.lessons).find((l) => l.id === args.id)
  outlineContext = `\n\nWorld outline (curriculum; only use concepts from this lesson or earlier ones):
${JSON.stringify(outline, null, 2)}`
  if (entry) outlineContext += `\n\nThis lesson's outline entry — cover all goals:\n${JSON.stringify(entry, null, 2)}`
}

const user = `World: "${world.title}" (${world.category}) — ${world.description}
Lesson id: "${args.id}"
Topic: ${args.topic}
Target age: ${minAge}-${maxAge}
Number of exercises (plus learn cards): ${args.exercises}
Set "audience" to {"minAge": ${minAge}, "maxAge": ${maxAge}}.${outlineContext}`

const client = new Anthropic()
const response = await client.beta.messages.parse({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  output_config: { effort: 'medium', format: betaZodOutputFormat(Lesson) },
  // Re-run on a fallback model if the request is declined by a safety classifier.
  betas: ['server-side-fallback-2026-07-01'],
  fallbacks: 'default',
  system,
  messages: [{ role: 'user', content: user }],
})

if (response.stop_reason === 'refusal') throw new Error(`Refused: ${JSON.stringify(response.stop_details)}`)
if (response.stop_reason === 'max_tokens') throw new Error('Output truncated (max_tokens)')

const lesson = Lesson.parse({ ...response.parsed_output, id: args.id })
for (const msg of checkLesson(lesson)) console.warn(`⚠ ${msg}`)
await mkdir(join(worldDir, 'lessons'), { recursive: true })
await writeFile(outPath, JSON.stringify(lesson, null, 2) + '\n')
console.log(`✓ Wrote ${outPath} (${exercisesOf(lesson).length} exercises)`)

if (args['add-to']) {
  const unit = world.units.find((u) => u.id === args['add-to'])
  if (!unit) throw new Error(`Unit ${args['add-to']} not in world`)
  if (!unit.lessons.includes(args.id)) unit.lessons.push(args.id)
  await writeFile(worldPath, JSON.stringify(world, null, 2) + '\n')
  console.log(`✓ Added to unit ${unit.id}`)
}
console.log('Review the file before committing — AI content can contain errors.')
