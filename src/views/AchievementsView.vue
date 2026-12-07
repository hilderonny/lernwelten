<!-- „Erfolge“: all achievements by category with progress. -->
<script setup>
import { computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { CATEGORIES, STAT_UNITS } from '../content/achievements.js'
import PixelAchievement from '../components/pixel/PixelAchievement.vue'

const game = useGameStore()
const achievementGroups = computed(() => Object.entries(CATEGORIES).map(([key, c]) => ({
  key, name: c.name, list: game.achievementList.filter((a) => a.category === key),
})))
</script>

<template>
  <main class="page">
    <h1>Erfolge</h1>
    <section class="card">
      <p>{{ game.achievementCount }}/{{ game.achievementList.length }} erreicht</p>
      <div v-for="g in achievementGroups" :key="g.key">
        <h3>{{ g.name }}</h3>
        <ul class="achievement-list">
          <li v-for="a in g.list" :key="a.id" :class="{ locked: !a.earned }">
            <PixelAchievement :achievement="a" :earned="a.earned" :scale="3" />
            <span>
              <strong>{{ a.title }}</strong> – {{ a.description }}<br />
              <small v-if="a.earned">erreicht</small>
              <small v-else>noch nicht erreicht · {{ a.current }}/{{ a.goal }} {{ STAT_UNITS[a.stat] }}</small>
            </span>
          </li>
        </ul>
      </div>
    </section>
  </main>
</template>
