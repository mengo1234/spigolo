// Le battute scritte ma non ancora incise: la bocca regge coi tempi stimati dal testo? node prove/parlato-nuove.mjs [diario/battute-da-incidere.json]
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { FORMA, forma, stima } from '../src/visemi.js'
import { durata } from '../src/comparse.js'
const T = JSON.parse(readFileSync(process.argv[2] ?? 'diario/battute-da-incidere.json')), f = FORMA(), svelte = []; let tot = 0, chiuse = 0, scatto = 0
for (const x of T) {
  const d = durata(x.testo) - 0.7, L = stima(x.testo, x.lingua, d, 1.12), nat = stima(x.testo, x.lingua).at(-1).b, fine = L.at(-1).b; if (d < nat * 0.85) svelte.push(x.testo)
  for (const q of L) if ('pbm'.includes(q.s)) { tot++; let m = 0; for (let t = q.a - 0.03; t <= q.b + 0.01; t += 1 / 60) m = Math.max(m, forma(L, t, f).chiuse); if (m > 0.9) chiuse++ }
  let p = forma(L, 0, f).mascella; for (let t = 1 / 120; t < fine + 0.3; t += 1 / 120) { const m = forma(L, t, f).mascella; scatto = Math.max(scatto, Math.abs(m - p)); p = m }
  assert.ok(p < 0.03, 'bocca aperta a fine frase: ' + x.testo)
}
assert.equal(chiuse, tot, 'una p, b o m non chiude le labbra'); assert.ok(scatto < 0.08, 'la mandibola scatta')
console.log(`ok ${T.length} battute senza voce: ${chiuse} chiusure su ${tot}, scatto massimo ${(scatto * 15).toFixed(2)}° in 1/120 s, bocca chiusa alla fine di tutte; ${svelte.length} hanno poco tempo per il loro testo`); for (const s of svelte.slice(0, 5)) console.log('   svelta:', s)
