// node prove/mondo-uscita-banco.mjs · nessun renderer
import assert from 'node:assert/strict'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { ManiBanco } = await import('../src/mani-banco.js')
const { Zaino } = await import('../src/zaino.js')
const { Fiato } = await import('../src/fiato.js')
const { MOSSE } = await import('../src/volti.js')
const { Sciatore } = await import('../src/sciatore.js')

const dt = 1/60, scena = { tu }, fiato = new Fiato({})
const zaino = new Zaino(fiato), banco = new ManiBanco({ scena })
const contatori = new WeakMap()
function osserva(viso) {
  if (contatori.has(viso)) return contatori.get(viso)
  const conta = { passi: 0 }, passo = viso.passo
  viso.passo = function(dt) { conta.passi++; return passo.call(this,dt) }
  contatori.set(viso,conta)
  return conta
}

function riposo(viso) {
  const c = osserva(viso)
  for (let i=0; i<60; i++) {
    const prima = c.passi, atteso = viso.fermo ? 0 : 1
    banco.passo(dt)
    zaino.passo(dt,scena.tu)
    assert.equal(c.passi-prima,atteso,'passi del viso dopo il rilascio')
  }
  assert(viso.fermo && viso.A.sciarpaGiu.value < .004)
  for (const o of viso.teste) assert(o.morphTargetInfluences.every(x=>Math.abs(x)<.001))
  const prima = c.passi
  zaino.passo(dt,scena.tu)
  assert.equal(c.passi,prima,'il viso a riposo deve restare fermo')
}

function visita(gesto,frame) {
  zaino.lascia()
  banco.inizia()
  const v = scena.tu.viso, c = osserva(v)
  assert(v === banco.viso && v.pronto && v.altrove && scena.tu.dita.senza)
  v.fai(gesto)
  zaino.lascia()
  assert(v.altrove && v.scopre && v.nome===gesto)
  if (zaino.quanti) {
    assert.equal(zaino.apri('barretta'),null)
    assert.equal(zaino.quanti,1)
  }
  for (let f=0; f<=frame; f++) {
    const prima = c.passi
    if (f%2) zaino.passo(dt,scena.tu)
    banco.passo(dt)
    if (!(f%2)) zaino.passo(dt,scena.tu)
    assert.equal(c.passi-prima,1,'doppio aggiornamento al banco')
    assert(v.altrove && v.scopre && v.nome===gesto)
  }
  const occhi = v.v[MOSSE.palpebre], bocca = v.v[MOSSE.apri]
  assert(bocca>.04 && v.giu>.9)
  if (frame===105 && 'battito' in v) assert(occhi>.99)
  banco.finisce()
  assert(!v.altrove && !scena.tu.dita.senza && !v.fermo)
  riposo(v)
  console.log(gesto,{occhi,bocca,riposo:v.fermo})
  return v
}

// Nessuna merenda o istanza di VisoMio costruita dalla prova prima del banco.
tu.applica(posaIdeale(0))
zaino.passo(dt,tu)
assert(!tu.viso && !zaino.viso)
const primo = visita('mastica',105)
assert(fiato.metti('barretta'))
assert(visita('beve',45) === primo)

assert.equal(zaino.apri('barretta'),'barretta')
assert(zaino.viso === primo && primo.scopre)
let morsi = 0, fine
const c = osserva(primo)
for (let f=0; zaino.ora && f<600; f++) {
  const prima = c.passi, esito = zaino.passo(dt,tu)
  assert.equal(c.passi-prima,1)
  if (esito==='morso') morsi++
  if (esito?.finito) fine = esito.finito
}
assert(morsi>0 && fine==='barretta' && zaino.quanti===0)
riposo(primo)

// Cambio durante il rientro del primo viso. Lo zaino resta lo stesso.
banco.inizia()
primo.fai('apre')
for (let f=0; f<30; f++) banco.passo(dt)
banco.finisce()
assert(!primo.fermo)
const prima = c.passi
const altro = new Sciatore('tu')
await altro.pronto
altro.applica(posaIdeale(0))
scena.tu = altro
zaino.passo(dt,altro)
assert(!altro.viso && !zaino.viso)
assert(visita('mastica',105) !== primo)
assert.equal(c.passi,prima,'aggiornato il giocatore precedente')
scena.tu = tu
zaino.passo(dt,tu)
assert(zaino.viso === primo && c.passi===prima+1)
riposo(primo)
console.log({morsi,fine,cambio:true})
