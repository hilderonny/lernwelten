<script setup>
import { worlds } from '../content/index.js'
import { useGameStore } from '../stores/game.js'

const game = useGameStore()
const categories = { programming: 'Programmieren', school: 'Schule', language: 'Sprachen', ai: 'KI', other: 'Sonstiges' }

function lockReason(w) {
  if (w.unlock.minLevel && game.level < w.unlock.minLevel) return `Ab Level ${w.unlock.minLevel}`
  if (w.unlock.afterWorld) return `Erst „${worlds.find((x) => x.id === w.unlock.afterWorld)?.title}“ abschließen`
  return ''
}
</script>

<template>
  <main class="page">
    <h1>Welten</h1>
    <div class="world-grid">
      <component
        :is="game.isWorldUnlocked(w) ? 'RouterLink' : 'div'"
        v-for="w in worlds" :key="w.id" :to="`/world/${w.id}`"
        class="world-card" :class="{ locked: !game.isWorldUnlocked(w) }"
        :style="{ background: w.theme.background, '--primary': w.theme.primary }"
      >
        <span class="world-icon" v-html="w.theme.icon" />
        <h2>{{ w.title }}</h2>
        <p>{{ w.description }}</p>
        <div class="tags">
          <span class="tag">{{ categories[w.category] }}</span>
          <span class="tag" :class="{ warn: game.fitsAge(w.audience) === false }">{{ w.audience.minAge }}–{{ w.audience.maxAge }} J.</span>
        </div>
        <p v-if="!game.isWorldUnlocked(w)" class="lock">🔒 {{ lockReason(w) }}</p>
      </component>
    </div>
  </main>
</template>
