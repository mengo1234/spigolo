// Costruiti con gli stampi degli scarponi di chi scia in strumenti/scarponi-posati.mjs.
// Sulla terrazza si legge il paio già montato. Le leve sono socchiuse, la punta è verso +z.
import * as THREE from 'three'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { foglioScarpone } from './scarponi.js'

let dati, materiale
export async function scarponiPosati() {
  dati ??= fetch((import.meta.env?.BASE_URL ?? '/') + 'attrezzi/scarponi-posati.bin')
    .then(r => {
      if (!r.ok) throw Error('Scarponi posati ' + r.status)
      return r.arrayBuffer()
    })
    .catch(e => { dati = null; throw e })
  const b = await dati
  const [n, indici] = new Uint32Array(b, 0, 2)
  if (!n || !indici || b.byteLength !== 8 + n * 24 + indici * 2) throw Error('Dati scarponi incompleti')
  const g = new THREE.BufferGeometry()
  // Viste dirette sul file, nessuna copia o trasformazione dei vertici durante il gioco.
  let offset = 8
  function campo(nome, Tipo, dim, normalizza) {
    const a = new Tipo(b, offset, n * dim)
    g.setAttribute(nome, new THREE.BufferAttribute(a, dim, normalizza))
    offset += a.byteLength
  }
  campo('position', Int16Array, 3, true)
  campo('normal', Int8Array, 3, true)
  campo('color', Uint8Array, 3, true)
  campo('uv', Int16Array, 2, true)
  campo('strato', Float32Array, 2, false)
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, offset, indici), 1))
  materiale ??= materiaAttrezzi(foglioScarpone('s-cresta'), { neve: .23, consumo: .73, scritte: true })
  return [[g, materiale, 0, true]]
}
