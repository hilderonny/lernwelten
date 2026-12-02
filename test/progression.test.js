import { describe, it, expect } from 'vitest'
import { lessonXp, lessonStars, xpForLevel, levelFromXp, levelProgress, visibleRewards } from '../src/lib/progression.js'

describe('levels', () => {
  it('starts at level 1 with 0 XP', () => {
    expect(levelFromXp(0)).toBe(1)
    expect(xpForLevel(1)).toBe(0)
  })
  it('levels up exactly at the threshold', () => {
    expect(levelFromXp(xpForLevel(2) - 1)).toBe(1)
    expect(levelFromXp(xpForLevel(2))).toBe(2)
    expect(levelFromXp(xpForLevel(5))).toBe(5)
  })
  it('reports progress within the level', () => {
    const p = levelProgress(xpForLevel(3) + 10)
    expect(p).toEqual({ level: 3, current: 10, needed: xpForLevel(4) - xpForLevel(3) })
  })
})

describe('lesson XP', () => {
  it('rewards only the first completion', () => {
    expect(lessonXp({ exercises: 6, mistakes: 2, firstClear: true })).toBe(60)
    expect(lessonXp({ exercises: 6, mistakes: 0, firstClear: true })).toBe(80)
    expect(lessonXp({ exercises: 6, mistakes: 0, firstClear: false })).toBe(0)
  })
})

describe('visibleRewards', () => {
  const items = [
    { id: 'a', minLevel: 1 }, { id: 'b', minLevel: 2 }, { id: 'c', minLevel: 2 },
    { id: 'd', minLevel: 4 }, { id: 'e', minLevel: 8 },
  ]
  const view = (level) => visibleRewards(items, level).map((i) => `${i.id}${i.locked ? '?' : ''}`)
  it('shows unlocked items and only the next level\'s rewards as locked', () => {
    expect(view(1)).toEqual(['a', 'b?', 'c?'])
    expect(view(2)).toEqual(['a', 'b', 'c', 'd?'])
    expect(view(3)).toEqual(['a', 'b', 'c', 'd?'])
  })
  it('shows nothing locked once everything is unlocked', () => {
    expect(view(8)).toEqual(['a', 'b', 'c', 'd', 'e'])
  })
})

describe('lessonStars', () => {
  it('0 mistakes = 3, up to 2 = 2, more = 1', () => {
    expect([0, 1, 2, 3, 9].map(lessonStars)).toEqual([3, 2, 2, 1, 1])
  })
})
