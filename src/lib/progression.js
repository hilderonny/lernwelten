// Pure game rules: XP, levels, hearts, rewards, area unlocks, area badges.

export const XP_PER_CORRECT = 10
export const XP_PERFECT_BONUS = 20
export const MAX_HEARTS = 5
export const HEART_REGEN_RUN = 5 // correct answers in a row to regain a heart

/**
 * XP for finishing a lesson. Only the first successful completion earns XP
 * (replays earn none, so XP cannot be farmed): 10 per exercise, +20 if flawless.
 */
export function lessonXp({ exercises, mistakes, firstClear }) {
  if (!firstClear) return 0
  return exercises * XP_PER_CORRECT + (mistakes === 0 ? XP_PERFECT_BONUS : 0)
}

/** Stars for a finished lesson: 0 mistakes = 3, ≤ 2 = 2, else 1. */
export function lessonStars(mistakes) {
  return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1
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

/**
 * Rewards shown in the profile: all unlocked items plus the items of the
 * next level that unlocks something (shown as a surprise, not by name).
 * Items of later levels stay hidden.
 */
export function visibleRewards(items, level) {
  const nextLevel = Math.min(...items.filter((i) => i.minLevel > level).map((i) => i.minLevel))
  return items
    .filter((i) => i.minLevel <= level || i.minLevel === nextLevel)
    .map((i) => ({ ...i, locked: i.minLevel > level }))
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

/**
 * Area badges earned now: refs ("world/area") of areas that are done
 * (`isAreaDone(ref)`, injected) and have no badge in `badges` yet.
 * Stars do not matter; a badge, once earned, is never taken away.
 */
export function newBadges({ areas, isAreaDone, badges }) {
  return areas.filter((ref) => !badges[ref] && isAreaDone(ref))
}
