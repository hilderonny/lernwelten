// Learn card illustrations: sprite modules, schema field, wiring.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { Sprite, ILLUSTRATION_W, ILLUSTRATION_H } from '../src/pixel/schema.js'
import { LearnStep } from '../src/content/schema.js'
import { illustrationWorld, loadIllustration } from '../src/pixel/illustrations.js'
import { illustrationsByWorld } from '../scripts/lib/illustrations.mjs'

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('illustration sprites', async () => {
  const byWorld = await illustrationsByWorld()
  const all = [...byWorld.values()].flat()

  it('include the demo module', () => {
    expect(byWorld.get('demo').map((s) => s.id)).toEqual(['ill-demo-castle', 'ill-demo-tree'])
  })
  it('are valid 64×48 single-frame sprites', () => {
    for (const s of all) {
      const r = Sprite.safeParse(s)
      expect(r.success, r.success ? s.id : r.error.issues.map((i) => i.message).join('\n')).toBe(true)
      expect([s.w, s.h, s.frames.length], s.id).toEqual([ILLUSTRATION_W, ILLUSTRATION_H, 1])
    }
  })
  it('are named after their world file and unique', () => {
    for (const [world, list] of byWorld) for (const s of list) expect(s.id.startsWith(`ill-${world}-`), s.id).toBe(true)
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length)
  })
})

describe('illustration loader', () => {
  it('finds the world of an id (longest world id wins)', () => {
    expect(illustrationWorld('ill-rom-forum', ['rom', 'python'])).toBe('rom')
    expect(illustrationWorld('ill-ki-bild-x', ['ki', 'ki-bild'])).toBe('ki-bild')
    expect(illustrationWorld('ill-x-y', ['rom'])).toBeNull()
  })
  it('loads a sprite lazily and returns null for unknown ids', async () => {
    expect((await loadIllustration('ill-demo-tree')).id).toBe('ill-demo-tree')
    expect(await loadIllustration('ill-demo-nope')).toBeNull()
    expect(await loadIllustration('ill-nowhere-x')).toBeNull()
  })
  it('keeps the demo module out of production and art out of the eager sprite registry', () => {
    expect(src('src/pixel/illustrations.js')).toMatch(/import\.meta\.env\.DEV \? import\.meta\.glob\('\.\/sprites\/illustrations\/demo\.js'\)/)
    expect(src('src/pixel/sprites/index.js')).not.toContain('illustrations')
  })
})

describe('learn card image field', () => {
  const card = (image) => ({ id: 'l1', type: 'learn', text: 'x', image })
  it('is optional', () => {
    expect(LearnStep.safeParse(card(undefined)).success).toBe(true)
    expect(LearnStep.safeParse(card({ sprite: 'ill-demo-tree', alt: 'Ein Apfelbaum' })).success).toBe(true)
  })
  it('rejects bad ids and missing or too long alt texts', () => {
    expect(LearnStep.safeParse(card({ sprite: 'tree', alt: 'Ein Baum' })).success).toBe(false)
    expect(LearnStep.safeParse(card({ sprite: 'ill-demo-tree' })).success).toBe(false)
    expect(LearnStep.safeParse(card({ sprite: 'ill-demo-tree', alt: 'x' })).success).toBe(false)
    expect(LearnStep.safeParse(card({ sprite: 'ill-demo-tree', alt: 'x'.repeat(121) })).success).toBe(false)
  })
  it('is rendered by LearnCard with its alt text', () => {
    const c = src('src/components/LearnCard.vue')
    expect(c).toContain('loadIllustration')
    expect(c).toContain(':alt="step.image.alt"')
  })
})
