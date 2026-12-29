// Le copie ridotte del villaggio (src/krampus-maglie.js): quanto pesano, che nessun triangolo si perda dividendo a riquadri, e quanti se ne disegnano da dove si guarda.
// node prove/krampus-magre.mjs [pezzi…]; con `tutti` conta tutto il villaggio dallo spiazzo, dal salto e da dentro la lunga.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Cantiere, materiali } from '../src/edile.js'
import { tinte } from '../src/krampus-cose.js'
import { pezzi } from '../src/krampus-officina.js'
import { versoLocale, POSTI } from '../src/krampus-posti.js'
import { snellisci } from '../src/krampus-maglie.js'
import { montagna } from './montagna.mjs'
const { mondo: W } = montagna(), TUTTI = pezzi((x, z) => W.altezza(x, z)), T = tinte(materiali()), A = process.argv.slice(2), [k0, kn] = (process.env.PARTE ?? '0/1').split('/').map(Number), quali = A[0] === 'tutti' ? TUTTI.map((p) => p.id).filter((_, i) => i % kn === k0) : A.length ? A : ['capo', 'dente', 'fuoco', 'schiena', 'ganci1']
const DA_DOVE = { spiazzo: [212, 1309, false], schiena: [140, 1284, false], cerchio: [209, 1356, false], 'dentro la lunga': [199.5, 1333.3, 'lunga'] }, visti = Object.fromEntries(Object.keys(DA_DOVE).map((k) => [k, 0])), ombra = { v: 0 }
const STANZE = [...POSTI.capanne, ...POSTI.altre.filter((c) => c.dentro)]
let male = 0, S = [0, 0, 0, 0, 0], peggio = 0, maglie = 0
for (const id of quali) {
  const conto = [0, 0, 0, 0, 0], C = new Cantiere(), p = TUTTI.find((q) => q.id === id), R = new THREE.Group(); p.fa(C, T); let prima = 0
  for (const m of C.maglie.values()) { const n = m.n / 13; if (!n) continue; const P = new Float32Array(n * 3); for (let v = 0; v < n; v++) { P[v * 3] = m.v[v * 13]; P[v * 3 + 1] = m.v[v * 13 + 1]; P[v * 3 + 2] = m.v[v * 13 + 2] } let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g = mergeVertices(g, 1e-5); const o = new THREE.Mesh(g); o.castShadow = m.g !== 1; o.userData = { gruppo: m.g }; R.add(o); prima += g.index.count / 3 }
  const G = snellisci(R, { piazza: 2.4, sentieri: 2.4, varco: 1.8, imbocco: 1.8 }[id], STANZE.find((c) => c.id === id)); let q, t = performance.now(); for (;;) { q = G.next(); peggio = Math.max(peggio, performance.now() - t); t = performance.now(); if (q.done) break } const M = q.value; maglie += M.pezzi.length
  let dopo = 0; for (const s of M.pezzi) { dopo += s.V[0][1] / 3; if (!s.minuzia) { s.V.forEach((v, i) => { conto[i] += v[1] / 3 }); if (!s.dentro) ombra.v += s.V[3][1] / 3 } for (const v of s.V) if (v[0] + v[1] > s.h.index.count) male++ } if (dopo !== prima) { male++; console.log('NO  triangoli persi', prima, dopo) }
  for (const [n, [x, z, casa]] of Object.entries(DA_DOVE)) { const [a, b] = versoLocale(p, x, z); M.passo(a, b, casa && casa !== id); for (const s of M.pezzi) if (s.m.visible) visti[n] += s.h.drawRange.count / 3 }
  conto.forEach((c, i) => { S[i] += c }); console.log(id, `${prima} in tutto, a riquadri ${M.pezzi.length}:`, conto.map(Math.round).join(' → ')); if (conto[1] > conto[0] || conto[3] > conto[0] * 0.5 || conto[4] > conto[0] * 0.25 || !conto[4]) { male++; console.log('NO  poco ridotta o vuota') }
}
console.log('tutto', S.map(Math.round).join(' → '), `· ombra ${ombra.v | 0} · ${maglie} maglie · da disegnare senza contare chi sta alle spalle:`, JSON.stringify(visti), '· passo più lungo', peggio.toFixed(1), 'ms', male ? 'DA RIFARE' : '· tutto bene'); process.exit(male ? 1 : 0)
