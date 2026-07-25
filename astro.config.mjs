// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Public site URL — used for sitemap, canonical, and Open Graph tags.
// Configurable placeholder: replace with the real production domain when available.
const SITE_URL = 'https://salam-school.example.ir';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  integrations: [sitemap()],
  vite: {
    // cast avoids a cross-version Vite type-def mismatch in the Tailwind plugin (build is unaffected)
    plugins: [/** @type {any} */ (tailwindcss())],
  },
  build: {
    inlineStylesheets: 'auto',
  },
});
