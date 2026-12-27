<script setup>
// A numbered line of steps. `who` colors the step: designer, coder or both.
defineProps({ steps: Array });
const NAMES = { designer: 'Designer', plugin: 'Designer, with the plugin', coder: 'Coder', both: 'Designer and coder' };
</script>
<template>
  <ol>
    <li v-for="(s, i) in steps" :key="i" :class="s.who">
      <span class="n">{{ i + 1 }}</span>
      <div><strong>{{ s.title }}</strong><span class="who">{{ NAMES[s.who] }}</span><p>{{ s.text }} <a v-if="s.link" :href="s.link">{{ s.linkText }}</a></p></div>
    </li>
  </ol>
</template>
<style scoped>
ol { list-style: none; padding: 0; margin: 24px 0 }
li { --c: var(--vp-c-text-1); display: flex; gap: 16px; margin: 0; padding-bottom: 18px; position: relative }
li.designer, li.plugin { --c: var(--tb-design) } li.coder { --c: var(--tb-code) }
li:not(:last-child)::before { content: ""; position: absolute; left: 17px; top: 38px; bottom: 0; width: 3px; background: var(--vp-c-divider) }
.n { flex: none; width: 37px; height: 37px; border: 4px solid var(--c); border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 15px }
.who { color: var(--c); font-weight: 600; font-size: 14px; margin-left: 10px }
p { margin: 2px 0 0; line-height: 1.6 }
</style>
