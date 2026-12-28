// Misura le cadute del protagonista senza browser: stesse condizioni a 30, 60 e 120 Hz, terreno, scatti e appoggi.
// node prove/misura-cadute.mjs [cartella dei sorgenti] [modo]. La stessa prova gira sulla versione di prima.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { Vector3 } from 'three'
import { sopraNeve } from '../src/contatto-arto.js'

const V = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), D = (a, b) => a.map((x, i) => x - b[i])
const L = (a) => Math.hypot(...a), U = (a) => { const l = L(a) || 1; return a.map((x) => x / l) }
const S = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Il gomito o il ginocchio fra due estremi, piegato verso il polo: le stesse misure di sciatore.js. */
function snodo(a, b, l1, l2, polo, minimo) {
  const d = D(b, a), l = Math.min(L(d), l1 + l2 - 1e-4), u = U(d), q = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - q * q))
  const n = new Vector3(...U(D(polo, u.map((x) => x * S(polo, u))))); sopraNeve(new Vector3(...u), n, a[1] + u[1] * q, h, minimo)
  return V(V(a, u, q), n.toArray(), h)
}
/** I punti del corpo nel riferimento dello sciatore: [nome, punto, spessore]. */
export function corpo(C) {
  const su = U(C.su), xc = U(X(C.fr, su)), fr = X(su, xc), petto = V(C.a, su, .47)
  const P = { bacino: [C.a, .11], petto: [petto, .11], testa: [V(V(petto, su, .30), fr, .05), .11] }
  for (const i of [0, 1]) {
    const l = i ? 'D' : 'S', sp = V(V(petto, xc, i ? .172 : -.172), su, -.012), d = D(C.m[i], sp), lm = L(d)
    const m = lm > .53 ? V(sp, d, .53 / lm) : lm < .27 ? V(sp, U(d), .27) : [...C.m[i]]; m[1] = Math.max(m[1], .07)
    P['mano' + l] = [m, .04]; P['gomito' + l] = [snodo(sp, m, .285, .25, C.g[i], .075), .045]; P['spalla' + l] = [sp, .07]
    const an = V(V(C.a, xc, i ? .095 : -.095), [0, -.02, 0]); P['piede' + l] = [[...C.p[i]], .05]; P['ginocchio' + l] = [snodo(an, C.p[i], .43, .43, C.gi[i], .085), .055]
  }
  return P
}
export async function carica(cartella = 'src') { return import(pathToFileURL(resolve(cartella, 'caduta.js'))) }

/** Una caduta intera nel mondo, con un seme fisso. */
export function cade(M, { modo, causa = 'avanti', v = 12, g = .3, hz = 60, seme = 1, fresca = .2, lato = 1, rotta = 0, traccia = false } = {}) {
  const vero = Math.random; let s = seme * 7919 % 2147483647; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
  try {
    const d = { cade: true, v, rotta, spigolo: 0, x: 0, z: 0, eventi: [], modo, fresca, gelo: 0, mondo: { altezza: (x, z) => z * g } }
    M.cadi(d, causa, lato); const c = d.caduta, dt = 1 / hz, R = { modo: c.modo, rialzo: c.rialzo, sotto: 0, scatto: 0, colpo: 0, slitta: 0, gira: 0, tracce: [] }, terra = {}
    let t = 0, prima = null, pv = null, yaw = null, vPrima = d.v
    while (d.caduta && t < 25) {
      M.aTerra(d, dt); t += dt; const r = d.caduta?.direzione ?? d.rotta; d.x += Math.sin(r) * d.v * dt; d.z -= Math.cos(r) * d.v * dt
      if (!d.caduta) { R.ripresa = Math.abs(d.v - vPrima); break }
      vPrima = d.v; const C = M.posaCaduta({}, c).caduto; if (!C) continue
      const P = corpo(C), co = Math.cos(d.rotta), si = Math.sin(d.rotta), W = {}, vel = {}
      for (const n in P) {
        const [p, raggio] = P[n]; W[n] = [d.x + p[0] * co - p[2] * si, p[1], d.z + p[0] * si + p[2] * co]
        const giu = raggio - p[1]; if (C.k > .98 && giu > R.sotto) { R.sotto = giu; R.dovSotto = n + ' ' + c.t.toFixed(2) }
        if (prima) {
          vel[n] = V(D(W[n], prima[n]).map((x) => x * hz), [Math.sin(r) * d.v, 0, -Math.cos(r) * d.v], -1); const q = L(vel[n]); if (c.t > .2 && q > R.scatto) { R.scatto = q; R.dove = n + ' ' + c.t.toFixed(2) }
          if (pv?.[n] && c.t > .2) { const a = L(D(vel[n], pv[n])); if (a > R.colpo) { R.colpo = a; R.dovColpo = n + ' ' + c.t.toFixed(2) } }
        }
      }
      // appoggi: da quando ci si tira su, mano e piede a terra devono restare dove premono
      if (c.t > 1.95 && c.t < 2.95) for (const n of ['manoS', 'manoD', 'piedeS', 'piedeD']) {
        if (P[n][0][1] < (n[0] === 'm' ? .1 : .15)) { const o = terra[n] ??= [W[n][0], W[n][2]], l = Math.hypot(W[n][0] - o[0], W[n][2] - o[1]); if (l > R.slitta) { R.slitta = l; R.dovSlitta = n + ' ' + c.t.toFixed(2) } } else delete terra[n]
      }
      const f = [0, 2].map((j) => (C.p[0][j] + C.p[1][j]) / 2 - C.a[j]), y = Math.hypot(...f) > .25 ? Math.atan2(f[0], f[1]) : null // le gambe che spazzano la neve a corpo fermo
      if (y != null && yaw != null && d.v < .5 && c.t < 1.95) R.gira += Math.abs(Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)))
      yaw = y; pv = prima ? vel : null; prima = W
      if (traccia) R.tracce.push({ t, ct: c.t, v: d.v, W, P })
      if (c.t < 2.92) R.finale = P
    }
    return Object.assign(R, { t, metri: Math.hypot(d.x, d.z), x: d.x, z: d.z, giri: (c.giriFatti ?? 0), ripresa: R.ripresa ?? 0 })
  } finally { Math.random = vero }
}
export const MODI = ['fianco', 'scivola', 'trottola', 'rotola', 'tuffo', 'faccia', 'capriola', 'seduta', 'volo', 'schiaffo', 'botta', 'rimbalzo', 'inciampo', 'anca', 'schienata', 'scorpione', 'spalla', 'stella', 'tronco']
const scarto = (A) => Math.max(...A) - Math.min(...A)
/** Il peggio di un modo su velocità, pendii, semi e lati. */
export function censisci(M, modo, velocita = [6, 12, 18], pendii = [.15, .45], semi = [1, 2, 3]) {
  const T = { modo, sotto: 0, scatto: 0, colpo: 0, slitta: 0, gira: 0, ripresa: 0, dDurata: 0, dMetri: 0, dGiri: 0, dPosa: 0, dMetriRel: 0 }
  for (const v of velocita) for (const g of pendii) for (const seme of semi) {
    const R = [30, 60, 120].map((hz) => cade(M, { modo, v, g, seme, hz, lato: seme % 2 ? 1 : -1, rotta: .5 * (seme - 2) })), q = R[1]
    for (const n of ['sotto', 'scatto', 'colpo', 'slitta', 'gira', 'ripresa']) if (q[n] > T[n]) { T[n] = q[n]; if (n === 'sotto') T.dovSotto = q.dovSotto; if (n === 'scatto') T.dovScatto = q.dove; if (n === 'colpo') T.dovColpo = q.dovColpo; if (n === 'slitta') T.dovSlitta = q.dovSlitta }
    T.dDurata = Math.max(T.dDurata, scarto(R.map((r) => r.t))); T.dMetri = Math.max(T.dMetri, scarto(R.map((r) => r.metri))); T.dGiri = Math.max(T.dGiri, scarto(R.map((r) => r.giri)))
    T.dMetriRel = Math.max(T.dMetriRel, scarto(R.map((r) => r.metri)) / Math.max(1, q.metri))
    for (const n in q.finale) T.dPosa = Math.max(T.dPosa, ...R.map((r) => L(D(r.finale[n][0], q.finale[n][0]))))
  }
  return T
}
const riga = (m, T) => ['', m, (T.sotto * 100).toFixed(1), T.dovSotto ?? '', T.scatto.toFixed(1), T.dovScatto, T.colpo.toFixed(1), T.dovColpo, (T.slitta * 100).toFixed(0), T.dovSlitta ?? '', (T.gira * 57.3).toFixed(0), T.ripresa.toFixed(1), T.dDurata.toFixed(3), T.dMetri.toFixed(2), (100 * T.dMetriRel).toFixed(1), T.dGiri.toFixed(2), (100 * T.dPosa).toFixed(1), ''].join(' | ').trim()
if (!isMainThread && workerData?.modi) {
  const M = await carica(workerData.cartella); parentPort.postMessage(workerData.modi.map((m) => [m, riga(m, censisci(M, m))]))
} else if (isMainThread && process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const cartella = process.argv[2] ?? 'src', N = process.argv[3] ? process.argv[3].split(',') : MODI, F = Math.min(5, N.length), T = new Map()
  await Promise.all(Array.from({ length: F }, (_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { cartella, modi: N.filter((_, i) => i % F === k) } }); w.on('message', (L) => { for (const [m, r] of L) T.set(m, r) }); w.on('error', no); w.on('exit', ok) })))
  console.log('| Modo | sotto neve cm | dove | punto più svelto m/s (rispetto al corpo che scivola) | dove | strappo m/s | dove | appoggio che slitta cm | dove | gambe che girano da fermo ° | scatto ripresa m/s | Δ durata s | Δ metri | Δ % | Δ giri | Δ posa cm |\n|' + '---|'.repeat(16)); for (const m of N) console.log(T.get(m))
}
