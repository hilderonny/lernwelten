<!-- „Ich“: profile (name, age, level) and avatar editor. -->
<script setup>
import { useGameStore } from '../stores/game.js'
import { SLOTS, OPTIONAL_SLOTS, SLOT_NAMES, SCENE_SLOTS, skinTones, hairColors, previewView } from '../content/items.js'
import { levelProgress, MAX_HEARTS, HEART_LEVELS } from '../lib/progression.js'
import { getArea } from '../content/index.js'
import { hex } from '../pixel/palette.js'
import { achievementById } from '../content/achievements.js'
import PixelAvatar from '../components/pixel/PixelAvatar.vue'
import PixelSprite from '../components/pixel/PixelSprite.vue'

const game = useGameStore()
const areaTitle = (ref) => getArea(...ref.split('/'))?.title ?? ref
const lockLabel = (it) => it.achievement
  ? `Gesperrt – Erfolg „${achievementById(it.achievement).title}“`
  : it.area ? `Gesperrt – Gebiet „${areaTitle(it.area)}“`
  : `Überraschung ab Level ${it.minLevel}`
// Hearts per lesson now and the level of the next extra heart (not a surprise).
const nextHeartLevel = () => HEART_LEVELS.find((l) => l > game.level) ?? null

// Preview of the current avatar with one slot changed ("try on").
const tryOn = (slot, id) => ({ ...game.avatar, equipped: { ...game.avatar.equipped, [slot]: id } })
</script>

<template>
  <main class="page">
    <h1>Ich</h1>
    <section class="card profile">
      <div class="avatar-stage"><PixelAvatar :avatar="game.avatar" view="scene" :scale="3" /></div>
      <div>
        <label>Name <input v-model="game.profile.name" class="text-input" /></label>
        <label>Alter (optional, nur für Empfehlungen)
          <input :value="game.profile.age ?? ''" type="number" min="3" max="120" class="text-input"
            @input="game.profile.age = $event.target.value ? +$event.target.value : null" />
        </label>
        <p>Level {{ levelProgress(game.xp).level }} · {{ game.xp }} XP</p>
        <p class="hearts-info"><PixelSprite sprite="heart" :scale="2" />
          Herzen pro Lektion: {{ game.maxHearts }}<template v-if="nextHeartLevel()"> · nächstes Herz ab Level {{ nextHeartLevel() }}</template><template v-else-if="game.maxHearts >= MAX_HEARTS"> (Maximum)</template>
        </p>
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
        <h3>{{ SLOT_NAMES[slot] }}</h3>
        <div class="item-grid" :class="{ wide: SCENE_SLOTS.includes(slot) }">
          <button v-if="OPTIONAL_SLOTS.includes(slot)" class="item" :class="{ sel: !game.avatar.equipped[slot] }"
            :aria-pressed="!game.avatar.equipped[slot]" @click="game.equip(slot, null)">
            <PixelAvatar :avatar="tryOn(slot, null)" :view="previewView(slot)" :scale="2" alt="" :animate="false" />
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
            <template v-else-if="it.locked && it.area">
              <span class="item-mystery"><PixelSprite sprite="lock" :scale="4" /></span>
              <span>{{ it.name }} · Gebiet: {{ areaTitle(it.area) }}</span>
            </template>
            <template v-else-if="it.locked">
              <span class="item-mystery"><PixelSprite sprite="lock" :scale="4" /></span>
              <span>??? · Lv {{ it.minLevel }}</span>
            </template>
            <template v-else>
              <PixelAvatar :avatar="tryOn(slot, it.id)" :view="previewView(slot)" :scale="2" alt="" :animate="false" />
              <span>{{ it.name }}</span>
            </template>
          </button>
        </div>
      </div>
    </section>
  </main>
</template>
