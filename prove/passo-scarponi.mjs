// node prove/passo-scarponi.mjs
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { Vector3, Quaternion } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'

const { passoScarponi, avanzaScarponi } = await import('../src/passo-scarponi.js')
const { geometriaScarpone, DA_SCI, DA_TAVOLA, SUOLA_SCI } = await import('../src/scarponi.js')
const { Posa } = await import('../src/tavola-posa.js')
const { caratteri } = await import('../src/attrezzatura.js')
const { Passi, andatura, fotogramma, cadenza, aTerraPer } = await import(existsSync('src/posa-piedi.js') ?'../src/posa-piedi.js':'./uscite/posa-piedi.js')
const T = new Posa(tu).T
await caratteri
const V = (...a) => new Vector3(...a), vettore = V()
const nascosta = {aperti: [1, 1], centro: V(0, -9, 0), q: new Quaternion(), z: [-.27, .27], gira: [0, 0]}
const suole = new Map()
function suola(tavola, i) {
  const chiave = tavola+':'+i
  if (!suole.has(chiave)) {
    const id = Object.keys(tavola ? DA_TAVOLA : DA_SCI)[0]
    const g = geometriaScarpone(id, i ? 1 : -1, 0), p = g.attributes.position
    const a = []
    for (let k = 0; k < p.count; k++) if (p.getY(k) < (tavola ? 0 : SUOLA_SCI)+.016) a.push(V().fromBufferAttribute(p, k))
    assert(a.length > 40)
    suole.set(chiave, a)
  }
  return suole.get(chiave)
}
const livelli = { battuta: [0, 0, 0], fresca: [1, 0, .24], ghiaccio: [0, 1, 0], legno: [0, 0, 0] }
let tempo = 0, appoggi = 0, fotogrammi = 0
function ciclo(attrezzo, tipo, v, hz, sx, sz, prima = false) {
  const tavola = attrezzo === 'tavola'
  T.metti(tavola)
  const [fresca, gelo, affondo] = livelli[tipo], d = {attrezzo, fresca, gelo, affondo, v}
  const dt = 1/hz, rotta = .39, vx = v*Math.sin(rotta), vz = -v*Math.cos(rotta)
  const neve = (x, z) => x*sx+z*sz
  const o = {x : 0, z : 0, rotta, vx, vz, v, alza : Math.min(.2, .75*affondo), suola : tavola ? .13 : undefined, t : 0}
  const P = new Passi(), F = fotogramma(), pedone = {d, passi: P, neve, dentro: tipo === 'legno'}
  P.metti(o)
  const hist = [], m = {appoggi: 0, luce: 0, sotto: 0, recupero: -Infinity, anca: 0, rot: 0, caviglia: 0, piega: 0}
  for (let f = 0; f <= hz*2.15; f++) {
    fotogrammi++
    o.x += dt*vx
    o.z += dt*vz
    o.t += dt
    const primaPasso = P.p.map(f => [f.giu, f.x, f.z, f.r])
    if (prima) P.passo(dt, o)
    else avanzaScarponi(pedone, dt, o, undefined, cadenza, aTerraPer)
    for (let i = 0; i < 2; i++) {
      const f = P.p[i]
      if (f.giu && primaPasso[i][0]) assert.deepEqual([true, f.x, f.z, f.r], primaPasso[i])
    }
    assert.equal(o.vx, vx)
    assert.equal(o.vz, vz)
    o.y = neve(o.x, o.z)
    o.quota = Math.min(o.y, ...P.p.map(f => neve(f.x, f.z)))
    andatura(F, P, o, neve)
    const impronte = P.p.map(f => [f.x, f.z, f.su, f.r])
    if (!prima) passoScarponi(F, pedone, o, aTerraPer(v))
    assert.deepEqual(P.p.map(f => [f.x, f.z, f.su, f.r]), impronte)
    tu.applica({...posaIdeale(0), tempo: tempo += dt, caduto: F, sparisce: [1, 1], scalzo: 1, mani: ['sciolta','sciolta']})
    if (tavola) T.segui(nascosta)
    for (let i = 0; i < 2; i++) {
      const piede = tu.piedi[i], q = piede.quaternion, p = piede.position
      const {ginocchio: g, caviglia: c} = tu.atleta.gambe[i]
      const a = rotta, cos = Math.cos(a), sin = Math.sin(a)
      let luce = Infinity
      for (const punto of suola(tavola, i)) {
        const u = vettore.copy(punto).applyQuaternion(q).add(p)
        const y = neve(o.x+cos*u.x-sin*u.z, o.z+sin*u.x+cos*u.z)
        luce = Math.min(luce, o.quota+u.y-y)
      }
      const asse = V().subVectors(g, c).applyQuaternion(q.clone().invert())
      const tibia = Math.atan2(-asse.z, asse.y)
      const piega = V().subVectors(g, c).angleTo(tu.punti.ank[i].clone().sub(g))
      if (f > hz*.86) {
        if (P.p[i].giu) {
          m.appoggi++
          m.luce = Math.max(m.luce, luce)
          m.sotto = Math.min(m.sotto, luce)
        } else m.recupero = Math.max(m.recupero, luce-affondo)
        m.rot = Math.max(m.rot, q.angleTo(hist[i].q)*hz/60)
        m.anca = Math.max(m.anca, Math.abs(hist[i].y-(tu.punti.anche.y+o.quota-o.y))*hz/60)
        m.caviglia = Math.max(m.caviglia, Math.abs(tibia))
        m.piega = Math.max(m.piega, piega)
      }
      hist[i] = {q: q.clone(), y: tu.punti.anche.y+o.quota-o.y}
    }
  }
  if (!prima) {
    assert(m.appoggi >= 18)
    appoggi += m.appoggi
    assert(m.sotto > -.0007,'battistrada sotto il piano di appoggio')
    assert(m.luce < (fresca ? .071 : .0007),'tacco e punta in aria')
    assert(m.recupero > .021,'la punta resta sotto la neve nel recupero')
    assert(m.anca < .036 && m.rot < .19 && m.piega < 2.32 && m.caviglia < .82, JSON.stringify(m))
    assert(F.fissi.every(q => Math.abs(q.length()-1) < 1e-6))
  }
  pedone.volo = .2
  passoScarponi(F, pedone, o, aTerraPer(v))
  assert.equal(F.fissi, null)
  pedone.volo = 0
  d.caduta = {}
  const primaCaduta = JSON.stringify(F)
  passoScarponi(F, pedone, o, aTerraPer(v))
  assert.equal(JSON.stringify(F), primaCaduta)
  return m
}
for (const a of ['sci','tavola']) {
  const passi = {}
  for (const tipo of Object.keys(livelli)) {
    const p = ciclo(a, tipo, 1.35, 60, .082, -.089, true)
    const m = passi[tipo] = ciclo(a, tipo, 1.35, 60, .082, -.089)
    if (tipo === 'fresca') assert(m.recupero > p.recupero)
    if (tipo === 'battuta') assert(m.luce < p.luce && m.sotto > p.sotto)
    assert(m.anca < p.anca)
    console.log(a, tipo,'prima/dopo in mm, appoggio minimo, recupero, spostamento del bacino',
      ...[p.sotto, m.sotto, p.recupero, m.recupero, p.anca, m.anca].map(x => (x*1000).toFixed(2)))
  }
  assert(passi.ghiaccio.recupero < passi.legno.recupero && passi.legno.recupero < passi.battuta.recupero)
  assert(passi.fresca.piega > passi.battuta.piega+.5)
  for (const [v, tipo] of [[.72,'battuta'], [.87,'fresca'], [1.55,'battuta'], [2.2,'ghiaccio'], [3.1,'battuta'], [5,'battuta']]) {
    const m = ciclo(a, tipo, v, 30, -.14, .055)
    console.log(a, tipo, v,'m/s, massimi in radianti di piega e flessione nel gambale', m.piega.toFixed(3), m.caviglia.toFixed(3))
  }
}
console.log(fotogrammi,'fotogrammi,', appoggi,'appoggi con il nuovo passo')

// Arresto a metà del recupero, cambio di direzione e di manto. Qui
// misuriamo direttamente gli obiettivi delle gambe nelle transizioni.
const S = (a, b, x) => {const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t)}
for (const attrezzo of ['sci','tavola']) for (const hz of [30, 60, 120]) {
  const passi = new Passi(), d = {attrezzo}, neve = (x, z) => .06*x-.02*z, pedone = {passi, d, neve}, dt = 1/hz
  const o = {x : 0, z : 0, rotta : 0, v : 0, vx : 0, vz : 0, t : 0, suola : attrezzo === 'tavola'?.13 : undefined}, F = fotogramma()
  passi.metti(o)
  let angolo = 0, spostamento = 0, arresto = 0, anca = 0, prima, orme = 0
  for (let f = 0; f <= hz*10; f++) {
    const t = o.t = f/hz
    o.v = 1.6*S(.2, 1.3, t)*(1-S(8, 9.3, t))+2.7*S(4, 5.3, t)*(1-S(6, 7.3, t))
    o.rotta = .7*Math.sin(t*1.35)
    o.vx = o.v*Math.sin(o.rotta)
    o.vz = -o.v*Math.cos(o.rotta)
    o.x += dt*o.vx
    o.z += dt*o.vz
    d.fresca = S(1, 2.1, t)*(1-S(3, 4, t))
    d.gelo = S(6, 7.1, t)*(1-S(8, 9, t))
    d.affondo = .28*d.fresca
    o.alza = Math.min(.2, d.affondo*.75)
    avanzaScarponi(pedone, dt, o, () => orme++, cadenza, aTerraPer)
    o.y = neve(o.x, o.z)
    o.quota = Math.min(o.y, ...passi.p.map(f => neve(f.x, f.z)))
    andatura(F, passi, o, neve)
    passoScarponi(F, pedone, o, aTerraPer(o.v))
    const dopo = {q: F.fissi.map(q => q.clone()), y: F.a[1]+o.quota-o.y, p: F.p.map(p => V().fromArray(p))}
    if (prima) {
      anca = Math.max(anca, Math.abs(dopo.y-prima.y)*hz/60)
      for (let i = 0; i < 2; i++) {
        angolo = Math.max(angolo, dopo.q[i].angleTo(prima.q[i])*hz/60)
        const distanza = dopo.p[i].distanceTo(prima.p[i])*hz/60
        spostamento = Math.max(spostamento, distanza)
        if (o.v < .16) arresto = Math.max(arresto, distanza)
      }
    }
    prima = dopo
  }
  console.log(attrezzo, hz,'Hz, orme', orme,'arresto mm', Math.round(arresto*1000))
  assert(orme >= 15 && angolo < .18 && anca < .039 && spostamento < .11 && arresto < .034)
}
