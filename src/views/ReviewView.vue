<!-- Dev-only content review: worlds → units → lessons → learn cards and exercises with
     solution, explanation and checker warnings. Filter: #/review?world=<id> -->
<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { worlds, hasLesson, lessonFileIds, loadLesson } from '../content/index.js'
import { outlines } from '../content/outlines.dev.js'
import { checkLesson, checkOutline } from '../content/checks.js'
import LearnCard from '../components/LearnCard.vue'
import { solutionText } from '../lib/grade.js'

const route = useRoute()
const filter = computed(() => route.query.world || null)
const shown = computed(() => worlds.filter((w) => !filter.value || w.id === filter.value))

// "world/lesson" -> { lesson } | { error }
const lessons = ref({})

function unitsOf(world) {
  const o = outlines[world.id]
  if (o?.success) return o.data.units
  return world.units.map((u) => ({ id: u.id, title: u.title, lessons: u.lessons.map((id) => ({ id, title: id })) }))
}

function warningsOf(world) {
  const o = outlines[world.id]
  if (!o) return []
  if (!o.success) return [`outline.json ungültig: ${o.error.message}`]
  return checkOutline(world, o.data, lessonFileIds(world.id))
}

const isListed = (world, id) => world.units.some((u) => u.lessons.includes(id))

watch(shown, async (list) => {
  for (const w of list) for (const u of unitsOf(w)) for (const l of u.lessons) {
    const key = `${w.id}/${l.id}`
    if (lessons.value[key] || !hasLesson(w.id, l.id)) continue
    try { lessons.value[key] = { lesson: await loadLesson(w.id, l.id) } }
    catch (e) { lessons.value[key] = { error: e.message } }
  }
}, { immediate: true })
</script>

<template>
  <main class="page review">
    <h1>Inhalte prüfen</h1>
    <nav class="row wrap">
      <RouterLink to="/review" class="button" :class="{ sel: !filter }">Alle</RouterLink>
      <RouterLink v-for="w in worlds" :key="w.id" :to="{ path: '/review', query: { world: w.id } }" class="button" :class="{ sel: filter === w.id }">
        {{ w.theme.icon }} {{ w.id }}
      </RouterLink>
    </nav>
    <p v-if="!shown.length" class="note">Keine Welt mit der ID „{{ filter }}“.</p>

    <section v-for="w in shown" :key="w.id">
      <h2>{{ w.theme.icon }} {{ w.title }} <small class="hint">({{ w.id }}{{ outlines[w.id] ? '' : ', ohne Gliederung' }})</small></h2>
      <p class="hint">{{ w.description }} · Alter {{ w.audience.minAge }}–{{ w.audience.maxAge }}</p>
      <ul v-if="warningsOf(w).length" class="warn-box">
        <li v-for="m in warningsOf(w)" :key="m">⚠ {{ m }}</li>
      </ul>

      <div v-for="u in unitsOf(w)" :key="u.id" class="card">
        <h3>{{ u.title }} <small class="hint">({{ u.id }})</small></h3>

        <details v-for="l in u.lessons" :key="l.id" class="review-lesson" :open="!!filter">
          <summary>
            <strong>{{ l.title }}</strong> <code>{{ l.id }}</code>
            <span v-if="!hasLesson(w.id, l.id)" class="status">✗ fehlt noch</span>
            <span v-else-if="!isListed(w, l.id)" class="status">⚠ nicht in world.json eingetragen</span>
          </summary>
          <p v-if="l.topic" class="hint">{{ l.topic }}</p>
          <ul v-if="l.goals"><li v-for="g in l.goals" :key="g">{{ g }}</li></ul>

          <template v-if="lessons[`${w.id}/${l.id}`]?.error">
            <p class="warn-box">⚠ {{ lessons[`${w.id}/${l.id}`].error }}</p>
          </template>
          <template v-else-if="lessons[`${w.id}/${l.id}`]">
            <p><em>{{ lessons[`${w.id}/${l.id}`].lesson.intro }}</em></p>
            <p v-for="m in checkLesson(lessons[`${w.id}/${l.id}`].lesson)" :key="m" class="warn-box">⚠ {{ m }}</p>
            <ol class="review-exercises">
              <li v-for="ex in lessons[`${w.id}/${l.id}`].lesson.steps" :key="ex.id" :class="{ 'fmt-code': ex.format === 'code' }">
                <template v-if="ex.type === 'learn'">
                  <p><code>{{ ex.id }}</code> · Lernkarte</p>
                  <LearnCard :step="ex" />
                </template>
                <template v-else>
                <p><code>{{ ex.id }}</code> · {{ ex.type }}<template v-if="ex.format === 'code'"> · Code</template></p>
                <p class="review-prompt">{{ ex.type === 'truefalse' ? ex.statement : ex.prompt }}</p>
                <pre v-if="ex.code" class="code-block"><code>{{ ex.code }}</code></pre>
                <p v-if="ex.type === 'gap'" class="gap-text">{{ ex.text }}</p>
                <ul v-if="ex.type === 'choice' || ex.type === 'multi'">
                  <li v-for="(o, i) in ex.options" :key="i" class="option-line">
                    {{ (ex.type === 'choice' ? ex.answer === i : ex.answers.includes(i)) ? '✓' : '·' }} <span class="answer">{{ o }}</span>
                  </li>
                </ul>
                <p v-if="ex.type === 'gap' && ex.distractors.length">Ablenker: <span class="answer">{{ ex.distractors.join(', ') }}</span></p>
                <p><strong>Lösung:</strong> <span class="answer">{{ ex.type === 'input' ? ex.answers.join(' | ') : solutionText(ex) }}</span></p>
                <p><strong>Erklärung:</strong> {{ ex.explanation }}</p>
                </template>
              </li>
            </ol>
          </template>
        </details>
      </div>
    </section>
  </main>
</template>
