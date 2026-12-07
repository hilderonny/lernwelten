<!-- „Mehr“: pass the app on (QR code, share link) and save game export/import/reset. -->
<script setup>
import { ref } from 'vue'
import { useGameStore } from '../stores/game.js'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import { APP_URL, shareApp } from '../lib/share.js'

const game = useGameStore()
const message = ref('')
const shareMessage = ref('')
const shareTexts = { copied: 'Link kopiert – füge ihn in eine Nachricht ein.', failed: `Teilen geht hier nicht. Der Link: ${APP_URL}` }

async function onShare() {
  shareMessage.value = shareTexts[await shareApp()] ?? ''
}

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
    <h1>Mehr</h1>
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
