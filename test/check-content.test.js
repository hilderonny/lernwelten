// Outline consistency rules of the content checker, run on fixture worlds.
import { describe, it, expect } from 'vitest'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkContent } from '../scripts/lib/check-content.mjs'

const OK = new URL('./fixtures/ok/', import.meta.url).pathname

// Copies the consistent fixture to a temp root and lets `mutate` break it.
function variant(mutate) {
  const root = mkdtempSync(join(tmpdir(), 'lw-'))
  cpSync(OK, root, { recursive: true })
  const file = (name) => join(root, 'demo', name)
  const edit = (name, fn) => {
    const data = JSON.parse(readFileSync(file(name), 'utf8'))
    fn(data)
    writeFileSync(file(name), JSON.stringify(data))
  }
  mutate({ file, edit })
  return root
}
const problemsOf = async (root) => (await checkContent(root)).problems

describe('checkContent with outline', () => {
  it('accepts a consistent world', async () => {
    expect(await problemsOf(OK)).toEqual([])
  })

  it('rejects wrong unit order', async () => {
    const root = variant(({ edit }) => edit('world.json', (w) => w.units.reverse()))
    expect((await problemsOf(root)).join()).toMatch(/must equal outline units/)
  })

  it('rejects a lesson file without outline entry', async () => {
    const root = variant(({ file }) => writeFileSync(file('lessons/x.json'), readFileSync(file('lessons/a.json'))))
    expect((await problemsOf(root)).join()).toMatch(/x\.json has no outline entry/)
  })

  it('rejects a listed lesson without file', async () => {
    const root = variant(({ edit }) => edit('world.json', (w) => { w.units[0].lessons = ['a', 'b', 'c'] }))
    expect((await problemsOf(root)).join()).toMatch(/missing lesson file b\.json/)
  })

  it('rejects lesson order that is not a subsequence of the outline', async () => {
    const root = variant(({ edit }) => edit('world.json', (w) => { w.units[0].lessons = ['c', 'a'] }))
    expect((await problemsOf(root)).join()).toMatch(/must follow the outline order/)
  })

  it('rejects an invalid outline', async () => {
    const root = variant(({ edit }) => edit('outline.json', (o) => { delete o.units[0].lessons[0].goals }))
    expect((await problemsOf(root)).length).toBeGreaterThan(0)
  })
})

describe('checkContent lesson steps', () => {
  const steps = (fn) => variant(({ edit }) => edit('lessons/a.json', (l) => fn(l.steps)))

  it('rejects a lesson that does not start with a learn card', async () => {
    const root = steps((s) => s.push(s.shift()))
    expect((await problemsOf(root)).join()).toMatch(/first step must be a learn card/)
  })

  it('rejects a lesson with fewer than 2 learn cards', async () => {
    const root = steps((s) => s.splice(s.findIndex((x) => x.id === 'l2'), 1))
    expect((await problemsOf(root)).join()).toMatch(/at least 2 learn cards/)
  })

  it('rejects too many exercises without a learn card', async () => {
    const root = steps((s) => {
      s.splice(s.findIndex((x) => x.id === 'l2'), 1)
      s.push({ id: 'l2', type: 'learn', text: 'x' }, { id: 'e9', type: 'truefalse', statement: 's', answer: true, explanation: 'x' })
      s.splice(4, 0, { id: 'e8', type: 'truefalse', statement: 's', answer: true, explanation: 'x' })
    })
    expect((await problemsOf(root)).join()).toMatch(/more than 4 exercises without a learn card/)
  })

  it('rejects a lesson ending with a learn card and duplicate step ids', async () => {
    const root = steps((s) => s.push({ id: 'l1', type: 'learn', text: 'x' }))
    const p = (await problemsOf(root)).join()
    expect(p).toMatch(/last step must be an exercise/)
    expect(p).toMatch(/duplicate step ids/)
  })
})
