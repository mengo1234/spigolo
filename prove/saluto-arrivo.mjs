// node prove/saluto-arrivo.mjs [copia precedente]
// Chi arriva da dietro, chi saluta in gruppo, chi ha le mani occupate.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { caricaCorpi } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { gestoSorso } from '../src/gesto-sorso.js'
import { B, Corpo } from '../src/movimenti.js'
import { Persone } from '../src/persone.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

function ospite(seme, fa, cose, bicchiere, gruppo) {
  const d = vesti(seme % 2 ? 'sciatore' : 'tirolese', seme)
  const c = new Corpo(new Posa(d.forma, d.scala), seme)
  return {
    corpo: c, seme, gruppo, cose, saluta: 0, riposoSaluto: 0, t: 0,
    d: { fa, giro: 0 }, m: { bicchiere, b: 0 }
  }
}

function prova(vive, hz, seme, angolo, fa, cose = [], bicchiere = -1) {
  const dt = 1 / hz, g = { eroe: { x: 0, y: 0, z: 8 }, accolti: 0, musica: true }
  const p = ospite(seme, fa, cose, bicchiere, g), c = p.corpo
  const p0 = [{}, {}], p1 = {}, altezze = [0, 0]
  let rientro = 0, velocita = 0, rotazione = 0, palmo = 0, capo = 0, prima, offerta, destro, attesa, occhi, giro
  for (let i = -hz; i < 7 * hz; i++) {
    const t = i * dt
    if (i >= 0) {
      const a = angolo + .013 * Math.sin(20 * t)
      const r = bicchiere >= 0 && t >= 1.8 && t <= 2.6 ? .42 : 2
      g.eroe.x = Math.sin(a) * r
      g.eroe.z = Math.cos(a) * r
    }
    const da = c.giro, testa = c.X[B.ty]
    p.t = 24 + t
    p.m.b = 2 * t
    vive.call({ t: p.t }, p, dt)
    if (bicchiere >= 0) gestoSorso(c, p.t, p.m, p, fa)
    const b = bicchiere ? B.R : B.L
    if (i >= 0 && p.saluta > 0) {
      offerta ??= p.benvenuto?.fa ?? p.m.saluto
      if (p.saluta < .11 && p.benvenuto?.fa === 'saluta') {
        rientro = Math.max(rientro, c.T[(p.benvenuto.mano ? B.R : B.L)+1])
      }
      destro ??= p.benvenuto?.mano
      if (p.benvenuto?.gesto != null) attesa ??= t
      if (Math.abs(c.T[B.gx]) > 5) occhi ??= t
      if (Math.abs(c.giro) > .02) giro ??= t
      if (bicchiere >= 0 && p.benvenuto) {
        assert.equal(c.T[b+12].toFixed(2), '0.26')
        if (t > 1.9 && t < 2.5) assert.ok(c.T[b+2] < .28)
      }
      if (fa === 'fuma') assert.ok(c.T[B.R+1] <= 1.5)
      const normale = c.T[B.R+9]
      if (prima !== undefined) palmo = Math.max(palmo, Math.abs(normale - prima))
    }
    prima = c.T[B.R+9]
    c.quadro(dt, -1)
    assert.ok(c.posa.P.every(Number.isFinite))
    if (i >= 0) {
      rotazione = Math.max(rotazione, Math.abs(c.giro - da) * hz)
      capo = Math.max(capo, Math.abs(c.X[B.ty] - testa) * hz)
    }
    for (let j = 0; j < 2; j++) {
      const o = p0[j]
      c.posa.punto(p1, j ? 'R_Hand' : 'L_Hand')
      if (i >= 0 && p.saluta > 0) {
        velocita = Math.max(velocita, Math.hypot(p1.x-o.x, p1.y-o.y, p1.z-o.z) * hz)
        altezze[j] = Math.max(altezze[j], p1.y / c.k)
      }
      Object.assign(o, p1)
    }
  }
  return { hz, seme, rientro, offerta, destro, altezze, velocita, rotazione, palmo, capo, attesa, occhi, giro }
}

const retro = [60, 3, Math.PI, 'sta']
if (process.argv[2]) {
  const { Persone: Ieri } = await import(pathToFileURL(process.argv[2] + '/src/persone.js'))
  console.log('Prima', prova(Ieri.prototype.vive, ...retro))
}
const vive = Persone.prototype.vive
const campioni = []
for (const hz of [10, 30, 60, 90]) for (const [seme, a, fa, cose, mano] of [
  [3, Math.PI, 'sta'], [7, -1.6, 'sta'], [12, .8, 'sta', [{ lato: 'T', tipo: 'casco0' }]],
  [15, .12, 'fuma', [{ lato: 'R', tipo: 'sigaretta' }]],
  [5, .15, 'balla'], [19, -.3, 'parla', [{ lato: 'R', tipo: 'boccale' }], 1],
  [21, .5, 'parla', [{ lato: 'L', tipo: 'boccale' }], 0]
]) {
  const q = prova(vive, hz, seme, a, fa, cose, mano)
  assert.ok(q.rotazione < 2.8 && q.velocita < 4.4 && q.capo < 290, JSON.stringify(q))
  assert.ok(q.palmo * hz < 4.2)
  assert.ok(q.rientro < (fa === 'fuma' ? 1.11 : .99), JSON.stringify(q))
  if (Math.abs(a) > 1) assert.ok(q.occhi < q.giro && q.giro < q.attesa)
  if (seme === 5) assert.equal(q.offerta, 'acclama')
  else if (mano !== undefined) assert.equal(q.offerta, 'offre')
  else {
    assert.equal(q.offerta, 'saluta')
    assert.ok(q.altezze[q.destro] > 1.65)
    if (fa === 'fuma') assert.equal(q.destro, 0)
  }
  campioni.push(q)
}
const g = { eroe: { x: 0, y: 0, z: 2 }, accolti: 0, musica: false }
const gruppo = [1, 2, 3, 4, 5].map(i => ospite(i, 'sta', [], -1, g))
const tempi = []
for (let i = 0; i < 80; i++) for (const p of gruppo) {
  const prima = p.saluta
  p.t = i / 60
  vive.call({ t: p.t }, p, 1 / 60)
  p.corpo.quadro(1 / 60, -1)
  if (p.saluta > 0 && prima <= 0) tempi.push(p.t)
}
assert.equal(tempi.length, 4)
assert.ok(tempi.every((t, i) => !i || t - tempi[i-1] >= .16))
assert.deepEqual([...new Set(campioni.filter(q => q.offerta === 'saluta').map(q => q.destro))].sort(), [0, 1])
console.log('Dopo', campioni.find(q => q.hz === 60 && q.seme === 3))
console.log({ prove: campioni.length, tempi, polsoMassimo: Math.max(...campioni.map(q => q.velocita)) })
