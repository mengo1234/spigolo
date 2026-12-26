// node prove/podio-misure.mjs — tre livelli, pendio nei riferimenti reali di arrivoIntero.
import assert from 'node:assert/strict'
import * as T from 'three'
import { Banco } from '../src/banco.js'
import { SOSTANZE, tipografia } from '../src/sostanze.js'
import { podio, arrivoIntero } from '../src/archi.js'

const penna = new Proxy({
  measureText: () => ({ width: 80 }),
  createLinearGradient: () => ({ addColorStop() {} }),
}, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => penna }) }
globalThis.Path2D = class {}

const posti = [[0,.78], [.92,.54], [-.92,.38]]
const { cos, sin, abs } = Math
const X = 9.4, Z = 9.5, giro = -1.15, c = cos(giro), s = sin(giro)
const vicino = (x, y) => abs(x-y) < 1e-5
const locale = (x, z) => [(x-X)*c - (z-Z)*s, (x-X)*s + (z-Z)*c]
function pilastro(B, x, z, y, tipo) {
  // Piedi e saette reali, letti dalla maglia dopo le due rotazioni.
  const zona = B.filter(p => p.tipo === tipo && abs(p.x-x) < .035 && abs(p.z-z) < .036)
  assert(zona.length >= 3)
  return Math.min(...zona.map(p => p.y)) - y
}
function prova(grado, dx, dz) {
  const neve = (x,z) => dx*x + dz*z
  const B = new Banco(grado, (x,z) => neve(...locale(x,z)))
  for (const _ of podio(B,X,Z,giro)) void _
  assert.equal(B.pila.length,0)
  const g = B.forma(), { position, uv, vento, grana } = g.attributes
  assert(g.index.array.every(i => i < position.count))
  for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
  const punti = Array.from({ length: position.count }, (_, i) => {
    const [x,z] = locale(position.getX(i), position.getZ(i))
    const y = position.getY(i), tipo = grana.getZ(i) % 16
    return { x, y, z, i, tipo }
  })
  const stampati = nome => {
    const t = tipografia().zone.get(nome)
    assert(t)
    return punti.filter(({i}) => uv.getX(i) >= t.u0 && uv.getX(i) <= t.u1 && uv.getY(i) >= t.v0 && uv.getY(i) <= t.v1)
  }

  let livello, sotto = Infinity
  for (const [k,[a,h]] of posti.entries()) {
    const numero = stampati('podio'+(k+1))
    assert.equal(numero.length,4)
    const altezza = numero.reduce((somma,p) => somma + p.y/4, 0) - h/2
    if (!k) livello = altezza
    assert(vicino(altezza, livello))
    assert(vicino(numero.reduce((somma,p) => somma + p.x/4, 0), a))
    for (const p of numero) {
      assert(vicino(p.z, -.418))
      sotto = Math.min(sotto, p.y - neve(p.x,p.z))
    }
    const tappeto = punti.filter(p => p.tipo === SOSTANZE.tessuto && abs(p.x-a) < .458 && abs(p.z) < .405)
    assert(tappeto.filter(p => vicino(p.y, livello+h+.018)).length >= 4)
    for (const l of [-1,1]) for (const f of [-1,1]) {
      const bordo = punti.filter(p => p.tipo === SOSTANZE.legno && abs(p.x-(a+l*.422)) < .044 && abs(p.z-f*.38) < .04)
      assert(bordo.some(p => p.y < neve(p.x,p.z)), 'Cassa sollevata dalla neve')
    }
  }
  if (!dx && !dz) assert(vicino(livello, -.04))
  assert(sotto >= -.0061, 'Numero coperto dal terreno')
  for (const x of [-1.75,0,1.75]) {
    const d = pilastro(punti,x,.85,neve(x,.85),SOSTANZE.alluminio)
    assert(d < -.1)
    const b = pilastro(punti,x,1.75,neve(x,1.75),SOSTANZE.alluminio)
    if (grado === 2) {
      assert(b > .038 && b < .064, 'Puntone fuori dal perno')
      const a = pilastro(punti,x,1.75,neve(x,1.75),SOSTANZE.zinco)
      assert(a < 0, 'Staffa sollevata')
    } else assert(b < 0)
  }
  const telo = stampati('fondale')
  assert.equal(telo.length, grado === 2 ? 375 : 24)
  const bordo = Math.min(...telo.map(p => p.y))
  assert(vicino(Math.max(...telo.map(p => p.y))-bordo, 2.08))
  assert(bordo >= livello + .34 - .00001)
  let piega = 0, margine = Infinity, spesso = Infinity
  for (const a of telo) {
    const b = punti[a.i+telo.length]
    assert(vicino(a.x,b.x) && vicino(a.y,b.y) && vicino(b.z-a.z,.008))
    assert(vicino(vento.getX(a.i),vento.getX(b.i)) && vicino(vento.getZ(a.i),vento.getZ(b.i)))
    const moto = p => Math.hypot(vento.getX(p.i),vento.getZ(p.i))
    assert(a.y > neve(a.x,a.z))
    if (vicino(abs(a.x),1.72) || vicino(a.y,bordo) || vicino(a.y,bordo+2.08)) assert.equal(moto(a),0)
    piega = Math.max(piega,moto(a))
    // Limite conservativo dello shader di sostanze.js anche alla raffica più forte.
    margine = Math.min(margine, .85 - .031 - (b.z + moto(b)*.69))
    // Le due fasi cambiano solo per il termine di posizione del vertice.
    const delta = abs(b.z-a.z)*Math.hypot(.31,.27)
    spesso = Math.min(spesso, b.z-a.z - .5*moto(a)*(1+.38*2.17)*delta)
  }
  assert(piega > .025 && margine > .001 && spesso > .007)
  const lacci = punti.filter(p => p.tipo === SOSTANZE.corda)
  if (grado === 2) {
    // I legacci passano nel foro, girano attorno al tubo di raggio 22 mm
    // e tornano dietro. Nessun morsetto occupa il montante centrale.
    for (const l of [-1,1]) {
      const anelli = []
      for (let k=0; k<5; k++) anelli.push([l*1.729, bordo+.033 + .502*k, true])
      for (let k=0; k<3; k++) anelli.push([l*(.27 + .535*k), bordo + 2.089, false])
      for (const [x,y,lato] of anelli) {
        const corda = lacci.filter(p => abs(p.x-x)<.10 && abs(p.y-y)<.10)
        const foro = corda.filter(p => Math.hypot(p.x-x,p.y-y) < .005)
        assert(foro.some(p => p.z < .753) && foro.some(p => p.z > .771))
        assert(corda.some(p => p.z > .877))
        for (const p of corda) {
          const scarto = lato ? p.x - l*1.75 : p.y - bordo - 2.14
          assert(Math.hypot(scarto, p.z-.85) > .022)
        }
      }
    }
  } else assert.equal(lacci.length,0)
  const triangoli = g.index.count/3
  assert(triangoli <= [510,1700,15000][grado])
  g.dispose()
  return { livello, margine, sotto, triangoli }
}

// Inclinazioni longitudinali e trasversali che includono il lato ripido
// degli arrivi di Blosegg e Waldabfahrt, e gli stessi valori specchiati.
for (const [dx,dz] of [[0,0],[-.016,-.36],[-.145,-.20],[-.28,-.06],[-.36,-.09],[-.22,.15],[.36,-.09],[.40,.26]]) {
  const esiti = [0,1,2].map(g => prova(g,dx,dz))
  assert(esiti.every(r => vicino(r.livello,esiti[0].livello)))
  console.log('Pendenze', dx,dz, 'rialzo cm', ((esiti[0].livello+.04)*100).toFixed(1), 'triangoli', esiti.map(r=>r.triangoli), 'aria dietro il telo mm', (esiti[2].margine*1000).toFixed(1))
}
for (const discesa of [false,true]) {
  const B = new Banco(2, (x,z) => .06*x - .21*z)
  for (const _ of arrivoIntero(B, { mezzo: 5, discesa })) void _
  const g = B.forma()
  assert(g.index.array instanceof Uint16Array && g.attributes.position.count < 65536)
  console.log('Arrivo intero', discesa ? 'traliccio' : 'gonfiabile', g.attributes.position.count, 'vertici,', g.index.count / 3, 'triangoli')
}
