<!-- Profile, avatar wardrobe and save game export/import. -->
<script setup>
import { ref } from 'vue'
import { useGameStore } from '../stores/game.js'
import { SLOTS, skinTones } from '../content/items.js'
import { levelProgress } from '../lib/progression.js'
import AvatarFigure from '../components/AvatarFigure.vue'

const game = useGameStore()
const slotNames = { hat: 'Kopf', shirt: 'Oberteil', accessory: 'Accessoire' }
const message = ref('')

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
      <AvatarFigure :skin="game.avatar.skin" :equipped="game.avatar.equipped" :size="128" />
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
      <div class="row">
        <button v-for="s in skinTones" :key="s" class="swatch" :class="{ sel: game.avatar.skin === s }"
          :style="{ background: s }" :aria-label="`Hautton ${s}`" @click="game.avatar.skin = s" />
      </div>
      <div v-for="slot in SLOTS" :key="slot">
        <h3>{{ slotNames[slot] }}</h3>
        <div class="row wrap">
          <button class="item" :class="{ sel: !game.avatar.equipped[slot] }" @click="game.equip(slot, null)">Nichts</button>
          <button v-for="it in game.visibleItems.filter((i) => i.slot === slot)" :key="it.id" class="item"
            :class="{ sel: game.avatar.equipped[slot] === it.id }" :disabled="it.locked"
            :aria-label="it.locked ? `Überraschung ab Level ${it.minLevel}` : undefined"
            @click="game.equip(slot, it.id)">
            <template v-if="it.locked">???<small> 🔒 Lv {{ it.minLevel }}</small></template>
            <template v-else>{{ it.name }}</template>
          </button>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>Spielstand</h2>
      <p>Übertrage deinen Fortschritt auf ein anderes Gerät per Datei.</p>
      <div class="row wrap">
        <button class="primary" @click="game.exportSave()">Exportieren</button>
        <label class="button">Importieren<input type="file" accept="application/json" hidden @change="onImport" /></label>
        <button class="danger" @click="onReset">Zurücksetzen</button>
      </div>
      <p v-if="message">{{ message }}</p>
    </section>
  </main>
</template>
