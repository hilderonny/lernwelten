<!-- „Abzeichen“: area badges of all worlds, earned and still open. -->
<script setup>
import { computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { worlds, areasOf, badgeOf } from '../content/index.js'
import PixelBadge from '../components/pixel/PixelBadge.vue'

const game = useGameStore()

// Every area that can be earned (has lessons) or already was, grouped by world.
const badgeGroups = computed(() => worlds.map((w) => ({
  world: w,
  areas: areasOf(w).filter((a) => a.lessons.length || game.hasBadge(`${w.id}/${a.id}`))
    .map((a) => ({ area: a, badge: badgeOf(w, a), earned: game.hasBadge(`${w.id}/${a.id}`) })),
})).filter((g) => g.areas.length))
const badgeTotal = computed(() => badgeGroups.value.reduce((n, g) => n + g.areas.length, 0))
const badgeEarned = computed(() => badgeGroups.value.reduce((n, g) => n + g.areas.filter((a) => a.earned).length, 0))
</script>

<template>
  <main class="page">
    <h1>Abzeichen</h1>
    <section class="card">
      <p>{{ badgeEarned }}/{{ badgeTotal }} verdient – schließe alle Lektionen eines Gebiets ab, um sein Abzeichen zu bekommen.</p>
      <div v-for="g in badgeGroups" :key="g.world.id">
        <h3>{{ g.world.theme.icon }} {{ g.world.title }}</h3>
        <ul class="badge-grid">
          <li v-for="b in g.areas" :key="b.area.id" :class="{ locked: !b.earned }">
            <PixelBadge v-bind="b.badge" :title="b.area.title" :earned="b.earned" :scale="2" />
            <span>{{ b.area.title }}<template v-if="!b.earned"><br /><small>noch nicht verdient</small></template></span>
          </li>
        </ul>
      </div>
    </section>
  </main>
</template>
