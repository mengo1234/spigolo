// Accesso locale alle stesse geometrie che il gioco cuce all'avvio.
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { CAPI, cuciCapo } from '../src/sartoria.js'

const leggi = file => readFileSync('public/' + file)
export function atleta() {
  const d = JSON.parse(leggi('atleti/tuta.json')), b = leggi('atleti/tuta.bin')
  const g = new THREE.BufferGeometry()
  let o = b.byteOffset
  for (const [nome, T, k] of [['position', Float32Array, 3], ['normal', Float32Array, 3], ['disegno', Float32Array, 4], ['skinWeight', Float32Array, 4], ['skinIndex', Uint16Array, 4], ['uv', Float32Array, 2]]) {
    g.setAttribute(nome, new THREE.BufferAttribute(new T(b.buffer, o, d.vertici * k), k))
    o += Math.ceil(d.vertici * k * T.BYTES_PER_ELEMENT / 4) * 4
  }
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.buffer, o, d.indici), 1))
  return { g, ...d }
}

export function persona(nome, aggiunte) {
  const d = JSON.parse(leggi('gente/persone.json')), b = leggi('gente/persone.bin')
  const B = { i: new Uint16Array(b.buffer, b.byteOffset + d.vertici * d.passo) }
  for (const [k, T] of [['i8', Int8Array], ['u8', Uint8Array], ['i16', Int16Array], ['u16', Uint16Array]]) {
    B[k] = new T(b.buffer, b.byteOffset, d.vertici * d.passo / T.BYTES_PER_ELEMENT)
  }
  const capo = CAPI.find(([n]) => n === nome)
  const gen = cuciCapo(B, d.pezzi[capo[1]], nome, d.scala, aggiunte)
  let r
  do r = gen.next(); while (!r.done)
  return { ...r.value, scala: d.scala / 32767 }
}
