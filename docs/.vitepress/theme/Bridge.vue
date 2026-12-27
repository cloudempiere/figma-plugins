<script setup>
// One component seen from three sides: Figma before, Figma after, code. Used on the start page and on each component page.
defineProps({ before: Array, after: Array, code: String });
</script>
<template>
  <div class="trio">
    <div class="card old"><b>Figma, before (MDB)</b><div class="pic"><slot name="before" /></div><code v-for="x in before" :key="x">{{ x }}</code></div>
    <div class="arrow"><span aria-hidden="true">→</span>plugin</div>
    <div class="card design"><b>Figma, after (PrimeNG)</b><div class="pic"><slot name="after" /></div><code v-for="x in after" :key="x">{{ x }}</code></div>
    <div class="arrow"><span aria-hidden="true">→</span>coder</div>
    <div class="card code"><b>Code</b><div class="pic"><slot name="after" /></div><code>{{ code }}</code></div>
  </div>
</template>
<style scoped>
.trio { container-type: inline-size; display: flex; flex-wrap: wrap; gap: 12px; margin: 24px 0 }
.card { flex: 1 1 150px; background: var(--vp-c-bg-soft); border-top: 4px solid var(--c); padding: 14px }
.card b { color: var(--c); font-size: 14px }
.old { --c: var(--tb-old) } .design { --c: var(--tb-design) } .code { --c: var(--tb-code) }
.pic { margin: 14px 0 }
.trio .card code { display: block; background: none; padding: 0; font-size: 12.5px; line-height: 1.6; color: var(--vp-c-text-1); overflow-wrap: anywhere }
.arrow { align-self: center; text-align: center; font-size: 13px; color: var(--vp-c-text-2) }
.arrow span { display: block; font-size: 24px; line-height: 1; color: var(--vp-c-text-1) }
@media (max-width: 640px) { .trio { flex-direction: column } .card { flex: none } .arrow span { transform: rotate(90deg) } }
</style>
