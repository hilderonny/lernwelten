<script setup>
import { worlds, areasOf } from '../content/index.js'
import { themeStyle } from '../pixel/theme.js'
import { useGameStore } from '../stores/game.js'
import MapPreview from '../components/pixel/MapPreview.vue'

const game = useGameStore()
const categories = { programming: 'Programmieren', school: 'Schule', language: 'Sprachen', ai: 'KI', other: 'Sonstiges' }

// Card data: progress over all areas and the age span of its areas.
function summary(w) {
  const areas = areasOf(w)
  const total = areas.reduce((n, a) => n + a.lessons.length, 0)
  const done = areas.reduce((n, a) => n + game.doneCount(w.id, a), 0)
  const ages = areas.length
    ? `${Math.min(...areas.map((a) => a.audience.minAge))}–${Math.max(...areas.map((a) => a.audience.maxAge))} J.`
    : null
  return { areas: areas.length, total, done, ages }
}
</script>

<template>
  <main class="page">
    <h1>Welten</h1>
    <p v-if="!worlds.length" class="note">Noch keine Welten – sie entstehen gerade.</p>
    <div class="world-grid">
      <RouterLink v-for="w in worlds" :key="w.id" :to="`/world/${w.id}`" class="world-card" :style="themeStyle(w.theme)">
        <MapPreview v-if="areasOf(w).length" :world-id="w.id" :area="areasOf(w)[0]" :biome="w.theme.biome" />
        <div class="world-card-body">
          <h2>{{ w.theme.icon }} {{ w.title }}</h2>
          <p>{{ w.description }}</p>
          <div class="tags">
            <span class="tag">{{ categories[w.category] }}</span>
            <span class="tag">{{ summary(w).areas }} {{ summary(w).areas === 1 ? 'Gebiet' : 'Gebiete' }}</span>
            <span v-if="summary(w).ages" class="tag">{{ summary(w).ages }}</span>
            <span class="tag">{{ summary(w).done }}/{{ summary(w).total }} Lektionen</span>
          </div>
        </div>
      </RouterLink>
    </div>
  </main>
</template>
