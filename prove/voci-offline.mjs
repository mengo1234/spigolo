// Dopo vite build, prova le regole del service worker generato con entrambe le preferenze.
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { Copie, lavoratore, BASE } from './finto-sw.js'
const sorgente = readFileSync('dist/sw.js', 'utf8'), file = readdirSync('dist/voci')
for (const formato of ['ogg', 'm4a']) {
  const copie = new Copie(), L = lavoratore(sorgente, copie, { audio: formato }); await L.installa(); const [salvati] = copie.tutte.values(), prima = L.conto.rete
  for (const f of file) { assert.equal(salvati.has(BASE + 'voci/' + f), f.endsWith('.' + formato) && !f.startsWith('gente-'), f); if (!f.startsWith('gente-') && f.endsWith('.' + formato)) await L.chiedi('voci/' + f) }
  assert.equal(L.conto.rete, prima)
  const riserva = file.find((f) => !f.endsWith('.' + formato)); await L.chiedi('voci/' + riserva); await L.chiedi('voci/' + riserva); assert.equal(L.conto.rete, prima + 1)
  console.log('ok Cache ' + formato + ' completa e formato alternativo memorizzato al primo utilizzo')
}
