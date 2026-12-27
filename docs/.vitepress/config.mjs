import { defineConfig } from 'vitepress';

// One place for all docs. A page that is not in this menu does not belong in docs, except in archive.
export default defineConfig({
  title: 'MDB to PrimeNG',
  description: 'How the shop design moves from MDB to PrimeNG: problem, process, components, guideline, plugin and decisions.',
  base: process.env.DOCS_BASE ?? '/',
  srcExclude: ['archive/**', 'spec.md', '**/_*.md'],
  cleanUrls: true,
  vite: { server: { fs: { allow: ['..'] } } },
  markdown: {
    // A color code such as `#f58220` gets a box in that color next to it, on every page.
    config(md) {
      const code = md.renderer.rules.code_inline;
      md.renderer.rules.code_inline = (tokens, i, ...rest) => {
        const html = code(tokens, i, ...rest), c = tokens[i].content;
        return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? `<span class="color"><i style="background:${c}"></i>${html}</span>` : html;
      };
    },
  },
  themeConfig: {
    search: { provider: 'local' },
    outline: { label: 'On this page' },
    sidebar: [
      { text: 'Start', items: [
        { text: 'The project', link: '/' },
        { text: 'Goals', link: '/goals' },
        { text: 'The process', link: '/process' },
        { text: 'Same thing, two words', link: '/words' },
        { text: 'Where we are', link: '/status' },
      ] },
      { text: 'Components', items: [
        { text: 'MDB to PrimeNG: the list', link: '/components/' },
        { text: 'Button', link: '/components/button' },
        { text: 'Icons', link: '/components/icons' },
        { text: 'The PrimeNG kit for Figma', link: '/components/kit' },
        { text: 'The shop’s own parts', link: '/components/shop' },
      ] },
      { text: 'Design guideline', items: [
        { text: 'Guideline and questions', link: '/guideline/' },
        { text: 'Rules as a list', link: '/guideline/rules' },
        { text: 'Values that differ', link: '/guideline/values' },
        { text: 'Figma audit: fix first', link: '/guideline/figma-file' },
      ] },
      { text: 'Plugins', items: [
        { text: 'Which plugin for what', link: '/plugins/' },
        { text: 'Rules both follow', link: '/plugins/contract' },
        ...[['File Audit', 'file-audit'], ['Token Bridge', 'token-bridge']].map(([text, dir]) => ({
          text, collapsed: true, link: `/plugins/${dir}/`, items: [
            { text: 'Use it', link: `/plugins/${dir}/` },
            { text: 'Inside the code', link: `/plugins/${dir}/inside` },
            { text: 'Changelog', link: `/plugins/${dir}/changelog` },
          ],
        })),
      ] },
      { text: 'Decisions', items: [
        { text: 'All decisions', link: '/adr/' },
      ] },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/cloudempiere/figma-plugins' }],
  },
});
