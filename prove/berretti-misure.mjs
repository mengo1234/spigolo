// Geometrie vere, senza WebGL. Si omettono le sole operazioni di pittura 2D.
import { strict as assert } from 'node:assert'
import * as THREE from 'three'
import { cappello, CAPPELLI, vestiCappello } from '../src/berretti.js'
import { copricapo } from '../src/copricapi.js'
import { trame } from '../src/sostanze.js'
import { LANE } from '../src/persone-guardaroba.js'
import { misura, testa } from '../src/caschi.js'

const immagine = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
const tela = new Proxy({ getImageData: (_, __, w, h) => immagine(w, h), createImageData: immagine }, { get: (t, k) => t[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => tela }) }
const avviso = console.warn
console.warn = (...a) => { if (a[0] !== '[sostanze]' || !String(a[1]).includes('BASE_URL')) avviso(...a) }
await trame().userData.pronto
console.warn = avviso
const tipi = [...Object.keys(CAPPELLI), 'casco-pompon']
function crea(tipo, d) { return tipo === 'casco-pompon' ? copricapo('pompon', d) : cappello(tipo, {}, d) }
const costi = {
  pompon: [68904, 11452, 1632], trecce: [114152, 22876, 1632], marinaio: [47424, 8128, 1440],
  morbido: [40192, 6272, 1152], norvegese: [73592, 15272, 1728], cappellino: [27028, 5992, 1256],
  fascia: [21504, 4096, 768], cappuccio: [14676, 5366, 1068], 'casco-pompon': [93024, 41700, 17115, 9177],
}
const zero = new THREE.Vector3()
const rilevati = [], calotte = []
const raggio = new THREE.Ray()
function superficie(G) {
  // Distanza dal triangolo esterno. Per i raggi orizzontali scarta in
  // anticipo le facce sopra e sotto la quota del campione.
  const a = new THREE.Vector3(), b = a.clone(), c = a.clone(), hit = a.clone()
  const { attributes, index } = G.children[0].geometry, P = attributes.position.array, I = index.array
  const y = raggio.origin.y, piano = raggio.direction.y === 0
  let d
  for (let i = 0; i < I.length; i += 3) {
    const j = I[i] * 3, k = I[i + 1] * 3, l = I[i + 2] * 3
    if (piano && (y > Math.max(P[j + 1], P[k + 1], P[l + 1]) || y < Math.min(P[j + 1], P[k + 1], P[l + 1]))) continue
    if (raggio.intersectTriangle(a.fromArray(P, j), b.fromArray(P, k), c.fromArray(P, l), false, hit)) {
      d = Math.max(d ?? 0, hit.distanceTo(raggio.origin))
    }
  }
  return d
}
const mm = x => Math.round(x * 10000) / 10
function spessore(G, tipo) {
  // Misura la posa dell'etichetta rispetto alla maglia effettivamente triangolata.
  if (!CAPPELLI[tipo]?.risvolto && tipo !== 'fascia') return
  const P = G.children.at(-1).geometry.getAttribute('position')
  const distanze = []
  for (const i of [0, 4, 8, 18, 22, 26, 36, 40, 44]) {
    const p = new THREE.Vector3().fromBufferAttribute(P, i), R = p.length()
    raggio.set(zero, p.normalize())
    const t = superficie(G)
    assert(Number.isFinite(t), tipo + ' senza maglia sotto la toppa')
    distanze.push(mm(R - t))
  }
  assert(Math.min(...distanze) > 0 && Math.max(...distanze) < 3.4, tipo + ' etichetta fuori spessore ' + distanze)
  rilevati.push(...distanze)
}
function calzata(G, tipo) {
  let minimo = Infinity
  for (let i = 0; i < 12; i++) {
    const a = (i + .06) * Math.PI / 6
    if (tipo === 'cappuccio' && Math.cos(a) > .25) continue
    for (const y of [.062, .08]) {
      raggio.set(new THREE.Vector3(0, y, 0), new THREE.Vector3(Math.sin(a), 0, -Math.cos(a)))
      const r = superficie(G)
      assert(Number.isFinite(r), tipo + ' apertura a ' + a)
      minimo = Math.min(minimo, r - testa(a, y))
    }
  }
  assert(minimo > 0, tipo + ' testa sporgente di ' + mm(-minimo) + ' mm')
  calotte.push(mm(minimo))
}
for (const tipo of tipi) {
  const misure = []
  for (const d of tipo === 'casco-pompon' ? [0, 1, 2, 3] : [0, 1, 2]) {
    const G = crea(tipo, d)
    let n = 0, m = 0, anomale = 0
    G.traverse(o => {
      if (!o.isMesh) return
      const { attributes, index } = o.geometry
      m++
      assert(index && index.count % 3 === 0 && index.array.every(i => i < attributes.position.count), tipo)
      n += index.count / 3
      for (const a of Object.values(attributes)) assert(a.array.every(Number.isFinite), tipo)
      const N = attributes.normal
      for (let i = 0; i < N.count; i++) if (Math.abs(Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) - 1) > .014) anomale++
    })
    if (d < 2) spessore(G, tipo)
    if (tipo !== 'fascia' && tipo !== 'casco-pompon') calzata(G, tipo)
    assert.equal(anomale, 0, tipo + ' normali')
    assert(n <= costi[tipo][d] * 1.02, tipo + ' costo ' + n)
    const box = new THREE.Box3().setFromObject(G, true)
    const dim = box.getSize(new THREE.Vector3()).toArray().map(x => Math.round(x * 1000))
    assert(dim[0] > 190 && dim[0] < 280 && dim[2] > 215 && dim[2] < 340, tipo + ' sagoma ' + dim)
    assert(m <= 4 && n > 0, tipo + ' geometrie')
    if (tipo === 'cappellino' && d < 2) {
      // Il nastro copre il foro a quota -3 mm, la regolazione rimane aperta sopra.
      raggio.set(new THREE.Vector3(0, -.003, 0), new THREE.Vector3(.012, 0, 1).normalize())
      assert(superficie(G), 'fascetta assente')
      raggio.origin.y = .022
      assert.equal(superficie(G), undefined, 'asola chiusa')
    }
    misure.push({ n, m, dim })
    G.userData.libera?.()
  }
  console.log(tipo, ...misure.map(({ n, m, dim }) => n + '/' + m + ' ' + dim.join('×')))
}

let numero = 0
for (const [tipo, base, secondo, terzo, seme] of Object.values(LANE)) {
  if (!CAPPELLI[tipo]) continue
  const larga = [.138, .156, .173][numero % 3], davanti = numero % 2 ? 1 : -1
  const g = vestiCappello({ cappello: { tipo, colori: { base, secondo, terzo, seme } } }, { larga, davanti, dettaglio: 1 })
  const gruppo = g.children[0], G = gruppo.children[0], m = misura(larga)
  assert(gruppo.scale.equals(m.scala) && gruppo.position.y === m.su)
  assert.equal(gruppo.rotation.y, davanti > 0 ? Math.PI : 0)
  assert.equal(G.userData.tipo, tipo)
  if (CAPPELLI[tipo].maglia) assert(G.children[0].material.userData.schema.isDataTexture)
  spessore(G, tipo)
  G.userData.libera()
  numero++
}
console.log(numero, 'varianti della folla.', rilevati.length, 'misure etichetta tra', Math.min(...rilevati), 'e', Math.max(...rilevati), 'mm.')
console.log('Margine minimo sulle calotte campionate', Math.min(...calotte), 'mm.')

// In dialogo la calotta è quella della qualità scelta. Da lontano le
// trecce lunghe devono conservare il loro profilo prima di sparire.
const { metti, qualita } = await import('../src/qualita.js')
const { cappelloDialogo } = await import('../src/berretti.js')
const camera = new THREE.PerspectiveCamera()
const iniziale = qualita.nome
let viste = 0
for (const livello of ['leggera','media','alta','ultra']) {
  metti(livello)
  for(const tipo of ['pompon','trecce','marinaio','morbido','norvegese']) {
    const g=cappelloDialogo({cappello:tipo})
    g.updateMatrixWorld(true)
    for (const z of [.6,10,35,.6]) {
      camera.position.z=z
      camera.updateMatrixWorld(true)
      if (g.isLOD) g.update(camera)
      const l=g.isLOD?g.children.filter(x=>x.visible):[g]
      assert.equal(l.length,1)
      const {dettaglio,lanaMobile}=l[0].userData
      const d=z<2?qualita.ora.corpo:z<30&&tipo==='norvegese'?Math.max(1,qualita.ora.corpo):2
      assert.equal(dettaglio,d,livello+' '+tipo+' '+z)
      if(d<2 && CAPPELLI[tipo].pompon) {
        assert(lanaMobile.cima.every(Number.isFinite))
        assert.equal(lanaMobile.nappe.length,tipo==='norvegese'?2:0)
        assert.equal(lanaMobile.r,CAPPELLI[tipo].pompon)
      }
      assert.equal(l[0].children[0].material.map,copricapo('pompon',0).children[0].material.map)
      viste++
    }
    g.userData.libera()
  }
}
metti(iniziale)
console.log(viste,'passaggi di distanza. Una trama di lana fra giocatore e comparse.')
