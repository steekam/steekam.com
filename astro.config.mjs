// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import icon from 'astro-icon';

import alpinejs from '@astrojs/alpinejs';

import { unified } from '@astrojs/markdown-remark';
import { remarkPele } from './src/lib/remark-pele.mjs';

import varlockAstroIntegration from '@varlock/astro-integration';

import { ENV } from 'varlock/env';

// https://astro.build/config
export default defineConfig({
  site: ENV.SITE_URL,
  output: 'static',
  markdown: {
    processor: unified({ remarkPlugins: [remarkPele] }),
  },
  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [
    varlockAstroIntegration(),
    icon(),
    alpinejs({ entrypoint: '/src/alpinejs-entrypoint' })
  ]
});
