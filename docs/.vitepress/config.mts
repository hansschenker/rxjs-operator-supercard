import { defineConfig } from 'vitepress';
import navigation from '../generated/navigation.json';

export default defineConfig({
  title: 'RxJS Operator Supercards',
  description: 'Algebra, Behavior and Execution at a Glance',
  lang: 'en',
  srcDir: 'generated',
  base: process.env.DOCS_BASE || '/rxjs-operator-supercard/',
  cleanUrls: false,
  themeConfig: {
    siteTitle: 'RxJS Supercards',
    nav: [
      { text: 'Behavior families', link: '/buckets/' },
      { text: 'Operators', link: '/operators/' },
      { text: 'Visual standard', link: '/guide/visual-standard' }
    ],
    sidebar: navigation.sidebar,
    search: { provider: 'local' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/hansschenker/rxjs-operator-supercard' }
    ],
    outline: [2, 3],
    footer: {
      message: 'Algebra · Behavior · Execution',
      copyright: 'RxJS 7.8.2 reference · With the help of ChatGPT (OpenAI)'
    },
    docFooter: { prev: 'Previous Supercard', next: 'Next Supercard' }
  }
});
