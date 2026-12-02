// Area unlocking, theme overrides and save migration.
import { describe, it, expect } from 'vitest'
import { isAreaUnlocked } from '../src/lib/progression.js'
import { areaTheme } from '../src/content/index.js'
import { migrateSave, SAVE_VERSION } from '../src/stores/game.js'

describe('isAreaUnlocked', () => {
  const done = (...refs) => (ref) => refs.includes(ref)
  it('is open without rules', () => {
    expect(isAreaUnlocked({ unlock: {} }, { level: 1, isAreaDone: done() })).toBe(true)
  })
  it('respects minLevel', () => {
    const area = { unlock: { minLevel: 3 } }
    expect(isAreaUnlocked(area, { level: 2, isAreaDone: done() })).toBe(false)
    expect(isAreaUnlocked(area, { level: 3, isAreaDone: done() })).toBe(true)
  })
  it('needs every prerequisite area done, also across worlds', () => {
    const area = { unlock: { after: ['python/basics', 'math/logic'] } }
    expect(isAreaUnlocked(area, { level: 1, isAreaDone: done('python/basics') })).toBe(false)
    expect(isAreaUnlocked(area, { level: 1, isAreaDone: done('python/basics', 'math/logic') })).toBe(true)
  })
})

describe('areaTheme', () => {
  const world = { theme: { primary: 'p', accent: 'a', background: 'b', icon: 'i' } }
  it('uses the world theme without override', () => {
    expect(areaTheme(world, {})).toEqual(world.theme)
  })
  it('overrides field by field', () => {
    expect(areaTheme(world, { theme: { accent: 'x', icon: 'y' } })).toEqual({ primary: 'p', accent: 'x', background: 'b', icon: 'y' })
  })
})

describe('save migration', () => {
  const v1 = {
    version: 1,
    profile: { name: 'Mia', age: 12 },
    xp: 340,
    streak: { count: 3, lastDay: '2026-11-30', best: 5 },
    completed: { 'python/print': { stars: 3 } },
    avatar: { skin: '#f5d0b0', equipped: { shirt: 'shirt-blue', hat: 'cap', accessory: null } },
  }
  it('loads a v1 save, keeps profile, xp and avatar, drops progress and streak', () => {
    const s = migrateSave(structuredClone(v1))
    expect(s.version).toBe(SAVE_VERSION)
    expect(s.completed).toEqual({})
    expect(s.profile).toEqual(v1.profile)
    expect(s.xp).toBe(340)
    expect(s).not.toHaveProperty('streak')
    expect(s.avatar).toEqual(v1.avatar)
  })
  it('loads a v2 save and drops the streak', () => {
    const v2 = { ...structuredClone(v1), version: 2, completed: { 'python/basics/print': { stars: 2 } } }
    const { streak, ...rest } = v2
    expect(migrateSave(structuredClone(v2))).toEqual({ ...rest, version: SAVE_VERSION })
  })
  it('keeps a current save unchanged', () => {
    const { streak, ...rest } = structuredClone(v1)
    const v3 = { ...rest, version: SAVE_VERSION, completed: { 'python/basics/print': { stars: 2 } } }
    expect(migrateSave(structuredClone(v3))).toEqual(v3)
  })
  it('rejects garbage', () => {
    expect(() => migrateSave({ version: 1 })).toThrow()
  })
})
