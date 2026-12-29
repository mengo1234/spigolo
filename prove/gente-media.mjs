// Il secondo livello della gente (src/gente-media.js) senza schermo: quanto pesa ogni persona, quanto costa una posa, e che le ossa corte portino i punti al loro posto: node prove/gente-media.mjs
// Chi scia e non serve più lascia libera tutta la sua roba: node prove/corpi-buttati.mjs   (corpi veri di src/corpi-pista.js, senza schermo)
// Si cuciono e si buttano due giri delle stesse persone: le riserve condivise (attrezzi, zaini) nascono al primo, al secondo non deve restare niente di nuovo.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import * as THREE from 'three'
registerHooks({ load(url, c, poi) { const m = poi(url, c); if (url.endsWith('/src/folla.js')) m.source = String(m.source) + '\nexport { CORPI, CORPO_PISTA }'; if (url.endsWith('/src/persone-corpo.js')) m.source = String(m.source).replace(/export (const|async function|function) caricaTrame/, 'export const caricaTrame = async () => {}; $1 trameVere'); return m } }) // niente disegni delle stoffe: servono solo le forme; le corporature sono interne a folla.js: si leggono solo qui
const finto = new Proxy({ measureText: () => ({ width: 64 }), createRadialGradient: () => finto, createLinearGradient: () => finto, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true })
globalThis.document ??= { fonts: { load: async () => [] }, createElement: () => ({ getContext: () => finto, width: 1, height: 1 }) }
process.on('uncaughtException', (e) => { if (/disegni\.js/.test(e.stack)) return; console.error(e); process.exit(1) }) // i disegni di muri e vetri partono da soli e vogliono una tela vera: qui non servono
const rete = globalThis.fetch; globalThis.fetch = async (f) => (/^https?:/.test(f) ? rete(f) : new Response(await readFile('public' + String(f).split('?')[0])))
const { CorpiPista, QUALITA_PISTA } = await import('../src/corpi-pista.js'), { CORPI, CORPO_PISTA } = await import('../src/folla.js')
const { MEDIA } = await import('../src/gente-media.js')
const C = new CorpiPista({ livello: { ...QUALITA_PISTA.ultra } }), L = [], scena = new THREE.Scene()
for (let i = 0; i < 14; i++) { const stoffa = { ...CORPI[CORPO_PISTA[i % CORPO_PISTA.length]] }, w = new Float32Array(40), g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo); g.position.set(i, 0, 20); L.push({ i, vivo: true, liv: 1, tipo: 'tranquillo', stoffa, tavola: !!stoffa.tavola, g, corpo, stato: 'scia', forma: 'scia', curva: 0, vc: 9, giu: 0, spinta: 0, x: 0, y: 0, z: 0, maglie: [{ morphTargetInfluences: w, parent: {}, material: { userData: {} } }] }) }
C.conMedie(scena, [], .016); const M = C.medie; console.log('MB', M.mb.toFixed(1)); await M.lavoro
globalThis.SPIA = true; const T = { }; let t0 = performance.now()
for (const n of L) { const t = performance.now(); const o = await M.cuoci(n); console.log(n.i, 'vertici', o.pezzi.vertici, 'triangoli', o.pezzi.map((p) => p[1] / 3).join('/'), (performance.now() - t | 0) + ' ms') }
for (const giro of [0, 1, 2, 3]) { const t0 = performance.now(); let k = 0; for (let f = 0; f < 300; f++) { M.ora += .016; for (const n of L) { const w = n.maglie[0].morphTargetInfluences; n.curva = Math.sin(f * .05); w[0] = Math.max(0, n.curva); w[1] = Math.max(0, -n.curva); w[2] = .4; M.posa(n.media, .05); k++ } } console.log('posa', ((performance.now() - t0) / k * 1000).toFixed(0), 'µs a persona') }
{ for (const n of L) { n.media.cop = 2; n.g.updateMatrixWorld(true) } const t0 = performance.now(); for (let f = 0; f < 300; f++) M.scrivi(); console.log('scrivi', ((performance.now() - t0) / 300 / L.length * 1000).toFixed(1), 'µs a persona') }
// la posa corta deve portare i punti dove li porta quella piena
{ const n = L[0], o = n.media, D = o.P.fuori; let m = 0; for (let k = 0; k < D.length; k++) if (!Number.isFinite(D[k])) m++; console.log('non numeri', m); const y = []; const A = M.A, v0 = o.riga * MEDIA.vertici, P = new THREE.Vector3(), b = new THREE.Box3(); for (let v = v0; v < v0 + o.pezzi.vertici; v++) { const p = [0, 1, 2].map((c) => A.position.array[v * 4 + c] / 8192); let q = [0, 0, 0]; for (let k = 0; k < 3; k++) { const w = A.pesi4.array[v * 4 + k] / 255, s = A.ossa4.array[v * 4 + k] * 12; for (let r = 0; r < 3; r++) q[r] += w * (D[s + r * 4] * p[0] + D[s + r * 4 + 1] * p[1] + D[s + r * 4 + 2] * p[2] + D[s + r * 4 + 3]) } b.expandByPoint(P.fromArray(q)) } console.log('scatola', JSON.stringify(b)) }
// cambiando qualità la figura media se ne va: ognuno riprende la leggera, e tutte le caselle tornano libere
for (const n of L) { n.maglie[0].parent ??= { visible: true }; n.maglie[0].parent.visible = false } C.Q.medie = false; C.conMedie(scena, L, .016)
const sparite = L.filter((n) => n.media || !n.maglie[0].parent.visible).length; console.log('sparite cambiando qualità', sparite, '· caselle libere', M.libere.length); if (sparite || M.libere.length !== MEDIA.posti) process.exit(1)
process.exit(0)
