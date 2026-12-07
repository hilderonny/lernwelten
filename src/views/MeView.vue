<!-- „Ich“: profile (name, age, level) and avatar editor. -->
<script setup>
import { useGameStore } from '../stores/game.js'
import { SLOTS, OPTIONAL_SLOTS, skinTones, hairColors } from '../content/items.js'
import { levelProgress } from '../lib/progression.js'
import { hex } from '../pixel/palette.js'
import { achievementById } from '../content/achievements.js'
import PixelAvatar from '../components/pixel/PixelAvatar.vue'
import PixelSprite from '../components/pixel/PixelSprite.vue'

const game = useGameStore()
const slotNames = { hair: 'Frisur', top: 'Oberteil', bottom: 'Unterteil', hat: 'Kopf', accessory: 'Accessoire' }
const lockLabel = (it) => it.achievement
  ? `Gesperrt – Erfolg „${achievementById(it.achievement).title}“`
  : `Überraschung ab Level ${it.minLevel}`

// Preview of the current avatar with one slot changed ("try on").
const tryOn = (slot, id) => ({ ...game.avatar, equipped: { ...game.avatar.equipped, [slot]: id } })
</script>

<template>
  <main class="page">
    <h1>Ich</h1>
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
  </main>
</template>
