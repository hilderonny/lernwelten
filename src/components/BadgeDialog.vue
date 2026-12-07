<!-- Celebration when an area is completed: modal <dialog> (focus stays inside,
     Esc closes) with the new badge and the area item it unlocks. Emits `close` once. -->
<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '../stores/game.js'
import { previewView } from '../content/items.js'
import PixelBadge from './pixel/PixelBadge.vue'
import PixelSprite from './pixel/PixelSprite.vue'
import PixelAvatar from './pixel/PixelAvatar.vue'

// badge = badgeOf(world, area); item = the area item unlocked with the badge (or null)
defineProps({ badge: Object, title: String, item: { type: Object, default: null } })
const game = useGameStore()
const wearing = (item) => ({ ...game.avatar, equipped: { ...game.avatar.equipped, [item.slot]: item.id } })
const emit = defineEmits(['close'])
const dlg = ref(null)
onMounted(() => dlg.value?.showModal?.())
</script>

<template>
  <dialog ref="dlg" class="badge-dialog card center" aria-labelledby="badge-dialog-title" @close="emit('close')">
    <p class="sparkles" aria-hidden="true">
      <PixelSprite v-for="k in 3" :key="k" sprite="sparkle" :scale="3" />
    </p>
    <h2 id="badge-dialog-title">Gebiet abgeschlossen!</h2>
    <PixelBadge v-bind="badge" :title="title" :scale="4" />
    <p>Du hast alle Lektionen in „{{ title }}“ geschafft und dir das Abzeichen verdient. Du findest es unter „Abzeichen“.</p>
    <template v-if="item">
      <p><strong>Freigeschaltet: {{ item.name }}</strong></p>
      <p class="reward-items"><PixelAvatar :avatar="wearing(item)" :view="previewView(item.slot)" :scale="2" alt="" :animate="false" /></p>
    </template>
    <form method="dialog"><button class="primary" autofocus>Weiter</button></form>
  </dialog>
</template>
