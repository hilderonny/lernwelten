<!-- Celebration of a level-up and/or new achievements in one modal <dialog>
     (focus stays inside, Esc closes). Emits `close` once; the caller marks
     the rewards as seen. `rewards` = game.pendingRewards. -->
<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '../stores/game.js'
import { previewView } from '../content/items.js'
import PixelSprite from './pixel/PixelSprite.vue'
import PixelAvatar from './pixel/PixelAvatar.vue'
import PixelAchievement from './pixel/PixelAchievement.vue'

defineProps({ rewards: Object })
const emit = defineEmits(['close'])
const game = useGameStore()
const dlg = ref(null)
onMounted(() => dlg.value?.showModal?.())
// Preview of the player's avatar wearing the item.
const wearing = (item) => ({ ...game.avatar, equipped: { ...game.avatar.equipped, [item.slot]: item.id } })
</script>

<template>
  <dialog ref="dlg" class="badge-dialog reward-dialog card center" aria-labelledby="reward-dialog-title" @close="emit('close')">
    <p class="sparkles" aria-hidden="true">
      <PixelSprite v-for="k in 3" :key="k" sprite="sparkle" :scale="3" />
    </p>
    <h2 id="reward-dialog-title">{{ rewards.level ? `Level ${rewards.level}!` : 'Neuer Erfolg!' }}</h2>
    <template v-if="rewards.level">
      <p>Du bist aufgestiegen.<template v-if="rewards.levelItems.length"> Neu für deinen Avatar:</template></p>
      <p v-if="rewards.hearts" class="reward-hearts">
        <PixelSprite sprite="heart" :scale="3" />
        <span><strong>+1 Herz:</strong> Du hast jetzt {{ rewards.hearts }} Herzen pro Lektion.</span>
      </p>
      <ul v-if="rewards.levelItems.length" class="reward-items">
        <li v-for="it in rewards.levelItems" :key="it.id">
          <PixelAvatar :avatar="wearing(it)" :view="previewView(it.slot)" :scale="2" alt="" :animate="false" />
          <span>{{ it.name }}</span>
        </li>
      </ul>
    </template>
    <template v-if="rewards.achievements.length">
      <h3 v-if="rewards.level">{{ rewards.achievements.length > 1 ? 'Neue Erfolge' : 'Neuer Erfolg' }}</h3>
      <ul class="reward-achievements">
        <li v-for="a in rewards.achievements" :key="a.id">
          <PixelAchievement :achievement="a" :scale="3" />
          <span>
            <strong>{{ a.title }}</strong><br />{{ a.description }}
            <template v-if="a.item"><br />Freigeschaltet: {{ a.item.name }}</template>
          </span>
          <PixelAvatar v-if="a.item" :avatar="wearing(a.item)" :view="previewView(a.item.slot)" :scale="2" alt="" :animate="false" />
        </li>
      </ul>
    </template>
    <form method="dialog"><button class="primary" autofocus>Weiter</button></form>
  </dialog>
</template>
