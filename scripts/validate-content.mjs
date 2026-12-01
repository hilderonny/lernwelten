#!/usr/bin/env node
// Validates every world.json and lesson JSON against the shared schemas
// and checks cross references (world units -> lesson files).
import { readdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { World, Lesson } from '../src/content/schema.js'

const root = new URL('../src/content/worlds/', import.meta.url).pathname
let errors = 0
const fail = (where, msg) => { errors++; console.error(`✗ ${where}: ${msg}`) }

for (const dir of await readdir(root)) {
  const worldPath = join(root, dir, 'world.json')
  const w = World.safeParse(JSON.parse(await readFile(worldPath, 'utf8')))
  if (!w.success) { fail(worldPath, w.error.message); continue }
  if (w.data.id !== dir) fail(worldPath, `id "${w.data.id}" must match folder "${dir}"`)

  for (const id of w.data.units.flatMap((u) => u.lessons)) {
    const p = join(root, dir, 'lessons', `${id}.json`)
    if (!existsSync(p)) { fail(worldPath, `missing lesson file ${id}.json`); continue }
    const l = Lesson.safeParse(JSON.parse(await readFile(p, 'utf8')))
    if (!l.success) { fail(p, l.error.message); continue }
    for (const ex of l.data.exercises) {
      if (ex.type === 'choice' && ex.answer >= ex.options.length) fail(p, `${ex.id}: answer index out of range`)
      if (ex.type === 'multi' && ex.answers.some((i) => i >= ex.options.length)) fail(p, `${ex.id}: answer index out of range`)
      if (ex.type === 'gap' && ex.text.split('___').length - 1 !== ex.answers.length) fail(p, `${ex.id}: placeholder count != answers`)
    }
  }
}

if (errors) { console.error(`\n${errors} problem(s) found.`); process.exit(1) }
console.log('✓ All content valid.')
