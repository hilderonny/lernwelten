<!-- Profile, avatar editor and save game export/import. -->
<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { SLOTS, OPTIONAL_SLOTS, skinTones, hairColors } from '../content/items.js'
import { levelProgress } from '../lib/progression.js'
import { hex } from '../pixel/palette.js'
import PixelAvatar from '../components/pixel/PixelAvatar.vue'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import PixelBadge from '../components/pixel/PixelBadge.vue'
import { worlds, areasOf, badgeOf } from '../content/index.js'
import { CATEGORIES, STAT_UNITS, achievementById } from '../content/achievements.js'
import PixelAchievement from '../components/pixel/PixelAchievement.vue'
import { APP_URL, shareApp } from '../lib/share.js'

const game = useGameStore()
const slotNames = { hair: 'Frisur', top: 'Oberteil', bottom: 'Unterteil', hat: 'Kopf', accessory: 'Accessoire' }
const message = ref('')
const shareMessage = ref('')
const shareTexts = { copied: 'Link kopiert – füge ihn in eine Nachricht ein.', failed: `Teilen geht hier nicht. Der Link: ${APP_URL}` }

async function onShare() {
  shareMessage.value = shareTexts[await shareApp()] ?? ''
}

// Every area that can be earned (has lessons) or already was, grouped by world.
const badgeGroups = computed(() => worlds.map((w) => ({
  world: w,
  areas: areasOf(w).filter((a) => a.lessons.length || game.hasBadge(`${w.id}/${a.id}`))
    .map((a) => ({ area: a, badge: badgeOf(w, a), earned: game.hasBadge(`${w.id}/${a.id}`) })),
})).filter((g) => g.areas.length))
const badgeTotal = computed(() => badgeGroups.value.reduce((n, g) => n + g.areas.length, 0))
const badgeEarned = computed(() => badgeGroups.value.reduce((n, g) => n + g.areas.filter((a) => a.earned).length, 0))

const achievementGroups = computed(() => Object.entries(CATEGORIES).map(([key, c]) => ({
  key, name: c.name, list: game.achievementList.filter((a) => a.category === key),
})))
const lockLabel = (it) => it.achievement
  ? `Gesperrt – Erfolg „${achievementById(it.achievement).title}“`
  : `Überraschung ab Level ${it.minLevel}`

// Preview of the current avatar with one slot changed ("try on").
const tryOn = (slot, id) => ({ ...game.avatar, equipped: { ...game.avatar.equipped, [slot]: id } })

async function onImport(e) {
  const file = e.target.files[0]
  if (!file) return
  try {
    await game.importSave(file)
    message.value = 'Spielstand geladen.'
  } catch {
    message.value = 'Datei ist kein gültiger Spielstand.'
  }
  e.target.value = ''
}

function onReset() {
  if (confirm('Spielstand wirklich löschen? Das kann nicht rückgängig gemacht werden.')) game.reset()
}
</script>

<template>
  <main class="page">
    <h1>Profil</h1>
    <section class="card profile">
      <div class="avatar-stage"><PixelAvatar :avatar="game.avatar" :scale="4" /></div>
      <div>
        <label>Name <input v-model="game.profile.name" class="text-input" /></label>
        <label>Alter (optional, nur für Empfehlungen)
          <input :value="game.profile.age ?? ''" type="number" min="3" max="120" class="text-input"
            @input="game.profile.age = $event.target.value ? +$event.target.value : null" />
        </label>
        <p>Level {{ levelProgress(game.xp).level }} · {{ game.xp }} XP</p>
      </div>
    </section>

    <section class="card">
      <h2>Aussehen</h2>
      <h3>Hautton</h3>
      <div class="row wrap">
        <button v-for="(t, key) in skinTones" :key="key" class="swatch" :class="{ sel: game.avatar.skin === key }"
          :aria-pressed="game.avatar.skin === key" :aria-label="`Hautton ${t.name}`" @click="game.avatar.skin = key">
          <span :style="{ background: hex(t.swap.a) }" />
        </button>
      </div>
      <h3>Haarfarbe</h3>
      <div class="row wrap">
        <button v-for="(c, key) in hairColors" :key="key" class="swatch" :class="{ sel: game.avatar.hairColor === key }"
          :aria-pressed="game.avatar.hairColor === key" :aria-label="`Haarfarbe ${c.name}`" @click="game.avatar.hairColor = key">
          <span :style="{ background: hex(c.swap.N) }" />
        </button>
      </div>
      <div v-for="slot in SLOTS" :key="slot">
        <h3>{{ slotNames[slot] }}</h3>
        <div class="item-grid">
          <button v-if="OPTIONAL_SLOTS.includes(slot)" class="item" :class="{ sel: !game.avatar.equipped[slot] }"
            :aria-pressed="!game.avatar.equipped[slot]" @click="game.equip(slot, null)">
            <PixelAvatar :avatar="tryOn(slot, null)" :scale="2" alt="" :animate="false" />
            <span>Nichts</span>
          </button>
          <button v-for="it in game.visibleItems.filter((i) => i.slot === slot)" :key="it.id" class="item"
            :class="{ sel: game.avatar.equipped[slot] === it.id }" :disabled="it.locked"
            :aria-pressed="game.avatar.equipped[slot] === it.id"
            :aria-label="it.locked ? lockLabel(it) : undefined"
            @click="game.equip(slot, it.id)">
            <template v-if="it.locked && it.achievement">
              <span class="item-mystery"><PixelSprite sprite="lock" :scale="4" /></span>
              <span>Erfolg: {{ achievementById(it.achievement).title }}</span>
            </template>
            <template v-else-if="it.locked">
              <span class="item-mystery"><PixelSprite sprite="lock" :scale="4" /></span>
              <span>??? · Lv {{ it.minLevel }}</span>
            </template>
            <template v-else>
              <PixelAvatar :avatar="tryOn(slot, it.id)" :scale="2" alt="" :animate="false" />
              <span>{{ it.name }}</span>
            </template>
          </button>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>Abzeichen</h2>
      <p>{{ badgeEarned }}/{{ badgeTotal }} verdient – schließe alle Lektionen eines Gebiets ab, um sein Abzeichen zu bekommen.</p>
      <div v-for="g in badgeGroups" :key="g.world.id">
        <h3>{{ g.world.theme.icon }} {{ g.world.title }}</h3>
        <ul class="badge-grid">
          <li v-for="b in g.areas" :key="b.area.id" :class="{ locked: !b.earned }">
            <PixelBadge v-bind="b.badge" :title="b.area.title" :earned="b.earned" :scale="2" />
            <span>{{ b.area.title }}<template v-if="!b.earned"><br /><small>noch nicht verdient</small></template></span>
          </li>
        </ul>
      </div>
    </section>

    <section class="card">
      <h2>Erfolge</h2>
      <p>{{ game.achievementCount }}/{{ game.achievementList.length }} erreicht</p>
      <div v-for="g in achievementGroups" :key="g.key">
        <h3>{{ g.name }}</h3>
        <ul class="achievement-list">
          <li v-for="a in g.list" :key="a.id" :class="{ locked: !a.earned }">
            <PixelAchievement :achievement="a" :earned="a.earned" :scale="3" />
            <span>
              <strong>{{ a.title }}</strong> – {{ a.description }}<br />
              <small v-if="a.earned">erreicht</small>
              <small v-else>noch nicht erreicht · {{ a.current }}/{{ a.goal }} {{ STAT_UNITS[a.stat] }}</small>
            </span>
          </li>
        </ul>
      </div>
    </section>

    <section class="card share-card">
      <h2>Lernwelten weitergeben</h2>
      <p>Zeig diesen Code deinen Freunden. Sie fotografieren ihn mit der Handykamera und können sofort mitspielen.</p>
      <div class="qr-frame"><PixelSprite sprite="app-qr" :scale="6" alt="QR-Code zur Lernwelten-Webseite" /></div>
      <div><button class="share-button" @click="onShare"><PixelSprite sprite="share" :scale="3" /> Link teilen</button></div>
      <p v-if="shareMessage" role="status">{{ shareMessage }}</p>
    </section>

    <section class="card">
      <h2>Spielstand</h2>
      <p>Übertrage deinen Fortschritt auf ein anderes Gerät per Datei.</p>
      <div class="row wrap">
        <button class="primary" @click="game.exportSave()">Exportieren</button>
        <label class="button">Importieren<input type="file" accept="application/json" hidden @change="onImport" /></label>
        <button class="danger" @click="onReset">Zurücksetzen</button>
      </div>
      <p v-if="message" role="status">{{ message }}</p>
    </section>
  </main>
</template>
