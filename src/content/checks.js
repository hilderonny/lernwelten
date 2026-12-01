// Pure content checks beyond the schema. Used by scripts/lib/check-content.mjs
// (validate + tests) and by the dev review page. No Node APIs here.

export function checkExercise(ex) {
  const problems = []
  if (ex.type === 'choice' && ex.answer >= ex.options.length) problems.push(`${ex.id}: answer index out of range`)
  if (ex.type === 'multi' && ex.answers.some((i) => i >= ex.options.length)) problems.push(`${ex.id}: answer index out of range`)
  if (ex.type === 'gap' && ex.text.split('___').length - 1 !== ex.answers.length) problems.push(`${ex.id}: placeholder count != answers`)
  if (ex.type === 'order' && new Set(ex.items).size !== ex.items.length) problems.push(`${ex.id}: duplicate order items`)
  if (ex.type === 'match' && new Set(ex.pairs.map((p) => p.right)).size !== ex.pairs.length) problems.push(`${ex.id}: duplicate match targets`)
  return problems
}

const isSubsequence = (sub, seq) => {
  let i = 0
  for (const x of seq) if (x === sub[i]) i++
  return i === sub.length
}

// Consistency between world.json, outline.json and the existing lesson files.
// `lessonFileIds`: ids of all files in lessons/.
export function checkOutline(world, outline, lessonFileIds) {
  const problems = []
  if (outline.worldId !== world.id) problems.push(`outline worldId "${outline.worldId}" must be "${world.id}"`)

  const outlineUnits = outline.units.map((u) => u.id)
  const worldUnits = world.units.map((u) => u.id)
  if (outlineUnits.join() !== worldUnits.join()) {
    problems.push(`world units [${worldUnits}] must equal outline units [${outlineUnits}] in the same order`)
  }

  const outlineLessons = outline.units.flatMap((u) => u.lessons.map((l) => l.id))
  if (new Set(outlineLessons).size !== outlineLessons.length) problems.push('duplicate lesson ids in outline')

  for (const unit of world.units) {
    const ou = outline.units.find((u) => u.id === unit.id)
    if (!ou) continue
    if (!isSubsequence(unit.lessons, ou.lessons.map((l) => l.id))) {
      problems.push(`unit ${unit.id}: lessons must follow the outline order (and only contain outline lessons of this unit)`)
    }
  }

  const known = new Set(outlineLessons)
  for (const id of lessonFileIds) if (!known.has(id)) problems.push(`lesson file ${id}.json has no outline entry`)
  return problems
}
