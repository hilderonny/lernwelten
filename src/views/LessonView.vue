<!-- Plays a lesson: learn cards teach, exercises test. Hearts are lesson-local,
     wrong answers are re-queued, a run of correct answers restores a heart.
     No timers, no paywalls. -->
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { loadLesson, getWorld, getArea, areaTheme } from '../content/index.js'
import { exercisesOf } from '../content/schema.js'
import { useGameStore } from '../stores/game.js'
import { grade, solutionText } from '../lib/grade.js'
import { MAX_HEARTS, HEART_REGEN_STREAK } from '../lib/progression.js'
import ExerciseView from '../components/exercises/ExerciseView.vue'
import LearnCard from '../components/LearnCard.vue'

const props = defineProps({ worldId: String, areaId: String, lessonId: String })
const router = useRouter()
const game = useGameStore()
const theme = areaTheme(getWorld(props.worldId), getArea(props.worldId, props.areaId))
const areaPath = `/world/${props.worldId}/${props.areaId}`

const lesson = ref(null)
const queue = ref([])
const total = ref(0)
const solved = ref(0)
const hearts = ref(MAX_HEARTS)
const run = ref(0)
const mistakes = ref(0)
const response = ref(null)
const feedback = ref(null) // { correct, text }
const state = ref('intro') // intro | play | failed | done
const xpGained = ref(0)

const current = computed(() => queue.value[0])
const progress = computed(() => (total.value ? solved.value / total.value : 0))

async function start() {
  lesson.value ??= await loadLesson(props.worldId, props.areaId, props.lessonId)
  queue.value = [...lesson.value.steps]
  total.value = queue.value.length
  solved.value = 0; hearts.value = MAX_HEARTS; run.value = 0; mistakes.value = 0
  xpGained.value = 0; feedback.value = null; response.value = null
  state.value = 'play'
}

function check() {
  const ex = current.value
  const correct = grade(ex, response.value)
  if (correct) {
    run.value++
    if (run.value % HEART_REGEN_STREAK === 0 && hearts.value < MAX_HEARTS) hearts.value++
  } else {
    run.value = 0
    mistakes.value++
    hearts.value--
  }
  feedback.value = { correct, solution: solutionText(ex), explanation: ex.explanation }
}

// Learn cards are passed once; they are never re-queued and cost nothing.
function advance() {
  queue.value.shift()
  solved.value++
  if (!queue.value.length) finish()
}

function finish() {
  xpGained.value = game.finishLesson(props.worldId, props.areaId, props.lessonId, {
    exercises: exercisesOf(lesson.value).length,
    mistakes: mistakes.value,
  })
  state.value = 'done'
}

function next() {
  const ex = queue.value.shift()
  if (feedback.value.correct) solved.value++
  else queue.value.push(ex) // retry later in the same lesson
  feedback.value = null
  response.value = null
  if (hearts.value <= 0) { state.value = 'failed'; return }
  if (!queue.value.length) finish()
}

onMounted(async () => { lesson.value = await loadLesson(props.worldId, props.areaId, props.lessonId) })
</script>

<template>
  <div class="lesson" :style="{ '--primary': theme.primary, '--accent': theme.accent }">
    <header class="lesson-bar">
      <button class="icon-btn" aria-label="Lektion verlassen" @click="router.push(areaPath)">✕</button>
      <div class="progress"><div :style="{ width: progress * 100 + '%' }" /></div>
      <span class="hearts" :aria-label="`${hearts} Herzen`">❤️ {{ hearts }}</span>
    </header>

    <section v-if="state === 'intro' && lesson" class="card center">
      <h1>{{ lesson.title }}</h1>
      <p>{{ lesson.intro }}</p>
      <button class="primary" @click="start">Los geht's</button>
    </section>

    <section v-else-if="state === 'play' && current?.type === 'learn'" class="card">
      <LearnCard :step="current" />
      <button class="primary" @click="advance">Verstanden</button>
    </section>

    <section v-else-if="state === 'play' && current" class="card">
      <ExerciseView :exercise="current" :locked="!!feedback" @change="response = $event" />
      <div v-if="feedback" class="feedback" :class="feedback.correct ? 'ok' : 'bad'">
        <strong>{{ feedback.correct ? 'Richtig!' : 'Leider falsch.' }}</strong>
        <p v-if="!feedback.correct">Lösung: {{ feedback.solution }}</p>
        <p>{{ feedback.explanation }}</p>
        <button class="primary" @click="next">Weiter</button>
      </div>
      <button v-else class="primary" :disabled="response == null" @click="check">Prüfen</button>
    </section>

    <section v-else-if="state === 'failed'" class="card center">
      <h1>Keine Herzen mehr</h1>
      <p>Kein Problem – starte die Lektion einfach neu. Fehler gehören zum Lernen.</p>
      <button class="primary" @click="start">Nochmal versuchen</button>
    </section>

    <section v-else-if="state === 'done'" class="card center">
      <h1>Geschafft! 🎉</h1>
      <p>{{ xpGained ? `+${xpGained} XP` : 'Wiederholt – keine neuen XP' }} · {{ mistakes === 0 ? 'Fehlerfrei!' : `${mistakes} Fehler` }}</p>
      <button class="primary" @click="router.push(areaPath)">Zurück zur Karte</button>
    </section>
  </div>
</template>
