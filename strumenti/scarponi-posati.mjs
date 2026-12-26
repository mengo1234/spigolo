// node strumenti/scarponi-posati.mjs
// Il paio di Cresta senza pantaloni per le terrazze. Leggere differenze di apertura e appoggio.
import * as THREE from 'three'
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js'
import { strict as assert } from 'node:assert'
import { readFileSync, writeFileSync } from 'node:fs'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { COSA, Officina } from '../src/attrezzi-forme.js'
import { geometriaSci, DA_SCI, SUOLA_SCI, specchio } from '../src/scarponi.js'

// Sui piccoli distanziali fissi si perdono gli smussi da meno di 1 mm
// quando si quantizza. Li costruiamo già compatti, preservando la corsa
// della leva e lasciando a Meshopt il profilo della pelle e del guscio.
class Posato extends Officina {
  densita = .49
  scatola(w,h,d,c,t,x,y,z,rx,ry,rz,r) {
    if (Math.min(w,h,d)>=.006 || this.muovi) return super.scatola(w,h,d,c,t,x,y,z,rx,ry,rz,r)
    const g=mergeVertices(new THREE.BoxGeometry(w,h,d).deleteAttribute('uv').deleteAttribute('normal'))
    g.computeVertexNormals()
    return this.metti(g,c,t,x,y,z,rx,ry,rz)
  }
}
DA_SCI.posato = { ...DA_SCI['s-cresta'], guscio: 0xe9e6dc, gambale: 0xf0ede5, acceso: 0xcf2129, leva: 0xc02327 }
const destro = geometriaSci('posato', 1, 1, new Posato(1))
const { position, normal, color, strato } = destro.attributes
const col = new THREE.Color()
const ghetta = i => strato.getX(i) === COSA.stoffa && col.fromBufferAttribute(color, i).getHex() === 0x1b1f25
const indici = destro.index.array.subarray(0,destro.userData.senzaGhetta)
assert(indici.every(i=>!ghetta(i)))
assert.equal(destro.index.count - indici.length, 480 * 3, 'Verificare il taglio della ghetta del pantalone')

// Come per le macchine, riduciamo le facce senza sacrificare scritte, ganci o punti di contatto.
await MeshoptSimplifier.ready
// Il semplificatore calcola la scala su tutti i vertici forniti, anche
// quelli fuori dagli indici. Chiudiamo il blocco prima dell'elastico.
const fine = indici.reduce((n, i) => Math.max(n, i+1), 0)
assert(destro.index.array.subarray(indici.length).every(i => i>=fine))
const fermi = Uint8Array.from({ length: fine }, (_, i) =>
  +(strato.getX(i) === COSA.stampa || strato.getX(i) === COSA.laccio ||
    (strato.getX(i) === COSA.metallo && Math.abs(position.getX(i)) > .060 && Math.abs(position.getY(i) - .185) < .03) ||
    destro.morphAttributes.position[0].getX(i) !== 0 || position.getY(i) <= SUOLA_SCI + .00001))
const [I, errore] = MeshoptSimplifier.simplifyWithAttributes(indici, position.array.subarray(0,fine*3), 3,
  normal.array.subarray(0,fine*3), 3, [.02, .02, .02], fermi, 6880 * 3, .003, ['ErrorAbsolute'])
const [nuovo, n] = MeshoptSimplifier.compactMesh(I)
assert(I.length * 2 <= 15000 * 3 && errore < .001)

const P = new Int16Array(n * 6), N = new Int8Array(n * 6), C = new Uint8Array(n * 6)
const U = new Int16Array(n * 4), S = new Float32Array(n * 4), J = new Uint16Array(I.length * 2)
const v = new THREE.Vector3(), delta = new THREE.Vector3()
for (const [k, g] of [destro, specchio(destro)].entries()) {
  const { position: p, normal: nor, uv, color: c, strato: s } = g.attributes
  const dx = g.morphAttributes.position[0]
  // La forma relativa alza i tiranti e sposta le leve sui perni.
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).addScaledVector(delta.fromBufferAttribute(dx, i), k ? .21 : .29)
    p.setXYZ(i, v.x, v.y - SUOLA_SCI, v.z)
  }
  // La forma dei ganci non porta normali proprie. Le aggiorniamo solo sulle parti mobili.
  const normali = nor.clone()
  g.computeVertexNormals()
  for (let i = 0; i < p.count; i++) if (delta.fromBufferAttribute(dx, i).lengthSq() === 0) nor.copyAt(i, normali, i)
  g.scale(.89, .93, .813).rotateY(Math.PI + (k ? .064 : -.08)).translate(k ? .0787 : -.0787, 0, k ? .010 : .006)
  for (let i = 0; i < nuovo.length; i++) {
    if (nuovo[i] >= n) continue
    const j = nuovo[i] + k * n
    for (let l = 0; l < 3; l++) {
      P[3 * j + l] = Math.round(p.getComponent(i, l) * 32767)
      N[3 * j + l] = Math.round(nor.getComponent(i, l) * 127)
      C[3 * j + l] = Math.round(c.getComponent(i, l) * 255)
    }
    for (let l = 0; l < 2; l++) {
      assert(Math.abs(uv.getComponent(i, l)) <= 1)
      U[2 * j + l] = Math.round(uv.getComponent(i, l) * 32767)
      S[2 * j + l] = s.getComponent(i, l)
    }
  }
  // Specchiare inverte il verso delle facce.
  for (let i = 0; i < I.length; i += 3) J.set([I[i] + k * n, I[i + 1 + k] + k * n, I[i + 2 - k] + k * n], i + k * I.length)
}
// Controlli sul paio dopo la quantizzazione. Un perno o una leva sottile possono
// degenerare in un segmento anche se il modello originale era sano.
const vertici = new THREE.BufferAttribute(P, 3, true), normali = new THREE.BufferAttribute(N, 3, true)
const ingombro = new THREE.Box3().setFromBufferAttribute(vertici)
assert.equal(ingombro.min.y, 0)
const mm = ingombro.getSize(v).multiplyScalar(1000).round().toArray()
assert(mm.every((x, i) => Math.abs(x - [282, 329, 295][i]) <= 3), 'Ingombro delle scarpe ' + mm)
for (let i = 0; i < normali.count; i++) assert(Math.abs(v.fromBufferAttribute(normali, i).length() - 1) < .02)
const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
for (let i = 0; i < J.length; i += 3) {
  const x = J[i], y = J[i + 1], z = J[i + 2]
  a.fromBufferAttribute(vertici, x)
  b.fromBufferAttribute(vertici, y).sub(a)
  c.fromBufferAttribute(vertici, z).sub(a)
  v.fromBufferAttribute(normali, x).add(a.fromBufferAttribute(normali, y)).add(a.fromBufferAttribute(normali, z))
  b.cross(c).normalize()
  // Sul risvolto della scarpetta la semplificazione lascia due facce quasi di
  // taglio rispetto alle normali del bordo: si raddrizzano quelle, poco.
  for (let giro = 0; giro < 4 && b.dot(v) <= .05; giro++) {
    v.setScalar(0)
    for (const q of [x, y, z]) {
      a.fromBufferAttribute(normali, q).addScaledVector(b, .12).normalize()
      N.set(a.toArray().map(t => Math.round(t * 127)), 3 * q)
      v.add(a.fromBufferAttribute(normali, q))
    }
  }
  assert(b.dot(v) > 0, 'Triangolo della scarpa da controllare ' + i / 3)
}

const dati = Buffer.concat([new Uint32Array([2 * n, J.length]), P, N, C, U, S, J].map(a => Buffer.from(a.buffer)))
assert(dati.length < 350000)
const file = new URL('../public/attrezzi/scarponi-posati.bin', import.meta.url)
if (process.argv.includes('--check')) assert(dati.equals(readFileSync(file)), 'Rigenerare gli scarponi posati')
else writeFileSync(file, dati)
console.log(J.length / 3, 'triangoli,', dati.length, 'byte')
