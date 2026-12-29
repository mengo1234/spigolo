// node prove/pista56.mjs · BASE=/tmp/p56-old node prove/pista56.mjs
// Il confronto sostituisce in memoria solo gente-pista.js e corpi-pista.js, senza cambiare checkout.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { Vector3, Quaternion, Scene } from 'three'
import { pista56 } from './pista56-copione.js'

const base = process.env.BASE
if (base) {
  const sorgenti = new Map(['gente-pista.js', 'corpi-pista.js'].map(f => [f, readFileSync(base + '/' + f)]))
  registerHooks({ load(url, ctx, next) {
    const r = next(url, ctx)
    const source = sorgenti.get(url.slice(url.lastIndexOf('/') + 1))
    return source ? { ...r, source } : r
  } })
}
const { banco } = await import('./gente-scende.mjs')
const { sciatore } = await import('./figurante-pista.mjs')
const { INDICE } = await import('../src/persone-corpo.js')
const { AFFOLLA } = await import('../src/affollamento.js')
const { sarto } = await import('../src/folla.js')

// Da vicino leggiamo lo scheletro vero. Le maglie lontane non hanno ossa:
// applichiamo i pesi disegnati ai giunti di ciascuna sagoma di folla.js,
// compresi i puntali e la parte anteriore degli sci a 80 cm dal centro.
const V = () => new Vector3()
const nomi = ['Pelvis', 'Head', ...['Hand','Forearm','Calf','Foot'].flatMap(nome => ['L_', 'R_'].map(l => l + nome))]
const giunti = sarto.mosse(false, false).map(m => {
  const J = sarto.giunti(m)
  return [J.anca, J.testa, ...J.mani, ...J.gomiti, ...J.ginocchia, ...J.piedi.map(p => p.p),
    ...J.sci.map(s => V().set(0,0,.8).applyQuaternion(s.q).add(s.p)),
    ...J.bastoni.map(b => b.p.clone().addScaledVector(b.d.clone().normalize(), 1.113))]
})
for (const g of giunti.slice(1)) g.forEach((v, i) => v.sub(giunti[0][i]))
function leggi(n, q, dist) {
  const o = n.corpoVero
  if (o) {
    nomi.forEach((nome, i) => o.P.punto(q[i], INDICE[nome], 0, 0, 0))
    for (let i=0; i<2; i++) {
      q[10+i].set(0,0,.8).applyMatrix4(o.sci.m[i])
      q[12+i].set(0,-1.113,0).applyMatrix4(o.aste.m[i])
    }
  } else {
    const w = n.maglie[dist >= 60 ? 2 : 1].morphTargetInfluences
    giunti[0].forEach((v, i) => q[i].copy(v))
    for (let k=1; k<giunti.length; k++) if (w[k-1]) {
      for (let i=0; i<q.length; i++) q[i].addScaledVector(giunti[k][i], w[k-1])
    }
  }
}
function misura(tolleranza = 1e-7) {
  let massimo = 0, fermi = 0, totale = 0, velocita = 0, lungo = 0, fermo = 0
  return {
    aggiungi(delta, dt) {
      assert(Number.isFinite(delta))
      if (delta < tolleranza) { fermi++; fermo += dt; lungo = Math.max(lungo, fermo) } else fermo = 0
      massimo = Math.max(massimo, delta); velocita = Math.max(velocita, delta/dt); totale += delta
    },
    dati: () => ({ massimo, velocita, fermi, fermoMs: Math.round(lungo*1000), totale })
  }
}
const ritmi = { hz60: [1/60], misto: [.016,.049,.032,.012,.09,.04,.019,.016,.057,.024], hz12: [1/12] }
async function giro(metri, ritmo) {
  const A = new banco.AltriSciatori({ scena: new Scene(), percorsi: [{ p: s => [0,10-s], w: 14, lunga: 400 }], quanti: 1, altezza: (x,z) => .16*z })
  A.corpi.giro = 0
  A.corpi.Q.quanti = 0 // nessuna cucitura GPU. Il corpo con ossa viene montato qui sotto
  await new Promise(r => setImmediate(r))
  const { n, passo } = pista56(A, metri)
  const vicino = metri <= A.corpi.Q.entra
  if (vicino) {
    const { o } = sciatore(n.i, 2)
    n.corpoVero = o; o.n = n; n.corpo.add(o.g)
  }
  const pos = V(), rot = new Quaternion(), punti = giunti[0].map(V), prec = giunti[0].map(V)
  const misure = [misura(), misura(1e-5), misura(), misura(), misura()]
  const passi = ritmi[ritmo], corri = A.scia
  let pensieri = 0, quadri = 0, us = 0
  A.scia = function (...q) { pensieri++; return corri.call(this, ...q) }
  for (let i=0; i<60; i++) passo(1/60)
  pensieri = 0
  for (let t=0; t<30-1e-8;) {
    pos.copy(n.g.position); rot.copy(n.g.quaternion); leggi(n, prec, metri)
    const dt = Math.min(30-t, passi[quadri % passi.length])
    const inizio = performance.now()
    passo(dt); us += (performance.now()-inizio)*1000
    leggi(n, punti, metri)
    assert.equal(!!n.corpoVero, vicino)
    assert(n.g.visible && !n.giu && n.forma === 'scia')
    const picco = (da,a) => {
      let m = 0
      for (let i=da; i<a; i++) m = Math.max(m, punti[i].distanceTo(prec[i]))
      return m
    }
    const p = pos.distanceTo(n.g.position), r = rot.angleTo(n.g.quaternion)*180/Math.PI
    ;[p,r,picco(0,10),picco(10,12),picco(12,14)].forEach((d,i) => misure[i].aggiungi(d,dt))
    t += dt; quadri++
  }
  A.togli()
  const [posizione, rotazione, corpo, sci, bastoni] = misure.map(m => m.dati())
  return { metri, ritmo, vicino, quadri, pensieri, us: Math.round(us/quadri*10)/10, posizione, rotazione, corpo, sci, bastoni }
}
const risultati = []
for (const ritmo of Object.keys(ritmi)) for (const metri of [5,20,60,150]) {
  const r = await giro(metri, ritmo)
  risultati.push(r)
  console.log(JSON.stringify(r))
}
if (!base) for (const r of risultati) {
  assert(r.posizione.velocita < 22 && r.rotazione.velocita < 500)
  assert(r.corpo.totale > .5 && r.bastoni.totale > .5)
  for (const q of [r.posizione, r.rotazione, r.corpo, r.bastoni]) assert(q.fermi < r.quadri*.025)
  if (r.ritmo === 'hz60') {
    assert(r.corpo.massimo < .06 && r.bastoni.massimo < .22)
    if (r.metri > AFFOLLA.vicino + 1) assert(r.pensieri <= (r.metri > AFFOLLA.medio ? 151 : 451))
  }
}
