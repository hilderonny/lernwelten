// Composes an area badge (pure): medal frame in the area theme's colours with
// the biome landmark scaled down 2:1 in the middle. Rendered via raster.js.
import { TRANSPARENT } from './palette.js'
import { biomes } from './biomes/index.js'
import { badgeFrame } from './sprites/badges.js'

// Placeholder keys of the frame (see sprites/badges.js).
const INNER = 'S'
const LOCKED = { V: '3', Y: '4', S: '4' }

/** Halves a frame (rows) by majority of each 2×2 block; a block with < 2 opaque pixels stays transparent. */
export function downscale2(rows) {
  const out = []
  for (let y = 0; y + 1 < rows.length; y += 2) {
    let r = ''
    for (let x = 0; x + 1 < rows[y].length; x += 2) {
      const block = [rows[y][x], rows[y][x + 1], rows[y + 1][x], rows[y + 1][x + 1]].filter((c) => c !== TRANSPARENT)
      if (block.length < 2) { r += TRANSPARENT; continue }
      const count = {}
      for (const c of block) count[c] = (count[c] ?? 0) + 1
      r += block.reduce((best, c) => (count[c] > count[best] ? c : best), block[0])
    }
    out.push(r)
  }
  return out
}

function bbox(rows) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === TRANSPARENT) return
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }))
  return { x0, y0, x1, y1 }
}

/**
 * Badge sprite for an area theme `{ primary, accent, biome }`. `earned: false`
 * gives the grey frame without landmark (shown with a lock icon and text).
 */
export function badgeSprite(theme, { earned = true } = {}) {
  const frame = badgeFrame.frames[0]
  if (!earned) {
    return { id: 'badge-locked', w: badgeFrame.w, h: badgeFrame.h, frames: [frame.map((r) => [...r].map((c) => LOCKED[c] ?? c).join(''))] }
  }
  const biome = biomes[theme.biome]
  const swap = { V: theme.primary, Y: theme.accent, S: biome.background }
  const grid = frame.map((r) => [...r])
  // Centre the scaled landmark in the inner field, clipped to it.
  const small = downscale2(biome.tiles.landmark.frames[0])
  const inner = bbox(frame.map((r) => r.replace(new RegExp(`[^${INNER}]`, 'g'), TRANSPARENT)))
  const lm = bbox(small)
  const dx = Math.round((inner.x0 + inner.x1) / 2 - (lm.x0 + lm.x1) / 2)
  const dy = Math.round((inner.y0 + inner.y1) / 2 - (lm.y0 + lm.y1) / 2)
  const out = grid.map((r) => r.map((c) => swap[c] ?? c))
  small.forEach((r, y) => [...r].forEach((c, x) => {
    const gx = x + dx, gy = y + dy
    if (c !== TRANSPARENT && grid[gy]?.[gx] === INNER) out[gy][gx] = c
  }))
  // Ids are lowercase; palette keys are case-sensitive, so encode them (cache key in raster.js).
  const code = (k) => k.charCodeAt(0)
  return { id: `badge-${theme.biome}-${code(theme.primary)}-${code(theme.accent)}`, w: badgeFrame.w, h: badgeFrame.h, frames: [out.map((r) => r.join(''))] }
}
