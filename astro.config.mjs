import tailwind from '@tailwindcss/vite'
import {defineConfig} from 'astro/config'
import mdx from '@astrojs/mdx'
export default defineConfig({
 site:'https://oxygenbytes.github.io', trailingSlash:'always',
 vite:{plugins:[tailwind()]}, integrations:[mdx()], markdown:{shikiConfig:{theme:'github-dark'}}
})
