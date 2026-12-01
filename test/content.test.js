// Guards for content and for "add one thing, update all places" rules.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { checkContent } from '../scripts/lib/check-content.mjs'
import { EXERCISE_TYPES } from '../src/content/schema.js'
import { items, SLOTS } from '../src/content/items.js'
import { worlds } from '../src/content/index.js'

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('content', () => {
  it('all worlds and lessons are valid', async () => {
    const { problems } = await checkContent()
    expect(problems).toEqual([])
  })

  it('world unlock rules reference existing worlds', async () => {
    const ids = new Set(worlds.map((w) => w.id))
    for (const w of worlds) if (w.unlock.afterWorld) expect(ids.has(w.unlock.afterWorld)).toBe(true)
  })
})

describe('exercise types are wired everywhere', () => {
  const view = src('src/components/exercises/ExerciseView.vue')
  const grader = src('src/lib/grade.js')
  for (const type of EXERCISE_TYPES) {
    it(`${type} is rendered by ExerciseView and graded by grade.js`, () => {
      expect(view).toContain(`ex.type === '${type}'`)
      expect(grader).toContain(`case '${type}'`)
    })
  }
})

describe('avatar items', () => {
  it('have unique ids, known slots and a level unlock', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length)
    for (const i of items) {
      expect(SLOTS).toContain(i.slot)
      expect(i.minLevel).toBeGreaterThanOrEqual(1)
    }
  })
})
