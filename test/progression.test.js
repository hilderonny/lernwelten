import { describe, it, expect } from 'vitest'
import { lessonXp, xpForLevel, levelFromXp, levelProgress, updateStreak, activeStreak } from '../src/lib/progression.js'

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

describe('streak', () => {
  const s0 = { count: 0, lastDay: null, best: 0 }
  it('starts at 1', () => {
    expect(updateStreak(s0, '2026-01-10')).toEqual({ count: 1, lastDay: '2026-01-10', best: 1 })
  })
  it('does not count the same day twice', () => {
    const s = updateStreak(s0, '2026-01-10')
    expect(updateStreak(s, '2026-01-10')).toBe(s)
  })
  it('continues on the next day and forgives one missed day', () => {
    let s = updateStreak(s0, '2026-01-10')
    s = updateStreak(s, '2026-01-11')
    s = updateStreak(s, '2026-01-13') // 12th missed
    expect(s.count).toBe(3)
  })
  it('resets after two missed days but keeps best', () => {
    let s = updateStreak(s0, '2026-01-10')
    s = updateStreak(s, '2026-01-11')
    s = updateStreak(s, '2026-01-14')
    expect(s).toEqual({ count: 1, lastDay: '2026-01-14', best: 2 })
  })
  it('displays 0 once the streak has lapsed', () => {
    const s = { count: 4, lastDay: '2026-01-10', best: 4 }
    expect(activeStreak(s, '2026-01-12')).toBe(4)
    expect(activeStreak(s, '2026-01-13')).toBe(0)
  })
})
