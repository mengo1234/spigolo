// node prove/krampus-cerca.mjs — cerca su tutta la montagna un posto per il villaggio dei Krampus: ci si arriva sciando da una pista, si riparte verso una pista, è quasi piano, senza alberi, nascosto.
import { montagna } from './montagna.mjs'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { Aperto } from '../src/aperto.js'
const { mondo: M } = montagna(); M.selva = gunzipSync(readFileSync(new URL('../public/racines/bosco.dat', import.meta.url))); M.coperto = Aperto.prototype.coperto
const P = 10, X0 = M.min[0] + 60, Z0 = M.min[1] + 60, W = Math.floor((M.max[0] - 60 - X0) / P), H = Math.floor((M.max[1] - 60 - Z0) / P), N = W * H, q = new Float32Array(N), no = new Uint8Array(N), bos = new Float32Array(N), pi = new Uint8Array(N), px = (i) => X0 + (i % W) * P, pz = (i) => Z0 + Math.floor(i / W) * P, idx = (x, z) => Math.round((z - Z0) / P) * W + Math.round((x - X0) / P)
for (let i = 0; i < N; i++) { const x = px(i), z = pz(i); q[i] = M.altezza(x, z); bos[i] = M.coperto(x, z); no[i] = bos[i] > 0.45 ? 1 : 0; if (M.piste.vicina(x, z, {}).margine > -2) { pi[i] = 1; no[i] = 0 } }
const ATT = 0.075, TETTO = 16 ** 2 / 19.62, MIN = 2.5 ** 2 / 19.62, LATI = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2]].flatMap(([a, b]) => [[a, b], [-a, -b]])
function coda() { const h = []; return { get n() { return h.length }, su(t) { h.push(t); let k = h.length - 1; while (k) { const p = (k - 1) >> 1; if (h[p][0] <= h[k][0]) break; [h[p], h[k]] = [h[k], h[p]]; k = p } }, giu() { const t = h[0], u = h.pop(); if (h.length) { h[0] = u; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= h[k][0]) break; [h[c], h[k]] = [h[k], h[c]]; k = c } } return t } } }
// in avanti: con quanta energia al massimo si arriva in ogni punto partendo piano da una pista. All'indietro: quanta ne serve per tornare a una pista.
const E = new Float32Array(N).fill(-1e9), R = new Float32Array(N).fill(1e9)
{ const Q = coda(); for (let i = 0; i < N; i++) if (pi[i]) { E[i] = q[i] + 2.2; Q.su([-E[i], i]) } while (Q.n) { const [d, i] = Q.giu(); if (-d < E[i]) continue; const x = i % W, y = Math.floor(i / W); for (const [a, b] of LATI) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (no[j]) continue; const L = Math.hypot(a, b) * P; if (Math.abs(q[j] - q[i]) / L > 0.78) continue; const e = Math.min(E[i] - ATT * L, q[j] + TETTO); if (e < q[j] + MIN || e <= E[j] + 1e-3) continue; E[j] = e; Q.su([-e, j]) } } }
{ const Q = coda(); for (let i = 0; i < N; i++) if (pi[i]) { R[i] = q[i] + MIN; Q.su([R[i], i]) } while (Q.n) { const [d, i] = Q.giu(); if (d > R[i]) continue; const x = i % W, y = Math.floor(i / W); for (const [a, b] of LATI) { const X = x - a, Y = y - b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (no[j]) continue; const L = Math.hypot(a, b) * P; if (Math.abs(q[j] - q[i]) / L > 0.78) continue; const s = Math.max(q[j] + MIN, R[i] + ATT * L); if (s > q[j] + TETTO || s >= R[j] - 1e-3) continue; R[j] = s; Q.su([s, j]) } } }
const piste = []; for (let i = 0; i < N; i++) if (pi[i] && (i % W) % 4 === 0 && Math.floor(i / W) % 4 === 0) piste.push(i)
const cose = [...M.M.rifugi.map((r) => r.p), ...M.M.impianti.flatMap((i) => [i.valle, i.monte])]
const vista = (i, j) => { const L = Math.hypot(px(i) - px(j), pz(i) - pz(j)), n = Math.ceil(L / 12), a = q[i] + 2.5, b = q[j] + 1.7; for (let k = 1; k < n; k++) { const t = k / n, x = px(i) + (px(j) - px(i)) * t, z = pz(i) + (pz(j) - pz(i)) * t, m = idx(x, z); if (q[m] + (bos[m] > 0.5 ? 12 : 0) > a + (b - a) * t) return false } return true }
const L = []; let tutti = 0
for (let i = 0; i < N; i++) { if (pi[i] || no[i] || E[i] < -1e8) continue; if (R[i] > q[i] + 1.2) continue; tutti++
  const x = px(i), z = pz(i); if (Math.min(...cose.map(([a, b]) => Math.hypot(a - x, b - z))) < 180) continue
  let mn = 1e9, mx = -1e9, al = 0, n = 0, vicina = 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const j = i + b * W + a; if (j < 0 || j >= N) continue; n++; al += bos[j]; if (Math.hypot(a, b) <= 3) { mn = Math.min(mn, q[j]); mx = Math.max(mx, q[j]) } if (pi[j]) vicina = 1 }
  if (vicina || al / n > 0.12 || mx - mn > 13) continue
  let giu = 0; for (let g = 0; g < 16; g++) { const j = idx(x + Math.cos(g * Math.PI / 8) * 90, z + Math.sin(g * Math.PI / 8) * 90); if (j >= 0 && j < N && !no[j]) giu = Math.max(giu, q[j] - q[i]) } // monte da cui partire per il park
  L.push({ i, x, z, piano: mx - mn, sopra: giu, arrivo: E[i] - q[i], serve: R[i] - q[i] }) }
console.log('andata e ritorno', tutti, '· quasi piani e aperti', L.length)
for (const c of L) { let v = 0, n = 0, d = 1e9; for (const j of piste) { const l = Math.hypot(px(j) - c.x, pz(j) - c.z); d = Math.min(d, l); if (l > 1500) continue; n++; if (n % 3 === 0 && vista(c.i, j)) v++ } c.pista = d; c.visto = v / (n / 3 || 1) ; c.voto = -c.visto * 60 - c.piano * 1.2 + Math.min(c.sopra, 22) * 0.6 + Math.min(d, 260) * 0.03 }
L.sort((a, b) => b.voto - a.voto); const scelti = []; for (const c of L) { if (scelti.some((s) => Math.hypot(s.x - c.x, s.z - c.z) < 160)) continue; scelti.push(c); if (scelti.length > 11) break }
for (const c of scelti) console.log(`${Math.round(c.x)},${Math.round(c.z)} quota ${q[c.i].toFixed(0)} · dislivello in 30 m ${c.piano.toFixed(1)} · monte vicino +${c.sopra.toFixed(0)} · pista a ${c.pista.toFixed(0)} m · visto da ${(c.visto * 100).toFixed(1)}% · si arriva con ${c.arrivo.toFixed(1)} m di spinta · per ripartire ${c.serve.toFixed(1)}`)
process.exit(0)
