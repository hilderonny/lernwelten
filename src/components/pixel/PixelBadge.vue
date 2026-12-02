<!-- Badge of one area: coloured medal with the biome landmark when earned,
     grey medal with a lock otherwise (status also in the label, not colour only). -->
<script setup>
import { computed } from 'vue'
import { badgeSprite } from '../../pixel/badge.js'
import PixelSprite from './PixelSprite.vue'

const props = defineProps({
  theme: { type: Object, required: true }, // area theme { primary, accent, biome }
  title: { type: String, required: true }, // area title for the label
  earned: { type: Boolean, default: true },
  scale: { type: Number, default: 2 },
})
const sprite = computed(() => badgeSprite(props.theme, { earned: props.earned }))
const label = computed(() => `Abzeichen ${props.title}${props.earned ? '' : ' – noch nicht verdient'}`)
</script>

<template>
  <span class="px-badge" role="img" :aria-label="label">
    <PixelSprite :sprite="sprite" :scale="scale" />
    <PixelSprite v-if="!earned" class="px-badge-lock" sprite="lock" :scale="scale" />
  </span>
</template>
