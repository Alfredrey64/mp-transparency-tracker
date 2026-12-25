import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import dataStatus from './scripts/data-status-plugin.mjs'
import { portraitCopies } from './scripts/portrait-copies.mjs'

// https://vite.dev/config/
export default defineConfig({
  // JSX is compiled against src/glossJsx instead of react's own runtime, so
  // long prose anywhere in the app is offered to the glossary for automatic
  // underlining (see src/glossJsx/prepare.js). It delegates straight back to
  // react/jsx-runtime for everything else. Given as a root-relative source
  // path, not a package name: a bare name gets pre-bundled by the dev server
  // into a separate, stale copy of the runtime.
  // `virtual:data-status`: the dates shown on "Where our data comes from", read from the data files at build time.
  plugins: [react({ jsxImportSource: '/src/glossJsx' }), dataStatus(import.meta.dirname)],
  // Which sharp copies of faces exist, so that only those are asked for (see src/lib/portrait.js).
  define: portraitCopies(import.meta.dirname),
  // Browser tests live in e2e/ and run with Playwright, not Vitest.
  test: { exclude: ['e2e/**', 'node_modules/**'] },
  build: {
    rollupOptions: {
      // Two pages: the site itself, and the chrome-free card that other sites embed in an iframe (see src/embed.jsx).
      input: { main: resolve(import.meta.dirname, 'index.html'), embed: resolve(import.meta.dirname, 'embed.html') },
      output: {
        // Every page already lazy-loads on its own, but React and Framer
        // Motion were both landing in that same
        // eagerly-loaded entry chunk regardless — two large libraries
        // that change far less often than this app's own code does.
        // Splitting them into their own chunks means a browser that's
        // already cached them from a previous visit only has to
        // re-download the (much smaller) app code on the next deploy,
        // instead of the whole bundle every time.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("react-dom") || id.includes("/react/") || id.includes("scheduler")) return "vendor-react";
          return undefined;
        },
      },
    },
  },
})
