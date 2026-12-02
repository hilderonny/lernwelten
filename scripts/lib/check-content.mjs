// Content checks shared by `npm run validate` and the test suite.
// Returns a list of problems; empty list = all content valid.
import { readdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { World, Area, Lesson, Outline } from '../../src/content/schema.js'
import { checkExercise, checkLesson, checkOutline, checkAreaGraph } from '../../src/content/checks.js'
import { ILLUSTRATION_W, ILLUSTRATION_H } from '../../src/pixel/schema.js'
import { illustrationsByWorld } from './illustrations.mjs'

export { checkExercise }
export const WORLDS_DIR = new URL('../../src/content/worlds/', import.meta.url).pathname

const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'))
const subdirs = async (p) => existsSync(p)
  ? (await readdir(p, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)
  : []
const jsonIds = async (p) => existsSync(p)
  ? (await readdir(p)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
  : []

// Learn card images: the sprite exists in the lesson's own world module and is 64×48.
function checkImages(lesson, worldId, illustrations, used) {
  const msgs = []
  for (const step of lesson.steps) {
    if (step.type !== 'learn' || !step.image) continue
    const id = step.image.sprite
    used.add(id)
    const s = (illustrations.get(worldId) ?? []).find((x) => x.id === id)
    if (!s) {
      const other = [...illustrations].find(([, list]) => list.some((x) => x.id === id))?.[0]
      msgs.push(other
        ? `${step.id}: illustration "${id}" belongs to world "${other}", not "${worldId}"`
        : `${step.id}: unknown illustration "${id}"`)
    } else if (s.w !== ILLUSTRATION_W || s.h !== ILLUSTRATION_H) {
      msgs.push(`${step.id}: illustration "${id}" is ${s.w}×${s.h}, expected ${ILLUSTRATION_W}×${ILLUSTRATION_H}`)
    }
  }
  return msgs
}

export async function checkContent(root = WORLDS_DIR, { illustrations } = {}) {
  illustrations ??= await illustrationsByWorld()
  const problems = []
  const warnings = []
  const used = new Set()
  const add = (where, msg) => problems.push(`${where}: ${msg}`)
  const worldIds = new Set()
  const graph = [] // { ref, unlock } of every valid area

  for (const dir of await subdirs(root)) {
    const worldPath = join(root, dir, 'world.json')
    if (!existsSync(worldPath)) { add(join(root, dir), 'missing world.json'); continue }
    const w = World.safeParse(await readJson(worldPath))
    if (!w.success) { add(worldPath, w.error.message); continue }
    worldIds.add(w.data.id)
    if (w.data.id !== dir) add(worldPath, `id "${w.data.id}" must match folder "${dir}"`)

    const areasDir = join(root, dir, 'areas')
    const folders = await subdirs(areasDir)
    if (new Set(w.data.areas).size !== w.data.areas.length) add(worldPath, 'duplicate area ids')
    for (const f of folders) if (!w.data.areas.includes(f)) add(worldPath, `area folder "${f}" is not listed in areas`)

    for (const areaId of w.data.areas) {
      const areaDir = join(areasDir, areaId)
      const areaPath = join(areaDir, 'area.json')
      if (!existsSync(areaPath)) { add(worldPath, `listed area "${areaId}" has no ${join('areas', areaId, 'area.json')}`); continue }
      const a = Area.safeParse(await readJson(areaPath))
      if (!a.success) { add(areaPath, a.error.message); continue }
      if (a.data.id !== areaId) add(areaPath, `id "${a.data.id}" must match folder "${areaId}"`)
      graph.push({ ref: `${dir}/${areaId}`, unlock: a.data.unlock })

      if (new Set(a.data.lessons).size !== a.data.lessons.length) add(areaPath, 'duplicate lesson ids')
      for (const id of a.data.lessons) {
        const p = join(areaDir, 'lessons', `${id}.json`)
        if (!existsSync(p)) { add(areaPath, `missing lesson file ${id}.json`); continue }
        const l = Lesson.safeParse(await readJson(p))
        if (!l.success) { add(p, l.error.message); continue }
        if (l.data.id !== id) add(p, `id "${l.data.id}" must match file name`)
        for (const msg of checkLesson(l.data)) add(p, msg)
        for (const msg of checkImages(l.data, dir, illustrations, used)) add(p, msg)
      }

      const outlinePath = join(areaDir, 'outline.json')
      if (existsSync(outlinePath)) {
        const o = Outline.safeParse(await readJson(outlinePath))
        if (!o.success) { add(outlinePath, o.error.message); continue }
        const files = await jsonIds(join(areaDir, 'lessons'))
        for (const msg of checkOutline(dir, a.data, o.data, files)) add(outlinePath, msg)
      }
    }
  }
  for (const msg of checkAreaGraph(graph)) add(root, msg)
  for (const w of worldIds) for (const s of illustrations.get(w) ?? []) {
    if (!used.has(s.id)) warnings.push(`illustration "${s.id}" is not used by any lesson`)
  }
  return { problems, warnings, worldIds }
}
