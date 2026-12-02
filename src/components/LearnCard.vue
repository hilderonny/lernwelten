<!-- Teaching card of a lesson: title, paragraphs (blank line = new paragraph,
     `backticks` = inline code), optional code example and "Merke" box.
     Rendered as plain text nodes only, so content can never inject markup. -->
<script setup>
import { computed } from 'vue'
import PixelSprite from './pixel/PixelSprite.vue'

const props = defineProps({ step: Object })

// "a `b` c" -> [{ code: false, text: 'a ' }, { code: true, text: 'b' }, ...]
const inline = (s) => s.split('`').map((text, i) => ({ code: i % 2 === 1, text })).filter((p) => p.text)
const paragraphs = computed(() => props.step.text.split(/\n\s*\n/).map(inline))
const tip = computed(() => (props.step.tip ? inline(props.step.tip) : null))
</script>

<template>
  <div class="learn">
    <p class="learn-label"><PixelSprite sprite="book" :scale="3" /> Lernen</p>
    <h2 v-if="step.title">{{ step.title }}</h2>
    <p v-for="(parts, i) in paragraphs" :key="i">
      <template v-for="(p, j) in parts" :key="j"><code v-if="p.code" class="mono">{{ p.text }}</code><template v-else>{{ p.text }}</template></template>
    </p>
    <pre v-if="step.code" class="code-block"><code>{{ step.code }}</code></pre>
    <p v-if="tip" class="tip">
      <strong>Merke:</strong>{{ " " }}
      <template v-for="(p, j) in tip" :key="j"><code v-if="p.code" class="mono">{{ p.text }}</code><template v-else>{{ p.text }}</template></template>
    </p>
  </div>
</template>
