// node prove/gambe-tavola.mjs. Scheletro e scarponi reali, nessun renderer.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Posa, PRESE } = await import('../src/tavola-posa.js')
const { Anima } = await import('../src/anima.js')
const { slancio } = await import('../src/salto.js')
const { SOTTOPIEDE } = await import('../src/attacchi.js')
const { caratteri } = await import('../src/attrezzatura.js')

const V = (...x) => new Vector3(...x), rad = 180 / Math.PI
const posa = new Posa(tu)
await caratteri
assert(posa.T.scarponi.every(s => s.maglia.visible && s.maglia.geometry.index.count))
const picchi = {}
let tempo = 0, campioni = 0, prese = 0

function misura(nome, guardia, hz) {
  const max = picchi[nome] ??= {}, prec = [], dt = 1 / hz
  const anima = new Anima()
  anima.gioco = true
  const curva = nome === 'curva', presa = PRESE[nome], F = guardia === 'regular' ? 1 : -1
  const vy = slancio({ v: 11, attrezzo: 'tavola' }, 1, .53).su, durata = 2 * vy / 9.81
  for (let f = -Math.ceil(.58 * hz); f <= 1.5 * hz; f++) {
    const t = f * dt, volo = !curva && t > 0 && t < durata
    const e = curva ? 56 * Math.sin(t * Math.PI) : 0
    const trick = presa && { fatto:t >= .02, t:{ presa:nome }, aria:Math.min(durata,Math.max(0,t)), giu:Math.max(0,t-durata) }
    const d = { guardia, attrezzo:'tavola', spigolo:e, piega:.78 * e, aria:volo ? t : 0,
      carica:!curva && f <= 0 ? Math.min(1, (t + .58) * 2.1) : 0, vy:volo ? vy - 9.81 * t : 0,
      y:volo ? vy * t - 4.905 * t * t : 0, terreno:() => 0, v:11, trav:0, trick }
    const a = { ...anima.passo(posaIdeale(e), d, dt), tempo:tempo += dt }
    // Come inTavola, durante il trick usa le braccia grezze.
    if (presa) a.braccia = posaIdeale(e).braccia
    posa.applica(a, d, dt)
    if (presa && volo) {
      const j = F > 0 ? presa.mano : 1 - presa.mano
      const { gomito } = tu.atleta.braccia[j]
      const mano = tu.guanti[j].mano
      const scala = hz / 60
      if (prec.pugno) {
        max.giro = Math.max(max.giro ?? 0, prec.pugno.angleTo(mano.quaternion) * rad * scala)
        max.gomito = Math.max(max.gomito ?? 0, prec.gomito.distanceTo(gomito) * 100 * scala)
        max.manoCm = Math.max(max.manoCm ?? 0, prec.palmo.distanceTo(mano.position) * 100 * scala)
      }
      prec.pugno = mano.quaternion.clone()
      prec.palmo = mano.position.clone()
      prec.gomito = gomito.clone()
    }
    if (presa && volo && t > .5 && a.tocca >= .28) {
      const j = F > 0 ? presa.mano : 1 - presa.mano
      const mira = V().fromArray(posa.C.m[j])
      max.mano = Math.max(max.mano ?? 0, tu.punti.manine[j].distanceTo(mira) * 100)
      const {polso,gomito}=tu.atleta.braccia[j]
      max.polso = Math.max(max.polso ?? 0, polso.clone().sub(gomito).angleTo(V(0,0,-1).applyQuaternion(tu.guanti[j].mano.quaternion)) * rad)
      prese++
    }
    for (let i = 0; i < 2; i++) {
      const { anca:H, ginocchio:G, caviglia:A } = tu.atleta.gambe[i], lato = i ? 'R_' : 'L_'
      const tibia = G.clone().sub(A), g = tibia.clone().applyQuaternion(posa.C.fissi[i].clone().invert())
      const tib = tu.atleta.W[lato + 'Calf'].q, cos = tu.atleta.W[lato + 'Thigh'].q
      const leg = posa.T.attacchi[i], scarpa = tu.piedi[i]
      const suola = V(0, SOTTOPIEDE, 0).applyQuaternion(leg.quaternion).add(leg.position).applyQuaternion(posa.o.q).add(posa.o.centro)
      assert(scarpa.position.distanceTo(suola) < 1e-6)
      assert(scarpa.quaternion.angleTo(posa.o.q.clone().multiply(leg.quaternion)) < 1e-6)
      assert(A.distanceTo(V().fromArray(posa.C.p[i])) < .001)
      if (f >= 0) {
        const nota = (k, valore) => { assert(Number.isFinite(valore)); max[k] = Math.max(max[k] ?? 0, valore) }
        nota('piega', tibia.angleTo(H.clone().sub(G)) * rad)
        nota('caviglia', g.angleTo(V(0,1,0)) * rad)
        nota('laterale', Math.abs(Math.asin(g.x / g.length()) * rad))
        const durata = hz / 60 // variazione in un fotogramma equivalente a 60 Hz
        nota('passoCm', prec[i].G.distanceTo(G) * 100 * durata)
        nota('tibia', prec[i].tib.angleTo(tib) * rad * durata)
        nota('coscia', prec[i].cos.angleTo(cos) * rad * durata)
        nota('piede', prec[i].p.angleTo(posa.C.fissi[i]) * rad * durata)
      }
      prec[i] = { G, tib:tib.clone(), cos:cos.clone(), p:posa.C.fissi[i].clone() }
      campioni++
    }
  }
}

for (const hz of [30,60,90]) for (const guardia of ['regular','goofy']) {
  for (const nome of ['curva','atterraggio',...Object.keys(PRESE)]) misura(nome, guardia, hz)
}
for (const [nome, m] of Object.entries(picchi)) console.log(nome, Object.entries(m).map(([k,v])=>k+'='+v.toFixed(2)).join(' '))
console.log(campioni, 'gambe,', prese, 'prese')
assert(prese > 40)
for (const [nome,m] of Object.entries(picchi)) {
  assert(m.piega < (PRESE[nome] ? 160.5 : 159) && m.caviglia < 60, nome+' flessione')
  assert(m.laterale < 18, nome+' ginocchio fuori asse')
  const M = nome === 'method' // la tavola sale dietro la schiena e gira di 69 gradi (prima 50): piede, ginocchio e mano fanno più strada nello stesso tempo
  assert(m.passoCm < (M ? 6.7 : PRESE[nome] ? 6.5 : 4.4), nome+' salto del ginocchio')
  assert(m.tibia < (PRESE[nome] ? 12.5 : 11) && m.coscia < 14 && m.piede < (M ? 6 : 4.6), nome+' rotazioni della gamba')
  if (PRESE[nome]) {
    assert(m.giro < (M ? 25 : 21) && m.gomito < 23 && m.manoCm < 19, nome+' discontinuità del braccio')
    assert(m.mano < (nome === 'tail' ? 3 : 1) && m.polso < 35 /* in cm, a mezzo secondo da un salto corto (0,85 s): la coda è la più lontana e la mano sta ancora arrivando */, nome+' contatto')
  }
}

// L'anticipo e il rilascio del comando di salto non devono introdurre
// memoria nel percorso del corpo. Cambia la misura senza far scorrere
// il tempo e controlla che torni alla prima posizione nello stesso passo.
for (const guardia of ['regular','goofy']) for (const aria of [0,.03,.067,.16,.29]) {
  const d = { guardia, v:11, spigolo:0, piega:0, aria:0, carica:1 }
  posa.applica(posaIdeale(0),d,0)
  d.aria = aria
  if (aria) d.carica = 0
  function camera(piega, y) {
    const p = posaIdeale(0)
    p.piega = piega
    p.braccia = { ...p.braccia, sottoD:[0,y,Math.sqrt(1-y*y)] }
    posa.applica(p,d,0)
    return { a: V().fromArray(posa.C.a), mano: V().fromArray(posa.C.m[1]) }
  }
  const inizio = camera(44,0), scende = camera(65,0), saluta = camera(65,.8), fine = camera(44,0)
  assert(scende.a.y < inizio.a.y - .04)
  assert(saluta.mano.y > scende.mano.y + .19)
  assert(inizio.a.distanceTo(fine.a) < 1e-8 && inizio.mano.distanceTo(fine.mano) < 1e-8)
}
