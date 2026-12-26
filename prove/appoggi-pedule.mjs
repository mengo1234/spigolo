// Misura sul tavolato piano, senza browser. Usa la stessa via della prova del vassoio.
// Appoggi delle due suole effettive, compresa la flessione delle dita nella pedula.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { caricaCorpi, cuci } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { calza } from '../src/scarpe-passo.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { Persone, Via } from '../src/persone.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

// La quota di ciascun vertice della scarpa cucita è la somma delle quote
// nelle ossa che lo muovono, pesate come nella maglia (anche sulle dita).
function scarpe(d, P, nome, livello, ossa) {
  const capi = d.capi.filter(e => e.n === nome)
  assert.equal(capi.length, 1)
  const g = cuci([{ forma: d.forma, riga: 0, capi }], livello)
  const { position, ossa4, pesi4 } = g.attributes
  const paio = [[], []]
  for (const i of new Set(g.index.array)) {
    const pesi = []
    for (let j = 0; j < 4; j++) {
      const peso = pesi4.array[i * 4 + j] / 255
      if (!peso) continue
      const k = ossa4.array[i * 4 + j]
      const asse = ossa[k] ??= { k }
      pesi.push({ asse, peso, x: position.getX(i) - P.r[3*k], y: position.getY(i) - P.r[3*k+1], z: position.getZ(i) - P.r[3*k+2] })
    }
    assert(pesi.length)
    paio[position.getX(i) > 0 ? 0 : 1].push(pesi)
  }
  g.dispose()
  assert(paio.every(p => p.length))
  return { paio, minimo: Infinity, massimo: -Infinity, sotto10: 0, posa: '' }
}

const punto = new Vector3()
function misura(P, ossa) {
  // Proietta una volta per osso e fotogramma, senza scartare parti della suola.
  for (const a of ossa) {
    P.punto(punto, a.k); a.h = punto.y
    P.punto(punto, a.k, 1, 0, 0); a.x = punto.y - a.h
    P.punto(punto, a.k, 0, 1, 0); a.y = punto.y - a.h
    P.punto(punto, a.k, 0, 0, 1); a.z = punto.y - a.h
  }
}
function quota(scarpa) {
  let min = Infinity
  for (const pesi of scarpa) {
    let h = 0
    for (const { asse: a, peso, x, y, z } of pesi) h += peso * (a.h + x*a.x + y*a.y + z*a.z)
    min = Math.min(min, h)
  }
  return min * 1000
}

function prova(tipo, seme, nome, azione, limite) {
  const via = new Via([[-3.80, -2.9], [-3.80, 2.6], [-3.75, 5.4], [-3.05, 5.4], [-3.05, 2.6], [-3.62, 2.2], [-3.62, -2.9]])
  const d = vesti(tipo, seme), c = new Corpo(new Posa(d.forma, d.scala), seme)
  const p = {
    corpo: c, seme, m: { bicchiere: -1 }, t: 0, s: 0, fermo: 0,
    d: { via, v: .85, soste: [[8.2, 3], [16, 4]] },
    gruppo: { eroe: { x: 100, z: 100 } }
  }
  calza(c, d, p.gruppo)
  const da = {}; via.a(0, da)
  Object.assign(c, { x: da.x, z: da.z, giro: da.g, suolo: () => 0 })
  const assi = [], livelli = [0, 1, 2, 3].map(l => scarpe(d, c.posa, nome, l, assi))
  const ossa = assi.filter(Boolean)
  const dt = 1 / 30
  let soste = 0, svolte = 0
  for (let j = 0; j < 34 * 30; j++) {
    const giro = c.giro
    p.t += dt
    Persone.prototype.cammina(p, dt)
    AZIONI[azione](c, p.t, p.m)
    c.quadro(dt, -1)
    if (j < 30) continue
    if (p.fermo > 0) soste++
    if (Math.abs(c.giro - giro) > dt) svolte++
    misura(c.posa, ossa)
    for (const l of livelli) {
      const sx = quota(l.paio[0]), dx = quota(l.paio[1]), h = Math.min(sx, dx)
      if (h < l.minimo) {
        const f = c.piedi[sx < dx ? 0 : 1]
        l.posa = [p.t.toFixed(2) + ' s', sx < dx ? 'sx' : 'dx', f.t === 1 ? 'appoggio' : 'volo', f.punta.toFixed(2) + '°'].join(' ')
      }
      l.minimo = Math.min(l.minimo, h)
      l.massimo = Math.max(l.massimo, h)
      if (h < -10) l.sotto10++
    }
  }
  assert(soste > 0 && svolte > 0)
  for (const [i, l] of livelli.entries()) {
    console.log(tipo, nome, 'LOD', i, 'min/max mm', l.minimo.toFixed(2), l.massimo.toFixed(2), 'oltre 10 mm', l.sotto10, '/ 990, minimo a', l.posa)
    assert(l.minimo >= -limite && l.massimo <= 9, 'Peggiorato il contatto col tavolato')
  }
}

const caso = Math.random
try {
  Math.random = () => .5
  prova('cameriera', 12, 'pedule', 'vassoio', 1)
  prova('cameriere', 39, 'pedule', 'vassoio', 1)
  prova('sciatore', 8, 'scarponi', 'cammina', 2.5)
} finally { Math.random = caso }
