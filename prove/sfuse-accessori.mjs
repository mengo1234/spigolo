// node prove/sfuse-accessori.mjs — passaggio fra pose, oggetti liberi e riordino della terrazza.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Euler, Matrix4, Scene, Vector3 } from 'three'
import { Cose } from '../src/persone-cose.js'
import { Persone } from '../src/persone.js'
import { Sfuse, roba } from '../src/sfuse.js'
import { LanciNeve } from '../src/neve-npc.js'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { gestoTavola } from '../src/gesto-tavola.js'
import { chiModella, modella } from '../src/folla.js'
import { appoggiaAsse } from '../src/appoggio-rastrelliera.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }
const tela = new Proxy({ measureText: () => ({width: 100}), createLinearGradient: () => ({addColorStop(){}}) },
  { get: (o,k) => o[k] ?? (()=>{}) })
globalThis.document = { createElement: () => ({getContext: () => tela}) }
chiModella(modella)
const scena = new Scene(), cose = new Cose(scena, 6), dt = 1/30
const mondo = { scena, altezza: () => 0 }, schizzi = { n: 0, butta() { this.n++ } }
const G = { matrixWorld: new Matrix4().makeRotationY(.42).setPosition(2.18, 0, -4.7) }
const gruppo = { G, inv: G.matrixWorld.clone().invert(), angolo: .42, pronto: true, posate: [] }
const sfuse = new Sfuse({ mondo, cose, schizzi, gruppi: () => [gruppo] })
const lanciNeve = new LanciNeve()
const persone = Object.assign(Object.create(Persone.prototype), {
  mondo, cose, sfuse, schizzi, lanciNeve, Q: { casco: 4, cose: 18 }
})
const vicino = new Vector3(2,1,-5), lontano = new Vector3(60,1,-5)
function stessaPosa(h, m) {
  assert(h.visto)
  const reale = new Matrix4(), v = h.v.maglie.find(q => !q.pieno && (q.banda === undefined || q.banda === h.banda))
  assert(v.o.visible)
  v.o.getMatrixAt(h.i, reale)
  assert(reale.elements.every((x,i) => Math.abs(x-m.elements[i]) < 1e-5), 'salto al cambio di proprietario')
}
function figura(tipo, azione, oggetti) {
  const v = vesti(tipo, 3), c = new Corpo(new Posa(v.forma, v.scala), 3)
  c.pianta()
  c.riposo()
  c.quadro(dt, -1)
  return { corpo: c, dist: 1, m: {fa: azione}, gruppo, rif: { stato: 'festa' }, d: { fa: azione },
    cose: oggetti.map(([lato, tipo]) => ({ lato, tipo, h: cose.prendi(tipo) })) }
}
function spavento(p) {
  p.rif.stato = 'giu'
  p.lasciate = true
  persone.perde(p, .45, .6, .18, 'scivola')
  persone.posaCose(p, dt)
  for (const q of p.cose) {
    assert(!q.h.visto, q.tipo + ' rimasto sospeso')
    cose.lascia(q.h)
  }
}

// Il boccone viene comandato dalla forchetta. Non deve restare sospeso dopo il distacco.
for (const d of [1, 6]) {
  const p = figura('sciatore', 'siede', [['R','forchetta'], ['L','coltello']])
  p.dist = d
  Object.assign(p.m, { fa: 'mangia', tavolo: .783, quota: .472, centro: new Vector3(.5, 1.25, .6) })
  for (let i = 0; i < 10/dt; i++) {
    gestoTavola(p.corpo, 20+i*dt, p.m)
    p.corpo.quadro(dt, -1)
    persone.posaCose(p, dt)
    if (p.m.fasePasto > .3 && p.m.fasePasto < .4) break
  }
  assert(p.boccone?.visto)
  assert.equal(p.cose[0].h.banda, +(d > 4))
  spavento(p)
  assert.deepEqual(sfuse.tutte.map(q => q.tipo), ['forchetta','coltello'])
  for (const [i,q] of sfuse.tutte.entries()) stessaPosa(q.h, p.cose[i].mondo)
  for (let j = 0; j < 60; j++) sfuse.passo(dt, vicino)
  for (const q of sfuse.tutte) assert(q.c.p.every(Number.isFinite) && q.c.p[1] < .15)
  sfuse.azzera()
}

const coperta = figura('bagnante', 'coperta', [['X','coperta']])
Object.assign(coperta.m, { gancio: [4.45,1.75], avvolto: 1 })
persone.posaCose(coperta, dt)
assert(coperta.cose[0].h.visto)
spavento(coperta)
assert.equal(sfuse.tutte.length, 0)

// Il volo della palla resta a LanciNeve e l'urto non ne crea un'altra.
for (const tiro of [false, true]) {
  const p = figura('sciatore', 'neve', [['R','palla']])
  p.corpo.palla = true
  persone.posaCose(p, dt)
  const q = p.cose[0]
  assert(q.h.visto)
  if (tiro) {
    p.corpo.palla = false
    persone.posaCose(p, dt)
    stessaPosa(lanciNeve.voli[0].h, q.mondo)
  }
  spavento(p)
  assert.equal(lanciNeve.voli.length, +tiro)
  assert.equal(sfuse.tutte.length, 0)
  for (let i = 0; i < 65; i++) lanciNeve.passo(persone, dt)
  assert.equal(lanciNeve.voli.length, 0)
}
assert.equal(schizzi.n, 8)

// Le istanze della rastrelliera condividono la vasca con quelle smosse e tornano ai due livelli.
const tipi = ['sci4','tavola2','bastoncini1','boccale','posacenere','forchetta','piatto','giacca1L']
for (const tipo of tipi) {
  const f = /^(sci|tavola)/.test(tipo) ? appoggiaAsse(tipo, 0, 0, () => 0, .98, -.04)
    : { x: 0, y: .783, z: 0, su: 0, giro: .2, rollio: 0 }
  const m = new Matrix4().makeRotationFromEuler(new Euler(f.su, f.giro, f.rollio, 'YXZ'))
    .setPosition(f.x,f.y,f.z).premultiply(G.matrixWorld)
  const h = cose.prendi(tipo), q = { tipo, h, m, pieno: .6 }
  gruppo.posate = [q]
  cose.apparecchia(h,m,q.pieno)
  const livelli = tipo !== 'piatto'
  for (let i = 0; i < 2; i++) {
    gruppo.calma = gruppo.visto = 0
    assert.equal(cose.fermi.length, +livelli, tipo + ' registrato una volta')
    cose.guarda(vicino,4)
    if (i) await h.v.pronta
    cose.guarda(vicino,4)
    if (i) assert.equal(q.h.banda, 0, tipo + ' vicino')
    stessaPosa(q.h,m)
    if (i && livelli) {
      cose.guarda(vicino,0)
      assert.equal(q.h.banda,1,tipo + ' profilo leggero')
      cose.guarda(vicino,4)
      assert.equal(q.h.banda,0,tipo + ' ritorno al dettaglio')
    }
    const s = sfuse.smuovi(gruppo,q,[.34,.9,.5],[1,.2,.4])
    assert.equal(cose.fermi.length,0)
    assert.equal(q.h,null)
    if (tipo === 'piatto') assert.equal(sfuse.tutte.length,5)
    else stessaPosa(s.h,m)
    await h.v.pronta
    sfuse.passo(dt, vicino)
    const rotto = tipo === 'piatto' && i === 1
    if (rotto) sfuse.rompi(s, 4)
    // Anche se il rifugio è ormai lontano, l'oggetto finito davanti alla camera resta lì.
    gruppo.calma = gruppo.visto = 61
    if (tipo === 'forchetta') {
      s.c.p[0] = lontano.x
      for (let k=0; k<16; k++) sfuse.passo(dt, lontano)
      assert(!q.h && gruppo.smosso)
      s.c.p[0] = vicino.x
    }
    const perso = sfuse.lancia('forchetta', m, [0,0,0])
    for (let k=0; k<16; k++) sfuse.passo(dt, lontano)
    // Un piatto rotto resta rotto: il suo posto sul tavolo rimane vuoto.
    assert(rotto ? !q.h && q.via && !gruppo.smosso : q.h && !gruppo.smosso)
    assert(!perso.via && sfuse.tutte.every(t => t === perso || t.R.resto))
    if (rotto) assert([...sfuse.tutte, ...sfuse.riposti].some(t => t.tipo.startsWith('coccio')))
    if (rotto) { sfuse.azzera(); break }
    sfuse.azzera()
    assert.equal(cose.fermi.length, +livelli, tipo + ' riordinato')
    cose.guarda(lontano,4)
    assert.equal(q.h.banda, +livelli, tipo + ' lontano')
    stessaPosa(q.h,m)
  }
  if (q.h) cose.lascia(q.h)
}
// Camera fra le due soglie di 45 e 75 metri. Niente copie dopo il primo minuto.
const tipo = 'forchetta', m = new Matrix4().makeTranslation(0,.8,0)
const q = { tipo, h: cose.prendi(tipo), m, pieno: 1 }
gruppo.posate = [q]
gruppo.visto = 60
gruppo.calma = 0
cose.apparecchia(q.h,m)
sfuse.smuovi(gruppo,q,[.34,.9,.5],[1,.2,.4])
for (let i=0; i<2000; i++) {
  gruppo.calma += dt
  sfuse.passo(dt, lontano)
  assert.equal(cose.vasca(tipo).accesi,1)
  if (gruppo.calma <= 60) assert.equal(q.h,null)
}
assert.equal(sfuse.tutte.length,0)
assert.equal(cose.fermi.length,1)
cose.lascia(q.h)
assert.equal(roba('giacca1L'),roba('giacca1'))
assert.equal(roba('giacca1L').massa,.9)
for (const [tipo,v] of cose.vasche) {
  assert.equal(v.accesi,0,tipo)
  assert.equal(new Set(v.liberi).size,v.n,tipo)
}
sfuse.via()
cose.togli()
assert.equal(scena.children.length,0)
console.log('OK · presa e caduta delle posate, boccone, coperta, neve e doppio riordino di', tipi.length, 'accessori')
