<script setup>
// How to get one plugin into Figma. The zip is made by `npm run docs:zip` when the site is built.
import { withBase } from 'vitepress';
defineProps({ file: String });
</script>
<template>
  <ol>
    <li><a :href="withBase(`/${file}.zip`)" download>Download the plugin</a> and unpack it in a folder that stays there.</li>
    <li>In the Figma desktop app, open a design file, a copy the first time.</li>
    <li>Go to <strong>Plugins &gt; Development &gt; Import plugin from manifest…</strong> and choose <code>manifest.json</code> in that folder.</li>
    <li>Start it from <strong>Plugins &gt; Development</strong>. For a new version, download again and replace the folder.</li>
  </ol>
</template>
