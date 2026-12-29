// node prove/misure-sagome.mjs — percorso vero di aggiungi, vestiForma e
// muovi. Confronta i tre dettagli della folla con il corpo individuale.
import assert from 'node:assert/strict'
import { Group, ShaderLib, Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { INDICE } from '../src/persone-corpo.js'
import { carattereDi } from '../src/cervello.js'
import { Posa } from '../src/persone-ossa.js'
import { misuraCapo } from '../src/persone.js'
import { vesti } from '../src/persone-guardaroba.js'
import { modella, sarto as F, officina as O, panniPista } from '../src/folla.js'
import { AltriSciatori } from '../src/gente-pista.js'
import { sceltaGente, geometriaPista } from '../src/attrezzi-gente.js'
import { formaSci } from '../src/attrezzi-grafiche.js'
import { formaInScala } from '../src/attrezzi-forme.js'

const V = () => new Vector3(), R = F.PARTE
const misure = { paia: 0, pose: 0, fissi: 0, maxPrima: 0, maxDopo: 0, teste: 0, prima: 0, dopo: 0 }
const dati = new Map(), attributi = new Map(), materiali = new Map()
const G = Object.assign(Object.create(AltriSciatori.prototype), {
  scena: new Group(), soccorsi: { forme: {} }, lista: [],
  F: {
    corporatura(i, c) { return O.CORPI[c] },
    figura(i, l, c, ferma) {
      const t = ferma ? 'fermo' : 'scia', id = t + c + l
      if (!dati.has(id)) {
        const g = O.indicizza(modella(t, c, l))
        dati.set(id, g)
        attributi.set(g, [...Object.values(g.attributes), ...g.morphAttributes.position, g.index])
      }
      if (!materiali.has(i)) materiali.set(i, O.materialePersona(panniPista(i, c)))
      return [dati.get(id), materiali.get(i)]
    }
  }
})

function programma(o) {
  function compila(m, fonte) {
    const s = { ...fonte, uniforms: {} }
    m.onBeforeCompile(s)
    assert.equal(s.vertexShader.split('attribute float tinta;').length, 2)
    assert(s.vertexShader.includes('transformed += asse'))
    assert(s.vertexShader.includes('transformed.y += corpo'))
    assert(Number.isFinite(s.uniforms.uBacino.value))
    return s.uniforms.uSagoma.value
  }
  const u = compila(o.material, ShaderLib.standard)
  assert.equal(compila(o.customDepthMaterial, ShaderLib.depth), u)
  return u
}

// Riproduce il passaggio immediatamente successivo ai morph target.
function applica(p, t, u, bacino = 0) {
  const d = t - Math.round(t)
  if (d <= 0) {
    const w = -10*d, capo = u[2].z
    p.y += bacino * Math.max(0,1-Math.abs(w-1)) + capo * Math.max(0,1-Math.abs(w-2))
    p.y += (.28*bacino + .72*capo) * Math.max(0,w-3)
  }
  else {
    const lato = +(d >= .25), tratto = (d - .125 - lato * .25) * 10
    p.addScaledVector(u[lato], tratto * (tratto > 0 ? u[2].x : u[2].y))
  }
  return p
}

const mozzo = V(), P = V(), a = V(), b = V()
function verifica(n, c, s, stato, singolo) {
  const C = O.CORPI[c], k = C.bimbo ? .73 : 1, ferma = stato === 'ferma'
  const f = formaInScala(formaSci(sceltaGente(n.i * 5 + 2, C.bimbo).sci))
  G.vestiForma(n, stato)
  const w = n.maglie[0].morphTargetInfluences
  const mosse = F.mosse(false, ferma).map(F.giunti)
  const u = programma(n.maglie[0])
  for (const [l, o] of n.maglie.entries()) {
    const g = o.geometry, z = g.userData.zone, { tinta } = g.attributes
    assert.equal(g, dati.get((ferma ? 'fermo' : 'scia') + c + l))
    assert.equal(programma(o), u)
    assert.equal(g.attributes.tinta.version, 1)
    assert([...Object.values(g.attributes), ...g.morphAttributes.position, g.index].every((x, i) => x === attributi.get(g)[i]))
    const da = z.findIndex(v => v >> 6 === R.sci)
    let fine = da
    while (fine < z.length && z[fine] >> 6 === R.sci) fine++
    const N = (fine - da) / 2
    assert(N > 0 && Number.isInteger(N))
    assert(z.some(q => q >> 6 === R.busto && (q & 63) < 2), 'elastico mancante al livello ' + l)
    const colori = new Map()
    for (let i = 0; i < z.length; i++) {
      const j = tinta.getX(i), zona = z[i] >> 6
      if (colori.has(z[i])) assert.equal(Math.round(j), colori.get(z[i]))
      colori.set(z[i], Math.round(j))
      if ([R.scarpa, R.guanto, R.bastone].includes(zona) || (zona === R.sci && (z[i] & 63) >= 2)) {
        assert.equal(Math.round(j), j, 'appoggio mosso')
        misure.fissi++
      }
    }
    const testa = z.findIndex(q => q >> 6 === R.viso)
    assert(testa >= 0)
    w.fill(0)
    G.pesi(n,w)
    if (!l) {
      const vicino = singolo.o.teste[1].position.y
      const prima = mosse[0].testa.y * k
      const dopo = applica(P.set(0, prima, 0), tinta.getX(testa), u).y
      misure.prima += Math.abs(vicino - prima)
      misure.dopo += Math.abs(vicino - dopo)
      misure.teste++
    }
    for (let j = 0; j < mosse.length; j++) {
      w.fill(0)
      if (j) w[j-1] = 1
      G.pesi(n, w)
      const J = mosse[j]
      for (let lato = 0; lato < 2; lato++) {
        const asse = a.set(0, 0, 1).applyQuaternion(J.sci[lato].q)
        assert(asse.distanceTo(u[lato]) < 1e-6)
        mozzo.copy(J.sci[lato].p).multiplyScalar(k)
        let avanti = -Infinity, dietro = Infinity, prima = -Infinity, fondo = Infinity
        for (let i = da + lato * N; i < da + (lato+1) * N; i++) {
          o.getVertexPosition(i, P).sub(mozzo)
          const z0 = P.dot(asse)
          prima = Math.max(prima,z0)
          fondo = Math.min(fondo,z0)
          const t = applica(P,tinta.getX(i),u).dot(asse)
          avanti = Math.max(avanti,t)
          dietro = Math.min(dietro,t)
        }
        assert(Math.abs(avanti - s * (f.avanti + .03)) < .0001)
        assert(Math.abs(dietro + s * (f.dietro - .03)) < .0001)
        if (!j) {
          const gVera = singolo.o.sci.geometry
          gVera.computeBoundingBox()
          const m = singolo.o.sci.m[lato], lim = gVera.boundingBox
          const lunghezza = a.set(0,0,lim.min.z).applyMatrix4(m).distanceTo(b.set(0,0,lim.max.z).applyMatrix4(m))
          misure.maxPrima = Math.max(misure.maxPrima,Math.abs(lunghezza - prima + fondo))
          misure.maxDopo = Math.max(misure.maxDopo,Math.abs(lunghezza - avanti + dietro))
        }
      }
      misure.pose++
    }
    // Lo spazzaneve e la curva non possono finire su un asse comune.
    if (!ferma) {
      G.muovi(n,.2,0,.7,0)
      for (let i = 0; i < 2; i++) {
        a.set(0,0,0)
        for (const [j, coeff] of [[0,.1],[1,.2],[14,.7]]) a.addScaledVector(b.set(0,0,1).applyQuaternion(mosse[j].sci[i].q), coeff)
        assert(a.distanceTo(u[i]) < .00001)
      }
    }
    misure.paia++
  }
}

// Ripresa di giacche-pista-studio, due gruppi di 26 passi a 60 Hz
// con la stessa velocità. Dai punti del corpo e dalle loro quote nella
// sagoma si misurano il ginocchio e la distanza anca-centro del casco.
const movimento = {}
function misura(k, vicino, prima, dopo) {
  const d = movimento[k] ??= { n: 0, prima: 0, dopo: 0 }
  d.n++
  d.prima += Math.abs(vicino-prima)
  d.dopo += Math.abs(vicino-dopo)
}
function profilo(n, tipo, spec, s) {
  const { o, n: persona, vai } = sciatore(n.i, G.livello(n), false, tipo)
  Object.assign(o, { P:new Posa(spec.forma,s), k:n.bimbo ? .73 : 1, capo:misuraCapo(spec.forma) })
  o.C.bimbo = n.bimbo
  Object.assign(persona, { tipo:carattereDi(n), ruolo:'scia', bimbo:n.bimbo, vc:8, v:8, fai:'riposa', plow:0, frenata:0 })
  n.vc = 8
  G.muovi(n,0)
  const { v, bacino, guida, k } = n.misura, J = guida.base
  const dopo = (p,w) => applica(p.clone().multiplyScalar(k), -.1*w, v, bacino.value)
  const testa = dopo(J.testa,2), anca = dopo(J.anca,1)
  const ginocchio = dopo(J.ginocchia[0],(J.ginocchia[0].y-.35)/(J.anca.y-.35))
  assert(anca.y > ginocchio.y && ginocchio.y > .35*k)
  const P = V(), Q = V(), gin = V()
  for (let passo = 0; passo < 52; passo++) {
    vai(1/60, passo<26 ? 3 : 16)
    o.P.punto(P,INDICE.L_Thigh,0,0,0)
    o.P.punto(Q,INDICE.R_Thigh,0,0,0)
    P.lerp(Q,.5)
    o.P.punto(gin,INDICE.L_Calf,0,0,0)
    const H = o.teste[1].position
    misura('capo', H.y, J.testa.y*k, testa.y)
    misura('anca', P.y, J.anca.y*k, anca.y)
    misura('ginocchio', gin.y, J.ginocchia[0].y*k, ginocchio.y)
    misura('busto', P.distanceTo(H), J.anca.distanceTo(J.testa)*k, anca.distanceTo(testa))
  }
}

for (let i = 0; i < 36; i++) {
  const c = i===5 ? 6 : i===6 ? 4 : i===8 ? 2 : [0,2,6,6][i%4], C = O.CORPI[c]
  const tipo = C.bimbo ? i%2 ? 'bambina' : 'bambino' : C.donna ? 'sciatrice' : 'sciatore'
  const spec = vesti(tipo, i*7+3, { cappello:true, casco:true })
  const s = spec.scala * (C.bimbo ? 1 : .96)
  const vero = sciatore(i,1,false,tipo)
  const id = sceltaGente(i*5+2,C.bimbo).sci
  Object.assign(vero.o, { P:new Posa(spec.forma,s), k:C.bimbo ? .73 : 1, capo:misuraCapo(spec.forma) })
  vero.o.C.bimbo = C.bimbo
  vero.o.sci.userData.forme = ['vicino','medio'].map(l => geometriaPista(id,l))
  vero.o.ferri.push(vero.o.sci)
  G.aggiungi('scia', c)
  const n = G.lista.at(-1)
  for (const stato of ['scia','ferma']) {
    vero.n.forma = stato
    vero.n.stato = stato === 'scia' ? 'scia' : 'fermo'
    vero.o.scioglie = 0
    vero.vai(0,16)
    verifica(n, c, s, stato, vero)
  }
  G.vestiForma(n, 'scia')
  G.muovi(n,0)
  assert.notEqual(n.misura.v[2].z, 0)
  profilo(n, tipo, spec, s)
}
// Due scene appena sovrapposte, medesimo indice e materiale della banca.
// La seconda figura frena senza cambiare la prima. Una volta liberata la
// prima scena si riutilizza il suo materiale, senza riapplicare lo shader.
const primo = G.lista[0], inizio = programma(primo.maglie[0])
const precedente = inizio.map(v => v.clone())
for (const libero of [false, true]) {
  if (libero) primo.maglie[0].material.dispose()
  const altra = Object.assign(Object.create(AltriSciatori.prototype), { ...G, lista: [], scena: new Group() })
  altra.aggiungi('scia', 0)
  const secondo = altra.lista[0]
  altra.muovi(secondo, 0, 0, .9, 0)
  for (const [k, m] of secondo.maglie.entries()) {
    assert.equal(m.geometry, primo.maglie[k].geometry)
    assert.equal(m.material === primo.maglie[k].material, libero)
    assert.equal(m.customDepthMaterial === primo.maglie[k].customDepthMaterial, libero)
    assert.equal(programma(m) === inizio, libero)
  }
  if (!libero) assert.deepEqual(inizio, precedente)
  secondo.maglie[0].material.dispose()
}
assert(misure.maxDopo < .0001)
assert(misure.dopo < .45 * misure.prima)
console.log(misure.paia, 'paia,', misure.pose, 'pose,', misure.fissi, 'vertici di contatto invariati')
console.log('Scarto massimo lunghezza mm', misure.maxPrima*1000, '→', misure.maxDopo*1000)
console.log('Scarto medio quota del capo mm', misure.prima*1000/misure.teste, '→', misure.dopo*1000/misure.teste)

for (const [k,d] of Object.entries(movimento)) {
  console.log(k,d.n, 'passi, scarto medio mm', d.prima*1000/d.n, '→', d.dopo*1000/d.n)
  assert(d.dopo < d.prima)
}
