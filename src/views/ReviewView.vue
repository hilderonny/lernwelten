<!-- Dev-only content review: worlds → areas → lessons → learn cards and exercises with
     solution, explanation and checker warnings. Filter: #/review?world=<id>&area=<id> -->
<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { worlds, areasOf, hasLesson, lessonFileIds, loadLesson } from '../content/index.js'
import { outlines } from '../content/outlines.dev.js'
import { checkLesson, checkOutline } from '../content/checks.js'
import LearnCard from '../components/LearnCard.vue'
import InlineText from '../components/InlineText.vue'
import { solutionText } from '../lib/grade.js'
import { loadIllustration } from '../pixel/illustrations.js'

const route = useRoute()
const filter = computed(() => route.query.world || null)
const areaFilter = computed(() => route.query.area || null)
const shown = computed(() => worlds.filter((w) => !filter.value || w.id === filter.value))
const shownAreas = (w) => areasOf(w).filter((a) => !areaFilter.value || a.id === areaFilter.value)

// "world/area/lesson" -> { lesson } | { error }
const lessons = ref({})
// illustration ids referenced by a learn card but not found
const missingImages = ref({})
const key = (w, a, l) => `${w.id}/${a.id}/${l}`

function outlineLessons(w, a) {
  const o = outlines[`${w.id}/${a.id}`]
  if (o?.success) return o.data.lessons
  return a.lessons.map((id) => ({ id, title: id }))
}

function warningsOf(w, a) {
  const o = outlines[`${w.id}/${a.id}`]
  if (!o) return []
  if (!o.success) return [`outline.json ungültig: ${o.error.message}`]
  return checkOutline(w.id, a, o.data, lessonFileIds(w.id, a.id))
}

watch([shown, areaFilter], async () => {
  for (const w of shown.value) for (const a of shownAreas(w)) for (const l of outlineLessons(w, a)) {
    const k = key(w, a, l.id)
    if (lessons.value[k] || !hasLesson(w.id, a.id, l.id)) continue
    try {
      const lesson = await loadLesson(w.id, a.id, l.id)
      lessons.value[k] = { lesson }
      for (const step of lesson.steps) {
        if (step.image && !(await loadIllustration(step.image.sprite))) missingImages.value[step.image.sprite] = true
      }
    }
    catch (e) { lessons.value[k] = { error: e.message } }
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
    <p v-if="!worlds.length" class="note">Noch keine Welten.</p>
    <p v-else-if="!shown.length" class="note">Keine Welt mit der ID „{{ filter }}“.</p>

    <section v-for="w in shown" :key="w.id">
      <h2>{{ w.theme.icon }} {{ w.title }} <small class="hint">({{ w.id }})</small></h2>
      <p class="hint">{{ w.description }}</p>
      <nav class="row wrap">
        <RouterLink v-for="a in areasOf(w)" :key="a.id" :to="{ path: '/review', query: { world: w.id, area: a.id } }" class="button" :class="{ sel: areaFilter === a.id }">
          {{ a.title }}
        </RouterLink>
      </nav>
      <p v-if="!areasOf(w).length" class="note">Noch keine Gebiete.</p>

      <div v-for="a in shownAreas(w)" :key="a.id" class="card">
        <h3>{{ a.title }} <small class="hint">({{ a.id }}{{ outlines[`${w.id}/${a.id}`] ? '' : ', ohne Gliederung' }})</small></h3>
        <p class="hint">{{ a.description }} · Alter {{ a.audience.minAge }}–{{ a.audience.maxAge }}<template v-if="a.unlock.after?.length"> · nach {{ a.unlock.after.join(', ') }}</template></p>
        <ul v-if="warningsOf(w, a).length" class="warn-box">
          <li v-for="m in warningsOf(w, a)" :key="m">⚠ {{ m }}</li>
        </ul>

        <details v-for="l in outlineLessons(w, a)" :key="l.id" class="review-lesson" :open="!!areaFilter">
          <summary>
            <strong>{{ l.title }}</strong> <code>{{ l.id }}</code>
            <span v-if="!hasLesson(w.id, a.id, l.id)" class="status">✗ fehlt noch</span>
            <span v-else-if="!a.lessons.includes(l.id)" class="status">⚠ nicht in area.json eingetragen</span>
          </summary>
          <p v-if="l.topic" class="hint">{{ l.topic }}</p>
          <ul v-if="l.goals"><li v-for="g in l.goals" :key="g">{{ g }}</li></ul>

          <template v-if="lessons[key(w, a, l.id)]?.error">
            <p class="warn-box">⚠ {{ lessons[key(w, a, l.id)].error }}</p>
          </template>
          <template v-else-if="lessons[key(w, a, l.id)]">
            <p><em><InlineText :text="lessons[key(w, a, l.id)].lesson.intro" /></em></p>
            <p v-for="m in checkLesson(lessons[key(w, a, l.id)].lesson)" :key="m" class="warn-box">⚠ {{ m }}</p>
            <ol class="review-exercises">
              <li v-for="ex in lessons[key(w, a, l.id)].lesson.steps" :key="ex.id" :class="{ 'fmt-code': ex.format === 'code' }">
                <template v-if="ex.type === 'learn'">
                  <p><code>{{ ex.id }}</code> · Lernkarte</p>
                  <p v-if="ex.image">Bild: <code>{{ ex.image.sprite }}</code> – Alt-Text: „{{ ex.image.alt }}“</p>
                  <p v-if="ex.image && missingImages[ex.image.sprite]" class="warn-box">⚠ Illustration „{{ ex.image.sprite }}“ fehlt</p>
                  <LearnCard :step="ex" />
                </template>
                <template v-else>
                <p><code>{{ ex.id }}</code> · {{ ex.type }}<template v-if="ex.format === 'code'"> · Code</template></p>
                <p class="review-prompt"><InlineText :text="ex.type === 'truefalse' ? ex.statement : ex.prompt" /></p>
                <pre v-if="ex.code" class="code-block"><code>{{ ex.code }}</code></pre>
                <p v-if="ex.type === 'gap'" class="gap-text">{{ ex.text }}</p>
                <ul v-if="ex.type === 'choice' || ex.type === 'multi'">
                  <li v-for="(o, i) in ex.options" :key="i" class="option-line">
                    {{ (ex.type === 'choice' ? ex.answer === i : ex.answers.includes(i)) ? '✓' : '·' }} <span class="answer">{{ o }}</span>
                  </li>
                </ul>
                <p v-if="ex.type === 'gap' && ex.distractors.length">Ablenker: <span class="answer">{{ ex.distractors.join(', ') }}</span></p>
                <p><strong>Lösung:</strong> <span class="answer">{{ ex.type === 'input' ? ex.answers.join(' | ') : solutionText(ex) }}</span></p>
                <p><strong>Erklärung:</strong> <InlineText :text="ex.explanation" /></p>
                </template>
              </li>
            </ol>
          </template>
        </details>
      </div>
    </section>
  </main>
</template>
