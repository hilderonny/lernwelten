<!-- Teaching card of a lesson: optional pixel illustration, title, paragraphs
     (blank line = new paragraph, `backticks` = inline code), optional code
     example and "Merke" box. Rendered as plain text nodes only, so content can
     never inject markup. -->
<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import PixelSprite from './pixel/PixelSprite.vue'
import InlineText from './InlineText.vue'
import { loadIllustration, ILLUSTRATION_W, ILLUSTRATION_H } from '../pixel/illustrations.js'

const props = defineProps({ step: Object })
const paragraphs = computed(() => props.step.text.split(/\n\s*\n/))

// Illustration: lazy-loaded; space is reserved while loading, a missing sprite shows nothing.
const picture = ref(null) // sprite | null
const missing = ref(false)
watch(() => props.step.image?.sprite, async (id) => {
  picture.value = null
  missing.value = false
  if (!id) return
  const s = await loadIllustration(id)
  if (props.step.image?.sprite !== id) return
  picture.value = s
  missing.value = !s
}, { immediate: true })

// Integer scale from the available width (minus room for the frame), 2–5.
const frame = ref(null)
const width = ref(0)
const scale = computed(() => Math.min(5, Math.max(2, Math.floor((width.value - 8) / ILLUSTRATION_W) || 2)))
let observer = null
function observe(el) {
  observer?.disconnect()
  if (!el) return
  width.value = el.clientWidth
  if (typeof ResizeObserver === 'function') {
    observer = new ResizeObserver(([e]) => { width.value = e.contentRect.width })
    observer.observe(el)
  }
}
onMounted(() => observe(frame.value))
watch(frame, observe)
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="learn">
    <p class="learn-label"><PixelSprite sprite="book" :scale="3" /> Lernen</p>
    <div v-if="step.image && !missing" ref="frame" class="learn-image" :style="{ height: `${ILLUSTRATION_H * scale}px` }">
      <PixelSprite v-if="picture" :sprite="picture" :scale="scale" :alt="step.image.alt" />
    </div>
    <h2 v-if="step.title">{{ step.title }}</h2>
    <p v-for="(text, i) in paragraphs" :key="i"><InlineText :text="text" /></p>
    <pre v-if="step.code" class="code-block"><code>{{ step.code }}</code></pre>
    <p v-if="step.tip" class="tip"><strong>Merke:</strong>{{ " " }}<InlineText :text="step.tip" /></p>
  </div>
</template>
