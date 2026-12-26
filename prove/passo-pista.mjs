// node prove/passo-pista.mjs — corpi di pista, ossa e attrezzi veri, senza renderer né server.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Group, Matrix4, Vector3, Quaternion } from 'three'
import { CorpiPista, QUALITA_PISTA } from '../src/corpi-pista.js'
import { caricaCorpi, INDICE } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { passoPista } from '../src/passo-pista.js'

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
function sciatore(i, liv, tavola = false, tipo = 'sciatore') {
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

function pattina(i, liv, velocita, fps, tipo) {
  const { o, n, vai } = sciatore(i, liv, false, tipo)
  n.vc = velocita; n.spinta = liv === 2 ? 1 : 0
  const punta = V(), piede = V(), caviglia = V(), mano = V(), dito = V(), guanto = V()
  let contatti = 0, errore = 0, passo = 0, separazione = 2, piuBasso = 2, polsi = 0, testa = 0, scarto = 0
  const appoggi = [null, null]
  const alza = [0, 0], prima = [null, null], estremi = [1, -1]
  n.g.position.y = .03
  for (let j = 0; j < fps * 5; j++) {
    // Conserva il movimento originale di conduzione della figura leggera durante la spinta.
    const oscillazione = .5 * n.spinta * Math.sin(j * 7 / fps + i)
    n.maglie[0].morphTargetInfluences[14] = Math.max(0, oscillazione)
    n.maglie[0].morphTargetInfluences[15] = Math.max(0, -oscillazione)
    vai(1 / fps, j % 29 < 15 ? 3 : 18)
    if (j < fps) continue
    const { P, X, sci, aste } = o
    estremi[0] = Math.min(estremi[0], X[0]); estremi[1] = Math.max(estremi[1], X[0])
    separazione = Math.min(separazione, X[45] - X[48])
    assert(Math.min(X[46], X[49]) < .023, 'entrambi gli sci sollevati durante il passo')
    for (let h = 0; h < 2; h++) {
      const lato = h ? 'R_' : 'L_'
      const l = h ? -1 : 1
      const s = sci.m[h], b = aste.m[h]
      P.punto(caviglia, INDICE[lato + 'Foot'], 0, 0, 0)
      piede.set(0, P.L.caviglia * P.scala + .006, -.03).applyMatrix4(s)
      assert(caviglia.distanceTo(piede) < .001, 'scarpone fuori dall’attacco')
      P.punto(mano, INDICE[lato + 'Hand'], 0, 0, 0)
      P.punto(dito, INDICE[lato + 'Finger2'], 0, 0, 0)
      assert(guanto.setFromMatrixPosition(b).distanceTo(mano.lerp(dito, .9)) < .001, 'presa persa')
      alza[h] = Math.max(alza[h], s.elements[13])
      assert(piede.set(0, 0, -.77).applyMatrix4(s).x * l > .035, 'code incrociate')
      punta.set(0, -1.113, 0).applyMatrix4(b)
      piuBasso = Math.min(piuBasso, punta.y)
      if (o.passo.presa > .998) {
        errore = Math.max(errore, punta.distanceTo(o.passo.punta[h]))
        punta.applyQuaternion(n.g.quaternion).add(n.g.position)
        if (!appoggi[h]) appoggi[h] = punta.clone()
        else scarto = Math.max(scarto, punta.distanceTo(appoggi[h]))
        contatti++
      } else appoggi[h] = null
      if (prima[h]) passo = Math.max(passo, guanto.distanceTo(prima[h]) * fps)
      prima[h] = guanto.clone()
      polsi = Math.max(polsi, Math.abs(guanto.z))
    }
    testa = Math.max(testa, Math.abs(P.P[INDICE.Head * 3]))
  }
  assert(contatti > 10 && errore < .004 && scarto < .005, 'puntale fuori appoggio')
  assert(piuBasso > -.04, 'bastone sotto la neve')
  assert(passo < 5 && polsi > .48, 'spinta discontinua o assente')
  assert(separazione > .22 && alza.every(x => x > .08), 'nessuna alternanza delle gambe')
  assert(estremi[0] < -.11 && estremi[1] > .11 && testa < .25, 'trasferimento del peso')
  console.log(fps, 'fps,', velocita, 'm/s,', contatti, 'campioni con i puntali in appoggio, scarto massimo', (scarto * 1000).toFixed(2), 'mm')
}
for (const [i, liv, vel, fps, tipo] of [[4, 1, 3.2, 60, 'sciatore'], [21, 2, 4.7, 30, 'sciatrice'], [14, 2, 2.4, 90, 'sciatore']]) pattina(i, liv, vel, fps, tipo)

for (const tavola of [false, true]) {
  const { n, o, vai } = sciatore(18, 2, tavola)
  n.vc = 9
  const pesi = n.maglie[0].morphTargetInfluences
  const piedi = o.X.slice(), guarda = []
  for (const lato of [1, -1]) {
    n.curva = lato * .82
    pesi.fill(0); pesi[lato > 0 ? 14 : 15] = .82
    for (let j = 0; j < 80; j++) vai(1 / 60)
    const testa = new Vector3(0, 0, 1).applyQuaternion(new Quaternion().fromArray(o.P.R, INDICE.Head * 4))
    guarda.push(testa.x)
    assert(o.X[0] * lato < -.3, 'il corpo non piega nella direzione della curva')
    assert.equal(o.passo.w, 0)
    piedi.set(o.X)
    passoPista(o, piedi, n, .016)
    assert.deepEqual(piedi.slice(27,41), o.X.slice(27,41))
    assert.deepEqual(piedi.slice(45,59), o.X.slice(45,59))
    if (tavola) assert.deepEqual(piedi.slice(76), o.X.slice(76))
  }
  assert(guarda[1] - guarda[0] > .2, 'lo sguardo non segue la curva')
}

// Le pose esclusive restano in mano a chi le esegue. Il gesto libera i bastoni.
const { n, o, vai } = sciatore(7, 1)
for (let j = 0; j < 80; j++) vai(1 / 60)
assert(o.passo.w > .95)
n.gesto = { nome: 'saluta', t: .45, dura: 1.5 }
for (let j = 0; j < 60; j++) vai(1 / 60)
assert.equal(o.passo.presa, 0)
assert(o.X[13] > 1.55)
for (const eccezione of [{ stato: 'fermo' }, { stato: 'parte' }, { stato: 'frena' }, { giu: .4 }, { salto: {} }, { alto: 1 }, { azione: {} }, { ossuto: true }]) {
  const copia = o.X.slice()
  passoPista(o, copia, { ...n, ...eccezione }, .016)
  assert.deepEqual(copia, o.X)
  assert(!o.passo.piantato && !o.passo.presa)
}
for (const [liv, tavola, inclinazione] of [[0, false, 0], [1, true, 0], [1, false, .24]]) {
  const { n, o, vai } = sciatore(19, liv, tavola)
  n.g.rotation.x = inclinazione
  for (let j = 0; j < 65; j++) vai(1 / 60)
  assert.equal(o.passo.w, 0, 'pattinata inadatta a livello, attrezzo o pendio')
}
console.log('Curve sci e tavola, gesto, caduta, sosta, salto, spazzaneve e pendio verificati')
