<!-- Layered SVG avatar: base figure + equipped item fragments. -->
<script setup>
import { computed } from 'vue'
import { items, SLOTS } from '../content/items.js'

const props = defineProps({ skin: String, equipped: Object, size: { type: Number, default: 96 } })
const layers = computed(() =>
  SLOTS.map((s) => items.find((i) => i.id === props.equipped?.[s])).filter(Boolean),
)
const order = { shirt: 0, accessory: 1, hat: 2 }
const sorted = computed(() => [...layers.value].sort((a, b) => order[a.slot] - order[b.slot]))
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 -6 100 106" role="img" aria-label="Avatar">
    <path d="M28 72 Q50 62 72 72 L76 100 H24 Z" fill="#94a3b8" />
    <circle cx="50" cy="44" r="22" :fill="skin" />
    <circle cx="42" cy="44" r="2.5" fill="#1f2937" />
    <circle cx="58" cy="44" r="2.5" fill="#1f2937" />
    <path d="M43 54 Q50 59 57 54" stroke="#1f2937" stroke-width="2" fill="none" stroke-linecap="round" />
    <g v-for="it in sorted" :key="it.id" v-html="it.svg" />
  </svg>
</template>
