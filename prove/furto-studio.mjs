// Il furto disegnato in Node, senza browser: auto con le portiere vere, chi guida tirato giù, a terra, in piedi, e i passeggeri che scendono.
// node prove/furto-studio.mjs [cartella] [strattone|aggrappa|…] [istanti] [auto] [passeggeri 0|1]   → una riga di lato e una da dietro, più quanto i corpi si attraversano
import { mkdirSync } from 'node:fs'
import * as THREE from 'three'
import { cuci, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { aBordo, SEGGIOLINO } from '../src/occupanti-auto.js'
import { cose } from '../src/abitacolo.js'
import { misure } from '../src/furto-auto.js'
import { vesti as siede } from '../src/guida-auto.js'
import { Persone } from '../src/persone.js'
import * as Urto from '../src/scontro-festa.js'
import { modelli, mondo, ruba, semeDi } from './mondo-auto.mjs'
import { png, quadro } from './disegna-nodo.mjs'
const [cartella = 'prove/uscite/furto', come = 'strattone', quando = '2,3,3.6,4.2,5,6.5,9,12', kk = '0', pax = '0'] = process.argv.slice(2), I = quando.split(',').map(Number), k = +kk, dt = 1 / 60, w = 320, h = 300
let seme = semeDi(come, k) ?? 5001; if (+pax) { const M = misure(modelli[k], modelli[k].dentro), c = cose(0.6 * 977 + k, modelli[k].dentro, { ferma: false, accanto: true }); if (c & SEGGIOLINO) throw Error('Su quest’auto viaggia un bambino'); for (let n = 5000; n < 60000; n++) { const B = aBordo({ seme: n, chi: [0, 4], cose: c, s: 0.6, dietro: !!M.dietro }); if (B.guida.come === come && B.altri.length > (M.dietro ? 1 : 0) && B.altri.every((a) => a.fa !== 'resta' && a.posto !== 'ds')) { seme = n; break } } }
const W = mondo({ k, seme, chi: [0, +pax ? 4 : -1] }), terra = { nelMondo() {}, schizzi: { butta() {} } }, giu = []
W.P.butta = (rif, { vx, vy, vz, come: c }) => { for (const g of W.P.gruppi) for (const p of g.gente) if (p.rif === rif) { const U = Urto.conti(p, vx, vz); if (U && !U.giu) { console.log('traballa soltanto'); return } p.dist = 99; p.fis = { vx, vz, vy: U ? Math.min(1.9, U.vy) : vy, alto: U ? Urto.ALTO[U.zona] * p.corpo.k : null, t: 0, dura: U ? Urto.resta(p, U) : 7, come: c, U }; rif.stato = 'giu'; p.corpo.fermi = true; giu.push(p); console.log('a terra per', p.fis.dura.toFixed(1), 's') } }
if (!ruba(W, dt)) throw Error('Niente comando'); for (const g of W.P.gruppi) for (const p of g.gente) { const era = p.d.recita; p.d.recita = (q, dt) => { if (!q.fis) era(q, dt) } } // come Gruppo.passo: chi è a terra non recita
const io = vesti('sciatore', 9), Pio = new Posa(io.forma, io.scala), quale = W.G.q
mkdirSync(cartella, { recursive: true }); const F = new Uint8Array(w * I.length * h * 2 * 3), M4 = new THREE.Matrix4(), v = new THREE.Vector3(), veste = new Map(), S = new Float32Array(0); void S
const corpo = (P, spec, mw, c) => { let g = veste.get(P); if (!g) veste.set(P, (g = cuci([{ ...spec, riga: 0 }], 0))); P.avanti?.(); P.scrivi(0); const a = g.attributes, n = a.position.count, V = new Float32Array(n * 3), e = mw.elements; for (let i = 0; i < n; i++) { const x = a.position.getX(i), y = a.position.getY(i), z = a.position.getZ(i); let X = 0, Y = 0, Z = 0; for (let q = 0; q < 4; q++) { const p = a.pesi4.getComponent(i, q); if (!p) continue; const o = 12 * a.ossa4.getComponent(i, q); X += p * (D[o] * x + D[o + 1] * y + D[o + 2] * z + D[o + 3]); Y += p * (D[o + 4] * x + D[o + 5] * y + D[o + 6] * z + D[o + 7]); Z += p * (D[o + 8] * x + D[o + 9] * y + D[o + 10] * z + D[o + 11]) } V[i * 3] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; V[i * 3 + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; V[i * 3 + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14] } return { V, I: g.index.array, da: 0, quanti: g.index.count, c } }
const TINTE = [[0.75, 0.25, 0.1], [0.1, 0.35, 0.65], [0.6, 0.5, 0.1], [0.35, 0.15, 0.5]]; let minimo = 9, nq = 0, t = 0, fermo = 0, prima = new Map(), scatto = 0, vicino = [9, '', 0]
for (let i = 0; nq < I.length && i < 3000; i++, t += dt) {
  W.passo(dt); for (const p of giu) if (p.fis) Persone.prototype.terra.call(terra, p, dt); const g = W.auto.gruppi[0], Q = quale
  const fuori = g.gruppo.gente.filter((p, j) => g.chi[j].stato === 'fuori'); for (const a of fuori) for (const b of fuori) if (a !== b) minimo = Math.min(minimo, Math.hypot(a.corpo.x - b.corpo.x, a.corpo.z - b.corpo.z))
  g.gruppo.gente.forEach((p) => { p.corpo.posa.punto(v, 'Pelvis'); v.applyMatrix4(g.palco.matrixWorld); const q = prima.get(p); if (q && W.G.fase === 'furto') scatto = Math.max(scatto, q.distanceTo(v) / dt); prima.set(p, v.clone()) }); if (W.G.fase === 'guida') fermo += dt
  { const im = M4.copy(Q.vera.g.matrixWorld).invert(), mezzo = modelli[k].lungo / 2; for (const p of giu) if (p.fis) for (const o of ['L_Foot', 'R_Foot', 'L_Calf', 'R_Calf', 'L_Hand', 'R_Hand', 'L_Forearm', 'R_Forearm', 'Pelvis', 'Head']) { p.corpo.posa.punto(v, o); v.applyMatrix4(W.auto.gruppi[0].palco.matrixWorld).applyMatrix4(im); if (Math.abs(v.z) < mezzo) { const d = Math.abs(v.x) - Q.M.X; if (d < vicino[0]) vicino = [d, o, t] } } }
  if (t < I[nq]) continue
  const L = []; Q.vera.g.updateMatrixWorld(true); Q.vera.g.traverse((o) => { if (!o.isMesh || !o.geometry.index) return; for (let q = o; q; q = q.parent) if (!q.visible) return; const p = o.geometry.attributes.position; if (!p || p.count < 40 || o === Q.vera.ombra) return; const V = new Float32Array(p.count * 3), m = o.matrixWorld; for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(m); V.set([v.x, v.y, v.z], j * 3) } if (o.userData.guscio && o.geometry.drawRange.start) return; L.push({ V, I: o.geometry.index.array, da: o.geometry.drawRange.start, quanti: Math.min(o.geometry.drawRange.count, o.geometry.index.count), c: o.userData.guscio ? [0.62, 0.65, 0.7] : [0.16, 0.16, 0.18] }) })
  g.gruppo.gente.forEach((p, j) => L.push({ ...corpo(p.corpo.posa, vesti(p.d.tipo, p.d.seme), g.palco.matrixWorld, TINTE[j % 4]), chi: j })); const q = W.G.q; if (q?.s) { siede(Pio, W.auto.corpo(q)); L.push(corpo(Pio, io, q.vera.g.matrixWorld, [0.1, 0.6, 0.25])) }
  const m = Q.vera.g.matrixWorld, lato = +pax ? -1 : 1
  for (const [r, da, a] of [[0, [lato * 4.6, 1.9, -2.2], [lato * 0.9, 0.55, -0.4]], [1, [lato * 2.6, 2.0, -5.2], [lato * 1.1, 0.5, -0.5]]]) { const X = quadro(L, { da: new THREE.Vector3(...da).applyMatrix4(m), a: new THREE.Vector3(...a).applyMatrix4(m), w, h, fov: 42 }); for (let y = 0; y < h; y++) F.set(X.subarray(y * w * 3, (y + 1) * w * 3), ((r * h + y) * w * I.length + nq * w) * 3) }
  if (t < 0.2) { const P = L.find((x) => x.chi === 0), im = Q.vera.g.matrixWorld.clone().invert(), f = {}; for (let j = 0; j < P.V.length / 3; j++) { v.set(P.V[j * 3], P.V[j * 3 + 1], P.V[j * 3 + 2]).applyMatrix4(im); const y = v.y < Q.M.piano + 0.16 ? 'piede' : v.y < Q.M.piano + 0.48 ? 'ginocchio' : 'sopra'; f[y] = Math.max(f[y] ?? -9, v.x - Q.M.X) } console.log(modelli[k].nome, 'posto ' + (Q.M.X - Q.M.siede.o).toFixed(2), 'chi guida, oltre il filo della portiera (cm):', Object.entries(f).map(([a, b]) => a + ' ' + (b * 100).toFixed(0)).join('  ')) }
  console.log(t.toFixed(1), 's', W.G.fase || 'a piedi', g.chi.map((o, j) => `${o.posto}:${o.stato}/${g.gruppo.gente[j].rif.stato}/${o.capo ? o.dopo : o.fa}`).join('  ')); nq++
}
png(`${cartella}/${come}-${modelli[k].nome}${+pax ? '-pax' : ''}.png`, F, w * I.length, h * 2); console.log(`a terra, la parte più vicina alla fiancata: ${vicino[1]} a ${(vicino[0] * 100).toFixed(0)} cm (${vicino[2].toFixed(1)} s)`); console.log(`fra due persone fuori mai meno di ${minimo.toFixed(2)} m · bacino al massimo ${scatto.toFixed(1)} m/s`); process.exit(0)
