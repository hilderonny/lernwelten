// Area, outline and lesson rules of the content checker, run on fixture worlds.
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

describe('checkContent with areas and outline', () => {
  it('accepts a consistent world', async () => {
    expect(await problemsOf(OK)).toEqual([])
  })

  it('rejects an area folder that is not listed in world.json', async () => {
    const root = variant(({ edit }) => edit('world.json', (w) => { w.areas = ['basics'] }))
    expect((await problemsOf(root)).join()).toMatch(/area folder "advanced" is not listed/)
  })

  it('rejects a listed area without folder', async () => {
    const root = variant(({ edit }) => edit('world.json', (w) => { w.areas.push('expert') }))
    expect((await problemsOf(root)).join()).toMatch(/listed area "expert" has no/)
  })

  it('rejects an area id that differs from its folder', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.id = 'other' }))
    expect((await problemsOf(root)).join()).toMatch(/id "other" must match folder "basics"/)
  })

  it('rejects outline ids that do not match world and area', async () => {
    const root = variant(({ edit }) => edit('areas/basics/outline.json', (o) => { o.worldId = 'x'; o.areaId = 'y' }))
    const p = (await problemsOf(root)).join()
    expect(p).toMatch(/outline worldId "x" must be "demo"/)
    expect(p).toMatch(/outline areaId "y" must be "basics"/)
  })

  it('rejects unlock refs to unknown areas and to itself', async () => {
    const root = variant(({ edit }) => edit('areas/advanced/area.json', (a) => { a.unlock.after = ['demo/nope', 'demo/advanced'] }))
    const p = (await problemsOf(root)).join()
    expect(p).toMatch(/unknown area "demo\/nope"/)
    expect(p).toMatch(/references itself/)
  })

  it('rejects an unlock cycle', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.unlock = { after: ['demo/advanced'] } }))
    expect((await problemsOf(root)).join()).toMatch(/unlock cycle/)
  })

  it('rejects a lesson file without outline entry', async () => {
    const root = variant(({ file }) => writeFileSync(file('areas/basics/lessons/x.json'), readFileSync(file('areas/basics/lessons/a.json'))))
    expect((await problemsOf(root)).join()).toMatch(/x\.json has no outline entry/)
  })

  it('rejects a listed lesson without file', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.lessons = ['a', 'b', 'c'] }))
    expect((await problemsOf(root)).join()).toMatch(/missing lesson file b\.json/)
  })

  it('rejects lesson order that is not a subsequence of the outline', async () => {
    const root = variant(({ edit }) => edit('areas/basics/area.json', (a) => { a.lessons = ['c', 'a'] }))
    expect((await problemsOf(root)).join()).toMatch(/must follow the outline order/)
  })

  it('rejects an invalid outline', async () => {
    const root = variant(({ edit }) => edit('areas/basics/outline.json', (o) => { delete o.lessons[0].goals }))
    expect((await problemsOf(root)).length).toBeGreaterThan(0)
  })

  it('accepts an empty content folder', async () => {
    expect(await problemsOf(mkdtempSync(join(tmpdir(), 'lw-')))).toEqual([])
  })
})

describe('checkContent lesson steps', () => {
  const steps = (fn) => variant(({ edit }) => edit('areas/basics/lessons/a.json', (l) => fn(l.steps)))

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

describe('checkContent with learn card images', () => {
  const sprite = (id, w = 64, h = 48) => ({ id, w, h, frames: [Array(h).fill('.'.repeat(w))] })
  const image = (spriteId) => variant(({ edit }) => edit('areas/basics/lessons/a.json', (l) => { l.steps[0].image = { sprite: spriteId, alt: 'Ein Bild' } }))

  it('accepts an existing illustration of the own world and warns about unused ones', async () => {
    const { problems, warnings } = await checkContent(OK)
    expect(problems).toEqual([])
    expect(warnings.join()).toMatch(/"ill-demo-tree" is not used/)
    expect(warnings.join()).not.toMatch(/ill-demo-castle/)
  })

  it('rejects an unknown illustration', async () => {
    expect((await problemsOf(image('ill-demo-nope'))).join()).toMatch(/l1: unknown illustration "ill-demo-nope"/)
  })

  it('rejects an illustration of another world and a wrong size', async () => {
    const illustrations = new Map([['demo', [sprite('ill-demo-small', 32, 32)]], ['rom', [sprite('ill-rom-x')]]])
    const foreign = (await checkContent(image('ill-rom-x'), { illustrations })).problems.join()
    expect(foreign).toMatch(/illustration "ill-rom-x" belongs to world "rom", not "demo"/)
    const small = (await checkContent(image('ill-demo-small'), { illustrations })).problems.join()
    expect(small).toMatch(/is 32×32, expected 64×48/)
  })
})
