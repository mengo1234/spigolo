// La piantata del bastoncino di chi scia in pista, disegnata in Node: node prove/foto-bastoncini.mjs <file.png> [livello] [persona]. Corpo a segmenti sulle ossa vere, sci e aste nelle loro posizioni vere.
import { Vector3, Quaternion } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { arcoPista } from './arco-pista.mjs'
import { tecnica } from '../src/tecnica.js'
import { INDICE as I } from '../src/persone-corpo.js'
import { png, quadro, rgb } from './disegna-nodo.mjs'
const [file, liv = 1, chi = 4] = process.argv.slice(2), L = +liv, { o, n, vai } = sciatore(+chi, L), m = n.maglie[0].morphTargetInfluences, M = { destra: 0, sinistra: 1, puntaS: 11, puntaD: 12, plow: 13, condD: 14, condS: 15, alto: 16, busD: 17, busS: 18 }
const w = 400, h = 380, N = 7, F = new Uint8Array(w * N * h * 3), OSSA = [['Pelvis', 'Neck', .14, '#c0392b'], ['Neck', 'Head', .1, '#d9a583'], ...['L', 'R'].flatMap((l) => [[l + '_UpperArm', l + '_Forearm', .055, '#c0392b'], [l + '_Forearm', l + '_Hand', .045, '#c0392b'], [l + '_Thigh', l + '_Calf', .08, '#22344a'], [l + '_Calf', l + '_Foot', .06, '#22344a'], [l + '_UpperArm', 'Neck', .07, '#c0392b'], [l + '_Thigh', 'Pelvis', .1, '#22344a']])]
function tubo(a, b, r, colore) { const d = b.clone().sub(a), l = d.length(), q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()), V = [], T = [], A = 10, G = [[-.9, .35], [-.5, .85], [0, 1], [1, 1], [1.5, .85], [1.9, .35]]; for (const [y, k] of G) for (let j = 0; j < A; j++) { const f = j / A * 2 * Math.PI, Y = y < 0 ? y * r : y > 1 ? l + (y - 1) * r : y * l; V.push(...new Vector3(Math.cos(f) * r * k, Y, Math.sin(f) * r * k).applyQuaternion(q).add(a)) } for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < A; j++) { const x = i * A + j, y = i * A + (j + 1) % A; T.push(x, y, x + A, y, y + A, x + A) } return { V: Float32Array.from(V), I: T, da: 0, quanti: Infinity, c: rgb(colore) } }
let f0 = null, z0, k = 0; const dt = 1 / 60
for (let f = -60; f < 600 && k < N; f++) {
  const a = arcoPista(L, Math.max(0, f / 60)), [c, punta, plow, , altro] = a.mosse; Object.assign(n, a.n); m.fill(0); const p = tecnica(n).pianta
  m[0] = Math.max(0, c); m[1] = Math.max(0, -c); m[11] = Math.max(0, -punta) * p; m[12] = Math.max(0, punta) * p; m[13] = plow; for (const q in altro) if (q in M) m[M[q]] = altro[q]
  vai(dt); if (f < 60) continue
  if (f0 === null && Math.max(m[11], m[12]) > .2) { f0 = f; z0 = n.g.position.z }
  if (f0 === null || f < f0 + k * 7) continue
  const g = n.g.position, P = (b) => o.P.punto(new Vector3(), I[b]).add(g), Q = OSSA.map(([a, b, r, c]) => tubo(P(a), P(b), r * o.k, c)), D = new Vector3(), S = new Vector3(), lato = m[12] > m[11] ? -1 : 1; globalThis.lat ??= lato
  for (const j of [0, 1]) { const A = o.aste.m[j]; S.setFromMatrixPosition(A).add(g); D.set(0, -1, 0).transformDirection(A); Q.push(tubo(S.clone().addScaledVector(D, -.1), S.clone().addScaledVector(D, 1.113 * o.k), .012, '#e8b820')); const Z = o.sci.m[j]; S.setFromMatrixPosition(Z).add(g); D.set(0, 0, 1).transformDirection(Z); Q.push(tubo(S.clone().addScaledVector(D, -.8), S.clone().addScaledVector(D, .8), .028, '#2d6cdf')) }
  const t = new Vector3(g.x, .75, g.z + .1), q = quadro(Q, { da: t.clone().add(new Vector3(globalThis.lat * 3.3, .35, .9)), a: t, w, h, fov: 34 }); for (let y = 0; y < h; y++) F.set(q.subarray(y * w * 3, (y + 1) * w * 3), (y * w * N + k * w) * 3); k++
}
png(file, F, w * N, h); console.log(file, k)
