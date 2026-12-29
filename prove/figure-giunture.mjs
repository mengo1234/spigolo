// Spalle e gomiti in posa: quanto volume resta, dove la sezione si strozza, se un gomito è dritto o al contrario, se un braccio entra nel busto.
//   node prove/figure-giunture.mjs           tutti i tipi        DETTO=1 anche i casi buoni
import { strict as assert } from 'node:assert'
import { K, vesti, Posa, pelle, braccia, BRACCIA } from './figure-tela.mjs'
import { TIPI } from '../src/persone-guardaroba.js'
const uni = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l) }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Area e diametro più stretto di una fetta di maglia tagliata da un piano (punto c, normale n), entro r dal centro. */
function fetta(pos, tri, c, n, r) {
  const u = uni(Math.abs(n[1]) < .9 ? cro(n, [0, 1, 0]) : cro(n, [1, 0, 0])), v = cro(n, u), q = []
  for (let t = 0; t < tri.length; t += 3) { const P = [0, 1, 2].map((k) => { const i = tri[t + k] * 3; return [pos[i] - c[0], pos[i + 1] - c[1], pos[i + 2] - c[2]] }), d = P.map((p) => dot(p, n)); for (let k = 0; k < 3; k++) { const a = d[k], b = d[(k + 1) % 3]; if (a * b >= 0) continue; const s = a / (a - b), p = P[k].map((x, j) => x + (P[(k + 1) % 3][j] - x) * s); if (Math.hypot(...p) < r) q.push([dot(p, u), dot(p, v)]) } }
  if (q.length < 6) return null; const R = new Float32Array(24); for (const [a, b] of q) { const k = Math.floor((Math.atan2(b, a) / Math.PI / 2 + 1) * 24) % 24; R[k] = Math.max(R[k], Math.hypot(a, b)) } for (let k = 0; k < 24; k++) if (!R[k]) { let a = 1; while (a < 12 && !R[(k - a + 24) % 24]) a++; let b = 1; while (b < 12 && !R[(k + b) % 24]) b++; R[k] = (R[(k - a + 24) % 24] + R[(k + b) % 24]) / 2 }
  let area = 0, min = 9; for (let k = 0; k < 24; k++) { area += .5 * R[k] * R[(k + 1) % 24] * Math.sin(Math.PI / 12); min = Math.min(min, R[k] + R[(k + 12) % 24]) } return { area, min }
}
const esiti = [], tabella = {}, DOVE = [['gomito', 0], ['sopra gomito', -.05], ['sotto gomito', .05]]
for (const tipo of TIPI) for (const seme of [3, 10, 17]) {
  const spec = vesti(tipo, seme), capo = spec.capi.find((c) => ['giacca', 'piumino', 'maglione', 'dirndl', 'corpo_uomo', 'corpo_donna'].includes(c.n)), nome = capo.n === 'dirndl' ? 'braccia' : capo.n, c = spec.capi.find((x) => x.n === nome), g = K.cuci([{ capi: [c], forma: spec.forma, riga: 0 }], 0), n = g.attributes.position.count, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), O = g.attributes.ossa4.array, W = g.attributes.pesi4.array, I = g.index.array, P = new Posa(spec.forma, 1), A = K.INDICE.L_UpperArm, B = K.INDICE.L_Forearm, M = K.INDICE.L_Hand
  const del = (i) => { let w = 0; for (let k = 0; k < 4; k++) if (O[i * 4 + k] === A || O[i * 4 + k] === B || O[i * 4 + k] === M) w += W[i * 4 + k]; return w > 128 }, tri = []; for (let t = 0; t < I.length; t += 3) if (del(I[t]) && del(I[t + 1]) && del(I[t + 2])) tri.push(I[t], I[t + 1], I[t + 2])
  const busto = []; for (let i = 0; i < n; i++) { const y = g.attributes.position.array[i * 3 + 1], x = g.attributes.position.array[i * 3]; if (y > 1.0 && y < 1.3 && x > 0 && x < .14) busto.push(i) }
  let base = null
  for (const posa of ['piega0', ...Object.keys(BRACCIA).filter((k) => k !== 'piega0')]) {
    braccia(P, posa); P.scrivi(0); pelle(g, 0, pos, nor); const p = (i) => [P.P[i * 3], P.P[i * 3 + 1], P.P[i * 3 + 2]], a = p(A), b = p(B), m = p(M), va = uni(b.map((x, k) => x - a[k])), vb = uni(m.map((x, k) => x - b[k])), ang = Math.acos(Math.min(1, dot(va, vb))) * 57.3, r = {}
    for (const [dove, s] of DOVE) { const nn = s < 0 ? va : s > 0 ? vb : uni(va.map((x, k) => x + vb[k])), cc = b.map((x, k) => x + (s < 0 ? va : vb)[k] * s); r[dove] = fetta(pos, tri, cc, nn, .16) }
    r.deltoide = fetta(pos, tri, a.map((x, k) => x + va[k] * .11), va, .17); base ??= r
    // l'avambraccio dentro il busto: punti oltre il pelo davanti del petto
    let dentro = 0; const petto = K.INDICE.Spine2 * 3; for (const s of [.2, .4, .6, .8, 1]) { const q = b.map((x, k) => x + (m[k] - x) * s); let min = 9, z = null; for (const i of busto) { const d = Math.hypot(pos[i * 3] - q[0], pos[i * 3 + 1] - q[1]); if (d < .03 && pos[i * 3 + 2] > P.P[petto + 2] && (z === null || pos[i * 3 + 2] > z)) z = pos[i * 3 + 2] } if (z !== null && q[2] < z) dentro = Math.max(dentro, z - q[2]) }
    const guai = []; for (const k of ['gomito', 'sopra gomito', 'sotto gomito', 'deltoide']) { if (!r[k] || !base[k]) continue; const v = r[k].area / base[k].area, h = r[k].min / base[k].min; const T = tabella[nome + ' ' + posa] ??= {}; T[k] = Math.min(T[k] ?? 9, +v.toFixed(2)); T[k + ' stretto'] = Math.min(T[k + ' stretto'] ?? 9, +h.toFixed(2)); if (v < .72) guai.push(k + ' ' + v.toFixed(2)); if (h < .60) guai.push(k + ' strozzato ' + h.toFixed(2)) }
    if (ang > 150) guai.push('gomito ' + ang.toFixed(0) + '°'); if (ang < 2 && posa !== 'piega0') guai.push('braccio dritto'); if (dentro > .025) /* due centimetri li cede la stoffa imbottita */ guai.push('avambraccio nel busto ' + (dentro * 100).toFixed(1) + ' cm'); if (guai.length) esiti.push([tipo + ':' + seme, nome, posa, ...guai].join(' '))
  }
}
console.table(tabella); console.log(esiti.length + ' casi da guardare'); console.log([...new Set(esiti)].slice(0, 60).join('\n')); assert(!esiti.length); process.exit(0)
