// node prove/inerzia-gente.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi, INDICE } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { AZIONI, Corpo } from '../src/movimenti.js'
import { Caduta } from '../src/cadere.js'
import { rialzati } from '../src/rialzarsi.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

const estremi = ['Pelvis', 'Spine', 'Neck', 'Head', ...['L','R'].flatMap(l => ['UpperArm','Forearm','Hand','Thigh','Calf','Foot'].map(n => l+'_'+n))]
const massimi = {}, picchi = {}
let scarto = 0, botta = 0, sotto = 0
const punto = {}
for (let n = 0; n < 16; n++) {
  const d = vesti(n % 2 ? 'sciatore' : 'montanaro', n + 4)
  const P = new Posa(d.forma, d.scala), c = new Corpo(P, 1 + n * 1.37), dt = 1/60
  const pend = n % 3 === 0 ? .3 : 0
  c.x = c.y = c.z = c.giro = 0
  c.suolo = (x,z) => -z * pend
  const m = {}
  for (let j = 0; j < 60; j++) { AZIONI.sta(c, 5 + j*dt, m); c.quadro(dt, -1) }
  const v = 1.4 + (n%5)*1.1
  const k = c.cade = new Caduta(c,{vx:v*Math.sin(n*2.7),vz:v*Math.cos(n*2.7),vy:n%4 ? 0 : 2.3,scivola:n%4===2})
  c.fermi = true
  const ultimo = P.q.slice()
  let fermo = false
  for (let j = 0; j < 300; j++) {
    fermo = k.avanti(c,dt,c.suolo)
    AZIONI.giu(c, 6 + j * dt,{ang:1,verso:k.prono?1:-1,muove:0})
    c.quadro(dt,-1)
    for (const osso of estremi) {
      P.punto(punto, osso)
      sotto = Math.max(sotto, c.suolo(punto.x, punto.z) - punto.y)
      const i=INDICE[osso]*4
      let dot=0
      for(let a=i;a<i+4;a++) dot+=P.q[a]*ultimo[a]
      const angolo = 360/Math.PI*Math.acos(Math.min(1, Math.abs(dot)))
      const voce=osso.replace(/^[LR]_/, '')
      if(angolo>(massimi[voce]||0)) {massimi[voce]=+angolo.toFixed(2);picchi[voce]=[n,j]}
    }
    ultimo.set(P.q)
  }
  assert(fermo && k.dorme && k.a > 0 && k.a < 1.7)
  assert(Number.isFinite(k.botta) && k.botta > 0)
  botta = Math.max(botta, k.botta)
  const punti = estremi.map(osso => { const u = {}; P.punto(u, osso); return u })
  k.finita(c)
  P.giro = c.giro
  for (const [j, osso] of estremi.entries()) {
    const u = {}, prima = punti[j]
    P.punto(u, osso)
    scarto = Math.max(scarto, Math.hypot(u.x - prima.x, u.y - prima.y, u.z - prima.z))
  }
}
console.log('Rotazione massima per fotogramma a 60 Hz in gradi', massimi)
console.log('Scarto al riallineamento in metri e impatto massimo in m/s', { scarto, botta })
if (!process.argv.includes('--misura')) {
  for (const osso of Object.keys(massimi)) {
    const limite = ['Hand', 'Foot'].includes(osso) ? 16 : 40
    assert(massimi[osso] < limite, osso + ' a ' + picchi[osso].join('/'))
  }
  assert(scarto < .01)
}

// I casi critici di cadute-gente, con la medesima fase iniziale del passo.
// Controlliamo anche la transizione verso la cattura di chi si rialza.
const appoggi = ['Pelvis', 'Head', 'Neck', ...['L', 'R'].flatMap(l => ['Hand', 'Calf', 'Foot', 'UpperArm', 'Forearm'].map(o => l + '_' + o))]
const spinte = [[0, 1.6], [0, -1.6], [1.6, 0], [-3, 1.5], [2.5, 3.2], [0, -4], [0, 2, true], [1, .4], [3, -4, false, 3.2]]
let alto = 0, n = 0
for (const dt of [1/60, .05, .12]) for (const pend of [0, .3]) for (const [vx, vz, scivola, vy = 0] of spinte) {
  n++
  const d = vesti(n % 3 === 1 ? 'montanaro' : 'sciatore', n % 7)
  const P = new Posa(d.forma, d.scala), c = new Corpo(P, n * 1.37 + 1)
  c.x = c.y = c.z = c.giro = 0
  c.suolo = (x, z) => -z * pend
  const m = {}, p = {}
  let t = 5
  function quadro(k, steso = false) {
    t += dt
    if (k) {
      k.avanti(c, dt, c.suolo)
      AZIONI.giu(c, t, { ang: 1, verso: k.prono ? 1 : -1, muove: 0 })
    } else AZIONI.sta(c, t, m)
    c.quadro(dt, -1)
    for (const osso of appoggi) {
      P.punto(p, osso)
      const h = p.y - c.suolo(p.x, p.z)
      sotto = Math.max(sotto, -h)
      if (steso && (osso === 'Head' || osso === 'Pelvis' || osso.endsWith('UpperArm'))) alto = Math.max(alto, h)
    }
  }
  for (let j = 0; j < 1 / dt; j++) quadro()
  c.fermi = true
  const k = c.cade = new Caduta(c, { vx, vz, vy, scivola })
  for (let tempo = 0; tempo < 5; tempo += dt) quadro(k, tempo + dt >= 5)
  const verso = k.finita(c)
  c.cade = null
  rialzati(c, verso)
  c.fermi = false
  const durata = c.leva.T
  for (let tempo = 0; tempo < durata + .3; tempo += dt) quadro()
  P.punto(p, 'Head')
  assert(p.y - c.suolo(p.x, p.z) > 1.2, 'Non si rialza nel caso ' + n)
}
console.log('Passaggio alla levata, profondità e altezza massime in metri', { sotto, alto })
if (!process.argv.includes('--misura')) {
  assert(sotto <= .0001, 'Un arto entra nella neve')
  assert(alto <= .46, 'Busto ancora puntellato dopo cinque secondi')
}
