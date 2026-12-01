<!-- Path map of a world: lessons unlock one after another. -->
<script setup>
import { computed } from 'vue'
import { getWorld } from '../content/index.js'
import { useGameStore } from '../stores/game.js'

const props = defineProps({ worldId: String })
const game = useGameStore()
const world = computed(() => getWorld(props.worldId))

// Flatten units to find the first open lesson.
const nodes = computed(() => {
  let open = true
  return world.value.units.map((u) => ({
    ...u,
    lessons: u.lessons.map((id) => {
      const done = game.isLessonDone(world.value.id, id)
      const node = { id, done, stars: game.completed[`${world.value.id}/${id}`]?.stars ?? 0, available: done || open }
      if (!done) open = false
      return node
    }),
  }))
})
</script>

<template>
  <main class="page world" :style="{ background: world.theme.background, '--primary': world.theme.primary, '--accent': world.theme.accent }">
    <RouterLink to="/" class="back">← Welten</RouterLink>
    <h1><span v-html="world.theme.icon" /> {{ world.title }}</h1>
    <p v-if="game.fitsAge(world.audience) === false" class="note">
      Empfohlen für {{ world.audience.minAge }}–{{ world.audience.maxAge }} Jahre – du kannst trotzdem loslegen.
    </p>
    <section v-for="u in nodes" :key="u.id" class="unit">
      <h2>{{ u.title }}</h2>
      <div class="path">
        <component
          :is="l.available ? 'RouterLink' : 'span'"
          v-for="(l, i) in u.lessons" :key="l.id"
          :to="`/world/${world.id}/lesson/${l.id}`"
          class="node" :class="{ done: l.done, locked: !l.available }"
          :style="{ marginLeft: `${Math.sin(i * 1.2) * 60}px` }"
          :aria-label="`Lektion ${i + 1}`"
        >
          {{ l.done ? '★'.repeat(l.stars) : l.available ? '▶' : '🔒' }}
        </component>
      </div>
    </section>
  </main>
</template>
