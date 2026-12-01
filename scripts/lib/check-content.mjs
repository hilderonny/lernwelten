// Content checks shared by `npm run validate` and the test suite.
// Returns a list of problems; empty list = all content valid.
import { readdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { World, Lesson, Outline } from '../../src/content/schema.js'
import { checkExercise, checkOutline } from '../../src/content/checks.js'

export { checkExercise }
export const WORLDS_DIR = new URL('../../src/content/worlds/', import.meta.url).pathname

const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'))

export async function checkContent(root = WORLDS_DIR) {
  const problems = []
  const add = (where, msg) => problems.push(`${where}: ${msg}`)
  const worldIds = new Set()

  for (const dir of (await readdir(root, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)) {
    const worldPath = join(root, dir, 'world.json')
    if (!existsSync(worldPath)) { add(join(root, dir), 'missing world.json'); continue }
    const w = World.safeParse(await readJson(worldPath))
    if (!w.success) { add(worldPath, w.error.message); continue }
    worldIds.add(w.data.id)
    if (w.data.id !== dir) add(worldPath, `id "${w.data.id}" must match folder "${dir}"`)

    const lessonIds = w.data.units.flatMap((u) => u.lessons)
    if (new Set(lessonIds).size !== lessonIds.length) add(worldPath, 'duplicate lesson ids in units')
    for (const id of lessonIds) {
      const p = join(root, dir, 'lessons', `${id}.json`)
      if (!existsSync(p)) { add(worldPath, `missing lesson file ${id}.json`); continue }
      const l = Lesson.safeParse(await readJson(p))
      if (!l.success) { add(p, l.error.message); continue }
      if (l.data.id !== id) add(p, `id "${l.data.id}" must match file name`)
      const exIds = l.data.exercises.map((e) => e.id)
      if (new Set(exIds).size !== exIds.length) add(p, 'duplicate exercise ids')
      for (const ex of l.data.exercises) for (const msg of checkExercise(ex)) add(p, msg)
    }

    // Outline is optional (old sample worlds have none).
    const outlinePath = join(root, dir, 'outline.json')
    if (existsSync(outlinePath)) {
      const o = Outline.safeParse(await readJson(outlinePath))
      if (!o.success) { add(outlinePath, o.error.message); continue }
      const lessonsDir = join(root, dir, 'lessons')
      const files = existsSync(lessonsDir)
        ? (await readdir(lessonsDir)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
        : []
      for (const msg of checkOutline(w.data, o.data, files)) add(outlinePath, msg)
    }
  }
  return { problems, worldIds }
}
