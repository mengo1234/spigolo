// Senza browser: quando la bocca si muove i baffi non ci entrano, e le quote di barbe e baffi sono quelle giuste (mai donne né bambini). node prove/barbe-bocca.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); THREE.TextureLoader.prototype.loadAsync = async () => new THREE.Texture()
const K = await import('../src/persone-corpo.js'); await K.caricaCorpi()
const { TestaNuova } = await import('../src/testa-nuova.js'), { BARBE } = await import('../src/barbe.js'), { vesti, TIPI } = await import('../src/persone-guardaroba.js')
const MOSSE = [{}, { apri: 1 }, { riso: 1, apri: .3 }, { sorrisoS: 1, sorrisoD: 1 }, { tonda: 1, apri: .4 }, { stretta: 1 }, { ira: 1 }, { stupore: 1, apri: .6 }]
for (const [n, barba] of [['cardamone'], ['toni'], ['sepp'], ['kassian'], ['rudi'], ['loris'], ['fumagalli'], ['cardamone', 'baffoni'], ['loris', 'pizzetto']]) {
  const { PORTA } = await import('../src/barbe-nuove.js'), t = await TestaNuova.nasce(n, barba ? { pelo: { ...PORTA[n], barba } } : {}), m = t.maglie.find((q) => q.name === 'barba'), A = m.geometry.attributes, k = m.userData.nodi, M = t.C.pezzi.pelle0.mosse, P = t.pelo.P, s = t.pelo.segni; let peggio = 0, tot = 0
  // l'orlo del labbro di sopra: i vertici di pelle più bassi sopra la fessura, per spicchi
  const orlo = Array(9).fill(-1); for (let i = 0; i < P.length / 3; i++) { const x = Math.abs(P[i * 3]) / s.ang[0], y = P[i * 3 + 1]; if (x > 1 || y < s.ang[1] - .0005 || y > s.su + .002 || P[i * 3 + 2] < t.pelo.pelle.fronte(Math.abs(P[i * 3])) - .004) continue; const b = Math.min(8, x * 9 | 0); if (orlo[b] < 0 || y < P[orlo[b] * 3 + 1]) orlo[b] = i }
  for (const q of MOSSE) { t.viso(q); for (let g = 0; g < 200; g++) t.viso(q); const w = t.w, sposta = (i, e) => { let d = 0; for (let j = 0; j < M.length; j++) if (w[j]) d += w[j] * M[j][i * 3 + e]; return d }; let dentro = 0, punti = 0
    for (let h = 0; h < A.position.count; h += 2) { const x = Math.abs(A.position.getX(h)) / s.ang[0]; if (x > .92 || A.position.getY(h) > s.naso || A.position.getY(h - (h / 2 % k) * 2) < s.su - .002) continue; const o = orlo[Math.min(8, x * 9 | 0)]; if (o < 0) continue; punti++
      const p = [0, 1, 2].map((e) => [0, 1, 2].reduce((a, j) => a + sposta(A.chi.array[h * 4 + j], e) * A.bar.array[h * 4 + j] / 255, A.position.array[h * 3 + e])); if (p[1] < P[o * 3 + 1] + sposta(o, 1) - .0012 && p[2] < P[o * 3 + 2] + sposta(o, 2) - .001) dentro++ }
    peggio = Math.max(peggio, dentro / Math.max(1, punti)); tot = punti }
  console.log(n, barba ?? PORTA[n].barba, 'punti dei baffi', tot, 'dentro la bocca al peggio', (peggio * 100).toFixed(1) + '%'); assert(tot > 100, n + ' senza baffi'); assert(peggio < .01, n + ': baffi in bocca')
}
const quota = (tipo) => { let u = 0, b = 0, f = 0; const L = []; for (let s = 1; s <= 900; s++) { const p = vesti(tipo, s), n = p.capi.find((c) => BARBE.includes(c.n))?.n; if (p.donna || p.bambino) { assert(!n, `barba su ${tipo} ${s}`); continue } u++; L.push(n); if (/baff/.test(n)) f++; else if (n && n !== 'ricrescita') b++ } return u ? { tipo, uomini: u, barba: b / u, baffi: f / u, uguali: L.filter((n, i) => n && n !== 'ricrescita' && n === L[i + 1]).length } : null }
for (const tipo of TIPI) { const q = quota(tipo); if (!q || tipo === 'marmotta') continue; console.log(JSON.stringify(q)); assert(q.barba > .25 && q.barba < .45 && q.baffi > .06 && q.baffi < .17, tipo + ' quote'); assert(q.uguali < q.uomini * .03, tipo + ': vicini con la stessa barba') }
// chi scia ha i semi 7n+3 (corpi-pista.js): anche lì niente file di barbe uguali
{ const L = []; for (let i = 0; i < 700; i++) { const p = vesti('sciatore', i * 7 + 3, { cappello: true, casco: true }); L.push(p.capi.find((c) => BARBE.includes(c.n))?.n) } for (const d of [1, 2, 3, 4]) { const u = L.filter((n, i) => n && n !== 'ricrescita' && n === L[i + d]).length; console.log('in pista, uguali a', d, 'posti:', u); assert(u < 28, 'file di barbe uguali in pista') } }
