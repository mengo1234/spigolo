// Le copie leggere del villaggio (src/krampus-snelle.js): quanto pesano, che nessun triangolo si perda dividendo a riquadri, e quanti se ne disegnano da dove si guarda.
// node prove/krampus-magre.mjs [pezzi…]; con `tutti` conta tutto il villaggio dallo spiazzo, dal salto, dal cerchio e da dentro la lunga (due minuti; PARTE=0/2 ne fa metà).
import * as THREE from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { pezzi, suLaGriglia, NX, NZ, X0, Z0 } from '../src/krampus-officina.js'
import { versoLocale } from '../src/krampus-posti.js'
import { snelle, pronta } from '../src/krampus-snelle.js'
import { snellisci } from '../src/krampus-maglie.js'
await pronta; const { montagna } = await import('./montagna.mjs'), { mondo: W } = montagna(), h = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) h[j * NX + i] = W.altezza(X0 + i, Z0 + j)
const TUTTI = pezzi(suLaGriglia(h)), A = process.argv.slice(2), [k0, kn] = (process.env.PARTE ?? '0/1').split('/').map(Number), quali = A[0] === 'tutti' ? TUTTI.map((p) => p.id).filter((_, i) => i % kn === k0) : A.length ? A : ['capo', 'dente', 'fuoco', 'schiena', 'ganci1']
const DA_DOVE = { spiazzo: [212, 1309, false], schiena: [140, 1284, false], cerchio: [209, 1356, false], 'dentro la lunga': [199.5, 1333.3, 'lunga'] }, visti = Object.fromEntries(Object.keys(DA_DOVE).map((k) => [k, { triangoli: 0, ombra: 0, chiamate: 0 }]))
let male = 0, peggio = 0, maglie = 0; const S = [0, 0, 0, 0, 0, 0], no = (...t) => { male++; console.log('NO ', ...t) }
for (const id of quali) {
  const p = TUTTI.find((q) => q.id === id), t0 = performance.now(), dati = rifinisci(costruisci({ tipo: 'krampus', id, h })).maglie, t1 = performance.now(), R = new THREE.Group(); snelle(dati, id); const t2 = performance.now(); let prima = 0
  for (const m of dati) { if (!m.parti) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setIndex(new THREE.BufferAttribute(m.i, 1)); const o = new THREE.Mesh(g); o.castShadow = m.ombra; o.userData = { gruppo: m.g, parti: m.parti, lontana: m.lontana }; R.add(o); prima += m.i.length / 3 }
  const G = snellisci(R); let q; for (;;) { const t = performance.now(); q = G.next(); peggio = Math.max(peggio, performance.now() - t); if (q.done) break } const M = q.value, conto = [0, 0, 0, 0, 0, 0]; maglie += M.pezzi.length; let dopo = 0
  for (const s of M.pezzi) { dopo += s.V[0][1] / 3; s.V.forEach((v, i) => { conto[i] += v[1] / 3 }); if (s.h.userData.vero !== s.V[0][1]) no('forma vera sbagliata'); for (const v of s.V) if (v[0] + v[1] > s.h.index.count) no('elenco fuori posto') } if (dopo !== prima) no('triangoli persi', prima, dopo)
  for (const [n, [x, z, casa]] of Object.entries(DA_DOVE)) { const [a, b] = versoLocale(p, x, z), V = visti[n]; M.passo(a, b, casa && casa !== id); for (const o of R.children) if (o.visible) { V.chiamate++; V.triangoli += o.geometry.drawRange.count / 3; if (o.castShadow) { V.chiamate++; o.onBeforeShadow(); V.ombra += o.geometry.drawRange.count / 3; o.onAfterShadow() } } }
  conto.forEach((c, i) => { S[i] += c }); console.log(id, `${prima} in tutto, riquadri ${M.pezzi.length}, a parte ${((t1 - t0) / 1000).toFixed(1)}+${((t2 - t1) / 1000).toFixed(1)} s:`, conto.map(Math.round).join(' → ')); if (conto[3] > conto[0] * 0.35 || conto[4] > conto[0] * 0.15 || !conto[5]) no('poco ridotta o vuota')
}
for (const V of Object.values(visti)) for (const k in V) V[k] |= 0
console.log('tutto', S.map(Math.round).join(' → '), `· ${maglie} riquadri · senza contare chi sta alle spalle:`, JSON.stringify(visti), '· passo più lungo nella pagina', peggio.toFixed(1), 'ms', male ? 'DA RIFARE' : '· tutto bene'); process.exit(male ? 1 : 0)
