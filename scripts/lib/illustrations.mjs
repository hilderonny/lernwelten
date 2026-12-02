// Node side of the illustration modules (validator, tests): reads every
// src/pixel/sprites/illustrations/<worldId>.js directly.
import { readdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'

export const ILLUSTRATIONS_DIR = new URL('../../src/pixel/sprites/illustrations/', import.meta.url).pathname

/** Map world id (file name) → illustration sprites. */
export async function illustrationsByWorld(dir = ILLUSTRATIONS_DIR) {
  const result = new Map()
  for (const f of (await readdir(dir)).filter((f) => f.endsWith('.js')).sort()) {
    const mod = await import(pathToFileURL(join(dir, f)).href)
    result.set(f.slice(0, -3), mod.illustrations)
  }
  return result
}
