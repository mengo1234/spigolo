// node prove/ponte-valle.mjs — geometria fusa, quote del DEM, strade e collisioni. Nessun browser.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as THREE from 'three'
import { Aperto, Piste } from '../src/aperto.js'
import { atletiPronti } from '../src/atleta.js'
import { posaRifugi, tracciati } from '../src/paese.js'
import { annesso } from '../src/stazioni.js'
import { Barriere } from '../src/barriere.js'

// La prova non disegna insegne, attori o occlusione. Aperto importa anche il caricatore Vite.
await atletiPronti.catch(e => { if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const ctx = new Proxy({ measureText: () => ({ width: 200 }) }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => ctx }) }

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
const { D, x, z } = imp.annessi.find(a => a.D.tipo === 'partenza')
const y = mondo.altezza(x, z), punto = (u, v) => mondo.accanto(imp, 'valle', D.x + u, D.z + v)
const suolo = (u, v) => mondo.altezza(...punto(u, v)) - y
const o = annesso({ ...D, x: 0, z: 0 }, { suolo })
o.position.set(x, y, z); o.rotation.y = Math.atan2(-imp.ux, -imp.uz)
const b = new Barriere(o, (x, z) => mondo.altezza(x, z))
const ringhiere = b.lista.filter(s => s.tipo === 'ferro' && s.alto === 1.14)
assert.equal(ringhiere.length, 2, 'una sola passerella')
assert.equal(b.lista.filter(s => s.tipo === 'legno').length, 8, 'due cavalletti')
const nuovo = 33, prima = -29.6
function strada(u) {
  const [X, Z] = punto(u, 20)
  let m = Infinity
  for (const { p, largo } of tracciati()) for (let k = 1; k < p.length; k++) {
    const [a, b] = p[k - 1], dx = p[k][0] - a, dz = p[k][1] - b
    const t = Math.max(0, Math.min(1, ((X - a) * dx + (Z - b) * dz) / (dx * dx + dz * dz || 1)))
    m = Math.min(m, Math.hypot(X - a - t * dx, Z - b - t * dz) - largo / 2)
  }
  return m
}
for (const u of [prima, nuovo]) console.log({ centro: punto(u, 20), quote: [16.8, 20, 23.2].map(v => suolo(u, v)), bordoStrada: strada(u) })
assert.ok(strada(nuovo) > Math.hypot(2.4, 5.1), 'raccordi e parapetti fuori dalle carreggiate')
const campioni = []
for (const u of [-100, 0, 20, 33, 75]) for (const v of [-10, 0, 35, 40]) campioni.push([u, v, suolo(u, v)])
mondo.pianoValle = o.userData.pianoValle()
for (const [u, v, h] of campioni) assert.equal(suolo(u, v), h)
for (const l of [-1, 1]) {
  assert.equal(b.tocca(...punto(nuovo, 20), ...punto(nuovo + l * 2.4, 20))?.s.tipo, 'ferro')
  for (let k = 0; k < 180; k++) for (const u of [31.25, 33, 34.75]) {
    const v = (l > 0 ? 8.5 : 26.5) + l * k / 10
    assert.ok(!b.tocca(...punto(u, v), ...punto(u, v + l / 10)), 'percorso libero anche con il raggio degli sci')
    const v1 = v + l / 10
    if (Math.min(v, v1) > 25.71) {
      // Sulla neve presso la strada i salti di quota fra celle preesistono al ponte.
      const [X, Z] = punto(u, v)
      assert.equal(mondo.altezza(X, Z), mondo.quotaNeve(X, Z, mondo.piste.vicina(X, Z).margine))
    } else assert.ok(Math.abs(suolo(u, v) - suolo(u, v1)) < 0.06, 'nessun gradino di 6 cm su 10 cm nel raccordo')
  }
}
// Dai masselli fino al raccordo opposto. Si misura al centro della doga, senza
// cadere negli 8 mm di fuga, e sotto tre linee di appoggio distanti 1,75 metri.
const raggio = new THREE.Raycaster(), verso = new THREE.Vector3(0, -1, 0)
const zeta = [8.6, 9.5, 10.1, 11.6, 12.5, 13.5, 14.5, 15, 15.9, 16.7, ...Array.from({ length: 40 }, (_, i) => 16.88 + i * 0.16), 23.35, 23.8, 24.7]
let massimo = 0
for (const u of [31.25, 33, 34.75]) for (const v of zeta) {
  const [X, Z] = punto(u, v)
  raggio.set(new THREE.Vector3(X, y + 1.9, Z), verso)
  const contatto = raggio.intersectObject(o, true).find(i => i.object.material.colorWrite)
  assert.ok(contatto, 'passerella continua')
  const h = Math.max(contatto.point.y, mondo.quotaNeve(X, Z, mondo.piste.vicina(X, Z).margine))
  const errore = Math.abs(mondo.altezza(X, Z) - h)
  assert.ok(errore < 0.012, `scarto ${errore} a ${u}, ${v}`)
  massimo = Math.max(massimo, errore)
}
console.log(`Passaggio libero in entrambi i sensi. ${3 * zeta.length} appoggi, scarto massimo ${(massimo * 1000).toFixed(1)} mm.`)

// Verifica anche le sedute del costruttore reale della biglietteria. I due lotti
// di geometria (annesso e quartiere) vengono generati separatamente nel gioco.
const { costruisci } = await import('../src/officina-case.js')
const sala = costruisci({ tipo: 'isolato', case: [{ che: 'biglietteria', c: {}, x: (D.w - 22) / 2, y: 0, z: 0, giro: 0 }] })
const ingombri = [], aste = o.userData.muri.filter(m => m.tipo === 'legno').map(m =>
  new THREE.Box3().setFromPoints(m.p.flatMap(([u, v]) => [new THREE.Vector3(u - .15, 0, v - .11), new THREE.Vector3(u + .15, 1.65, v + .11)])))
for (const centro of [40, 41.2, 42.4]) {
  const B = new THREE.Box3(), piedi = { sinistra: [], destra: [] }
  for (const { v } of sala.maglie) for (let k = 0; k < v.length; k += 13) {
    const p = new THREE.Vector3().fromArray(v, k)
    if (Math.abs(p.x - centro) > .6 || Math.abs(p.z - 10.9) > .7) continue
    B.expandByPoint(p)
    if (p.y < .415) piedi[p.x < centro ? 'sinistra' : 'destra'].push(p)
  }
  assert.ok(B.min.x > 39 && B.max.y > 1.3 && B.min.z > 10, 'sdraio intera fuori dal varco e dietro la bacheca')
  for (const gruppo of Object.values(piedi)) for (const s of [-1, 1]) {
    const [p] = gruppo.filter(p => (p.z - 10.9) * s > .2).sort((a, b) => a.y - b.y)
    assert.ok(p, 'quattro piedi per sdraio')
    assert.ok(Math.abs(suolo(p.x, p.z) - p.y) < .003, 'contatto della sdraio entro 3 mm')
    const [X, Z] = punto(p.x, p.z)
    raggio.set(new THREE.Vector3(X, y + 1.9, Z), verso)
    const colpo = raggio.intersectObject(o, true).find(i => i.object.material.colorWrite)
    assert.ok(Math.abs(colpo.point.y - y - p.y) < .003, 'appoggio reale sulla piattaforma laterale')
  }
  for (const altra of [...aste, ...ingombri]) assert.ok(!B.intersectsBox(altra), 'nessuna intersezione fra sdraio o cavalletti')
  ingombri.push(B)
}
console.log('Tre sdraio distinte, 12 appoggi entro 3 mm e nessuna intersezione con i cavalletti.')
