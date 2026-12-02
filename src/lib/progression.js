// Pure game rules: XP, levels, hearts, streaks.

export const XP_PER_CORRECT = 10
export const XP_PERFECT_BONUS = 20
export const MAX_HEARTS = 5
export const HEART_REGEN_STREAK = 5 // correct answers in a row to regain a heart
export const STREAK_GRACE_DAYS = 1 // missed days that do not break the streak

/**
 * XP for finishing a lesson. Only the first successful completion earns XP
 * (replays earn none, so XP cannot be farmed): 10 per exercise, +20 if flawless.
 */
export function lessonXp({ exercises, mistakes, firstClear }) {
  if (!firstClear) return 0
  return exercises * XP_PER_CORRECT + (mistakes === 0 ? XP_PERFECT_BONUS : 0)
}

/** Total XP needed to reach `level` (level 1 = 0 XP). */
export function xpForLevel(level) {
  return 50 * (level - 1) * level
}

export function levelFromXp(xp) {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++
  return level
}

export function levelProgress(xp) {
  const level = levelFromXp(xp)
  const start = xpForLevel(level)
  const end = xpForLevel(level + 1)
  return { level, current: xp - start, needed: end - start }
}

export function today() {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
}

/** Returns the updated streak after learning on `day`. */
export function updateStreak(streak, day = today()) {
  if (!streak.lastDay) return { count: 1, lastDay: day, best: Math.max(streak.best ?? 0, 1) }
  const gap = daysBetween(streak.lastDay, day)
  if (gap <= 0) return streak
  const count = gap <= 1 + STREAK_GRACE_DAYS ? streak.count + 1 : 1
  return { count, lastDay: day, best: Math.max(streak.best ?? 0, count) }
}

/** Streak as currently displayed (0 if it already lapsed). */
export function activeStreak(streak, day = today()) {
  if (!streak.lastDay) return 0
  return daysBetween(streak.lastDay, day) <= 1 + STREAK_GRACE_DAYS ? streak.count : 0
}

/**
 * Whether an area can be entered: `minLevel` reached and every area in
 * `unlock.after` ("world/area") fully done. `isAreaDone(ref)` is injected.
 */
export function isAreaUnlocked(area, { level, isAreaDone }) {
  const { minLevel, after = [] } = area.unlock ?? {}
  if (minLevel && level < minLevel) return false
  return after.every((ref) => isAreaDone(ref))
}
