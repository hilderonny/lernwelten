<!-- The player's 32×32 pixel avatar (all layers composed, idle animation). -->
<script setup>
import { computed } from 'vue'
import { composeAvatar } from '../../pixel/avatar.js'
import PixelSprite from './PixelSprite.vue'

const props = defineProps({
  avatar: { type: Object, required: true },
  scale: { type: Number, default: 2 },
  alt: { type: String, default: 'Dein Avatar' },
  animate: { type: Boolean, default: true },
})
const sprite = computed(() => composeAvatar(props.avatar))
</script>

<template>
  <PixelSprite :sprite="sprite" :scale="scale" :alt="alt" :animate="animate" />
</template>
