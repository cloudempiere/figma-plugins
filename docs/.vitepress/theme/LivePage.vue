<script setup>
// Shows an interactive page from docs/public inside the site, at its full height.
import { onBeforeUnmount, ref } from 'vue';
import { withBase } from 'vitepress';
const props = defineProps({ src: String, title: String });
const height = ref(900);
let watch;
function fit(e) {
  const root = e.target.contentDocument.body;
  watch?.disconnect();
  watch = new ResizeObserver(() => { height.value = Math.ceil(root.getBoundingClientRect().height); });
  watch.observe(root);
}
onBeforeUnmount(() => watch?.disconnect());
</script>
<template>
  <p><a :href="withBase(props.src)" target="_blank">Open it on its own page</a></p>
  <iframe :src="withBase(props.src)" :title="props.title" :style="{ height: `${height}px` }" @load="fit" />
</template>
<style scoped>iframe { width: 100%; border: 1px solid var(--vp-c-divider); background: #fff }</style>
