// node prove/posate-rientro.mjs [copia precedente]
// Verifica l'ultimo passo e la discesa in panca dal primo quadro, con
// le geometrie vicine del gioco. Tavoli e posti di terrazza.js.
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { Persone } from '../src/persone.js'
import { POSATE } from '../src/posate-vicine.js'
import { caliciVicini } from '../src/calici-vicini.js'
import { boccaliTanti } from '../src/bevute.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

const forme = { ...POSATE, ...caliciVicini(null, null), boccale: boccaliTanti }, vertici = {}
for (const tipo of ['forchetta', 'coltello', 'vino', 'boccale', 'bombardino']) {
  vertici[tipo] = forme[tipo]().filter(([, , liquido]) => !liquido).map(([g]) => g.attributes.position.array)
}

const alTavolo = [
  ['mangia', 'forchetta', 'sciatore'], ['parla', 'bombardino', 'sciatrice'],
  ['beve', 'vino', 'montanaro'], ['canta', 'boccale', 'tirolese']
]
const matrice = new Matrix4(), punto = new Vector3(), polso = new Vector3()
function caso(scena, fps, azione, oggetto, persona, seme, birra, prima, rotazione = false) {
  const d = birra ? .55 : .78, centro = d - .02, bordo = centro - (birra ? .26 : .41)
  const dt = 1 / fps, alto = .783, giro = seme === 21 ? 0 : 1.7
  const spec = vesti(persona, seme), c = new Corpo(new Posa(spec.forma, spec.scala), seme)
  const lato = azione === 'canta' && seme === 53 ? 'L' : 'R'
  const oggetti = [{ tipo: oggetto, lato, h: { v: {}, m: new Matrix4() } }]
  if (azione === 'mangia') oggetti.push({ tipo: 'coltello', lato: 'L', h: { v: {}, m: new Matrix4() } })
  const p = {
    corpo: c, seme, d: { x: 0, z: 0, giro, y: 0, fa: 'siede' }, rientra: 1.2, dist: 1,
    gruppo: { G: { matrixWorld: new Matrix4() }, eroe: { x: 12, y: 0, z: 13 } },
    rif: { stato: 'festa' }, saluta: 0, riposoSaluto: 0, pieno: .9, cose: oggetti,
    m: { fa: azione, bicchiere: azione === 'mangia' ? -1 : lato === 'R' ? 1 : 0, quota: .472,
      tavolo: alto, centro: { x: centro*Math.sin(giro), y: 1.25, z: centro*Math.cos(giro) }, panca: { u: 0, v: -1, d } }
  }
  c.suolo = () => 0
  c.giro = giro
  if (rotazione) {
    c.giro += Math.PI
    c.x = -.19 * Math.sin(giro)
    c.z = -.19 * Math.cos(giro)
  }
  c.riposo()
  c.quadro(dt, -1)
  const misure = oggetti.map(({ tipo }) => ({ tipo, entrata: 1, seduta: 1, vel: 0, cambio: 0, prec: new Vector3() }))
  const inversa = new Matrix4().makeRotationY(-giro)
  let seduto = false, inizio = false
  for (let i = 1; i <= fps*3; i++) {
    p.t = 20 + i*dt
    p.m.b = p.t*2
    scena.vive(p, dt)
    c.quadro(dt, -1)
    scena.posaCose(p, dt)
    if (!c.siede && c.vz*c.vz + c.vx*c.vx > .001) inizio = true
    if (!prima && p.m.fasePasto > .14 && p.m.fasePasto < .535) assert.ok(c.siede && !c.carico)
    for (let h = 0; h < misure.length; h++) {
      const q = oggetti[h], m = misure[h], M = q.h.m
      const parte = c.siede ? 'seduta' : 'entrata'
      punto.setFromMatrixPosition(M)
      c.posa.punto(polso, q.lato + '_Hand')
      const presa = polso.distanceTo(punto) / c.k
      assert.ok(presa > .06 && presa < .16, 'oggetto separato dalla mano')
      if (i > 1) m.vel = Math.max(m.vel, punto.distanceTo(m.prec)*fps)
      if (c.siede && !seduto) m.cambio = punto.distanceTo(m.prec)
      m.prec.copy(punto)
      const e = matrice.multiplyMatrices(inversa, M).elements
      for (const a of vertici[q.tipo]) for (let j = 0; j < a.length; j += 3) {
        const z = a[j]*e[2] + a[j+1]*e[6] + a[j+2]*e[10] + e[14]
        if (z < bordo || z > 2*centro-bordo) continue
        const y = a[j]*e[1] + a[j+1]*e[5] + a[j+2]*e[9] + e[13]
        m[parte] = Math.min(m[parte], y - alto)
      }
    }
    if (c.siede) seduto = true
  }
  assert.ok(inizio && seduto && !p.rientra && !p.arrivoTavola && !c.carico)
  if (!prima) for (const m of misure) {
    const caso = JSON.stringify({ seme, fps, birra, ...m })
    assert.ok(m.entrata > 0 && m.seduta > 0, 'sotto il piano ' + caso)
    assert.ok(m.vel < 2.8 && m.cambio*fps < 1.3, 'scatto ' + caso)
  }
  return misure
}

function misura(Classe, prima) {
  const scena = Object.assign(Object.create(Classe.prototype), {
    Q: { cose: 14, casco: 8 }, cose: { metti(h, M) { h.m.copy(M) }, prendi() { return null } },
    schizzi: { butta() {} }
  })
  const tutti = []
  for (const fps of [20, 30, 60]) for (const seme of [21, 53, 77]) for (const birra of [false, true])
    for (const opzioni of alTavolo) tutti.push(...caso(scena, fps, ...opzioni, seme, birra, prima))
  const mm = x => Math.round(x*10000)/10
  console.log(prima ? 'Prima' : 'Dopo', tutti.length, 'oggetti')
  console.table(Object.keys(vertici).map(tipo => {
    const q = tutti.filter(x => x.tipo === tipo)
    return { tipo, ingresso_mm: mm(Math.min(...q.map(x => x.entrata))), seduta_mm: mm(Math.min(...q.map(x => x.seduta))),
      sotto: q.filter(x => x.entrata < 0 || x.seduta < 0).length,
      velocita_m_s: Math.max(...q.map(x => x.vel)).toFixed(2), cambio_mm: mm(Math.max(...q.map(x => x.cambio))) }
  }))
  if (!prima) {
    const giro = []
    for (const birra of [true, false]) for (const opzioni of alTavolo)
      giro.push(...caso(scena, 60, ...opzioni, 77, birra, false, true))
    console.log('Mezzo giro su due panche', giro.length, 'oggetti, cambio del riferimento in mm',
      mm(Math.max(...giro.map(x => x.cambio))))
  }
}
if (process.argv[2]) misura((await import(pathToFileURL(process.argv[2] + '/src/persone.js'))).Persone, true)
misura(Persone, false)
