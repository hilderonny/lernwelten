// Guards for content and for "add one thing, update all places" rules.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { checkContent } from '../scripts/lib/check-content.mjs'
import { EXERCISE_TYPES, Exercise } from '../src/content/schema.js'
import { items, SLOTS } from '../src/content/items.js'
import { worlds, areasOf, lessonTitle, loadLesson } from '../src/content/index.js'

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('content', () => {
  it('all worlds and lessons are valid', async () => {
    const { problems } = await checkContent()
    expect(problems).toEqual([])
  })

  it('lesson titles for the map are bundled without loading the lesson', async () => {
    const w = worlds[0]
    const a = areasOf(w)[0]
    const id = a.lessons[0]
    expect(lessonTitle(w.id, a.id, id)).toBe((await loadLesson(w.id, a.id, id)).title)
  })

  it('every world lists only loadable areas', () => {
    for (const w of worlds) expect(areasOf(w).map((a) => a.id)).toEqual(w.areas)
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

describe('code in exercises', () => {
  const minimal = {
    choice: { prompt: 'p', options: ['a', 'b'], answer: 0 },
    multi: { prompt: 'p', options: ['a', 'b', 'c'], answers: [0] },
    truefalse: { statement: 's', answer: true },
    gap: { prompt: 'p', text: '___', answers: ['a'], distractors: [] },
    order: { prompt: 'p', items: ['a', 'b', 'c'] },
    match: { prompt: 'p', pairs: [{ left: 'a', right: '1' }, { left: 'b', right: '2' }, { left: 'c', right: '3' }] },
    input: { prompt: 'p', answers: ['a'] },
  }
  it('has a minimal sample for every type', () => {
    expect(Object.keys(minimal).sort()).toEqual([...EXERCISE_TYPES].sort())
  })
  for (const type of EXERCISE_TYPES) {
    it(`${type} accepts optional code and format`, () => {
      const ex = { id: 'e1', explanation: 'x', type, ...minimal[type] }
      expect(Exercise.safeParse(ex).success).toBe(true)
      expect(Exercise.safeParse({ ...ex, code: 'print(1)', format: 'code' }).success).toBe(true)
      expect(Exercise.safeParse({ ...ex, format: 'bold' }).success).toBe(false)
    })
  }
  it('ExerciseView renders code and handles format', () => {
    const view = src('src/components/exercises/ExerciseView.vue')
    expect(view).toMatch(/v-if="ex\.code"[^>]*>\s*<code>\{\{ ex\.code \}\}<\/code>/)
    expect(view).toContain("ex.format === 'code'")
  })
})

describe('learn cards', () => {
  it('are played by LessonView and shown by the review page', () => {
    expect(src('src/views/LessonView.vue')).toContain("current?.type === 'learn'")
    expect(src('src/views/LessonView.vue')).toContain('<LearnCard')
    expect(src('src/views/ReviewView.vue')).toContain('<LearnCard')
  })
  it('are not counted as exercises', async () => {
    const { exercisesOf } = await import('../src/content/schema.js')
    expect(exercisesOf({ steps: [{ type: 'learn' }, { type: 'choice' }] })).toHaveLength(1)
  })
  it('LearnCard renders content without v-html', () => {
    expect(src('src/components/LearnCard.vue')).not.toContain('v-html')
  })
})

describe('inline code', () => {
  it('InlineText renders backticks as text nodes only', () => {
    expect(src('src/components/InlineText.vue')).not.toContain('v-html')
  })
  it('is used for prompts, statements, options, intro, solution and explanation', () => {
    const view = src('src/components/exercises/ExerciseView.vue')
    expect(view).toMatch(/class="prompt"><InlineText/)
    expect(view).toMatch(/class="statement"><InlineText/)
    expect(view.match(/<InlineText v-if="ex.format !== 'code'" :text="o"/g)).toHaveLength(2)
    const lesson = src('src/views/LessonView.vue')
    for (const f of ['lesson.intro', 'feedback.solution', 'feedback.explanation']) expect(lesson).toContain(`:text="${f}"`)
  })
})

describe('review page', () => {
  it('route is registered only on the dev server', () => {
    const main = src('src/main.js')
    expect(main).toMatch(/if \(import\.meta\.env\.DEV\) \{\s*router\.addRoute\(\{ path: '\/review'/)
    expect(main.match(/ReviewView/g)).toHaveLength(1)
  })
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
