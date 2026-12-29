// node prove/argine.mjs — rilievo, piste, spianate e scavo sul bacino della Rinneralm.
import * as T from 'three'
import { metti, NOMI } from '../src/qualita.js'
import { recinto } from '../src/argine.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Aperto, Piste } from '../src/aperto.js'
import { Paesaggio } from '../src/paesaggio.js'
import { posaRifugi } from '../src/paese.js'
import { atletiPronti } from '../src/atleta.js'

await atletiPronti.catch(e => { if (!e.message.includes('BASE_URL')) throw e })
const file = nome => readFileSync(new URL('../public/racines/' + nome, import.meta.url))
const M = JSON.parse(file('mappa.json')), J = JSON.parse(file('paesaggio.json'))
const q = new Float32Array(M.w * M.h), d = gunzipSync(file('rilievo.dat')), b = gunzipSync(file('paesaggio.dat'))
for (let j = 0; j < M.h; j++) for (let i = 0, s = 0; i < M.w; i++) {
  const k = j * M.w + i
  s = (s + d.readUInt16LE(k * 2)) & 65535
  q[k] = s / 10 + 500 - M.h0
}
const L = J.lontano.w, n = J.fine.w * J.fine.h, A = new Uint16Array(L * L)
for (let j = 0; j < L; j++) for (let i = 0, s = 0; i < L; i++) {
  const k = j * L + i
  s = (s + b.readUInt16LE((n + k) * 2)) & 65535
  A[k] = s + (j ? A[k - L] : 0)
}
const ap = Object.assign(Object.create(Aperto.prototype), { M, q, piste: new Piste(M.piste), _p: {} })
const paesaggio = ap.paesaggio = Object.assign(Object.create(Paesaggio.prototype), {
  ap, LW: L, L0: J.lontano.x0, LP: J.lontano.passo, lon: Float32Array.from(A, h => h + 500 - M.h0),
  x0: M.x0, z0: M.z0, w: J.fine.w, h: J.fine.h, p: J.fine.passo,
  res: new Int8Array(b.buffer, b.byteOffset, n), roc: new Uint8Array(b.buffer, b.byteOffset + n, n)
})
ap.impianti = M.impianti.map(d => {
  const ux = d.monte[0] - d.valle[0], uz = d.monte[1] - d.valle[1], L = Math.hypot(ux, uz)
  return { ...d, L, ux: ux / L, uz: uz / L }
})
ap.piazzaAnnessi(); posaRifugi(M.rifugi)
paesaggio.liscia(paesaggio.lon, L)
for (const _ of paesaggio.ricuci()) void _
ap.spiana()
ap.scena = new T.Scene()
paesaggio.sponde(); paesaggio.scava(); paesaggio.lago()
const rete = ap.scena.getObjectByName('Recinto Rinneralm')
const [base, fino, fune, filo] = rete.children
const originale = paesaggio.contorno.map(([x, z]) => {
  const u = x - paesaggio.centro[0], v = z - paesaggio.centro[1], r = 4.2 / Math.hypot(u, v)
  x += u*r; z += v*r
  assert(ap.piste.vicina(x, z).margine < -2)
  return new T.Vector3(x, ap.altezza(x, z), z)
})
const piedi = Array.from({ length: base.count }, (_, i) => {
  const m = new T.Matrix4(); base.getMatrixAt(i, m)
  return new T.Vector3().setFromMatrixPosition(m)
})
assert.equal(originale.length, 64)
assert.equal(piedi.length, 67)
for (const a of originale) assert.equal(piedi.filter(p => p.distanceTo(a) < .0001).length, 1)
for (const a of piedi) {
  assert(ap.piste.vicina(a.x, a.z).margine < -2)
  assert(Math.abs(a.y - ap.altezza(a.x, a.z)) < .0001)
}
let memoria = 0
for (const o of rete.children) {
  const g = o.geometry
  for (const a of [g.index, ...Object.values(g.attributes), o.instanceMatrix]) if (a) memoria += a.array.byteLength
  for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
  assert(g.index.array.every(i => i < g.attributes.position.count))
}

console.log('Attributi, indici e matrici', Math.ceil(memoria / 1024), 'KiB')
assert(memoria < 700 * 1024)

// Quote del vecchio filo dritto attraverso il palo, poi del fondo del
// cavo 3D, con campioni sulle coste del tubo e fra i vertici disegnati.
const p = new T.Vector3()
function distacco(a, b, campioni) {
  let min = Infinity
  for (let k = 0; k <= campioni; k++) {
    p.lerpVectors(a, b, k / campioni)
    min = Math.min(min, p.y - ap.altezza(p.x, p.z))
  }
  return min
}
const prima = Math.min(...originale.map((a, i) => distacco(a, originale[(i + 1) % originale.length], 96) + .55))
const punto = (o, i) => new T.Vector3().fromBufferAttribute(o.geometry.attributes.position, i)
const lati = 6, sezioni = 21, elementi = lati * sezioni
assert.equal(fune.geometry.attributes.position.count, piedi.length * 2 * elementi)
const occhielli = [.55, 1.05].map(h => {
  const pos = fino.geometry.attributes.position
  const contatto = new T.Vector3(0, h - .006, .106)
  const k = pos.array.findIndex((v, i) => i % 3 === 0 && punto(fino, i / 3).distanceTo(contatto) < 1e-6)
  assert(k >= 0 && fino.geometry.index.array.includes(k/3))
  return punto(fino, k/3)
})
let min = Infinity, contatto = 0, curva = 0
for (let i = 0; i < piedi.length; i++) {
  const m = new T.Matrix4(); base.getMatrixAt(i, m)
  for (const j of [0, 1]) {
    const v = (2*i+j) * elementi, fine = v + elementi - lati
    const prossimo = (2*((i+1) % piedi.length)+j) * elementi
    const h = j ? 1.05 : .55, asse = new T.Vector3(0, h, .106).applyMatrix4(m)
    const anello = punto(fune, v + lati / 2)
    contatto = Math.max(contatto, anello.distanceTo(occhielli[j].clone().applyMatrix4(m)))
    assert(asse.distanceTo(punto(filo, (2*i+j)*8)) < .0001)
    for (let k = 0; k < lati; k++) {
      assert(punto(fune, fine + k).equals(punto(fune, prossimo + k)), 'Apertura fra due campate')
    }
    const l = (2*i+j)*8
    const freccia = (punto(filo, l).y + punto(filo, l+7).y) / 2 - punto(filo, l+3).y
    assert(freccia > .001 && freccia < .121)
    curva = Math.max(curva, freccia)
    if (j === 0) for (let k = v; k < fine; k++) {
      min = Math.min(min, distacco(punto(fune, k), punto(fune, k + lati), 5))
    }
  }
}
assert(contatto < .0001 && min > .12)
console.log('Pali', originale.length, '→', piedi.length, 'distacco dalla neve (cm)', (prima*100).toFixed(1), '→', (min*100).toFixed(1))
console.log('Scarto occhielli (mm)', (contatto*1000).toFixed(3), 'freccia massima (cm)', (curva*100).toFixed(1))

// Tutte le istanze attive del recinto, compreso il lato opposto del lago.
const camera = new T.PerspectiveCamera()
function misura(posizione) {
  camera.position.copy(posizione); camera.updateMatrixWorld()
  rete.update(camera)
  assert.equal(base.count + fino.count, piedi.length)
  const tratti = fune.geometry.drawRange.count / ((sezioni-1) * lati * 6 * 2)
  assert.equal(tratti + filo.geometry.drawRange.count / 16, piedi.length)
  // Ogni campata ha esattamente un disegno assegnato, anche durante il cambio.
  const usati = new Set()
  for (const [o, vertici, indici] of [[fune, 2 * elementi, (sezioni-1) * lati * 12], [filo, 16, 16]]) {
    const g = o.geometry
    for (let i = 0; i < g.drawRange.count; i += indici) {
      const primo = g.index.getX(i)
      assert.equal(primo % vertici, 0)
      for (let k = i; k < i + indici; k++) assert(g.index.getX(k) >= primo && g.index.getX(k) < primo + vertici)
      usati.add(primo / vertici)
    }
  }
  assert.equal(usati.size, piedi.length)
  let disegni = 0, triangoli = 0
  for (const o of rete.children) if (o.visible) {
    disegni++
    if (o.isMesh) triangoli += Math.min(o.geometry.index.count, o.geometry.drawRange.count) * (o.isInstancedMesh ? o.count : 1) / 3
  }
  return { disegni, triangoli, vicini: fino.count }
}
for (const livello of NOMI) {
  metti(livello)
  let massimo = 0, vicini = 0
  for (const a of piedi) {
    const m = misura(a)
    assert.equal(m.disegni, 4)
    const prima = fune.geometry.index.version
    rete.update(camera)
    assert.equal(fune.geometry.index.version, prima, 'Aggiornamento a vuoto')
    assert(m.vicini > 0 && m.triangoli < 20000)
    massimo = Math.max(massimo, m.triangoli)
    vicini = Math.max(vicini, m.vicini)
  }
  assert.deepEqual(misura(new T.Vector3()), { disegni: 2, triangoli: 20 * piedi.length, vicini: 0 })
  console.log(livello, 'massimi', vicini, 'vicini,', massimo, 'triangoli. Lontano 2 disegni,', 20 * piedi.length, 'triangoli')
}

// Una pista interrompe il giro. Nessun filo attraverso il varco, neppure
// quando il varco cade sul confine fra l'ultima e la prima campata.
for (const salto of [0, 4]) {
  const tracciato = Array.from({ length: 8 }, (_, i) => i === salto ? null : new T.Vector3(i*5, 0, 0))
  const rotto = recinto({ altezza: () => 0 }, tracciato)
  const linee = rotto.children.find(o => o.isLineSegments)
  assert.equal(linee.geometry.drawRange.count, 6 * 16)
  for (let i = 0; i < 6; i++) {
    const a = punto(linee, 16*i).x, b = punto(linee, 16*i + 7).x
    assert(b === a + 5 || (a === 35 && b === 0 && salto !== 0))
  }
}
