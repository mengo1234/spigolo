// La testa da vicino di una persona comune: somma le forme di base (visi-forme.js) punto per punto, poi passa dalla stessa corporatura del corpo cucito, così sta esattamente dove stava la testa di prima.
// Solo conti, niente three.js: lo fa l'operaio (sarto.worker.js); se l'operaio non c'è, il filo principale lo fa a fettine.
import { deforma, cartella, nellaMaglia } from './persone-corpo.js'
import { pesiDi, pesiZone, medieBordo, combacia, testeDi, vere, zona } from './visi-forme.js'
import { fessura, chiudi } from './labbra-chiuse.js'
import { PACCHETTI } from './visi-di.js'
import { sulCorpo, orecchieSotto } from './figure-forme.js'
import { pressioneLana } from './filamenti.js'

const TIPI = { i2: Int16Array, u2: Uint16Array, i1: Int8Array, u1: Uint8Array, f4: Float32Array, u4: Uint32Array }, FONDO = { i2: 32767, u2: 65535, i1: 127, u1: 255 }
export const crudi = (b, q) => new TIPI[q.t](b, q.o, q.n)
/** I numeri veri di una voce del file (con la scala). */
export const numeri = (b, q) => { const a = crudi(b, q); if (q.t === 'f4') return a; const k = q.s / FONDO[q.t], o = new Float32Array(q.n); for (let i = 0; i < q.n; i++) o[i] = a[i] * k; return o }
export const prende = async (n) => { const D = cartella() + 'teste/' + n, [J, b] = await Promise.all([fetch(D + '.json').then((r) => { if (!r.ok) throw new Error(n + ': ' + r.status); return r.json() }), fetch(D + '.bin').then((r) => { if (!r.ok) throw new Error(n + ': ' + r.status); return r.arrayBuffer() })]); return { J, b } }
let promessa = null
/** Le forme e i triangoli, una volta sola. */
export const caricaForme = () => promessa ??= Promise.all([prende('gente'), prende('comune'), ...PACCHETTI.map((n) => prende('gente-' + n))]).then(([G, C, ...PIU]) => {
  const { b } = G, J = { ...G.J, nomi: G.J.nomi.concat(...PIU.map((q) => q.J.nomi)), apre: { ...G.J.apre, spost: G.J.apre.spost.concat(...PIU.map((q) => q.J.apre.spost)) }, occhio: { ...G.J.occhio, spost: PIU.reduce((L, q) => [...L, ...q.J.occhio.spost], G.J.occhio.spost) } }, pezzi = []; let da = 0; for (const [n, v] of J.pezzi) { pezzi.push({ n, v, da, che: n.slice(0, -1), lato: +n.at(-1), idx: C.J.pezzi[n].idx.map((x) => x && crudi(C.b, x)) }); da += v }
  const base = Object.fromEntries(Object.entries(J.base).map(([t, q]) => [t, numeri(b, q)])), ci = { ...J.ciglia, da: crudi(b, J.ciglia.da), scarto: numeri(b, J.ciglia.scarto), larg: numeri(b, J.ciglia.larg) }, NV = da, N = NV + ci.n * ci.q * 2
  // i punti doppi (cuciture della foto) hanno la stessa luce
  const B = crudi(b, J.base.tu), primo = new Uint16Array(NV), M = new Map(); for (let i = 0; i < NV; i++) { const k = B[i * 3] + ',' + B[i * 3 + 1] + ',' + B[i * 3 + 2]; if (!M.has(k)) M.set(k, i); primo[i] = M.get(k) }
  for (const q of [G, ...PIU]) for (const n of testeDi(q.J)) vere.add(n)
  // a che zona appartiene ogni punto; occhi e denti vanno interi con la loro
  const Z = new Float32Array(NV * 6), dentro = crudi(C.b, C.J.pezzi.pelle0.ext2), T0 = base.tu, o = new Float32Array(6); for (const q of pezzi) for (let i = q.da; i < q.da + q.v; i++) { if (q.che === 'occhio') { o.fill(0); o[0] = 1 } else if (q.che === 'bocca' || dentro[(i - q.da) * 2 + 1] > 127) { o.fill(0); o[2] = 1 } else zona(Math.atan2(Math.abs(T0[i * 3]), T0[i * 3 + 2] - .012), T0[i * 3 + 1] + 1.6, o); Z.set(o, i * 6) }
  const S = [G, ...PIU].flatMap(({ J, b }) => J.spost.map((q) => ({ a: crudi(b, q), k: q.s / 32767 }))), NP = pezzi[0].v
  return { labbra: fessura(base.tu, pezzi[0].idx[0], primo), J, b, C, pezzi, base, ci, NV, N, primo, Z, spost: S, medie: medieBordo(S, NP, (i, o) => { for (let e = 0; e < 6; e++) o[e] = Z[i * 6 + e] }, (i) => Math.max(-1, Math.min(1, T0[i * 3] / .012))) }
}).catch((e) => { promessa = null; throw e })

/** Sotto l'orecchio il bordo del lobo correva in avanti sulla mandibola per due centimetri, come una piega a lama: qui la pelle si distende (ogni punto va verso la media dei vicini). Il lobo resta com'è. */
function spiana(F, P) {
  const Q = F.piega ??= (() => {
    const B = F.base.tu, I = F.pezzi[0].idx[0], pr = F.primo, S = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, V = new Map(), peso = (i) => { const y = B[i * 3 + 1], z = B[i * 3 + 2]; return S(.046, .054, Math.abs(B[i * 3])) * S(.024, .032, z) * S(.066, .052, z) * S(-.002, .010, y) * S(.040, .031, y) }
    for (let k = 0; k < I.length; k += 3) for (let e = 0; e < 3; e++) { const a = pr[I[k + e]]; if (peso(a) > .01) { const v = V.get(a) ?? V.set(a, new Set()).get(a); v.add(pr[I[k + (e + 1) % 3]]); v.add(pr[I[k + (e + 2) % 3]]) } }
    const doppi = []; for (let i = 0; i < F.pezzi[0].v; i++) if (pr[i] !== i && V.has(pr[i])) doppi.push(i); return { L: [...V].map(([i, v]) => [i, peso(i), [...v]]), doppi }
  })(), N = new Float32Array(Q.L.length * 3)
  for (let giro = 0; giro < 24; giro++) { Q.L.forEach(([i, w, v], k) => { for (let e = 0; e < 3; e++) { let m = 0; for (const j of v) m += P[j * 3 + e]; N[k * 3 + e] = P[i * 3 + e] + (m / v.length - P[i * 3 + e]) * .6 * w } }); Q.L.forEach(([i], k) => { for (let e = 0; e < 3; e++) P[i * 3 + e] = N[k * 3 + e] }) }
  for (const i of Q.doppi) { const a = F.primo[i] * 3; P[i * 3] = P[a]; P[i * 3 + 1] = P[a + 1]; P[i * 3 + 2] = P[a + 2] }
}
/** come: { ricetta, testa: 'tu' | 'maestro', forma, capo: { n, lana, taglia, entra } }. A passi. Torna { pos, nor, occhi: [6 numeri], apre }. */
export function* cuciViso(F, { ricetta, testa, forma, capo }) {
  const { J, NV, N, pezzi, ci, primo, spost } = F, folte = ricetta.ciglia ?? 1, [w, z] = pesiDi(ricetta, J.nomi), pz = pesiZone(ricetta, J.nomi), suOcchi = w.map((x, j) => pz?.[j] ? pz[j][0] : x), P = new Float32Array(N * 3), L = new Float32Array(NV), base = F.base[testa]; P.set(base)
  for (let i = 0; i < NV; i++) L[i] = Math.max(-1, Math.min(1, base[i * 3] / .012))
  const T = pz && combacia(pz, F.medie); if (T) for (let i = 0; i < NV; i++) for (let e = 0; e < 5; e++) { const o = F.Z[i * 6 + e]; if (o) { P[i * 3] += o * T[e * 3] * L[i]; P[i * 3 + 1] += o * T[e * 3 + 1]; P[i * 3 + 2] += o * T[e * 3 + 2] } }
  if (pz) for (let j = 0; j < w.length; j++) if (pz[j]) { w[j] = 0; const { a, k } = spost[j], q = pz[j], Z = F.Z; for (let i = 0; i < NV; i++) { const e = i * 6, m = (Z[e] * q[0] + Z[e + 1] * q[1] + Z[e + 2] * q[2] + Z[e + 3] * q[3] + Z[e + 4] * q[4] + Z[e + 5] * q[5]) * k; if (m) { P[i * 3] += a[i * 3] * m; P[i * 3 + 1] += a[i * 3 + 1] * m; P[i * 3 + 2] += a[i * 3 + 2] * m } } yield }
  for (let j = 0; j < w.length; j++) { if (!w[j] && !z[j]) continue; const { a, k } = spost[j], u = w[j] * k, d = z[j] * k; if (d) for (let i = 0; i < NV; i++) { const q = u + d * L[i]; P[i * 3] += a[i * 3] * q; P[i * 3 + 1] += a[i * 3 + 1] * q; P[i * 3 + 2] += a[i * 3 + 2] * q } else for (let i = 0; i < NV * 3; i++) P[i] += a[i] * u; if (j % 6 === 5) yield }
  chiudi(P, base, primo, F.labbra, pezzi[0].v); if (forma.bambino) spiana(F, P)
  const f = { ...forma, tratti: { fatto: true, ricetta } }, p = [0, 0, 0], occhi = new Float32Array(6); let apre = J.apre.base; const coperta = !['fascia', 'norvegese'].includes(capo.lana)
  const passa = () => { p[1] += 1.6; sulCorpo(p, capo.taglia || capo.n); if (capo.lana) { orecchieSotto(p, capo.lana, pressioneLana); if (coperta && p[1] > 1.72) { const t = Math.min(1, (p[1] - 1.72) / .022), k = 1 - .07 * t * t * (3 - 2 * t); p[0] *= k; p[1] = 1.70 + (p[1] - 1.70) * k; p[2] = .012 + (p[2] - .012) * k } } deforma(p, f); if (capo.entra) { nellaMaglia(p); const s = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, k = 1 - .07 * s(1.538, 1.514, p[1]) * s(.020, -.005, p[2]); p[0] *= k; p[2] = .03 + (p[2] - .03) * k } /* alla nuca la pelle finisce prima, fuori dalla maglia: lì l'orlo rientra */ } // sotto il cappello il cranio rientra: non deve bucare la lana
  for (let i = 0; i < NV; i++) { p[0] = P[i * 3]; p[1] = P[i * 3 + 1]; p[2] = P[i * 3 + 2]; passa(); P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2]; if (i % 1500 === 1499) yield }
  for (let j = 0; j < w.length; j++) apre += suOcchi[j] * J.apre.spost[j]
  // il centro del bulbo: la media dei suoi punti, che sono una sfera quasi intera
  for (const q of pezzi) if (q.che === 'occhio') { const l = q.lato * 3, k = J.occhio, s = q.lato ? -1 : 1; p[0] = k.base[0] * s; p[1] = k.base[1]; p[2] = k.base[2]; const e = p[1] > 1 ? 1.6 : 0; p[1] -= e; for (let j = 0; j < w.length; j++) { const u = suOcchi[j] + z[j] * s; p[0] += k.spost[j][0] * s * u; p[1] += k.spost[j][1] * u; p[2] += k.spost[j][2] * u } if (T) { p[0] += T[0] * s; p[1] += T[1]; p[2] += T[2] } passa(); occhi.set(p, l) }
  const V = new Float32Array(N * 3), nor = new Int8Array(N * 4)
  for (const q of pezzi) { const I = q.idx[0]; for (let t = 0; t < I.length; t += 3) { const a = (I[t] + q.da) * 3, b = (I[t + 1] + q.da) * 3, c = (I[t + 2] + q.da) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, h = ux * vy - uy * vx; for (const o of [a, b, c]) { const e = primo[o / 3] * 3; V[e] += x; V[e + 1] += y; V[e + 2] += h } if (t % 9000 === 8997) yield } }
  const segna = (i, x, y, h) => { const l = 127 / (Math.hypot(x, y, h) || 1); nor[i * 4] = x * l; nor[i * 4 + 1] = y * l; nor[i * 4 + 2] = h * l }
  for (const q of pezzi) for (let i = q.da; i < q.da + q.v; i++) if (q.che === 'occhio') { const o = q.lato * 3; segna(i, P[i * 3] - occhi[o], P[i * 3 + 1] - occhi[o + 1], P[i * 3 + 2] - occhi[o + 2]) } else { const e = primo[i] * 3; segna(i, V[e], V[e + 1], V[e + 2]) }
  yield
  // le ciglia: nastri sottili attaccati al bordo della palpebra
  for (let i = 0; i < ci.n; i++) { const r = ci.da[i] * 3; for (let k = 0; k < ci.q; k++) { const o = (i * ci.q + k) * 3, a = (i * ci.q + Math.max(0, k - 1)) * 3, b = (i * ci.q + Math.min(ci.q - 1, k + 1)) * 3, S = ci.scarto; let tx = S[b] - S[a], ty = S[b + 1] - S[a + 1]; const l = Math.hypot(tx, ty) || 1, m = ci.larg[i] * .67 * (1 - .85 * k / (ci.q - 1)); tx = tx / l * m; ty = ty / l * m
    for (const s of [0, 1]) { const v = NV + (i * ci.q + k) * 2 + s, d = s ? 1 : -1; P[v * 3] = P[r] + (S[o] - ty * d) * folte; P[v * 3 + 1] = P[r + 1] + (S[o + 1] + tx * d) * folte; P[v * 3 + 2] = P[r + 2] + S[o + 2] * folte; nor[v * 4 + 1] = 60; nor[v * 4 + 2] = 110 } } }
  return { pos: P, nor, occhi, apre }
}
/** La foto della pelle è presa di fronte: la pelle dietro l'orecchio cadeva sullo stesso pezzo di foto, e coi capelli corti lì si vedeva dipinto un secondo orecchio.
 *  Si parte da dietro e si cammina sulla pelle fino all'orlo dell'orecchio; quei punti si specchiano sulla pelle liscia lì accanto. P: la testa media (y da terra meno 1,6), I: i triangoli, uv: 0…65535, cambiata sul posto. Torna i punti trovati. */
export function dietroOrecchio(P, I, uv, n = P.length / 3) {
  const id = new Int32Array(n), posto = new Map(), N = new Float32Array(n * 3), vicini = new Map(), ORLO = .205 * 65535
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((c) => Math.round(P[i * 3 + c] * 1e5)).join(); if (!posto.has(k)) posto.set(k, i); id[i] = posto.get(k) } // dove la foto è tagliata lo stesso punto c'è due volte
  const lega = (a, b) => (vicini.get(a) ?? vicini.set(a, []).get(a)).push(b)
  for (let t = 0; t < I.length; t += 3) { const v = [id[I[t]], id[I[t + 1]], id[I[t + 2]]], d = (a, c) => P[v[a] * 3 + c] - P[v[0] * 3 + c], u = [d(1, 0), d(1, 1), d(1, 2)], w = [d(2, 0), d(2, 1), d(2, 2)], m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    for (let k = 0; k < 3; k++) { for (let c = 0; c < 3; c++) N[v[k] * 3 + c] += m[c]; lega(v[k], v[(k + 1) % 3]); lega(v[k], v[(k + 2) % 3]) } }
  const li = (i) => Math.abs(P[i * 3]) > .055 && P[i * 3 + 1] > -.01 && P[i * 3 + 1] < .12 && P[i * 3 + 2] > -.04 && P[i * 3 + 2] < .024, indietro = (i) => P[i * 3 + 2] < .004 || N[i * 3 + 2] < .32 * Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2])
  const visti = new Set([...posto.values()].filter((i) => li(i) && P[i * 3 + 2] < -.018)), fila = [...visti]
  while (fila.length) for (const j of vicini.get(fila.pop()) ?? []) if (!visti.has(j) && li(j) && indietro(j)) { visti.add(j); fila.push(j) }
  const trovati = []; for (let i = 0; i < n; i++) if (visti.has(id[i]) && uv[i * 2 + 1] < .45 * 65535) { trovati.push(i); const u = uv[i * 2], s = u < 32768; if (s ? u > ORLO : u < 65535 - ORLO) uv[i * 2] = s ? 2 * ORLO - u : 2 * (65535 - ORLO) - u }
  return trovati
}
