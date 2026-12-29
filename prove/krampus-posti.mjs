// node prove/krampus-posti.mjs — POSTI sul terreno vero: le case stanno in piano, nessuno si pesta i piedi, si arriva e si riparte sciando, e ogni salto si chiude davvero.
import { montagna } from './montagna.mjs'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { Aperto } from '../src/aperto.js'
import { tonfo } from '../src/atterraggio.js'
import { POSTI, quotaPark, versoLocale } from '../src/krampus-posti.js'
const { mondo: M } = montagna(); M.selva = gunzipSync(readFileSync(new URL('../public/racines/bosco.dat', import.meta.url))); M.coperto = Aperto.prototype.coperto
let male = 0; const ok = (t, s) => { console.log(s ? 'ok  ' : 'NO  ', t); if (!s) male++ }, h = (x, z) => M.altezza(x, z), G = 9.81
for (const c of POSTI.capanne) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const s = Math.sin(c.giro), k = Math.cos(c.giro), u = a * c.w / 2, v = b * c.d / 2; return h(c.x + u * k + v * s, c.z - u * s + v * k) }), d = Math.max(...q) - Math.min(...q); ok(`capanna ${c.id}: il terreno sotto varia di ${d.toFixed(2)} m`, d < 1.7) }
for (const l of POSTI.letti) { const c = POSTI.capanne.find((q) => q.id === l.capanna), [a, b] = versoLocale(c, l.x, l.z); ok(`letto ${l.id} dentro la capanna`, Math.abs(a) + l.largo / 2 < c.w / 2 - 0.1 && Math.abs(b) + l.lungo / 2 < c.d / 2 - 0.1) }
{ const P = [...POSTI.fuoco.sedute, ...POSTI.tavolo.sedute, ...POSTI.spalti, ...POSTI.letti]; let m = 1e9; P.forEach((a, i) => P.forEach((b, j) => { if (i < j) m = Math.min(m, Math.hypot(a.x - b.x, a.z - b.z)) })); ok(`${POSTI.letti.length} letti, ${POSTI.fuoco.sedute.length} posti al fuoco, ${POSTI.tavolo.sedute.length} a tavola; i più vicini a ${m.toFixed(2)} m`, m > 0.85) }
{ let b = 0; for (const r of [...POSTI.rampe.flatMap((r) => [r, r.ingresso, r.uscita]), ...POSTI.capanne, ...POSTI.letti]) b = Math.max(b, M.coperto(r.x, r.z)); ok(`niente bosco sulle linee (${b.toFixed(2)})`, b < 0.35) }
/** Si lascia andare uno sciatore lungo una spezzata, con l'attrito e i voli del gioco. */
function corsa(P, v0) {
  const T = [0]; for (let i = 1; i < P.length; i++) T.push(T[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const D = T.at(-1), pt = (s) => { let i = 1; while (i < P.length - 1 && T[i] < s) i++; const t = (s - T[i - 1]) / (T[i] - T[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t] }, q = (s) => { const [x, z] = pt(s); return h(x, z) + quotaPark(x, z) }
  let s = 0, y = q(0), v = v0, vy = 0, aria = 0, da = 0, n = 0, minima = 99; const dt = 1 / 120, voli = []
  while (s < D && n++ < 9000) {
    const a = Math.atan2(q(s) - q(s + 0.4), 0.4); if (!aria) { v += (G * Math.sin(a) - G * Math.cos(a) * 0.055 - 0.0068 * v * v) * dt; minima = Math.min(minima, v); if (v < 0.4) return { voli, v, minima, fermo: s, D } } else v -= 0.0045 * v * v * dt
    s += (aria ? v : v * Math.cos(a)) * dt; const g = q(s)
    if (aria) { vy -= G * dt; y += vy * dt; aria += dt; if (y <= g) { const su = (q(s + 0.3) - q(s - 0.3)) / 0.6, T = tonfo({ caduta: Math.max(0, su * v - vy), pendio: Math.atan(su), piega: 55, v }); if (aria > 0.3) voli.push({ t: aria, lungo: s - da, colpo: T?.colpo ?? 0, rischio: T?.rischio ?? 0 }); aria = 0; y = g; vy = 0 } }
    else { const nv = (g - y) / dt, l = y + vy * dt; if (l > g + 0.09) { aria = dt; da = s; y = l } else { vy = nv; y = g } }
  }
  return { voli, v, minima, D }
}
const xy = (p) => [p.x, p.z]
for (const r of POSTI.rampe.filter((r) => r.tipo === 'salto')) for (const v0 of [4, 8]) { const c = corsa([xy(r.ingresso), xy(r.uscita)], v0), f = c.voli.sort((a, b) => b.t - a.t)[0]; ok(`${r.nome} partendo a ${v0} m/s: ${f ? `${f.t.toFixed(2)} s in aria, ${f.lungo.toFixed(1)} m, colpo ${f.colpo.toFixed(1)} g` : 'non si vola'}, si esce a ${c.v.toFixed(1)} m/s`, f && !c.fermo && f.t > 0.8 && f.rischio < 0.05 && f.lungo > r.atterra[0] - 0.6 && f.lungo < r.atterra[1] + 0.6) }
{ const c = corsa(POSTI.entrata.via, 8); ok(`dalla pista al villaggio: ${c.fermo ? 'ci si ferma dopo ' + c.fermo.toFixed(0) + ' di ' + c.D.toFixed(0) + ' m' : 'si arriva a ' + c.v.toFixed(1) + ' m/s, minima ' + c.minima.toFixed(1)}`, !c.fermo) }
{ const c = corsa(POSTI.partenza.via, 2.5); ok(`dal villaggio alla pista: ${c.fermo ? 'ci si ferma dopo ' + c.fermo.toFixed(0) + ' di ' + c.D.toFixed(0) + ' m' : 'si arriva a ' + c.v.toFixed(1) + ' m/s, minima ' + c.minima.toFixed(1)}`, !c.fermo) }
for (const [n, p] of [['entrata', POSTI.entrata.via[0]], ['partenza', POSTI.partenza.via.at(-1)]]) ok(`${n} sulla pista (${M.piste.vicina(...p, {}).margine.toFixed(1)} m dentro il bordo)`, M.piste.vicina(...p, {}).margine > -1)
{ // più Krampus insieme: nessuna linea ne incrocia un'altra, e chi arriva non taglia un atterraggio
  const L = [...POSTI.rampe.map((r) => [r.nome, [xy(r.ingresso), xy(r.uscita)]]), ['Arrivo', POSTI.entrata.via]], punti = (V) => V.slice(1).flatMap((b, i) => Array.from({ length: 40 }, (_, k) => [V[i][0] + (b[0] - V[i][0]) * k / 39, V[i][1] + (b[1] - V[i][1]) * k / 39])), P = L.map(([n, v]) => [n, punti(v)]); let m = [1e9]
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (const a of P[i][1]) for (const b of P[j][1]) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < m[0]) m = [d, P[i][0], P[j][0]] } ok(`le linee non si incrociano: le più vicine ${m[1]} e ${m[2]}, ${m[0].toFixed(1)} m`, m[0] > 4.5) }
console.log(male ? male + ' cose da sistemare' : 'tutto bene'); process.exit(male ? 1 : 0)
