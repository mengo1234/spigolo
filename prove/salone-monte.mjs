// node prove/salone-monte.mjs — mappa e geometria del deposito sopra la cabinovia.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as THREE from 'three'
import { Aperto, Piste } from '../src/aperto.js'
import { atletiPronti } from '../src/atleta.js'
import { posaRifugi } from '../src/paese.js'
import { annesso } from '../src/stazioni.js'

// La prova non disegna insegne, attori o occlusione. Aperto importa anche il caricatore Vite.
await atletiPronti.catch(e => { if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const ctx = new Proxy({ measureText: () => ({ width: 200 }), createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { fonts: { load: () => new Promise(() => {}) }, createElement: () => ({ getContext: () => ctx }) }

const file = nome => readFileSync(new URL('../public/racines/' + nome, import.meta.url))
const M = JSON.parse(file('mappa.json')), rilievo = gunzipSync(file('rilievo.dat'))
const d = new Uint16Array(rilievo.buffer, rilievo.byteOffset, rilievo.byteLength / 2), q = new Float32Array(M.w * M.h)
for (let j = 0; j < M.h; j++) {
  let s = 0
  for (let i = 0; i < M.w; i++) { const k = j * M.w + i; s = (s + d[k]) & 65535; q[k] = s / 10 + 500 - M.h0 }
}
const impianti = M.impianti.map(i => {
  const x = i.monte[0] - i.valle[0], z = i.monte[1] - i.valle[1], L = Math.hypot(x, z)
  return { ...i, L, ux: x / L, uz: z / L }
})
// La stazione è sulla piana, dove piana() azzera il rilievo fine. Si verifica il piano
// di progetto prima delle eventuali scarpate aggiunte dal disegno delle carreggiate.
const mondo = Object.assign(Object.create(Aperto.prototype), {
  M, q, impianti, piste: new Piste(M.piste), _p: {}, mossa: { quanto: () => 0 }, paesaggio: { piana() {}, scabro() { return 0 } }
})
mondo.piazzaAnnessi(); posaRifugi(M.rifugi); mondo.spiana()
const imp = impianti.find(i => i.nome === 'Racines-Giovo')
assert.ok(imp.annessi.some(a => a.D.tipo === 'partenza'), 'l’ingresso a valle resta montato')
const deposito = imp.annessi.find(a => a.capo === 'monte' && a.D.tipo === 'vetrata')
assert.ok(deposito, 'piazzaAnnessi ha escluso il salone')
const { D, x, z } = deposito
assert.deepEqual([D.w, D.d], [16, 19])
const punto = (u, v) => mondo.accanto(imp, 'monte', D.x + u, D.z + v)
assert.deepEqual([x,z], punto(0,0), 'stesso lato e nessuno spostamento automatico')
const quota = mondo.altezza(x,z), suolo = (u,v) => mondo.altezza(...punto(u,v)) - quota

// Griglia da 10 cm, estremi inclusi, anche un metro oltre il perimetro.
// La distanza qui è dal bordo effettivo, non dall’asse della pista.
const distanza = (u, v) => -mondo.piste.vicina(...punto(u,v), mondo._p).margine
let margine = Infinity
for (let i = -90; i <= 90; i++) for (let j = -105; j <= 105; j++) {
  margine = Math.min(margine, distanza(i/10, j/10))
}
assert.ok(margine > .5, 'fascia di sicurezza sul tracciato')
const raggio = Math.hypot(D.w/2 + 1, D.d/2 + 1)
for (const r of M.rifugi) assert.ok(Math.hypot(x - r.p[0], z - r.p[1]) > raggio + (r.raggio ?? 17), r.n)
for (const i of impianti) {
  const a = x - i.valle[0], b = z - i.valle[1]
  const t = Math.max(0, Math.min(i.L, a*i.ux + b*i.uz))
  assert.ok(Math.hypot(a - t*i.ux, b - t*i.uz) > raggio + 6, 'linea ' + i.nome)
  for (const [px,pz] of [i.valle,i.monte]) assert.ok(Math.hypot(x-px,z-pz) > raggio + 14, 'stazione ' + i.nome)
}
const G = annesso({ ...D, x: 0, z: 0, lato: Math.sign(D.x) }, { suolo })
G.updateMatrixWorld(true)
const fissi = [], vetture = [], p = new THREE.Vector3()
let bordo = Infinity, triangoli = 0
G.traverse(o => {
  if (!o.isMesh || !o.material.colorWrite || o.geometry.attributes.orma) return
  const g = o.geometry, a = g.attributes.position
  for (const at of Object.values(g.attributes)) assert.ok(at.array.every(Number.isFinite), 'maglia finita')
  if (o.isInstancedMesh) return vetture.push(o)
  fissi.push(o)
  triangoli += (g.index?.count ?? a.count) / 3
  for (let i = 0; i < a.count; i++) {
    p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
    if (Math.abs(p.x) > D.w/2 || Math.abs(p.z) > D.d/2) bordo = Math.min(bordo, distanza(p.x,p.z))
  }
})
assert.ok(bordo > .5, 'anche i cumuli e le panche restano fuori pista')
assert.ok(triangoli < 22500, 'telaio e arredi fissi, incluse le minuterie')
const r = new THREE.Raycaster()
function interseca(x,y,z,dx,dy,dz) {
  r.set(new THREE.Vector3(x,y,z),new THREE.Vector3(dx,dy,dz))
  return r.intersectObjects(fissi,false)
}
for (const lato of [-1,1]) {
  const vetri = interseca(lato*11,1.96,.68,-lato,0,0).filter(c => c.object.material.transparent)
  assert.ok(vetri.some(c => c.distance < 3.1) && vetri.some(c => c.distance > 18), 'vista tra le due facciate')
}
const pianoInterno = interseca(4.5, 1, 8.5, 0,-1,0)[0].point.y
for (const u of [3.4,4.5,5.6]) {
  const soglia = interseca(u,1,9.7,0,-1,0)[0].point.y
  assert.ok(Math.abs(soglia-pianoInterno) < .001, 'soglia a filo sul portone della quarta via')
  assert.ok(interseca(u,pianoInterno+.12,9,0,0,1)[0].point.z > 9.5, 'nessuno zoccolo dietro la serranda')
}
const lontane = vetture.find(o => o.count === 17)
assert.ok(lontane, '17 vetture montate e tre spazi liberi')
const ingombro = new THREE.Box3()
for (const o of vetture) {
  o.geometry.computeBoundingBox()
  ingombro.union(o.geometry.boundingBox)
}
const matrice = new THREE.Matrix4(), binari = new Map()
let aria = Infinity
for (let i = 0; i < lontane.count; i++) {
  lontane.getMatrixAt(i,matrice)
  const { x: u, y: q, z: v } = p.setFromMatrixPosition(matrice)
  if (!binari.has(u)) binari.set(u, [])
  binari.get(u).push(v)
  const piano = interseca(u,1,v,0,-1,0)[0].point.y
  aria = Math.min(aria, q + ingombro.min.y - piano)
  assert.ok(piano > suolo(u,v), 'pavimento sopra il terreno')
  // La piastra della morsa, 18 cm a destra della fune, tocca il tirante.
  const gancio = interseca(u + .18, q + .2, v, 0,1,0)[0].point.y
  assert.ok(Math.abs(gancio - (q + .33)) < .002, 'attacco del tirante')
  const rotaia = interseca(u + .18, q + .2, v + .28, 0,1,0)[0].point.y
  assert.ok(Math.abs(rotaia - (D.h - .95)) < .002 && rotaia > gancio + .05, 'ala della rotaia')
}
assert.ok(aria >= .09, 'almeno 9 cm di aria sotto la cabina')
const passo = ingombro.getSize(p)
function intervalli(valori, minimo, modulo) {
  const a = [...valori].sort((a,b) => a-b)
  for (let i = 1; i < a.length; i++) {
    const delta = a[i] - a[i-1]
    assert.ok(delta > minimo + .25 && Math.abs(delta/modulo - Math.round(delta/modulo)) < 1e-5, 'posti separati')
  }
}
assert.equal(binari.size,4)
intervalli(binari.keys(), passo.x, 3)
for (const lista of binari.values()) intervalli(lista, passo.z, 2.65)
console.log('Salone a monte', { x,z, margine, bordo, triangoli, cabine: lontane.count, aria })
