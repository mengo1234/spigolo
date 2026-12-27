// Geometrie vere, senza WebGL. Si omettono le sole operazioni di pittura 2D.
import { strict as assert } from 'node:assert'
import * as THREE from 'three'
import { cappello } from '../src/berretti.js'
import { trame } from '../src/sostanze.js'
import { LANE } from '../src/persone-guardaroba.js'

const immagine = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
const tela = new Proxy({ getImageData: (_, __, w, h) => immagine(w, h), createImageData: immagine }, { get: (t, k) => t[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => tela }) }
const avviso = console.warn
console.warn = (...a) => { if (a[0] !== '[sostanze]' || !String(a[1]).includes('BASE_URL')) avviso(...a) }
await trame().userData.pronto
console.warn = avviso
// Verifica gli orli costruiti in due passate opposte (fodera e dorso).
// I vertici sono distinti per poter cambiare colore sui due lati.
function verificaOrli(g, n, m, nome) {
  const pos = g.attributes.position
  const passo = n + 1, blocco = passo * (m + 1)
  const a = new THREE.Vector3(), b = new THREE.Vector3()
  let pezzi = 0
  for (let i = 0; i + 2 * blocco <= pos.count; i++) {
    // Bordo alto inserito nella calotta, le due cimose e il fondo si richiudono.
    if (!a.fromBufferAttribute(pos, i).equals(b.fromBufferAttribute(pos, i + blocco))) continue
    const centro = i + Math.floor(m / 2) * passo + n / 2
    if (a.fromBufferAttribute(pos, centro).distanceTo(b.fromBufferAttribute(pos, centro + blocco)) < .007) continue
    const bordo = Array.from({ length: m }, (_, k) => k * passo).flatMap(k => [k, k + n])
    for (let k = 0; k <= n; k++) bordo.push(m * passo + k)
    if (!bordo.every(k => a.fromBufferAttribute(pos, i+k).distanceTo(b.fromBufferAttribute(pos, i+k+blocco)) < 1e-6)) continue
    pezzi++
    i += blocco * 2 - 1
  }
  assert.equal(pezzi, 2, nome + ' chiusura lembi')
}

const limiti = { tirolese: [42580, 13814, 1508], corna: [79084, 16050, 912], colbacco: [82311, 15300, 992] }
const colori = Object.entries(LANE).filter(([, [tipo]]) => tipo in limiti)
assert(colori.length >= 7)
for (const [nome, [tipo, base, secondo, terzo, seme]] of colori) {
  for (const d of [0, 1, 2]) {
    const g = cappello(tipo, { base, secondo, terzo, seme }, d)
    let tri = 0
    g.traverse(o => {
      if (!o.isMesh) return
      const {geometry:m} = o, v = new THREE.Vector3()
      for (const a of Object.values(m.attributes)) assert(a.array.every(Number.isFinite))
      tri += m.index.count / 3
      for (let i = 0; i < m.attributes.normal.count; i++) {
        const l = v.fromBufferAttribute(m.attributes.normal, i).lengthSq()
        assert(Math.abs(1 - l) < .001, nome + ' normale ' + i)
      }
    })
    if (tipo === 'corna') verificaOrli(g.children[0].geometry, [12,8,4][d], [14,8,4][d], nome)
    if (tipo === 'colbacco') verificaOrli(g.children[0].geometry, [18,10,6][d], [18,10,5][d], nome)
    assert(tri <= limiti[tipo][d])
    assert.equal(g.children.length, (tipo === 'tirolese' ? 4 : 2) - Number(d === 2))
    console.log(nome, d, g.children.length, tri)
  }
}

const { cappelloDialogo } = await import('../src/berretti.js')
const { metti, qualita } = await import('../src/qualita.js')
const camera = new THREE.PerspectiveCamera()
for (const livello of ['leggera','media','alta','ultra','estrema']) {
  metti(livello)
  for (const cappello of ['colbacco','corna']) {
    const g = cappelloDialogo({ cappello })
    for (const [d, fine] of [[.2,0],[2,1],[20,2],[.2,0]]) {
      camera.position.z = d
      camera.updateMatrixWorld()
      if (g.isLOD) g.update(camera)
      const attivi = g.isLOD ? g.children.filter(o => o.visible) : [g]
      assert.equal(attivi.length,1)
      assert.equal(attivi[0].userData.dettaglio,Math.max(fine,qualita.ora.corpo))
    }
    g.userData.libera()
  }
}
