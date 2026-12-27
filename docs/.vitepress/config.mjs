import { defineConfig } from 'vitepress';

// One place for all docs. A page that is not in this menu does not belong in docs, except in archive.
export default defineConfig({
  title: 'Figma plugins',
  description: 'How the shop design moves from MDB to PrimeNG: problem, process, components, guideline, plugin and decisions.',
  base: process.env.DOCS_BASE ?? '/',
  srcExclude: ['archive/**', 'spec.md', '**/_*.md'],
  cleanUrls: true,
  vite: { server: { fs: { allow: ['..'] } } },
  themeConfig: {
    search: { provider: 'local' },
    outline: { label: 'On this page' },
    sidebar: [
      { text: 'Start', items: [
        { text: 'The problem', link: '/' },
        { text: 'Projects and goals', link: '/goals' },
        { text: 'The process', link: '/process' },
        { text: 'Same thing, two words', link: '/words' },
        { text: 'Where we are', link: '/status' },
      ] },
      { text: 'Components', items: [
        { text: 'MDB to PrimeNG: the list', link: '/components/' },
        { text: 'Button', link: '/components/button' },
        { text: 'Icons', link: '/components/icons' },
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
