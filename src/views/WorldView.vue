<!-- A world lists its areas (learning paths). Areas may be locked by level or prerequisites. -->
<script setup>
import { computed } from 'vue'
import { getWorld, areasOf, areaTheme, areaLabel } from '../content/index.js'
import { useGameStore } from '../stores/game.js'

const props = defineProps({ worldId: String })
const game = useGameStore()
const world = computed(() => getWorld(props.worldId))

function lockReason(area) {
  const { minLevel, after = [] } = area.unlock
  if (minLevel && game.level < minLevel) return `Ab Level ${minLevel}`
  const open = after.filter((ref) => !game.isAreaDone(ref))
  return open.length ? `Erst ${open.map((r) => `„${areaLabel(r)}“`).join(' und ')} abschließen` : ''
}
</script>

<template>
  <main v-if="world" class="page world" :style="{ background: world.theme.background, '--primary': world.theme.primary, '--accent': world.theme.accent }">
    <RouterLink to="/" class="back">← Welten</RouterLink>
    <h1><span v-html="world.theme.icon" /> {{ world.title }}</h1>
    <p>{{ world.description }}</p>
    <p v-if="!areasOf(world).length" class="note">Hier entstehen gerade die ersten Gebiete.</p>
    <div class="world-grid">
      <component
        :is="game.isAreaUnlocked(a) ? 'RouterLink' : 'div'"
        v-for="a in areasOf(world)" :key="a.id" :to="`/world/${world.id}/${a.id}`"
        class="world-card" :class="{ locked: !game.isAreaUnlocked(a) }"
        :style="{ background: areaTheme(world, a).background, '--primary': areaTheme(world, a).primary }"
      >
        <span class="world-icon" v-html="areaTheme(world, a).icon" />
        <h2>{{ a.title }}</h2>
        <p>{{ a.description }}</p>
        <div class="tags">
          <span class="tag" :class="{ warn: game.fitsAge(a.audience) === false }">{{ a.audience.minAge }}–{{ a.audience.maxAge }} J.</span>
          <span class="tag">{{ game.doneCount(world.id, a) }}/{{ a.lessons.length }} Lektionen</span>
        </div>
        <p v-if="!game.isAreaUnlocked(a)" class="lock">🔒 {{ lockReason(a) }}</p>
      </component>
    </div>
  </main>
  <main v-else class="page"><p class="note">Diese Welt gibt es nicht. <RouterLink to="/">Zu den Welten</RouterLink></p></main>
</template>
