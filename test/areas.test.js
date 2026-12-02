// Area unlocking, theme overrides and save migration.
import { describe, it, expect } from 'vitest'
import { isAreaUnlocked, newBadges } from '../src/lib/progression.js'
import { areaTheme, getArea } from '../src/content/index.js'
import { setActivePinia, createPinia } from 'pinia'
import { migrateSave, SAVE_VERSION, useGameStore } from '../src/stores/game.js'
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
    const cur = { ...structuredClone(v3), version: SAVE_VERSION, badges: { 'python/basics': { earnedAt: '2026-12-01T10:00:00.000Z', seen: false } },
      achievements: { 'first-lesson': { earnedAt: '2026-12-01T10:00:00.000Z', seen: false } }, seenLevel: 2,
      avatar: pixelAvatar({ hairColor: 'blond', equipped: { hair: 'hair-curly' } }) }
    expect(migrateSave(structuredClone(cur))).toEqual(cur)
  })
  it('rejects garbage', () => {
    expect(() => migrateSave({ version: 1 })).toThrow()
    expect(() => migrateSave({ ...structuredClone(v3), version: 4 })).toThrow()
  })
  it('gives a v4 save seen badges for areas it has already finished', () => {
    const basics = getArea('python', 'basics')
    const completed = Object.fromEntries(basics.lessons.map((l) => [`python/basics/${l}`, { stars: 1 }]))
    completed['python/functions/' + getArea('python', 'functions').lessons[0]] = { stars: 3 }
    const v4 = { ...structuredClone(v3), version: 4, completed, avatar: defaultAvatar() }
    const s = migrateSave(v4)
    expect(s.version).toBe(SAVE_VERSION)
    expect(Object.keys(s.badges)).toEqual(['python/basics'])
    expect(s.badges['python/basics'].seen).toBe(true)
  })
  it('rejects invalid badges', () => {
    const base = { ...structuredClone(v3), version: SAVE_VERSION, achievements: {}, seenLevel: 1, avatar: defaultAvatar() }
    expect(() => migrateSave({ ...base, badges: { python: { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } } })).toThrow()
    expect(() => migrateSave({ ...base, badges: { 'python/basics': { earnedAt: 'gestern', seen: true } } })).toThrow()
    expect(() => migrateSave({ ...base, badges: { 'python/basics': { seen: true } } })).toThrow()
  })
})

describe('newBadges', () => {
  const done = (...refs) => (ref) => refs.includes(ref)
  const areas = ['a/x', 'a/y', 'b/z']
  it('returns done areas without a badge', () => {
    expect(newBadges({ areas, isAreaDone: done(), badges: {} })).toEqual([])
    expect(newBadges({ areas, isAreaDone: done('a/y', 'b/z'), badges: {} })).toEqual(['a/y', 'b/z'])
  })
  it('skips areas that already have a badge', () => {
    expect(newBadges({ areas, isAreaDone: done('a/y'), badges: { 'a/y': { seen: true } } })).toEqual([])
  })
  it('keeps nothing for areas that are not done (badges are never taken away elsewhere)', () => {
    expect(newBadges({ areas: ['a/x'], isAreaDone: done(), badges: { 'a/x': { seen: true } } })).toEqual([])
  })
})

describe('store: area badges', () => {
  const finishAll = (game, worldId, areaId, mistakes = 3) => {
    for (const l of getArea(worldId, areaId).lessons) game.finishLesson(worldId, areaId, l, { exercises: 5, mistakes })
  }
  it('earns an unseen badge with the last lesson, regardless of stars', () => {
    setActivePinia(createPinia())
    const game = useGameStore()
    const lessons = getArea('python', 'basics').lessons
    for (const l of lessons.slice(0, -1)) game.finishLesson('python', 'basics', l, { exercises: 5, mistakes: 4 })
    expect(game.hasBadge('python/basics')).toBe(false)
    game.finishLesson('python', 'basics', lessons.at(-1), { exercises: 5, mistakes: 4 })
    expect(game.hasBadge('python/basics')).toBe(true)
    expect(game.unseenBadge('python/basics')).toBe(true)
  })
  it('shows the celebration once; replays change nothing', () => {
    setActivePinia(createPinia())
    const game = useGameStore()
    finishAll(game, 'python', 'basics')
    const { earnedAt } = game.badges['python/basics']
    game.markBadgeSeen('python/basics')
    expect(game.unseenBadge('python/basics')).toBe(false)
    finishAll(game, 'python', 'basics', 0)
    expect(game.badges['python/basics']).toEqual({ earnedAt, seen: true })
    expect(game.badgeCount).toBe(1)
  })
})
