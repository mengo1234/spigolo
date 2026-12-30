// La versione costruita, com'è sul sito, con in più solo window.__s per le prove. Fuori da dist, senza copiare public (lo serve prove/servi-costruita.mjs) e coi nomi delle funzioni interi.
//   FUORI=cartella node node_modules/vite/bin/vite.js build --config prove/costruita.config.js
import { defineConfig } from 'vite'
const ERA = 'if (import.meta.env.DEV) window.__s = '
export default defineConfig({ base: './', plugins: [{ name: 'apri-alle-prove', enforce: 'pre', transform(t, id) { if (!/\/src\/main\.js$/.test(id.replaceAll('\\', '/'))) return; if (!t.includes(ERA)) throw Error('main.js non ha più la riga di __s'); return { code: t.replace(ERA, 'window.__s = '), map: null } } }], build: { outDir: process.env.FUORI, emptyOutDir: true, copyPublicDir: false, minify: false, reportCompressedSize: false } })
