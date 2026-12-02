<!-- Lesson path of an area: lessons unlock one after another. -->
<script setup>
import { computed } from 'vue'
import { getWorld, getArea, areaTheme } from '../content/index.js'
import { useGameStore } from '../stores/game.js'

const props = defineProps({ worldId: String, areaId: String })
const game = useGameStore()
const world = computed(() => getWorld(props.worldId))
const area = computed(() => getArea(props.worldId, props.areaId))
const theme = computed(() => areaTheme(world.value, area.value))
const unlocked = computed(() => game.isAreaUnlocked(area.value))

// Done lessons and the first undone one are playable.
const nodes = computed(() => {
  let open = unlocked.value
  return area.value.lessons.map((id) => {
    const done = game.isLessonDone(props.worldId, props.areaId, id)
    const node = { id, done, stars: game.starsOf(props.worldId, props.areaId, id), available: done || open }
    if (!done) open = false
    return node
  })
})
</script>

<template>
  <main v-if="world && area" class="page world" :style="{ background: theme.background, '--primary': theme.primary, '--accent': theme.accent }">
    <RouterLink :to="`/world/${worldId}`" class="back">← {{ world.title }}</RouterLink>
    <h1><span v-html="theme.icon" /> {{ area.title }}</h1>
    <p v-if="!unlocked" class="note">🔒 Dieses Gebiet ist noch gesperrt.</p>
    <p v-if="game.fitsAge(area.audience) === false" class="note">
      Empfohlen für {{ area.audience.minAge }}–{{ area.audience.maxAge }} Jahre – du kannst trotzdem loslegen.
    </p>
    <p v-if="!area.lessons.length" class="note">Hier entstehen gerade die ersten Lektionen.</p>
    <div class="path">
      <component
        :is="l.available ? 'RouterLink' : 'span'"
        v-for="(l, i) in nodes" :key="l.id"
        :to="`/world/${worldId}/${areaId}/lesson/${l.id}`"
        class="node" :class="{ done: l.done, locked: !l.available }"
        :style="{ marginLeft: `${Math.sin(i * 1.2) * 60}px` }"
        :aria-label="`Lektion ${i + 1}${l.done ? ' – abgeschlossen' : l.available ? '' : ' – gesperrt'}`"
      >
        {{ l.done ? '★'.repeat(l.stars) : l.available ? '▶' : '🔒' }}
      </component>
    </div>
  </main>
  <main v-else class="page"><p class="note">Dieses Gebiet gibt es nicht. <RouterLink to="/">Zu den Welten</RouterLink></p></main>
</template>
