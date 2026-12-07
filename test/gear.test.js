// Level hearts, scene slots and area items (M8).
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { setActivePinia, createPinia } from 'pinia'
import { maxHearts, levelUpHearts, isItemUnlocked, xpForLevel, MAX_HEARTS } from '../src/lib/progression.js'
import { migrateSave, SAVE_VERSION, useGameStore } from '../src/stores/game.js'
import { items, SLOTS, defaultAvatar, previewView } from '../src/content/items.js'
import { worlds, areasOf, getArea } from '../src/content/index.js'
import { composeAvatar, composeScene, SCENE_W, SCENE_H, FIGURE_X, FIGURE_Y, MOUNT_LIFT, PET_X } from '../src/pixel/avatar.js'
import { getSprite } from '../src/pixel/sprites/index.js'
import { Sprite } from '../src/pixel/schema.js'

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('hearts per level', () => {
  it('3 from level 1, 4 from level 5, 5 from level 10, never more', () => {
    expect([1, 4, 5, 9, 10, 30].map(maxHearts)).toEqual([3, 3, 4, 4, 5, 5])
    expect(maxHearts(999)).toBe(MAX_HEARTS)
  })
  it('levelUpHearts reports the new maximum only when a heart is added', () => {
    expect(levelUpHearts(4, 5)).toBe(4)
    expect(levelUpHearts(3, 12)).toBe(5)
    expect(levelUpHearts(5, 9)).toBe(null)
    expect(levelUpHearts(10, 20)).toBe(null)
  })
})

describe('area items', () => {
  const areaItems = items.filter((i) => i.area)
  it('every area has exactly one item, and every item points to an existing area', () => {
    for (const w of worlds) for (const a of areasOf(w)) {
      expect(areaItems.filter((i) => i.area === `${w.id}/${a.id}`), `${w.id}/${a.id}`).toHaveLength(1)
    }
    for (const i of areaItems) expect(getArea(...i.area.split('/')), i.id).toBeTruthy()
  })
  it('use different slots within a world, never hair, ids prefixed with the world', () => {
    for (const w of worlds) {
      const slots = areaItems.filter((i) => i.area.startsWith(`${w.id}/`)).map((i) => i.slot)
      expect(new Set(slots).size, w.id).toBe(slots.length)
      expect(slots).not.toContain('hair')
    }
    for (const i of areaItems) expect(i.id.startsWith(`${i.area.split('/')[0]}-`), i.id).toBe(true)
  })
  it('unlock with the area badge', () => {
    const item = areaItems[0]
    expect(isItemUnlocked(item, { level: 99, achievements: {}, badges: {} })).toBe(false)
    expect(isItemUnlocked(item, { level: 1, achievements: {}, badges: { [item.area]: { seen: true } } })).toBe(true)
  })
  it('level items 11–20: one per level, in the scene slots', () => {
    const late = items.filter((i) => i.minLevel > 10)
    expect(late.map((i) => i.minLevel).sort((a, b) => a - b)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20])
    for (const i of late) expect(['pet', 'mount', 'background']).toContain(i.slot)
  })
})

describe('scene', () => {
  const base = defaultAvatar()
  const wear = (...ids) => {
    const a = structuredClone(base)
    for (const id of ids) a.equipped[items.find((i) => i.id === id).slot] = id
    return a
  }
  const figureTop = (rows) => rows.findIndex((r) => r.slice(FIGURE_X, FIGURE_X + 32).replace(/\./g, '').length > 0)
  it('is a valid 64×48 sprite with 2 frames', () => {
    const s = composeScene(wear('dog', 'skateboard', 'bg-beach'))
    expect([s.w, s.h]).toEqual([SCENE_W, SCENE_H])
    expect(s.frames).toHaveLength(2)
    expect(Sprite.safeParse(s).success).toBe(true)
  })
  it('lifts the figure on a mount', () => {
    const fig = composeAvatar(base).frames[0]
    const top = fig.findIndex((r) => r.replace(/\./g, '').length > 0)
    expect(figureTop(composeScene(base).frames[0])).toBe(FIGURE_Y + top)
    expect(figureTop(composeScene(wear('skateboard')).frames[0])).toBe(FIGURE_Y - MOUNT_LIFT + top)
  })
  it('draws the pet over the figure and leaves out the background in the companions view', () => {
    const pet = getSprite('avatar-pet-dog').frames[0]
    const s = composeScene(wear('dog', 'bg-night-sky'), { background: false }).frames[0]
    pet.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') expect(s[SCENE_H - 16 + y][PET_X + x]).toBe(ch) }))
    expect(s[0]).toBe('.'.repeat(SCENE_W))
    expect(composeScene(wear('bg-night-sky')).frames[0][0]).not.toContain('.')
  })
  it('previewView: scene slots show the scene, figure slots the figure', () => {
    for (const slot of SLOTS) expect(previewView(slot)).toBe(['pet', 'mount', 'background'].includes(slot) ? 'scene' : 'figure')
  })
})

describe('store (save v7)', () => {
  const fresh = () => { setActivePinia(createPinia()); return useGameStore() }
  it('migrates a v6 save: new slots empty, area items of old badges unlocked, nothing pending', () => {
    const v6 = { version: 6, profile: { name: 'Mia', age: 12 }, xp: xpForLevel(5), completed: {}, seenLevel: 5, achievements: {},
      badges: { 'python/basics': { earnedAt: '2026-12-01T10:00:00.000Z', seen: true } },
      avatar: { skin: 'light', hairColor: 'brown', equipped: { hair: 'hair-short', top: 'tee-blue', bottom: 'pants-blue', hat: null, accessory: null } } }
    const s = migrateSave(v6)
    expect(s.version).toBe(SAVE_VERSION)
    expect(SAVE_VERSION).toBe(7)
    expect(s.avatar.equipped).toMatchObject({ pet: null, mount: null, background: null, top: 'tee-blue' })
    const game = fresh()
    game.$state = s
    expect(game.pendingRewards).toBe(null)
    game.equip('mount', 'python-rocket-board')
    expect(game.avatar.equipped.mount).toBe('python-rocket-board')
  })
  it('area items are listed locked and can be worn only after the badge', () => {
    const game = fresh()
    expect(game.visibleItems.find((i) => i.id === 'deutsch-kasimir').locked).toBe(true)
    game.equip('pet', 'deutsch-kasimir')
    expect(game.avatar.equipped.pet).toBe(null)
    game.badges['deutsch/satzbau'] = { earnedAt: '2026-12-01T10:00:00.000Z', seen: true }
    game.equip('pet', 'deutsch-kasimir')
    expect(game.avatar.equipped.pet).toBe('deutsch-kasimir')
    expect(game.areaItem('deutsch/satzbau').id).toBe('deutsch-kasimir')
  })
  it('hearts follow the level and are part of the level-up rewards', () => {
    const game = fresh()
    expect(game.maxHearts).toBe(3)
    game.xp = xpForLevel(5)
    expect(game.maxHearts).toBe(4)
    expect(game.pendingRewards.hearts).toBe(4)
    game.markRewardsSeen()
    game.xp = xpForLevel(6)
    expect(game.pendingRewards.hearts).toBe(null)
  })
})

describe('wiring', () => {
  it('the lesson uses the level hearts, the dialogs show area items and hearts', () => {
    expect(src('src/views/LessonView.vue')).toContain('game.maxHearts')
    expect(src('src/views/LessonView.vue')).not.toContain('MAX_HEARTS')
    expect(src('src/views/AreaView.vue')).toContain(':item="reward"')
    expect(src('src/components/BadgeDialog.vue')).toContain('Freigeschaltet')
    expect(src('src/components/RewardDialog.vue')).toContain('rewards.hearts')
    expect(src('src/components/pixel/AreaMap.vue')).toContain('view="companions"')
  })
})
