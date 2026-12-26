import { satteri } from '@astrojs/markdown-satteri'
import tailwind from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import { mathPlugin, solutionPlugin } from './src/lib/solution.mjs'

export default defineConfig({
  site: 'https://oxygenbytes.github.io',
  trailingSlash: 'always',
  vite: {
    plugins: [tailwind()],
    server: { fs: { allow: ['.', '../notes/algorithms'] } },
  },
  integrations: [mdx()],
  markdown: {
    processor: satteri({ mdastPlugins: [mathPlugin], hastPlugins: [solutionPlugin] }),
    shikiConfig: { theme: 'github-dark' },
  },
})
