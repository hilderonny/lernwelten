// Composes the layered 32×32 avatar figure into one 2-frame sprite (idle bob),
// and the 64×48 scene around it (background, mount, figure, pet; M8).
import { getSprite } from './sprites/index.js'
import { itemById, skinTones, hairColors, SLOTS, SCENE_SLOTS } from '../content/items.js'
import { swapRow } from './schema.js'
import { TRANSPARENT } from './palette.js'

// Scene canvas and anchors (see plans/M8 and the pixel-art skill).
export const SCENE_W = 64
export const SCENE_H = 48
export const FIGURE_X = 16 // figure (32×32) left edge in the scene
export const FIGURE_Y = 14 // figure top without a mount: feet on row 44
export const MOUNT_LIFT = 6 // a mount lifts the figure by this many rows
export const MOUNT_X = 8 // mount (48×16) left edge; bottom row on the last scene row
export const PET_X = 46 // pet (16×16) left edge; bottom row on the last scene row

// Draw order (bottom → top); differs from the editor's slot order.
export const LAYER_ORDER = ['bottom', 'top', 'hair', 'hat', 'accessory']
const WAIST = 24 // rows above this bob down by 1 px in frame 2

function overlay(base, rows) {
  return base.map((r, y) => {
    let out = ''
    for (let x = 0; x < r.length; x++) out += rows[y][x] === TRANSPARENT ? r[x] : rows[y][x]
    return out
  })
}

/** Avatar `{ skin, hairColor, equipped }` → sprite with 2 frames. Unknown ids are skipped. */
export function composeAvatar(avatar) {
  const body = getSprite('avatar-body')
  let rows = body.frames[0].map((r) => swapRow(r, skinTones[avatar.skin]?.swap))
  for (const slot of LAYER_ORDER) {
    const item = itemById(avatar.equipped?.[slot])
    const s = item && getSprite(item.sprite)
    if (!s) continue
    const swap = slot === 'hair' ? hairColors[avatar.hairColor]?.swap : null
    rows = overlay(rows, s.frames[0].map((r) => swapRow(r, swap)))
  }
  const bob = rows.map((r, y) => (y === 0 ? '.'.repeat(r.length) : y < WAIST ? rows[y - 1] : r))
  const id = `avatar-${avatar.skin}-${avatar.hairColor}-${SLOTS.filter((s) => !SCENE_SLOTS.includes(s)).map((s) => avatar.equipped?.[s] ?? '-').join('-')}`
  return { id, w: body.w, h: body.h, frames: [rows, bob], fps: 1.5 }
}

const blank = (w, h) => Array.from({ length: h }, () => TRANSPARENT.repeat(w))

// Draws `rows` onto `base` at (ox, oy); transparent pixels keep the base.
function place(base, rows, ox, oy) {
  return base.map((r, y) => {
    const src = rows[y - oy]
    if (!src) return r
    let out = ''
    for (let x = 0; x < r.length; x++) {
      const ch = src[x - ox]
      out += ch && ch !== TRANSPARENT ? ch : r[x]
    }
    return out
  })
}

/**
 * Avatar → 64×48 scene sprite with 2 frames: background (if `background`),
 * mount, figure (lifted by MOUNT_LIFT on a mount, only it bobs), pet.
 */
export function composeScene(avatar, { background = true } = {}) {
  const figure = composeAvatar(avatar)
  const layer = (slot) => getSprite(itemById(avatar.equipped?.[slot])?.sprite ?? '')
  const bg = background ? layer('background') : null
  const mount = layer('mount')
  const pet = layer('pet')
  const figY = FIGURE_Y - (mount ? MOUNT_LIFT : 0)
  const frames = figure.frames.map((fig) => {
    let rows = bg ? bg.frames[0].slice() : blank(SCENE_W, SCENE_H)
    if (mount) rows = place(rows, mount.frames[0], MOUNT_X, SCENE_H - mount.h)
    rows = place(rows, fig, FIGURE_X, figY)
    if (pet) rows = place(rows, pet.frames[0], PET_X, SCENE_H - pet.h)
    return rows
  })
  const extra = SCENE_SLOTS.map((s) => (s === 'background' && !background ? '-' : avatar.equipped?.[s] ?? '-')).join('-')
  return { id: `scene-${figure.id}-${extra}`, w: SCENE_W, h: SCENE_H, frames, fps: figure.fps }
}
