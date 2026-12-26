// Le due prove del passo e dei gesti usano gli stessi corpi di pista senza renderer né server.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Group, Matrix4, Vector3, Quaternion } from 'three'
import { CorpiPista, QUALITA_PISTA } from '../src/corpi-pista.js'
import { caricaCorpi } from '../src/persone-corpo.js'
import { scarpe } from '../src/scarpe-gente.js'
import { PASSO, SCALA } from '../src/capelli.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'

// Il piano d’appoggio dell’attacco è 36 mm sopra lo zero dello sci.
// Con le nuove calzature anche il fondo della suola coincide con lo
// zero del piede. Verifichiamo il modello reale su entrambi i lati.
export const PIANO_ATTACCO = .036
for (let l = 0; l < 4; l++) {
  const { i16, n } = scarpe('scarponi', l)
  for (let piede = 0; piede < 2; piede++) {
    let minimo = Infinity
    for (let i = piede * n / 2; i < (piede + 1) * n / 2; i++) {
      minimo = Math.min(minimo, i16[i * PASSO / 2 + 1] * SCALA)
    }
    assert.equal(minimo, 0, 'quota della suola al livello ' + l)
  }
}

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

const V = () => new Vector3()
function coppia() {
  const m = [new Matrix4(), new Matrix4()]
  return { m, setMatrixAt(i, M) { m[i].copy(M) }, instanceMatrix: {}, userData: { forme: [] } }
}
export function sciatore(i, liv, tavola = false, tipo = 'sciatore') {
  const spec = vesti(tipo, i), maglie = [{ morphTargetInfluences: new Float32Array(28), parent: {} }]
  const n = { i, liv, tipo: liv === 2 ? 'esperto' : 'tranquillo', tavola, stato: 'scia', forma: 'scia', g: new Group(), vc: 3, spinta: 0, curva: 0, y: 0, maglie }
  const o = {
    k: 1, C: { tavola }, P: new Posa(spec.forma, spec.scala * .96), X: new Float32Array(83),
    g: new Group(), mix: 1, maglie: [{}, {}], ferri: [], teste: [new Group(), new Group()], capo: [.12, 1],
    riga: 0, cav: [V(), V()], qp: [new Quaternion(), new Quaternion()],
    ...(tavola ? { tavola: coppia() } : { sci: coppia(), aste: coppia() }),
  }
  const c = Object.assign(Object.create(CorpiPista.prototype), { giro: 0, Q: QUALITA_PISTA.ultra })
  function vai(dt, dist = 3) {
    n.g.position.z += dt * n.vc
    c.giro++
    c.anima(n, o, dist, dt)
    assert(o.X.every(Number.isFinite) && o.P.P.every(Number.isFinite) && o.P.R.every(Number.isFinite))
  }
  return { o, n, vai }
}
