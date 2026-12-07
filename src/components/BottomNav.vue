<!-- App-wide navigation fixed to the bottom (M7), entries from src/nav.js.
     The spacer keeps page content clear of the fixed bar. -->
<script setup>
import { useRoute } from 'vue-router'
import { NAV_ITEMS, isNavActive } from '../nav.js'
import PixelSprite from './pixel/PixelSprite.vue'

const route = useRoute()
</script>

<template>
  <div class="bottom-nav-spacer" aria-hidden="true" />
  <nav class="bottom-nav" aria-label="Hauptmenü">
    <RouterLink v-for="it in NAV_ITEMS" :key="it.path" :to="it.path" class="bottom-nav-item"
      :class="{ active: isNavActive(it, route.path) }" :aria-current="isNavActive(it, route.path) ? 'page' : undefined">
      <PixelSprite :sprite="it.icon" :scale="3" alt="" />
      <span>{{ it.label }}</span>
    </RouterLink>
  </nav>
</template>
