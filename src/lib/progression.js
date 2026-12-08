// Pure game rules: XP, levels, hearts per level, rewards, area unlocks, area badges,
// achievements and level-up rewards.

export const XP_PER_CORRECT = 10
export const XP_PERFECT_BONUS = 20
export const MAX_HEARTS = 5 // absolute cap
export const BASE_HEARTS = 3 // hearts per lesson at level 1
export const HEART_LEVELS = [5, 10] // each of these levels adds one heart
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

/** Hearts per lesson at `level`: 3, +1 at each level in HEART_LEVELS, never above MAX_HEARTS. */
export function maxHearts(level) {
  return Math.min(MAX_HEARTS, BASE_HEARTS + HEART_LEVELS.filter((l) => level >= l).length)
}

/** New hearts maximum if a level-up from `fromLevel` to `toLevel` adds hearts, else null. */
export function levelUpHearts(fromLevel, toLevel) {
  const now = maxHearts(toLevel)
  return now > maxHearts(fromLevel) ? now : null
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
  const byLevel = items.filter((i) => i.minLevel != null)
  const nextLevel = Math.min(...byLevel.filter((i) => i.minLevel > level).map((i) => i.minLevel))
  return byLevel
    .filter((i) => i.minLevel <= level || i.minLevel === nextLevel)
    .map((i) => ({ ...i, locked: i.minLevel > level }))
}

/**
 * Whether an item can be worn: level items need `minLevel` ≤ level,
 * achievement items their achievement in `achievements` (id → record),
 * area items the badge of their area in `badges` ("world/area" → record).
 */
export function isItemUnlocked(item, { level, achievements = {}, badges = {} }) {
  if (item.achievement) return !!achievements[item.achievement]
  if (item.area) return !!badges[item.area]
  return item.minLevel <= level
}

/** Level items newly unlocked by a level-up from `fromLevel` to `toLevel`. */
export function levelUpRewards(items, fromLevel, toLevel) {
  return items.filter((i) => i.minLevel != null && i.minLevel > fromLevel && i.minLevel <= toLevel)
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

export const AGE_NEAR_YEARS = 2 // "soon": recommended minimum age at most this much above the player's age

/**
 * Age hint for an area (advisory only, never a lock): `fit` when the age lies
 * within `minAge`–`maxAge`, `near` when `minAge` is 1–2 years above the age,
 * otherwise `neutral` (also when the age or audience is unknown).
 */
export function ageFit(audience, age) {
  if (age == null || !audience) return 'neutral'
  if (age >= audience.minAge && age <= audience.maxAge) return 'fit'
  const gap = audience.minAge - age
  return gap > 0 && gap <= AGE_NEAR_YEARS ? 'near' : 'neutral'
}

/**
 * Area badges earned now: refs ("world/area") of areas that are done
 * (`isAreaDone(ref)`, injected) and have no badge in `badges` yet.
 * Stars do not matter; a badge, once earned, is never taken away.
 */
export function newBadges({ areas, isAreaDone, badges }) {
  return areas.filter((ref) => !badges[ref] && isAreaDone(ref))
}

/**
 * Numbers the achievements are based on, derived from the save only.
 * `worlds` = `[{ id, areas: [{ id, lessons: [lessonId] }] }]` (current content);
 * completed lessons that no longer exist in the content do not count.
 */
export function gameStats({ completed, badges, xp, worlds }) {
  const stats = { lessons: 0, perfectLessons: 0, areas: Object.keys(badges).length, perfectAreas: 0, worlds: 0, worldsTotal: 0, level: levelFromXp(xp) }
  for (const w of worlds) {
    let played = false
    let hasLessons = false
    for (const a of w.areas) {
      if (!a.lessons.length) continue
      hasLessons = true
      let perfect = true
      for (const l of a.lessons) {
        const c = completed[`${w.id}/${a.id}/${l}`]
        if (c) { stats.lessons++; played = true }
        if (c?.stars === 3) stats.perfectLessons++
        else perfect = false
      }
      if (perfect) stats.perfectAreas++
    }
    if (hasLessons) stats.worldsTotal++
    if (played) stats.worlds++
  }
  return stats
}

/** `{ current, goal, done }` of one achievement; goal `'all'` means `worldsTotal`. */
export function achievementProgress(def, stats) {
  const goal = def.goal === 'all' ? stats.worldsTotal : def.goal
  const current = Math.min(stats[def.stat], goal)
  return { current, goal, done: goal > 0 && stats[def.stat] >= goal }
}

/** Ids of achievements reached now that are not in `earned` yet (never taken away). */
export function newAchievements(defs, stats, earned) {
  return defs.filter((d) => !earned[d.id] && achievementProgress(d, stats).done).map((d) => d.id)
}
