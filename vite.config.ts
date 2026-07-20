import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves this site from https://<username>.github.io/<repo-name>/,
  // not from the domain root, so asset URLs must include that subpath — otherwise
  // the browser requests /assets/index-*.js instead of /<repo-name>/assets/index-*.js
  // and gets a 404. This is set to match the repo name 'desk-pets'.
  // If you rename the repo, or deploy elsewhere (Vercel, Netlify, a custom
  // domain) at the root, update or remove this to match — e.g. base: '/'.
  base: '/desk-pets/',
  plugins: [react(), tailwindcss()],
})
