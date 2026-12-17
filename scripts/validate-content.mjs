#!/usr/bin/env node
// Validates all worlds and lessons (schema + cross references).
import { readFile, readdir } from 'node:fs/promises'
import { checkContent, WORLDS_DIR } from './lib/check-content.mjs'
import { Instance } from '../src/content/schema.js'
import { checkInstance } from '../src/content/instance.js'

const { problems, warnings } = await checkContent()
// Instance config (src/instance.json): shape and known world ids.
const instance = Instance.safeParse(JSON.parse(await readFile(new URL('../src/instance.json', import.meta.url), 'utf8')))
if (!instance.success) problems.push(`instance.json: ${instance.error.message}`)
else {
  const worldIds = (await readdir(WORLDS_DIR, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)
  const areas = []
  for (const w of worldIds) {
    for (const a of JSON.parse(await readFile(`${WORLDS_DIR}${w}/world.json`, 'utf8')).areas) {
      const area = JSON.parse(await readFile(`${WORLDS_DIR}${w}/areas/${a}/area.json`, 'utf8'))
      areas.push({ ref: `${w}/${a}`, after: area.unlock?.after ?? [] })
    }
  }
  problems.push(...checkInstance(instance.data, worldIds, areas))
}
for (const w of warnings) console.warn(`⚠ ${w}`)
for (const p of problems) console.error(`✗ ${p}`)
if (problems.length) { console.error(`\n${problems.length} problem(s) found.`); process.exit(1) }
console.log('✓ All content valid.')
