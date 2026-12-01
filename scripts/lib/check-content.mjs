// Content checks shared by `npm run validate` and the test suite.
// Returns a list of problems; empty list = all content valid.
import { readdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { World, Lesson } from '../../src/content/schema.js'

export const WORLDS_DIR = new URL('../../src/content/worlds/', import.meta.url).pathname

export function checkExercise(ex) {
  const problems = []
  if (ex.type === 'choice' && ex.answer >= ex.options.length) problems.push(`${ex.id}: answer index out of range`)
  if (ex.type === 'multi' && ex.answers.some((i) => i >= ex.options.length)) problems.push(`${ex.id}: answer index out of range`)
  if (ex.type === 'gap' && ex.text.split('___').length - 1 !== ex.answers.length) problems.push(`${ex.id}: placeholder count != answers`)
  if (ex.type === 'order' && new Set(ex.items).size !== ex.items.length) problems.push(`${ex.id}: duplicate order items`)
  if (ex.type === 'match' && new Set(ex.pairs.map((p) => p.right)).size !== ex.pairs.length) problems.push(`${ex.id}: duplicate match targets`)
  return problems
}

export async function checkContent(root = WORLDS_DIR) {
  const problems = []
  const add = (where, msg) => problems.push(`${where}: ${msg}`)
  const worldIds = new Set()

  for (const dir of await readdir(root)) {
    const worldPath = join(root, dir, 'world.json')
    const w = World.safeParse(JSON.parse(await readFile(worldPath, 'utf8')))
    if (!w.success) { add(worldPath, w.error.message); continue }
    worldIds.add(w.data.id)
    if (w.data.id !== dir) add(worldPath, `id "${w.data.id}" must match folder "${dir}"`)

    const lessonIds = w.data.units.flatMap((u) => u.lessons)
    if (new Set(lessonIds).size !== lessonIds.length) add(worldPath, 'duplicate lesson ids in units')
    for (const id of lessonIds) {
      const p = join(root, dir, 'lessons', `${id}.json`)
      if (!existsSync(p)) { add(worldPath, `missing lesson file ${id}.json`); continue }
      const l = Lesson.safeParse(JSON.parse(await readFile(p, 'utf8')))
      if (!l.success) { add(p, l.error.message); continue }
      if (l.data.id !== id) add(p, `id "${l.data.id}" must match file name`)
      const exIds = l.data.exercises.map((e) => e.id)
      if (new Set(exIds).size !== exIds.length) add(p, 'duplicate exercise ids')
      for (const ex of l.data.exercises) for (const msg of checkExercise(ex)) add(p, msg)
    }
  }
  return { problems, worldIds }
}
