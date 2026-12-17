import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { Instance } from '../src/content/schema.js'
import { selectWorlds, checkInstance } from '../src/content/instance.js'
import { items } from '../src/content/items.js'
import { setActivePinia, createPinia } from 'pinia'

const all = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]

describe('instance config', () => {
  it('schema accepts "all" or a list, rejects unknown fields and empty lists', () => {
    expect(Instance.safeParse({ worlds: 'all' }).success).toBe(true)
    expect(Instance.safeParse({ worlds: ['a'], tagline: 'Klasse 7b' }).success).toBe(true)
    expect(Instance.safeParse({ worlds: [] }).success).toBe(false)
    expect(Instance.safeParse({ worlds: 'all', title: 'x' }).success).toBe(false)
  })
  it('upstream ships all worlds', () => {
    expect(JSON.parse(readFileSync(new URL('../src/instance.json', import.meta.url), 'utf8'))).toEqual({ worlds: 'all' })
  })
  it('selects all worlds or the allowlist in its order', () => {
    expect(selectWorlds(all, { worlds: 'all' })).toBe(all)
    expect(selectWorlds(all, { worlds: ['c', 'a'] }).map((w) => w.id)).toEqual(['c', 'a'])
  })
  it('reports unknown and duplicate world ids', () => {
    expect(checkInstance({ worlds: 'all' }, ['a'])).toEqual([])
    expect(checkInstance({ worlds: ['a', 'x', 'a'] }, ['a'])).toHaveLength(2)
  })
  it('reports active areas that wait for a hidden world', () => {
    const areas = [{ ref: 'a/1', after: ['b/1'] }, { ref: 'b/2', after: ['a/1'] }, { ref: 'a/2', after: ['a/1'] }]
    expect(checkInstance({ worlds: ['a'] }, ['a', 'b'], areas)).toEqual(['instance.json: area "a/1" needs "b/1" of a hidden world'])
    expect(checkInstance({ worlds: 'all' }, ['a', 'b'], areas)).toEqual([])
  })
})

describe('hidden worlds', () => {
  it('locked area items of hidden worlds are not offered', async () => {
    const { vi } = await import('vitest')
    vi.resetModules()
    vi.doMock('../src/instance.json', () => ({ default: { worlds: ['python'] } }))
    const { worlds } = await import('../src/content/index.js')
    expect(worlds.map((w) => w.id)).toEqual(['python'])
    const { useGameStore } = await import('../src/stores/game.js')
    setActivePinia(createPinia())
    const offered = useGameStore().visibleItems.filter((i) => i.area).map((i) => i.area.split('/')[0])
    expect(new Set(offered)).toEqual(new Set(['python']))
    expect(items.some((i) => i.area && !i.area.startsWith('python/'))).toBe(true)
    vi.doUnmock('../src/instance.json')
    vi.resetModules()
  })
})
