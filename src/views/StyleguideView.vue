<!-- Dev-only style guide: palette, fonts, every sprite, random avatars,
     a sample map per biome and the UI components. #/styleguide -->
<script setup>
import { ref } from 'vue'
import { palette, ui } from '../pixel/palette.js'
import { allSprites } from '../pixel/sprites/index.js'
import { biomes } from '../pixel/biomes/index.js'
import { generateMap } from '../map/generate.js'
import { items, SLOTS, OPTIONAL_SLOTS, skinTones, hairColors, defaultAvatar, previewView } from '../content/items.js'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import PixelAvatar from '../components/pixel/PixelAvatar.vue'
import MapCanvas from '../components/pixel/MapCanvas.vue'
import PixelBadge from '../components/pixel/PixelBadge.vue'
import BadgeDialog from '../components/BadgeDialog.vue'
import RewardDialog from '../components/RewardDialog.vue'
import PixelAchievement from '../components/pixel/PixelAchievement.vue'
import { achievements } from '../content/achievements.js'
import { levelUpRewards } from '../lib/progression.js'
import { worlds, areasOf, badgeOf } from '../content/index.js'
import { loadAllIllustrations } from '../pixel/illustrations.js'
import LearnCard from '../components/LearnCard.vue'

const illustrations = ref([])
loadAllIllustrations().then((list) => { illustrations.value = list })
const sampleCard = { id: 'l1', type: 'learn', title: 'Lernkarte mit Bild', text: 'Eine Illustration steht über dem Titel und passt sich der Kartenbreite an.', image: { sprite: 'ill-demo-castle', alt: 'Eine Burg mit drei Türmen auf einer Wiese' } }

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
function randomAvatar() {
  const equipped = {}
  for (const slot of SLOTS) {
    const options = items.filter((i) => i.slot === slot).map((i) => i.id)
    equipped[slot] = OPTIONAL_SLOTS.includes(slot) && Math.random() < 0.3 ? null : pick(options)
  }
  return { skin: pick(Object.keys(skinTones)), hairColor: pick(Object.keys(hairColors)), equipped }
}
const avatars = ref([])
const reroll = () => { avatars.value = Array.from({ length: 8 }, randomAvatar) }
reroll()
const badges = worlds.flatMap((w) => areasOf(w).map((a) => ({ key: `${w.id}/${a.id}`, badge: badgeOf(w, a), title: a.title })))
const dialog = ref(false)
const rewardDialog = ref(false)
// Sample: level-up to 5 plus every achievement that unlocks an item.
const sampleRewards = {
  level: 5,
  levelItems: levelUpRewards(items, 4, 5),
  hearts: 4,
  achievements: achievements.map((a) => ({ ...a, item: items.find((i) => i.achievement === a.id) ?? null })).filter((a) => a.item),
}
// M8 gear: every level item from 11 and every area item worn by a default
// avatar, plus one avatar per world wearing the whole world set.
const wear = (list) => { const a = defaultAvatar(); for (const i of list) a.equipped[i.slot] = i.id; return a }
const gear = items.filter((i) => i.area || i.minLevel > 10)
const worldSets = worlds.map((w) => ({ id: w.id, title: w.title, avatar: wear(items.filter((i) => i.area?.startsWith(`${w.id}/`))) }))
const maps = Object.values(biomes).map((b) => ({ biome: b, map: generateMap({ lessonCount: 4, biome: b, seed: `styleguide/${b.id}` }) }))
</script>

<template>
  <main class="page styleguide">
    <h1>Styleguide</h1>

    <h2>Palette</h2>
    <div class="sg-palette">
      <div v-for="(c, k) in palette" :key="k" class="sg-swatch">
        <span :style="{ background: c }" />
        <code>{{ k }}</code> <small>{{ c }}</small>
      </div>
    </div>
    <p class="hint sg-tokens">UI-Token: <code v-for="(k, name) in ui" :key="name">{{ name }}={{ k }} </code></p>

    <h2>Schriften</h2>
    <div class="card">
      <h3>Jersey 10: Überschriften – Größe Übermut ÄÖÜ</h3>
      <p>Handjet: Größe Übermut – äöü ÄÖÜ ß 0123456789 „Zitat“ – <strong>fett</strong></p>
    </div>
    <pre class="code-block"><code>JetBrains Mono: for i in range(3): print("Grüße", i)  # 0O 1lI</code></pre>

    <h2>Sprites (×4)</h2>
    <div class="sg-sprites">
      <figure v-for="s in allSprites" :key="s.id">
        <div class="row wrap"><PixelSprite v-for="(_, f) in s.frames" :key="f" :sprite="s" :frame="f" :scale="4" /></div>
        <figcaption><code>{{ s.id }}</code> {{ s.w }}×{{ s.h }}<template v-if="s.frames.length > 1"> · {{ s.frames.length }} Frames</template></figcaption>
      </figure>
    </div>

    <h2>Illustrationen (×3)</h2>
    <div class="sg-sprites">
      <figure v-for="s in illustrations" :key="s.id">
        <PixelSprite :sprite="s" :scale="3" />
        <figcaption><code>{{ s.id }}</code> {{ s.w }}×{{ s.h }}</figcaption>
      </figure>
    </div>
    <div class="card"><LearnCard :step="sampleCard" /></div>

    <h2>Avatare</h2>
    <div class="row wrap"><PixelAvatar v-for="(a, i) in avatars" :key="i" :avatar="a" view="scene" :scale="3" /></div>
    <button @click="reroll">Neu würfeln</button>

    <h2>Ausrüstung ab Level 11 und Gebiets-Items</h2>
    <div class="sg-sprites">
      <figure v-for="i in gear" :key="i.id">
        <PixelAvatar :avatar="wear([i])" :view="previewView(i.slot)" :scale="3" :animate="false" :alt="i.name" />
        <figcaption><code>{{ i.id }}</code> {{ i.name }} · {{ i.area ?? `Level ${i.minLevel}` }}</figcaption>
      </figure>
    </div>
    <h3>Welt-Sets</h3>
    <div class="sg-sprites">
      <figure v-for="w in worldSets" :key="w.id">
        <PixelAvatar :avatar="w.avatar" view="scene" :scale="3" :alt="w.title" />
        <figcaption><code>{{ w.id }}</code></figcaption>
      </figure>
    </div>

    <h2>Biome</h2>
    <div class="sg-maps">
      <figure v-for="m in maps" :key="m.biome.id">
        <MapCanvas :map="m.map" :biome="m.biome" :scale="2" />
        <figcaption><code>{{ m.biome.id }}</code> – {{ m.biome.name }}</figcaption>
      </figure>
    </div>

    <h2>Abzeichen</h2>
    <div class="sg-sprites">
      <figure v-for="b in badges" :key="b.key">
        <PixelBadge v-bind="b.badge" :title="b.title" :scale="3" />
        <figcaption><code>{{ b.key }}</code></figcaption>
      </figure>
      <figure>
        <PixelBadge v-bind="badges[0].badge" title="Beispiel" :earned="false" :scale="3" />
        <figcaption>noch nicht verdient</figcaption>
      </figure>
    </div>
    <button @click="dialog = true">Feier-Dialog zeigen</button>
    <BadgeDialog v-if="dialog" :badge="badges[0].badge" :title="badges[0].title" :item="items.find((i) => i.area === badges[0].key) ?? null" @close="dialog = false" />

    <h2>Erfolge</h2>
    <div class="sg-sprites">
      <figure v-for="a in achievements" :key="a.id">
        <PixelAchievement :achievement="a" :scale="3" />
        <figcaption><code>{{ a.id }}</code></figcaption>
      </figure>
      <figure>
        <PixelAchievement :achievement="{ ...achievements[0], current: 0, goal: 1 }" :earned="false" :scale="3" />
        <figcaption>noch nicht erreicht</figcaption>
      </figure>
    </div>
    <button @click="rewardDialog = true">Level-up-Dialog zeigen</button>
    <RewardDialog v-if="rewardDialog" :rewards="sampleRewards" @close="rewardDialog = false" />

    <h2>UI</h2>
    <div class="card">
      <h3>Karte mit Überschrift</h3>
      <p>Fließtext auf Papier. <span class="hint">Hinweistext.</span></p>
      <div class="row wrap"><button>Normal</button><button class="danger">Gefahr</button><button disabled>Aus</button></div>
      <button class="primary">Primär</button>
      <p class="row"><span class="bar"><span style="width: 60%" /></span> XP-Balken</p>
      <div class="progress"><div style="width: 40%" /></div>
      <p class="row"><PixelSprite v-for="i in 3" :key="i" sprite="heart" /><PixelSprite sprite="heart-empty" /></p>
      <button class="option">Antwort</button><button class="option sel">Gewählte Antwort</button>
      <p><button class="chip">Chip</button><button class="chip slot">&nbsp;</button></p>
      <div class="feedback ok"><strong>Richtig!</strong></div>
      <div class="feedback bad"><strong>Leider falsch.</strong></div>
      <p class="note">Notiz</p>
      <div class="tags"><span class="tag">Tag</span><span class="tag warn">Warnung</span></div>
    </div>
  </main>
</template>
