<!-- The player's pixel avatar (all layers composed, idle animation).
     view: 'figure' = 32×32 figure only, 'companions' = 64×48 scene with mount
     and pet but no background (map), 'scene' = 64×48 with background. -->
<script setup>
import { computed } from 'vue'
import { composeAvatar, composeScene } from '../../pixel/avatar.js'
import PixelSprite from './PixelSprite.vue'

const props = defineProps({
  avatar: { type: Object, required: true },
  scale: { type: Number, default: 2 },
  alt: { type: String, default: 'Dein Avatar' },
  animate: { type: Boolean, default: true },
  view: { type: String, default: 'figure', validator: (v) => ['figure', 'companions', 'scene'].includes(v) },
})
const sprite = computed(() => props.view === 'figure'
  ? composeAvatar(props.avatar)
  : composeScene(props.avatar, { background: props.view === 'scene' }))
</script>

<template>
  <PixelSprite :sprite="sprite" :scale="scale" :alt="alt" :animate="animate" />
</template>
