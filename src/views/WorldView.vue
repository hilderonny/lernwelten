<!-- A world lists its areas (learning paths) as pixel cards. Areas may be locked by level or prerequisites. -->
<script setup>
import { computed } from 'vue'
import { getWorld, areasOf, areaTheme, areaLabel, badgeOf } from '../content/index.js'
import { themeStyle } from '../pixel/theme.js'
import { useGameStore } from '../stores/game.js'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import MapPreview from '../components/pixel/MapPreview.vue'
import PixelBadge from '../components/pixel/PixelBadge.vue'

const props = defineProps({ worldId: String })
const game = useGameStore()
const world = computed(() => getWorld(props.worldId))

function lockReason(area) {
  const { minLevel, after = [] } = area.unlock
  if (minLevel && game.level < minLevel) return `Ab Level ${minLevel}`
  const open = after.filter((ref) => !game.isAreaDone(ref))
  return open.length ? `Erst ${open.map((r) => `„${areaLabel(r)}“`).join(' und ')} abschließen` : ''
}
</script>

<template>
  <main v-if="world" class="page themed" :style="themeStyle(world.theme)">
    <RouterLink to="/" class="back"><PixelSprite sprite="arrow-left" /> Welten</RouterLink>
    <h1>{{ world.theme.icon }} {{ world.title }}</h1>
    <p>{{ world.description }}</p>
    <p v-if="!areasOf(world).length" class="note">Hier entstehen gerade die ersten Gebiete.</p>
    <div class="world-grid">
      <component
        :is="game.isAreaUnlocked(a) ? 'RouterLink' : 'div'"
        v-for="a in areasOf(world)" :key="a.id" :to="`/world/${world.id}/${a.id}`"
        class="world-card" :class="{ locked: !game.isAreaUnlocked(a) }" :style="themeStyle(areaTheme(world, a))"
      >
        <MapPreview :world-id="world.id" :area="a" :biome="areaTheme(world, a).biome" />
        <div class="world-card-body">
          <h2>{{ areaTheme(world, a).icon }} {{ a.title }}</h2>
          <p>{{ a.description }}</p>
          <div class="tags">
            <span class="tag" :class="`age-${game.ageFit(a.audience)}`"><template v-if="game.ageFit(a.audience) === 'fit'">✓ Passt: </template><template v-else-if="game.ageFit(a.audience) === 'near'">Bald: </template><template v-else-if="game.fitsAge(a.audience) === false">Empfohlen: </template>{{ a.audience.minAge }}–{{ a.audience.maxAge }} J.</span>
            <span class="tag">{{ game.doneCount(world.id, a) }}/{{ a.lessons.length }} Lektionen</span>
            <span v-if="game.hasBadge(`${world.id}/${a.id}`)" class="tag badge-tag">
              <PixelBadge v-bind="badgeOf(world, a)" :title="a.title" :scale="1" /> Abzeichen
            </span>
          </div>
          <p v-if="!game.isAreaUnlocked(a)" class="lock"><PixelSprite sprite="lock" /> Gesperrt: {{ lockReason(a) }}</p>
        </div>
      </component>
    </div>
  </main>
  <main v-else class="page"><p class="note">Diese Welt gibt es nicht. <RouterLink to="/">Zu den Welten</RouterLink></p></main>
</template>
