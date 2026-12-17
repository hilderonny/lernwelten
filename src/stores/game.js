// Single-profile save game, persisted in localStorage with JSON export/import.
import { defineStore } from 'pinia'
import { z } from 'zod'
import {
  levelFromXp, lessonXp, lessonStars, isAreaUnlocked, visibleRewards, newBadges,
  gameStats, achievementProgress, newAchievements, levelUpRewards, isItemUnlocked,
  maxHearts, levelUpHearts, ageFit,
} from '../lib/progression.js'
import { items, SLOTS, skinTones, hairColors, itemById, defaultAvatar } from '../content/items.js'
import { getArea, allAreaRefs, worlds, areasOf, isActiveRef } from '../content/index.js'
import { achievements as achievementDefs, achievementById } from '../content/achievements.js'

const STORAGE_KEY = 'lernwelten.save'
export const SAVE_VERSION = 7

export const SaveGame = z.object({
  version: z.literal(SAVE_VERSION),
  profile: z.object({ name: z.string(), age: z.number().int().nullable() }),
  xp: z.number().int().nonnegative(),
  completed: z.record(z.string(), z.object({ stars: z.number().int().min(1).max(3) })),
  // key: "<worldId>/<areaId>"; `seen` = celebration shown
  badges: z.record(z.string().regex(/^[^/]+\/[^/]+$/), z.object({ earnedAt: z.string().datetime(), seen: z.boolean() })),
  // key: achievement id; `seen` = celebration shown
  achievements: z.record(z.string(), z.object({ earnedAt: z.string().datetime(), seen: z.boolean() })),
  seenLevel: z.number().int().min(1), // highest level already celebrated
  avatar: z.object({
    skin: z.enum(Object.keys(skinTones)),
    hairColor: z.enum(Object.keys(hairColors)),
    equipped: z.object(Object.fromEntries(SLOTS.map((s) => [s, z.string().nullable()]))),
  }),
})

function freshSave() {
  return {
    version: SAVE_VERSION,
    profile: { name: 'Entdecker', age: null },
    xp: 0,
    completed: {}, // key: "<worldId>/<areaId>/<lessonId>"
    badges: {}, // key: "<worldId>/<areaId>"
    achievements: {}, // key: achievement id
    seenLevel: 1,
    avatar: defaultAvatar(),
  }
}

/**
 * Brings an older save to the current shape, then validates it.
 * v1 → v2: worlds were restructured into areas and all content was rebuilt,
 * so lesson progress (`completed`) is dropped; profile, XP and avatar stay.
 * v2 → v3: streaks were removed, so `streak` is dropped.
 * v3 → v4: SVG avatar → pixel avatar (`migrateAvatar`).
 * v4 → v5: area badges; areas already done get a badge, marked as seen
 * (no celebration for old progress).
 * v5 → v6: achievements and level-up; everything already reached is stored
 * as seen and `seenLevel` = current level (no celebration for old progress).
 * v6 → v7: new avatar slots `pet`, `mount`, `background` (empty); area items
 * of badges already earned are unlocked silently (derived from `badges`).
 * Unknown achievement ids (content changed) are dropped on every load.
 */
export function migrateSave(data) {
  if (data?.version === 1) data = { ...data, version: 2, completed: {} }
  if (data?.version === 2) {
    const { streak, ...rest } = data
    data = { ...rest, version: 3 }
  }
  if (data?.version === 3) data = { ...data, version: 4, avatar: migrateAvatar(data.avatar) }
  if (data?.version === 4) {
    const earnedAt = new Date().toISOString()
    const refs = newBadges({ areas: allAreaRefs(), isAreaDone: areaDoneIn(data.completed ?? {}), badges: {} })
    data = { ...data, version: 5, badges: Object.fromEntries(refs.map((r) => [r, { earnedAt, seen: true }])) }
  }
  if (data?.version === 5) {
    const earnedAt = new Date().toISOString()
    const ids = newAchievements(achievementDefs, statsOf(data), {})
    data = { ...data, version: 6, achievements: Object.fromEntries(ids.map((id) => [id, { earnedAt, seen: true }])), seenLevel: levelFromXp(data.xp ?? 0) }
  }
  if (data?.version === 6) {
    const equipped = { pet: null, mount: null, background: null, ...data.avatar?.equipped }
    data = { ...data, version: 7, avatar: { ...data.avatar, equipped } }
  }
  if (data?.achievements && typeof data.achievements === 'object') {
    data = { ...data, achievements: Object.fromEntries(Object.entries(data.achievements).filter(([id]) => achievementById(id))) }
  }
  return SaveGame.parse(data)
}

// Old SVG skin colours and item ids (≤ v3) → pixel avatar keys.
const OLD_SKINS = { '#f5d0b0': 'light', '#e0a97f': 'medium', '#b97a50': 'tan', '#7a4a2a': 'dark' }
const OLD_ITEMS = {
  'shirt-blue': ['top', 'tee-blue'], 'shirt-green': ['top', 'tee-green'],
  cap: ['hat', 'cap-red'], 'cap-red': ['hat', 'cap-red'], 'wizard-hat': ['hat', 'wizard-hat'], crown: ['hat', 'crown'],
  glasses: ['accessory', 'glasses'],
}

/** `{ skin: '#hex', equipped: { shirt, hat, accessory } }` → `{ skin, hairColor, equipped }`. */
export function migrateAvatar(old) {
  const avatar = defaultAvatar()
  if (OLD_SKINS[old?.skin]) avatar.skin = OLD_SKINS[old.skin]
  for (const id of Object.values(old?.equipped ?? {})) {
    const mapped = OLD_ITEMS[id]
    if (mapped && itemById(mapped[1])) avatar.equipped[mapped[0]] = mapped[1]
  }
  return avatar
}

/** `isAreaDone(ref)` for a `completed` map. An area without lessons is never done. */
export function areaDoneIn(completed) {
  return (ref) => {
    const [worldId, areaId] = ref.split('/')
    const area = getArea(worldId, areaId)
    return !!area && area.lessons.length > 0 && area.lessons.every((l) => !!completed[`${ref}/${l}`])
  }
}

// Current content as plain data for `gameStats`.
const contentTree = () => worlds.map((w) => ({ id: w.id, areas: areasOf(w).map((a) => ({ id: a.id, lessons: a.lessons })) }))

/** Achievement stats of a save (`completed`, `badges`, `xp`). */
export function statsOf(save) {
  return gameStats({ completed: save.completed ?? {}, badges: save.badges ?? {}, xp: save.xp ?? 0, worlds: contentTree() })
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return migrateSave(JSON.parse(raw))
  } catch (e) {
    console.warn('Could not load save game, starting fresh', e)
  }
  return freshSave()
}

export const useGameStore = defineStore('game', {
  state: load,
  getters: {
    level: (s) => levelFromXp(s.xp),
    /**
     * Unlocked items plus the next level's rewards (`locked: true`), and all
     * achievement and area items (locked until earned, never a surprise).
     * Locked area items of worlds hidden by src/instance.json are left out.
     */
    visibleItems() {
      return [
        ...visibleRewards(items, this.level),
        ...items.filter((i) => i.achievement || i.area)
          .map((i) => ({ ...i, locked: !this.isItemUnlocked(i) }))
          .filter((i) => !i.area || !i.locked || isActiveRef(i.area)),
      ]
    },
    isItemUnlocked() {
      return (item) => isItemUnlocked(item, { level: this.level, achievements: this.achievements, badges: this.badges })
    },
    /** Hearts per lesson at the current level (3/4/5). */
    maxHearts() {
      return maxHearts(this.level)
    },
    stats: (s) => statsOf(s),
    /** Every achievement with progress (`{ current, goal, done }`) and `earned`. */
    achievementList() {
      return achievementDefs.map((d) => ({ ...d, ...achievementProgress(d, this.stats), earned: !!this.achievements[d.id] }))
    },
    achievementCount: (s) => Object.keys(s.achievements).length,
    /**
     * Rewards not celebrated yet, or null: `{ level, levelItems, hearts, achievements }`
     * (`level` null without level-up; `hearts` = new hearts per lesson or null;
     * achievement entries carry their `item`).
     */
    pendingRewards() {
      const up = this.level > this.seenLevel
      const fresh = achievementDefs.filter((d) => this.achievements[d.id]?.seen === false)
        .map((d) => ({ ...d, item: items.find((i) => i.achievement === d.id) ?? null }))
      if (!up && !fresh.length) return null
      return {
        level: up ? this.level : null,
        levelItems: up ? levelUpRewards(items, this.seenLevel, this.level) : [],
        hearts: up ? levelUpHearts(this.seenLevel, this.level) : null,
        achievements: fresh,
      }
    },
    isLessonDone: (s) => (worldId, areaId, lessonId) => !!s.completed[`${worldId}/${areaId}/${lessonId}`],
    starsOf: (s) => (worldId, areaId, lessonId) => s.completed[`${worldId}/${areaId}/${lessonId}`]?.stars ?? 0,
    /** Number of done lessons of an area (only lessons listed in area.json count). */
    doneCount() {
      return (worldId, area) => area.lessons.filter((l) => this.isLessonDone(worldId, area.id, l)).length
    },
    /** `ref` = "world/area". An area without lessons is never done. */
    isAreaDone: (s) => areaDoneIn(s.completed),
    hasBadge: (s) => (ref) => !!s.badges[ref],
    /** The item unlocked by the badge of area `ref` ("world/area"), or null. */
    areaItem: () => (ref) => items.find((i) => i.area === ref) ?? null,
    /** True when the area's badge is earned but its celebration not shown yet. */
    unseenBadge: (s) => (ref) => s.badges[ref]?.seen === false,
    badgeCount: (s) => Object.keys(s.badges).length,
    isAreaUnlocked() {
      return (area) => isAreaUnlocked(area, { level: this.level, isAreaDone: this.isAreaDone })
    },
    /** Age fit is advisory only: true/false/null (unknown age). */
    fitsAge() {
      return (audience) => {
        const age = this.profile.age
        if (age == null || !audience) return null
        return age >= audience.minAge && age <= audience.maxAge
      }
    },
    /** Colour class of the age tag: 'fit' | 'near' | 'neutral' (`ageFit`). */
    ageFit() {
      return (audience) => ageFit(audience, this.profile.age)
    },
  },
  actions: {
    /** Records a finished lesson and returns the XP awarded. */
    finishLesson(worldId, areaId, lessonId, { exercises, mistakes }) {
      const key = `${worldId}/${areaId}/${lessonId}`
      const xp = lessonXp({ exercises, mistakes, firstClear: !this.completed[key] })
      const stars = lessonStars(mistakes)
      const prev = this.completed[key]?.stars ?? 0
      this.completed[key] = { stars: Math.max(prev, stars) }
      this.xp += xp
      const ref = `${worldId}/${areaId}`
      for (const r of newBadges({ areas: [ref], isAreaDone: this.isAreaDone, badges: this.badges })) {
        this.badges[r] = { earnedAt: new Date().toISOString(), seen: false }
      }
      for (const id of newAchievements(achievementDefs, this.stats, this.achievements)) {
        this.achievements[id] = { earnedAt: new Date().toISOString(), seen: false }
      }
      return xp
    },
    markBadgeSeen(ref) {
      if (this.badges[ref]) this.badges[ref].seen = true
    },
    /** Marks the level-up and all new achievements as celebrated. */
    markRewardsSeen() {
      this.seenLevel = Math.max(this.seenLevel, this.level)
      for (const a of Object.values(this.achievements)) a.seen = true
    },
    equip(slot, itemId) {
      const item = itemId && itemById(itemId)
      if (itemId && (!item || item.slot !== slot || !this.isItemUnlocked(item))) return
      this.avatar.equipped[slot] = itemId
    },
    exportSave() {
      const blob = new Blob([JSON.stringify(this.$state, null, 2)], { type: 'application/json' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `lernwelten-spielstand-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(a.href)
    },
    async importSave(file) {
      const data = migrateSave(JSON.parse(await file.text()))
      this.$state = data
    },
    reset() {
      this.$state = freshSave()
    },
  },
})

export function persistGameStore(store) {
  store.$subscribe((_m, state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      console.warn('Could not persist save game', e)
    }
  })
}
