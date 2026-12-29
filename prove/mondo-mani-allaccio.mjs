// node prove/mondo-mani-allaccio.mjs
// Il raccordo si applica ai soli pesi visivi, immediatamente prima che
// AltriSciatori.pesi li copi sui tre livelli. Il file cloud resta intatto.
import './figurante-pista.mjs'
import { AltriSciatori } from '../src/gente-pista.js'
import { FERMO as F, modella, sarto } from '../src/folla.js'
import { maniAllaccio } from '../src/allaccio-tavola.js'
import { misura } from './mondo-allaccio-tavola.mjs'
import assert from 'node:assert/strict'

const tavola = { tavola: true }
const livelli = [0, 1, 2]
const pesi = () => new Float32Array(Object.keys(F).length - 1)
const a = F.allaccia - 1, s = F.seduto - 1
const A = Object.create(AltriSciatori.prototype)
A.gesti = () => {}
A.pesi = function (n, w) {
  const copia = n.pesi.slice()
  if (w.every((v,i) => v === Math.fround(copia[i+1]))) maniAllaccio(n, w, F)
  assert.deepEqual(n.pesi, copia)
  AltriSciatori.prototype.pesi.call(this, n, w)
}
function sequenza(i, hz) {
  const n = {i, liv: 1, fai: 'allaccia', tavola: true, stato: 'fermo',
    pesi: new Float32Array(Object.keys(F).length),
    maglie: livelli.map(() => ({morphTargetInfluences: pesi()}))}
  const campioni = []
  for (let f = 0; f < 3*hz; f++) {
    if (f === 2*hz) n.fai = 'guarda'
    A.muoviFermo(n, 1/hz)
    const w = n.maglie[0].morphTargetInfluences
    for (const o of n.maglie) assert.deepEqual(w, o.morphTargetInfluences)
    if (f < 2*hz) assert.equal(n.pose.nome, 'scarponi')
    campioni.push({w: w.slice(), t: (f+1)/hz, prima: n.pesi.slice(1)})
  }
  assert(campioni.at(-1).w[a] < .04)
  return campioni
}

function tratto(da, aPosa, k) {
  const w = pesi()
  w[da-1] = 1-k/32
  w[aPosa-1] = k/32
  const prima = w.slice()
  maniAllaccio(tavola, w, F)
  assert(Math.abs(w.reduce((x,y) => x+y, 0) - 1) < 1e-6)
  if (k === 0 || k === 32) assert.deepEqual(w, prima)
  return w
}
function verifica(g, w, nome, presa = false) {
  // La distanza dalle cinghie si misura soltanto a presa completata.
  const m = misura(g, w, presa ? 0 : 1)
  for (const k of ['gambe','scarpe','attacchi','testa','mani'])
    assert.equal(m[k], 0, nome + '/' + k)
  if (presa) {
    assert(Math.abs(m.tavola) < 3 && Math.abs(m.seduta) < 10)
    assert(m.contatti.length === 2 && m.contatti.every(x => x < 5), nome + '/' + m.contatti)
  }
  return m
}

const sci = pesi()
sci[a] = sci[s] = .5
const intatti = sci.slice()
maniAllaccio({tavola:false}, sci, F)
assert.deepEqual(sci, intatti)

const ingressi = []
for (let k = 0; k <= 32; k++) {
  const w = tratto(F.seduto, F.allaccia, k)
  assert.deepEqual(w, tratto(F.allaccia, F.seduto, 32-k))
  ingressi.push(w)
}
const anche = sarto.mosse(true,true).map(m => sarto.giunti(m).anca.y)
function quota(w) {
  return w.reduce((y,v,i) => y+v*(anche[i+1]-anche[0]), anche[0])
}
console.log('Anca locale in metri', quota(ingressi[0]), Math.max(...ingressi.map(quota)), quota(ingressi.at(-1)))
const casi = [3,45,87].flatMap(i => [30,60].map(hz => ({i,hz,passi:sequenza(i,hz)})))
for (const corpo of [8,9]) for (const lod of livelli) {
  const g = modella('fermo', corpo, lod)
  for (const [k,w] of ingressi.entries())
    verifica(g,w,[corpo,lod,'7-6',k].join('/'), !lod && k === 32)
  for (const peso of [.87,.93,.99]) for (let k=0; k<=32; k++) {
    const w = pesi()
    w[a] = k/32
    w[s] = peso*(1-w[a])
    maniAllaccio(tavola,w,F)
    verifica(g,w,[corpo,lod,peso,k].join('/'))
  }
  if (corpo === 8) for (const {i,hz,passi} of casi) {
    for (const {w,t,prima} of passi) {
      const nome = [i,hz,lod,t].join('/')
      verifica(g,w,nome,!lod && [1.5,2].includes(t))
      if (i === 87 && !lod && t === 3)
        console.log(nome,'coppie prima del raccordo',misura(g,prima,1).gambe)
    }
  }
  console.log({corpo,lod,campioni:ingressi.length,regia:corpo===8 ? casi.reduce((n,c)=>n+c.passi.length,0) : 0})
  g.dispose()
}
