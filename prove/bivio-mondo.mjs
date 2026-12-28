// La montagna vera senza schermo, per le prove del bivio: rilievo, piste, spianate, torrenti, alberi del laser e percorsi segreti
// sono quelli del gioco, costruiti con le stesse classi. Non c'è disegno: massi e cose sfuse restano fuori (li toglie `spazi()` in partita).
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as THREE from 'three'
const tela = () => ({ width: 0, height: 0, style: {}, getContext: () => new Proxy({}, { get: (o, k) => o[k] ?? (k === 'measureText' ? () => ({ width: 100 }) : k === 'getImageData' ? (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : k === 'createImageData' ? (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : /Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) }) })
globalThis.document ??= { createElement: tela, createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }), fonts: { load: () => new Promise(() => {}) } }
const { Aperto, Piste } = await import('../src/aperto.js'), { Paesaggio } = await import('../src/paesaggio.js'), { posaRifugi, tracciati } = await import('../src/paese.js'), { Bosco } = await import('../src/alberi.js')
const { atletiPronti } = await import('../src/atleta.js'); await atletiPronti.catch((e) => { if (!e.message.includes('BASE_URL')) throw e })
export { tracciati }

const file = (n) => readFileSync(new URL('../public/racines/' + n, import.meta.url)), apri = (n) => { const b = file(n); return b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b }
export function montagna() {
  const M = JSON.parse(file('mappa.json')), J = JSON.parse(file('paesaggio.json')), d = apri('rilievo.dat'), b = apri('paesaggio.dat'), q = new Float32Array(M.w * M.h)
  for (let j = 0; j < M.h; j++) for (let i = 0, s = 0; i < M.w; i++) { const k = j * M.w + i; s = (s + d.readUInt16LE(k * 2)) & 65535; q[k] = s / 10 + 500 - M.h0 }
  const L = J.lontano.w, n = J.fine.w * J.fine.h, A = new Uint16Array(L * L)
  for (let j = 0; j < L; j++) for (let i = 0, s = 0; i < L; i++) { const k = j * L + i; s = (s + b.readUInt16LE((n + k) * 2)) & 65535; A[k] = s + (j ? A[k - L] : 0) }
  const ap = Object.assign(Object.create(Aperto.prototype), { M, q, selva: new Uint8Array(apri('bosco.dat')), rilevate: new Uint8Array(apri('alberi.dat')), piste: new Piste(M.piste), _p: {}, mossa: { quanto: () => 0 }, min: [M.x0, M.z0], max: [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo], case: [], scena: new THREE.Scene() })
  const P = ap.paesaggio = Object.assign(Object.create(Paesaggio.prototype), { ap, LW: L, L0: J.lontano.x0, LP: J.lontano.passo, lon: Float32Array.from(A, (h) => h + 500 - M.h0), x0: M.x0, z0: M.z0, w: J.fine.w, h: J.fine.h, p: J.fine.passo, res: new Int8Array(b.buffer, b.byteOffset, n), roc: new Uint8Array(b.buffer, b.byteOffset + n, n) })
  ap.impianti = M.impianti.map((d) => { const ux = d.monte[0] - d.valle[0], uz = d.monte[1] - d.valle[1], L = Math.hypot(ux, uz); return { ...d, L, ux: ux / L, uz: uz / L } })
  ap.piazzaAnnessi(); posaRifugi(M.rifugi); P.liscia(P.lon, L); for (const _ of P.ricuci()) void _
  ap.spiana(); P.sponde?.(); P.scava()
  P.U = { uRumore: { value: { image: {} } } }; P.urto = () => null; ap.torrenti = J.torrenti
  for (const i of ap.impianti) i.piloni ??= []
  return ap
}
/** Gli alberi, seminati dopo che i percorsi hanno sgombrato la neve: come nel gioco. */
export function pianta(ap) {
  const B = ap.boschi = Object.assign(Object.create(Bosco.prototype), { M: ap, foreste: new Map(), piante: new Map(), carico: { spezzato: () => false } }); ap.foreste = B.foreste
  const tutti = (x, z) => B.foresta(Math.floor((x - ap.min[0]) / 160), Math.floor((z - ap.min[1]) / 160))
  const urto = ap.urto; ap.urto = (x, z) => { tutti(x, z); return urto(x, z) }
  return { vicini(x, z, r) { const out = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const f = tutti(x + i * r, z + j * r) ?? []; for (let k = 0; k < f.length; k += 5) if (Math.hypot(f[k] - x, f[k + 2] - z) < r && !out.some((o) => o[0] === f[k] && o[2] === f[k + 2])) out.push([f[k], f[k + 1], f[k + 2], f[k + 3]]) } return out } }
}
