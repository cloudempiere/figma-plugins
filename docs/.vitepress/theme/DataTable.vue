<script setup>
// A long list with a search field. A cell with many names shows three. The rows come from the files in data/, so nothing is copied by hand.
import { computed, ref } from 'vue';
const props = defineProps({ columns: Array, rows: Array, label: { type: String, default: 'Search this list' } });
const q = ref('');
const shown = computed(() => { const w = q.value.trim().toLowerCase(); return w ? props.rows.filter(r => r.join(' ').toLowerCase().includes(w)) : props.rows; });
</script>
<template>
  <label class="find">{{ label }} <input v-model="q" type="search" autocomplete="off"></label>
  <p class="count" aria-live="polite">{{ shown.length }} of {{ rows.length }}</p>
  <table><thead><tr><th v-for="c in columns" :key="c">{{ c }}</th></tr></thead>
    <tbody><tr v-for="(r, i) in shown" :key="i"><td v-for="(d, k) in r" :key="k"><template v-if="Array.isArray(d)">{{ d.slice(0, 3).join(', ') }}<details v-if="d.length > 3"><summary>{{ d.length - 3 }} more</summary>{{ d.slice(3).join(', ') }}</details></template><template v-else>{{ d }}</template></td></tr></tbody></table>
</template>
<style scoped>
.find { display: block; font-size: 14px; margin-top: 20px }
input { display: block; width: 100%; max-width: 360px; margin-top: 4px; padding: 8px 12px; border: 1px solid var(--vp-c-gray-1); border-radius: 4px; background: var(--vp-c-bg); font-size: 16px }
.count { font-size: 14px; color: var(--vp-c-text-2); margin: 8px 0 }
td { vertical-align: top; overflow-wrap: break-word; min-width: 90px }
</style>
