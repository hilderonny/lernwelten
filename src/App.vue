<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useGameStore } from './stores/game.js'
import { levelProgress } from './lib/progression.js'
import AvatarFigure from './components/AvatarFigure.vue'

const game = useGameStore()
const route = useRoute()
const lp = computed(() => levelProgress(game.xp))
const inLesson = computed(() => route.name === 'lesson')
</script>

<template>
  <header v-if="!inLesson" class="topbar">
    <RouterLink to="/" class="brand">Lernwelten</RouterLink>
    <div class="stats">
      <span title="Lerntage in Folge">🔥 {{ game.currentStreak }}</span>
      <span class="level" :title="`${lp.current}/${lp.needed} XP bis zum nächsten Level`">
        Lv {{ lp.level }}
        <span class="bar"><span :style="{ width: (lp.current / lp.needed) * 100 + '%' }" /></span>
      </span>
      <RouterLink to="/profile" aria-label="Profil">
        <AvatarFigure :skin="game.avatar.skin" :equipped="game.avatar.equipped" :size="36" />
      </RouterLink>
    </div>
  </header>
  <RouterView />
</template>
