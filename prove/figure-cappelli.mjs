// I berretti sul cranio vero di chi li porta: quanta aria c'è fra tessuto e pelle, e se la pelle (orecchie comprese) esce dalla lana.
//   node prove/figure-cappelli.mjs            tutti i berretti, tutte le corporature di prova
import { strict as assert } from 'node:assert'
import * as T from 'three'
import { K, vesti, lane } from './figure-tela.mjs'
globalThis.document ??= { createElement: () => new OffscreenCanvas(1, 1), createElementNS: () => new OffscreenCanvas(1, 1) }
const { cappello } = await lane(), { LANE } = await import('../src/persone-guardaroba.js'), { calzaLana: calza } = await import('../src/figure-forme.js')
const NA = 48, NS = 31, S0 = .12, S1 = 2.352 /* 135 gradi: fin sotto i paraorecchi */, PRIMA = !!process.env.PRIMA
const dir = Array.from({ length: NA * NS }, (_, k) => { const a = (k % NA) / NA * Math.PI * 2, s = S0 + (S1 - S0) * (k / NA | 0) / (NS - 1); return [Math.sin(s) * Math.sin(a), Math.cos(s), Math.sin(s) * Math.cos(a)] })
/** Per ogni direzione dal centro: la prima e l'ultima superficie. I triangoli vanno solo nelle caselle che toccano. */
function raggi(P, I) {
  const min = new Float32Array(NA * NS).fill(9), max = new Float32Array(NA * NS), a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], ang = (p) => [Math.atan2(p[0], p[2]) / Math.PI / 2 * NA, (Math.acos(p[1] / Math.hypot(...p)) - S0) / (S1 - S0) * (NS - 1)]
  for (let t = 0; t < I.length; t += 3) {
    for (let k = 0; k < 3; k++) { a[k] = P[I[t] * 3 + k]; b[k] = P[I[t + 1] * 3 + k]; c[k] = P[I[t + 2] * 3 + k] }
    const A = [ang(a), ang(b), ang(c)]; for (const q of A) if (q[0] - A[0][0] > NA / 2) q[0] -= NA; else if (A[0][0] - q[0] > NA / 2) q[0] += NA
    const s0 = Math.max(0, Math.floor(Math.min(...A.map((q) => q[1])) - .3)), s1 = Math.min(NS - 1, Math.ceil(Math.max(...A.map((q) => q[1])) + .3)); if (s0 > s1) continue
    const u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k])
    for (let i = Math.floor(Math.min(...A.map((q) => q[0])) - .5); i <= Math.max(...A.map((q) => q[0])) + .5; i++) for (let j = s0; j <= s1; j++) {
      const g = j * NA + ((i % NA) + NA) % NA, d = dir[g], h = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]], det = u[0] * h[0] + u[1] * h[1] + u[2] * h[2]; if (Math.abs(det) < 1e-14) continue
      const f = 1 / det, s = [-a[0], -a[1], -a[2]], U = f * (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]); if (U < -1e-4 || U > 1.0001) continue
      const q = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], V = f * (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]); if (V < -1e-4 || U + V > 1.0001) continue
      const r = f * (v[0] * q[0] + v[1] * q[1] + v[2] * q[2]); if (r > .01) { min[g] = Math.min(min[g], r); max[g] = Math.max(max[g], r) }
    }
  }
  return { min, max }
}
const lana = Object.keys(LANE).map((nome) => {
  const [tipo, base, secondo, terzo, seme] = LANE[nome], G = cappello(tipo, { base, secondo, terzo, seme: seme ?? 1 }, 1), P = [], I = []; G.updateMatrixWorld(true)
  G.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.position) return; const g = m.geometry.clone().applyMatrix4(m.matrixWorld).rotateY(Math.PI), da = P.length / 3; for (const v of g.attributes.position.array) P.push(v); const ix = g.index?.array ?? Array.from({ length: g.attributes.position.count }, (_, k) => k); for (const v of ix) I.push(v + da) })
  return { nome, tipo, ...raggi(P, I) }
})
// chi: uomini, donne e bambini di ogni corporatura, con tutte e due le teste
const chi = [], visti = new Set(); for (const t of ['sciatore', 'sciatrice', 'nonna', 'nonno', 'montanaro', 'bambino', 'bambina', 'maestro']) for (let s = 1; s < 90; s++) { const v = vesti(t, s), k = [t, v.forma.maestra, v.forma.figura].join(); if (!visti.has(k)) { visti.add(k); chi.push(v) } }
const esiti = {}, max = (o, k, v, c) => { if (!(o[k]?.[0] >= v)) o[k] = [v, c] }
for (const v of chi) {
  const f = v.forma, testa = v.capi.find((c) => c.n.startsWith('testa')); if (!testa) continue
  const o = K.scheletro(f), q = [0, 1.702, .018]; K.deforma(q, f); const h = K.INDICE.Head * 3, su = q[1] - o[h + 1], r = [.085, 1.70, .018]; K.deforma(r, f); const k0 = Math.max(.965, r[0] / .085), t = PRIMA ? { x: k0, y: k0, z: k0, dz: 0 } : calza(f, K, su)
  const teste = {}; for (const L of lana) {
    const g = teste[L.tipo] ??= K.cuci([{ capi: [{ ...testa, lana: PRIMA ? undefined : L.nome.startsWith('berretto') ? L.tipo : L.nome.replace(/\d/, '') }], forma: f, riga: 0 }], 0), A = g.attributes.position.array
    // il cranio visto dal berretto
    const P = new Float32Array(A.length); for (let k = 0; k < A.length; k += 3) { P[k] = (A[k] - o[h]) / t.x; P[k + 1] = (A[k + 1] - o[h + 1] - su) / t.y - .004; P[k + 2] = (A[k + 2] - o[h + 2] - .01 * k0 - t.dz) / t.z + .004 }
    const C = teste[L.tipo + '*'] ??= raggi(P, g.index.array), e = esiti[L.nome] ??= { fuori: 0, visti: 0, largo: [] }; let n = 0, w = 0
    for (let k = 0; k < NA * NS; k++) { if (!C.max[k] || !L.max[k] || L.min[k] > 8) continue; const j = k / NA | 0, sotto = k + NA * 2, orlo = j < NS - 2 ? !L.max[sotto] : true; const passa = (C.max[k] - L.max[k]) * 1000; w++; if (passa > 0) { n++; max(e, 'buca', +passa.toFixed(1), v.tipo + ':' + v.seme + ' a' + Math.round(k % NA / NA * 360) + ' s' + Math.round((S0 + (S1 - S0) * j / (NS - 1)) * 57.3)) } if (orlo) e.largo.push((L.min[k] - C.max[k]) * 1000 * .92) }
    if (process.env.MAPPA === L.nome && chi.indexOf(v) < 9) { console.log(v.tipo, v.seme, f.maestra); for (let j = 8; j < NS; j += 2) console.log('s' + Math.round((S0 + (S1 - S0) * j / (NS - 1)) * 57.3), Array.from({ length: 13 }, (_, i) => { const k = j * NA + i * 2; return L.max[k] ? ((C.max[k]) * 1000).toFixed(0) + '/' + (L.min[k] * 1000).toFixed(0) + '-' + (L.max[k] * 1000).toFixed(0) : '-' }).join(' ')) }
    e.fuori += n; e.visti += w
  }
}
const tav = {}; let peggio = 0, stacca = 0
for (const [n, e] of Object.entries(esiti)) { e.largo.sort((a, b) => a - b); const p = (q) => +e.largo[Math.min(e.largo.length - 1, e.largo.length * q | 0)].toFixed(1); tav[n + ' ' + LANE[n][0]] = { 'pelle fuori %': +(100 * e.fuori / e.visti).toFixed(2), 'peggio mm': e.buca?.[0] ?? 0, dove: e.buca?.[1] ?? '', 'aria orlo 10%': p(.1), mezzo: p(.5), '90%': p(.9), max: p(1) }; peggio = Math.max(peggio, e.buca?.[0] ?? 0); if (!/cappellino|tirolese|colbacco/.test(LANE[n][0])) stacca = Math.max(stacca, p(.9)) } // visiere e tese non sono orli
console.log(chi.length + ' persone'); console.table(tav)
if (!PRIMA) { assert(peggio <= 0, 'la pelle esce dalla lana di ' + peggio + ' mm'); assert(stacca < 14, 'un orlo sta staccato di ' + stacca + ' mm') }
process.exit(0)
