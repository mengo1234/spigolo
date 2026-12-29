// node prove/sci-portasci.mjs
// Proviamo i due livelli del paio da vicino e la convivenza con le istanze lontane.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Group, Matrix4, Vector3, Triangle, Box3, Ray } from 'three'
import { OBB } from 'three/addons/math/OBB.js'
import { metti } from '../src/qualita.js'

const gancio = registerHooks({ load(url, contesto, poi) {
  const file = poi(url, contesto)
  if (url.endsWith('/folla.js')) return { ...file, source: file.source.toString().replace('banca ??= atlante().then', 'banca ??= Promise.resolve().then') }
  if (url.endsWith('/tavola-scena.js')) return { ...file, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...file, source: 'export const BRACCIA = null, posaIdeale = null' }
  return file
} })
const { Figuranti } = await import('../src/figuranti.js')
const { folla, modella, chiModella, vestito } = await import('../src/folla.js')
const { portata } = await import('../src/attrezzi-gente.js')
const { ORDINE_CABINA, equipaggio } = await import('../src/chi-sale.js')
const { POSTI_CABINA } = await import('../src/veicoli.js')
const { allaPorta } = await import('../src/imbarco-npc.js')
gancio.deregister()

const L = 150, K = { T: 360, n: 40, ogni: 9, da: -6.4, a: L + 6.4, quando: d => d / .9, passo: () => .9 }
const fig = new Figuranti({
  tipo: 'cabinovia', nome: 'Racines-Giovo', posti: 8, L, corsa: K, valle0: [0, 0], monte0: [0, L],
  suolo: () => 0, punto: s => [0, s], giro: () => 0, quota: () => 3.85,
}, new Group(), await folla())
await fig.pronti
const rack = fig.portasci, coppie = rack.coppie
// Si usa il materiale vero, il disegno su tela è verificato in imbarco-studio.
globalThis.document = { body: { dataset: {} }, fonts: { load: () => new Promise(() => {}) }, createElement: () => ({ getContext: () => ({ fillRect() {} }) }) }
const richieste = new Set(), abiti = new Set()
chiModella(async (serie, giacca, livello) => {
  if (serie === 'imbarco') {
    assert.equal(livello, 'vicino')
    assert(!abiti.has(giacca), 'Imbottitura richiesta due volte')
    abiti.add(giacca)
    return modella(serie, giacca, livello)
  }
  assert.equal(serie, 'portasci')
  const chiave = giacca + '-' + livello
  assert(!richieste.has(chiave), 'Stampo richiesto due volte')
  richieste.add(chiave)
  const g = modella(serie, giacca, livello)
  const base = portata(vestito(giacca).attrezzi.sci, { livello })
  assert.equal(g.index.count, base.index.count)
  for (const [k, a] of Object.entries(g.attributes)) {
    assert(a.array.every(Number.isFinite))
    assert.notEqual(a.array.buffer, base.attributes[k].array.buffer)
  }
  assert.notEqual(g.index.array.buffer, base.index.array.buffer)
  return g
})
const coda = new Vector3()
function verificaVano(g, c) {
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    coda.fromBufferAttribute(pos, i).applyMatrix4(c.su)
    if (coda.y < -3.335) assert(coda.x < 1.114 - .011, 'Coda oltre la sponda')
    for (const y of [-3.1, -3.3]) if (Math.abs(coda.y - y) < .02) {
      assert(Math.abs(coda.z - c.su.elements[14]) < .145 / 2 - .009, 'Coda sui denti')
    }
  }
}
for (const c of coppie) verificaVano(c.o.geometry, c)
const pronte = () => Promise.all(coppie.flatMap(c => Object.values(c.vicini).map(v => v.pronto)))
const centro = new Vector3(1.05, -2.54, 0), lontano = new Vector3(36, 0, 0)
const vicina = new Matrix4(), distante = new Matrix4().makeTranslation(18, 0, 0)
function dueCabine(occhio, livello) {
  metti(livello)
  rack.inizia(occhio)
  rack.pieni(vicina, 0)
  rack.pieni(distante, 0)
  rack.fine()
  return coppie.filter(c => c.primo?.visible).length
}
assert.equal(dueCabine(lontano, 'alta'), 0)
assert.equal(richieste.size, 0)
assert.equal(dueCabine(centro, 'leggera'), 0)
assert(coppie.every(c => c.o.count === 2))
await pronte()
for (const [livello, n] of [['leggera', 1], ['media', 2], ['alta', 4], ['ultra', 4], ['media', 2]]) {
  dueCabine(centro, livello)
  await pronte()
  assert.equal(dueCabine(centro, livello), n)
  let costo = 0
  for (const c of coppie) {
    const fini = Object.values(c.vicini).filter(v => v.o.visible)
    assert.equal(fini.length + c.o.count, 2)
    if (!fini.length) continue
    const g = c.primo.geometry
    verificaVano(g, c)
    assert(c.primo.matrix.equals(c.su))
    assert.equal(Object.keys(g.morphAttributes).length, 0)
    assert(Object.keys(g.attributes).length <= 16)
    costo += g.index.count / 3
    c.o.getMatrixAt(0, vicina)
    assert(vicina.elements[12] > 18)
    vicina.identity()
    for (const campo of ['min', 'max']) assert(Math.abs(g.boundingBox[campo].z - c.o.geometry.boundingBox[campo].z) < .00001)
  }
  assert(costo <= n * (livello === 'ultra' ? 20500 : 6000))
  console.log(livello, n, 'paia in primo piano,', costo, 'triangoli')
}
// Spostiamo l'occhio davanti a ogni singolo vano, tenendo tutte e quattro
// le coppie della prima cabina nel raggio. Solo quella di fronte deve cambiare.
const occhio = new Vector3()
for (const attesa of coppie) {
  occhio.setFromMatrixPosition(attesa.su)
  occhio.x += 1
  assert(coppie.every(c => new Vector3().setFromMatrixPosition(c.su).distanceTo(occhio) < 1.8))
  assert.equal(dueCabine(occhio, 'leggera'), 1)
  for (const c of coppie) {
    assert.equal(c.vicini.compatto.o.visible, c === attesa)
    assert(!c.vicini.vicino.o.visible)
    assert.equal(c.o.count, c === attesa ? 1 : 2)
  }
  assert(attesa.primo.matrix.equals(attesa.su))
  occhio.x += .801
  assert.equal(dueCabine(occhio, 'leggera'), 0)
}
assert.equal(richieste.size, 8)
assert.equal(dueCabine(lontano, 'ultra'), 0)

// Una squadra per cabina. Anche se cambia il livello di dettaglio, le
// coppie assegnate non devono saltare al vicino né restare sul veicolo vuoto.
const campioni = new Map()
for (let n=-100; n<=100; n++) campioni.set(equipaggio(fig.imp,n),n)
assert.deepEqual([...campioni.keys()].sort(),[0,2,4])
const prova = new Matrix4()
for (const livello of ['leggera','media','alta','ultra']) {
  metti(livello)
  for (const n of [4,2,0,2,4,0]) {
    const squadra = equipaggio(fig.imp,campioni.get(n))
    const presi = ORDINE_CABINA.slice(0,squadra)
    rack.inizia(centro)
    rack.pieni(vicina,0,squadra)
    rack.pieni(distante,0,2)
    rack.fine()
    for (const [i,c] of coppie.entries()) {
      const qui = presi.includes(i), la = ORDINE_CABINA.slice(0,2).includes(i)
      const fine = !!c.primo?.visible
      assert.equal(c.o.visible,c.o.count>0)
      assert.equal(c.o.count+Number(fine),Number(qui)+Number(la))
      if (fine) assert(qui && c.primo.matrix.equals(c.su))
      let a = 0, b = 0
      for (let j = 0; j < c.o.count; j++) {
        c.o.getMatrixAt(j,prova)
        if (prova.elements[12]>18) b++
        else a++
      }
      assert.equal(a+Number(fine),Number(qui))
      assert.equal(b,Number(la))
    }
  }
}
// L'istante 0 è riservato al giocatore. Per la prova delle quattro prese
// serve la squadra completa, come per le misure di imbarco-npc.mjs.
fig.imp.sempre = true

const p = new Vector3(), q = new Vector3(), palmo = new Vector3(), inv = new Matrix4(), t = new Triangle()
// Un unico parallelepipedo prenderebbe l'altezza della talloniera per
// tutta la lunghezza. Separiamo le spatole dalla zona degli attacchi.
function sezioni(g) {
  const tagli = [-1, -.46, -.215, .035, .26, .61, 1]
  const indice = g.index, pos = g.attributes.position
  return tagli.slice(1).map((b, i) => {
    const scatola = new Box3(), obb = new OBB(), facce = []
    for (let j = 0; j < indice.count; j += 3) {
      t.setFromAttributeAndIndices(pos, indice.getX(j), indice.getX(j + 1), indice.getX(j + 2))
      if (Math.max(t.a.z, t.b.z, t.c.z) < tagli[i] || Math.min(t.a.z, t.b.z, t.c.z) > b) continue
      facce.push(j)
      scatola.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c)
    }
    return { scatola, obb, facce, indice, pos }
  })
}
// Se due sezioni sono vicine, si controllano gli spigoli contro i
// triangoli reali. Lo spazio vuoto fra leva e lamina è molto ampio.
function contatto(a, ma, b, mb) {
  const relativa = new Matrix4().copy(mb).invert().multiply(ma)
  const r = new Ray(), primo = new Triangle(), secondo = new Triangle(), box = new Box3()
  function attraversa({ a, b, c }, tri) {
    for (const [da, aFine] of [[a, b], [b, c], [c, a]]) {
      r.origin.copy(da)
      r.direction.subVectors(aFine, da).normalize()
      if (r.intersectTriangle(tri.a, tri.b, tri.c, false, q) && da.distanceToSquared(q) <= da.distanceToSquared(aFine)) return true
    }
    return false
  }
  for (const i of a.facce) {
    primo.setFromAttributeAndIndices(a.pos, a.indice.getX(i), a.indice.getX(i + 1), a.indice.getX(i + 2))
    for (const p of [primo.a, primo.b, primo.c]) p.applyMatrix4(relativa)
    if (!b.scatola.intersectsTriangle(primo)) continue
    box.setFromPoints([primo.a, primo.b, primo.c])
    for (const j of b.facce) {
      secondo.setFromAttributeAndIndices(b.pos, b.indice.getX(j), b.indice.getX(j + 1), b.indice.getX(j + 2))
      if (box.intersectsTriangle(secondo) && (attraversa(primo, secondo) || attraversa(secondo, primo))) return true
    }
  }
  return false
}
for (const livello of ['alta', 'ultra']) {
  metti(livello)
  const ingombro = coppie.map(c => sezioni(c.vicini[livello === 'alta' ? 'compatto' : 'vicino'].o.geometry))
  for (const valle of [true, false]) {
    const s = valle ? -.2 : L - 1.2, lato = valle ? -1 : 1, istante = K.quando(s - K.da)
    const ancore = coppie.map(() => new Vector3())
    const presaDita = coppie.map(() => []), verso = []
    let giroDito = 0
    let corsa = 0, scartoDita = 0, campioni = 0, guanti = 0
    let distanza = 0, prese = 0, spalle = 0, pelle = 0, contatti = 0
    for (let fotogramma = 0; fotogramma <= 6 * 90; fotogramma++) {
      const u = fotogramma / 90 + .000001, ora = istante + lato * u
      const m = new Matrix4().makeRotationX(valle ? 0 : -.08556 * Math.exp(-.42 * u) * Math.cos(1.9 * u))
        .setPosition(2.5, 3.85, s + lato * u * .9)
      centro.set(4.4, 1.34, s + lato * u * .9)
      rack.inizia(centro)
      fig.oscillazione(0, m, 0, ora)
      fig.muovi(4.4, centro.z, ora, 0)
      if (!fotogramma) await Promise.all(coppie.map(c => c.abito?.pronto))
      rack.fine()
      for (const [i, c] of coppie.entries()) {
        const primo = c.primo.visible
        const qui = [fig.piedi[i], fig.piedi[i + 4]].filter(o => o.visible)
        const o = c.persona ?? fig.piedi[i]
        assert.equal(qui.filter(q => q.geometry === q.userData.con).length + Number(primo) + c.o.count,
          qui.length, 'Paio mancante o doppio sul posto ' + i + ' a ' + u)
        if (!primo) continue
        if (c.persona) {
          assert.equal(o.geometry, c.spalla)
          assert.equal(o.geometry.index, o.userData.senza.index)
          assert.equal(o.geometry.attributes.position, o.userData.con.attributes.position)
          spalle++
        }
        for (const parte of ingombro[i]) {
          const { scatola, obb } = parte
          obb.fromBox3(scatola).applyMatrix4(c.primo.matrix)
          for (let j = 0; j < i; j++) if (coppie[j].primo.visible) {
            assert(!ingombro[j].some(v => obb.intersectsOBB(v.obb) && contatto(parte, c.primo.matrix, v, coppie[j].primo.matrix)), 'Paia ' + i + ' e ' + j + ' a ' + u)
          }
        }
        const gesto = allaPorta(POSTI_CABINA[i], [3, 1, 2, 0][i], valle, u, .9)
        if (!gesto.presa) continue
        const fine = c.presa.fine
        o.getVertexPosition(fine - 27, palmo).lerp(o.getVertexPosition(fine, q), .5)
        const guanto = o.userData.senza.userData.manica
        if (guanto && !c.persona) {
          // Prima del contatto: niente inversioni improvvise delle dita a
          // metà strada se l'avambraccio gira dall'altra parte del busto.
          const dito = o.getVertexPosition(guanto.fine, q).sub(palmo)
          if (verso[i]) giroDito = Math.max(giroDito, verso[i].angleTo(dito))
          verso[i] = dito.clone()
        }
        if (gesto.presa !== 1 || gesto.trasporto === 0) continue
        palmo.applyMatrix4(o.matrix).applyMatrix4(inv.copy(c.primo.matrix).invert())
        // La mano può toccare la lamina eppure scorrerci sopra. Seguiamo
        // lo stesso centro durante il sollevamento e anche nel passo a terra.
        if (!ancore[i].lengthSq()) ancore[i].copy(palmo)
        corsa = Math.max(corsa, ancore[i].distanceTo(palmo))
        campioni++
        // Anche il pollice e le quattro dita devono restare avvolti sullo
        // stesso bordo, compreso il fotogramma in cui finisce lo scambio.
        if (guanto) {
          const { ditaDa, fine } = guanto
          assert(ditaDa > 0 && fine - ditaDa > 180)
          const posti = presaDita[i]
          for (let k = ditaDa; k <= fine; k++) {
            o.getVertexPosition(k, q).applyMatrix4(o.matrix).applyMatrix4(inv)
            const a = posti[k - ditaDa] ??= q.clone()
            scartoDita = Math.max(scartoDita, a.distanceTo(q))
          }
          guanti++
        }
        if (fotogramma % 5 || c.persona) continue
        const { index, attributes } = c.primo.geometry
        const facceVicine = [], manica = o.geometry.userData.manica
        let min = Infinity
        for (let j = 0; j < index.count; j += 3) {
          t.setFromAttributeAndIndices(attributes.position, index.getX(j), index.getX(j + 1), index.getX(j + 2))
          const d = t.closestPointToPoint(palmo, p).distanceTo(palmo)
          min = Math.min(min, d)
          if (manica && d < .074) facceVicine.push(t.clone())
        }
        // Anche la superficie visibile della mano deve toccare il paio.
        // Si misurano i vertici animati del guanto contro le facce degli sci
        // attorno al palmo, comprese le lamine. Nessun punto del manicotto.
        if (manica) {
          const z = o.userData.con.userData.zone
          let d = Infinity
          for (let k = manica.inizio; k <= manica.fine && d > .0001; k++) {
            if ((z[k] & 31) < 5) continue
            o.getVertexPosition(k, q).applyMatrix4(o.matrix).applyMatrix4(inv)
            if (q.distanceTo(palmo) > .066) continue
            for (const f of facceVicine) d = Math.min(d, f.closestPointToPoint(q, p).distanceTo(q))
          }
          contatti++
          pelle = Math.max(pelle, d)
        }
        prese++
        distanza = Math.max(distanza, min)
      }
    }
    console.log(livello, valle ? 'valle' : 'monte', { distanza, prese, spalle, pelle, contatti, corsa, campioni, scartoDita, guanti, giroDito })
    assert(campioni > 800 && corsa < .001, 'Il guanto scivola sul paio')
    assert(giroDito < .2, 'Il pollice cambia bruscamente verso a 90 Hz')
    assert(guanti > 400 && scartoDita < .001, 'Le dita scivolano lungo lo sci')
    assert(distanza < .03 && prese > 50 && spalle > 120)
    assert.equal(contatti, prese)
    assert(pelle < .001)
  }
}

assert.equal(abiti.size, 4)
