// Single-profile save game, persisted in localStorage with JSON export/import.
import { defineStore } from 'pinia'
import { z } from 'zod'
import { levelFromXp, updateStreak, activeStreak, lessonXp, isAreaUnlocked } from '../lib/progression.js'
import { items } from '../content/items.js'
import { getArea } from '../content/index.js'

const STORAGE_KEY = 'lernwelten.save'
export const SAVE_VERSION = 2

export const SaveGame = z.object({
  version: z.literal(SAVE_VERSION),
  profile: z.object({ name: z.string(), age: z.number().int().nullable() }),
  xp: z.number().int().nonnegative(),
  streak: z.object({ count: z.number(), lastDay: z.string().nullable(), best: z.number() }),
  completed: z.record(z.string(), z.object({ stars: z.number().int().min(1).max(3) })),
  avatar: z.object({ skin: z.string(), equipped: z.record(z.string(), z.string().nullable()) }),
})

function freshSave() {
  return {
    version: SAVE_VERSION,
    profile: { name: 'Entdecker', age: null },
    xp: 0,
    streak: { count: 0, lastDay: null, best: 0 },
    completed: {}, // key: "<worldId>/<areaId>/<lessonId>"
    avatar: { skin: '#f5d0b0', equipped: { shirt: 'shirt-blue', hat: null, accessory: null } },
  }
}

/**
 * Brings an older save to the current shape, then validates it.
 * v1 → v2: worlds were restructured into areas and all content was rebuilt,
 * so lesson progress (`completed`) is dropped; profile, XP, streak and avatar stay.
 */
export function migrateSave(data) {
  if (data?.version === 1) data = { ...data, version: 2, completed: {} }
  return SaveGame.parse(data)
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
    currentStreak: (s) => activeStreak(s.streak),
    unlockedItems() {
      return items.filter((i) => i.minLevel <= this.level)
    },
    isLessonDone: (s) => (worldId, areaId, lessonId) => !!s.completed[`${worldId}/${areaId}/${lessonId}`],
    starsOf: (s) => (worldId, areaId, lessonId) => s.completed[`${worldId}/${areaId}/${lessonId}`]?.stars ?? 0,
    /** Number of done lessons of an area (only lessons listed in area.json count). */
    doneCount() {
      return (worldId, area) => area.lessons.filter((l) => this.isLessonDone(worldId, area.id, l)).length
    },
    /** `ref` = "world/area". An area without lessons is never done. */
    isAreaDone() {
      return (ref) => {
        const [worldId, areaId] = ref.split('/')
        const area = getArea(worldId, areaId)
        return !!area && area.lessons.length > 0 && this.doneCount(worldId, area) === area.lessons.length
      }
    },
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
  },
  actions: {
    /** Records a finished lesson and returns the XP awarded. */
    finishLesson(worldId, areaId, lessonId, { exercises, mistakes }) {
      const key = `${worldId}/${areaId}/${lessonId}`
      const xp = lessonXp({ exercises, mistakes, firstClear: !this.completed[key] })
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1
      const prev = this.completed[key]?.stars ?? 0
      this.completed[key] = { stars: Math.max(prev, stars) }
      this.xp += xp
      this.streak = updateStreak(this.streak)
      return xp
    },
    equip(slot, itemId) {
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
