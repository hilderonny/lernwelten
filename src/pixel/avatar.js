// Composes the layered 32×32 avatar into one 2-frame sprite (idle bob).
import { getSprite } from './sprites/index.js'
import { itemById, skinTones, hairColors, SLOTS } from '../content/items.js'
import { swapRow } from './schema.js'
import { TRANSPARENT } from './palette.js'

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
  const id = `avatar-${avatar.skin}-${avatar.hairColor}-${SLOTS.map((s) => avatar.equipped?.[s] ?? '-').join('-')}`
  return { id, w: body.w, h: body.h, frames: [rows, bob], fps: 1.5 }
}
