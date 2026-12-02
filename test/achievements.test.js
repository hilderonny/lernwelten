// Achievements, level-up rewards and item unlocks (M5).
import { describe, it, expect } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { gameStats, achievementProgress, newAchievements, levelUpRewards, isItemUnlocked, visibleRewards, xpForLevel } from '../src/lib/progression.js'
import { migrateSave, SAVE_VERSION, useGameStore } from '../src/stores/game.js'
import { getArea } from '../src/content/index.js'
import { defaultAvatar, items } from '../src/content/items.js'

const worlds = [
  { id: 'w1', areas: [{ id: 'a', lessons: ['l1', 'l2'] }, { id: 'b', lessons: ['l3'] }, { id: 'empty', lessons: [] }] },
  { id: 'w2', areas: [{ id: 'c', lessons: ['l4'] }] },
  { id: 'w3', areas: [{ id: 'd', lessons: [] }] }, // no lessons: not counted for 'all'
]
const stats = (completed, extra = {}) => gameStats({ completed, badges: {}, xp: 0, worlds, ...extra })

describe('gameStats', () => {
  it('counts lessons, perfect lessons, areas, worlds and level', () => {
    const s = stats({ 'w1/a/l1': { stars: 3 }, 'w1/a/l2': { stars: 3 }, 'w1/b/l3': { stars: 2 }, 'w1/a/gone': { stars: 3 } },
      { badges: { 'w1/a': {}, 'w1/b': {} }, xp: xpForLevel(3) })
    expect(s).toEqual({ lessons: 3, perfectLessons: 2, areas: 2, perfectAreas: 1, worlds: 1, worldsTotal: 2, level: 3 })
  })
  it('ignores completed lessons that no longer exist', () => {
    expect(stats({ 'w9/x/y': { stars: 3 } }).lessons).toBe(0)
  })
})

describe('achievementProgress / newAchievements', () => {
  const defs = [
    { id: 'two', stat: 'lessons', goal: 2 },
    { id: 'all', stat: 'worlds', goal: 'all' },
  ]
  it('reports progress capped at the goal', () => {
    expect(achievementProgress(defs[0], stats({ 'w1/a/l1': { stars: 1 } }))).toEqual({ current: 1, goal: 2, done: false })
    expect(achievementProgress(defs[0], stats({ 'w1/a/l1': { stars: 1 }, 'w1/a/l2': { stars: 1 }, 'w1/b/l3': { stars: 1 } })))
      .toEqual({ current: 2, goal: 2, done: true })
  })
  it("resolves 'all' to the worlds that have lessons", () => {
    expect(achievementProgress(defs[1], stats({ 'w1/a/l1': { stars: 1 } }))).toEqual({ current: 1, goal: 2, done: false })
    expect(achievementProgress(defs[1], stats({ 'w1/a/l1': { stars: 1 }, 'w2/c/l4': { stars: 1 } })).done).toBe(true)
  })
  it('returns only reached achievements that are not earned yet', () => {
    const s = stats({ 'w1/a/l1': { stars: 1 }, 'w2/c/l4': { stars: 1 } })
    expect(newAchievements(defs, s, {})).toEqual(['two', 'all'])
    expect(newAchievements(defs, s, { two: {} })).toEqual(['all'])
  })
})

describe('item unlocks', () => {
  const list = [{ id: 'a', minLevel: 1 }, { id: 'b', minLevel: 3 }, { id: 'c', minLevel: 5 }, { id: 'x', achievement: 'perfect-10' }]
  it('levelUpRewards returns items of all levels crossed', () => {
    expect(levelUpRewards(list, 1, 5).map((i) => i.id)).toEqual(['b', 'c'])
    expect(levelUpRewards(list, 3, 4)).toEqual([])
  })
  it('isItemUnlocked handles level and achievement items', () => {
    expect(isItemUnlocked(list[1], { level: 2, achievements: {} })).toBe(false)
    expect(isItemUnlocked(list[1], { level: 3, achievements: {} })).toBe(true)
    expect(isItemUnlocked(list[3], { level: 99, achievements: {} })).toBe(false)
    expect(isItemUnlocked(list[3], { level: 1, achievements: { 'perfect-10': {} } })).toBe(true)
  })
  it('visibleRewards ignores achievement items', () => {
    expect(visibleRewards(list, 1).map((i) => i.id)).toEqual(['a', 'b'])
  })
})

describe('store: achievements and level-up', () => {
  const fresh = () => { setActivePinia(createPinia()); return useGameStore() }
  it('first lesson earns an unseen achievement; a level-up is pending until seen', () => {
    const game = fresh()
    const l = getArea('python', 'basics').lessons
    game.finishLesson('python', 'basics', l[0], { exercises: 5, mistakes: 1 }) // 50 XP
    expect(game.achievements['first-lesson'].seen).toBe(false)
    expect(game.pendingRewards.level).toBe(null)
    expect(game.pendingRewards.achievements.map((a) => a.id)).toEqual(['first-lesson'])
    game.markRewardsSeen()
    expect(game.pendingRewards).toBe(null)
    game.finishLesson('python', 'basics', l[1], { exercises: 5, mistakes: 1 }) // 100 XP → level 2
    expect(game.level).toBe(2)
    expect(game.pendingRewards.level).toBe(2)
    expect(game.pendingRewards.levelItems.map((i) => i.id)).toEqual(items.filter((i) => i.minLevel === 2).map((i) => i.id))
    game.markRewardsSeen()
    expect(game.seenLevel).toBe(2)
    expect(game.pendingRewards).toBe(null)
  })
  it('achievement items can only be worn once earned', () => {
    const game = fresh()
    game.equip('hat', 'laurel')
    expect(game.avatar.equipped.hat).toBe(null)
    expect(game.visibleItems.find((i) => i.id === 'laurel').locked).toBe(true)
    game.achievements['perfect-area'] = { earnedAt: '2026-12-01T10:00:00.000Z', seen: true }
    game.equip('hat', 'laurel')
    expect(game.avatar.equipped.hat).toBe('laurel')
  })
  it('migrates a v5 save: reached achievements are seen, no level-up pending', () => {
    const basics = getArea('python', 'basics') // ≥ 10 lessons
    expect(basics.lessons.length).toBeGreaterThanOrEqual(10)
    const completed = Object.fromEntries(basics.lessons.map((l) => [`python/basics/${l}`, { stars: 3 }]))
    const v5 = { version: 5, profile: { name: 'Mia', age: 12 }, xp: xpForLevel(5), completed,
      badges: { 'python/basics': { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } }, avatar: defaultAvatar() }
    const s = migrateSave(v5)
    expect(s.version).toBe(SAVE_VERSION)
    expect(s.seenLevel).toBe(5)
    expect(Object.keys(s.achievements).sort()).toEqual(['first-area', 'first-lesson', 'lessons-10', 'level-5', 'perfect-10', 'perfect-area'])
    expect(Object.values(s.achievements).every((a) => a.seen)).toBe(true)
    setActivePinia(createPinia())
    const game = useGameStore()
    game.$state = s
    expect(game.pendingRewards).toBe(null)
  })
  it('drops unknown achievement ids on load', () => {
    const save = { version: SAVE_VERSION, profile: { name: 'A', age: null }, xp: 0, completed: {}, badges: {}, seenLevel: 1, avatar: defaultAvatar(),
      achievements: { 'first-lesson': { earnedAt: '2026-12-01T10:00:00.000Z', seen: true }, removed: { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } } }
    expect(Object.keys(migrateSave(save).achievements)).toEqual(['first-lesson'])
  })
})
