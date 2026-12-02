// Area unlocking, theme overrides and save migration.
import { describe, it, expect } from 'vitest'
import { isAreaUnlocked } from '../src/lib/progression.js'
import { areaTheme } from '../src/content/index.js'
import { migrateSave, SAVE_VERSION } from '../src/stores/game.js'
import { defaultAvatar } from '../src/content/items.js'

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
  const world = { theme: { primary: 'p', accent: 'a', biome: 'b', icon: 'i' } }
  it('uses the world theme without override', () => {
    expect(areaTheme(world, {})).toEqual(world.theme)
  })
  it('overrides field by field', () => {
    expect(areaTheme(world, { theme: { accent: 'x', icon: 'y' } })).toEqual({ primary: 'p', accent: 'x', biome: 'b', icon: 'y' })
  })
})

describe('save migration', () => {
  // Fixtures of old saves (SVG avatar: hex skin, slots shirt/hat/accessory).
  const v1 = {
    version: 1,
    profile: { name: 'Mia', age: 12 },
    xp: 340,
    streak: { count: 3, lastDay: '2026-11-30', best: 5 },
    completed: { 'python/print': { stars: 3 } },
    avatar: { skin: '#e0a97f', equipped: { shirt: 'shirt-blue', hat: 'cap', accessory: null } },
  }
  const v2 = { ...structuredClone(v1), version: 2, completed: { 'python/basics/print': { stars: 2 } } }
  const v3 = (() => { const { streak, ...rest } = structuredClone(v2); return { ...rest, version: 3 } })()
  const pixelAvatar = (patch) => ({ ...defaultAvatar(), ...patch, equipped: { ...defaultAvatar().equipped, ...patch.equipped } })

  it('loads a v1 save, keeps profile, xp and avatar, drops progress and streak', () => {
    const s = migrateSave(structuredClone(v1))
    expect(s.version).toBe(SAVE_VERSION)
    expect(s.completed).toEqual({})
    expect(s.profile).toEqual(v1.profile)
    expect(s.xp).toBe(340)
    expect(s).not.toHaveProperty('streak')
    expect(s.avatar).toEqual(pixelAvatar({ skin: 'medium', equipped: { top: 'tee-blue', hat: 'cap-red' } }))
  })
  it('loads a v2 save and drops the streak', () => {
    const s = migrateSave(structuredClone(v2))
    expect(s).not.toHaveProperty('streak')
    expect(s.completed).toEqual(v2.completed)
  })
  it('loads a v3 save and maps every old item and skin', () => {
    const cases = [
      [{ skin: '#f5d0b0', equipped: { shirt: 'shirt-green', hat: 'wizard-hat', accessory: 'glasses' } },
        { skin: 'light', equipped: { top: 'tee-green', hat: 'wizard-hat', accessory: 'glasses' } }],
      [{ skin: '#b97a50', equipped: { shirt: null, hat: 'crown', accessory: null } },
        { skin: 'tan', equipped: { hat: 'crown' } }],
      [{ skin: '#7a4a2a', equipped: { shirt: 'shirt-blue', hat: 'cap-red', accessory: null } },
        { skin: 'dark', equipped: { hat: 'cap-red' } }],
      [{ skin: '#123456', equipped: { shirt: 'unknown', hat: null } }, {}],
    ]
    for (const [old, expected] of cases) {
      const s = migrateSave({ ...structuredClone(v3), avatar: old })
      expect(s.avatar).toEqual(pixelAvatar(expected))
    }
  })
  it('keeps a current save unchanged', () => {
    const v4 = { ...structuredClone(v3), version: SAVE_VERSION, avatar: pixelAvatar({ hairColor: 'blond', equipped: { hair: 'hair-curly' } }) }
    expect(migrateSave(structuredClone(v4))).toEqual(v4)
  })
  it('rejects garbage', () => {
    expect(() => migrateSave({ version: 1 })).toThrow()
    expect(() => migrateSave({ ...structuredClone(v3), version: 4 })).toThrow()
  })
})
