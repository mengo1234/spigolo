// Posate nelle mani sullo scheletro vero, dopo molle, cinematica inversa e presa.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI, B } from '../src/movimenti.js'
import { POSATE } from '../src/posate-vicine.js'
import { Persone } from '../src/persone.js'
import { gestoTavola } from '../src/gesto-tavola.js'
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

const metallo = ['forchetta', 'coltello'].map(nome => POSATE[nome]().map(([g]) => g.attributes.position.array))
function altezza(i, M) {
  const e = M.elements
  let min = Infinity
  for (const a of metallo[i]) for (let j = 0; j < a.length; j += 3)
    min = Math.min(min, a[j] * e[1] + a[j+1] * e[5] + a[j+2] * e[9])
  return min + e[13]
}
const tipi = ['sciatore','piumino','montanaro','nonno','nonna','bambina','sciatrice','maestro']
const matrice = new Matrix4(), F = new Matrix4(), C = new Matrix4()
const scena = Object.assign(Object.create(Persone.prototype), {
  Q: { cose: 14, casco: 8 },
  cose: { metti(h, M) { h.m.copy(M) } }
})
function commensale(tipo, seme, giro, d) {
  const spec = vesti(tipo, seme)
  const c = new Corpo(new Posa(spec.forma, tipo === 'bambina' ? 1 : spec.scala), seme)
  Object.assign(c, { x: 4.12, z: -6.5, giro })
  c.pianta()
  const posto = (x,z) => ({ x: c.x + x * Math.cos(giro) + z * Math.sin(giro), z: c.z - x * Math.sin(giro) + z * Math.cos(giro) })
  const m = { fa: 'mangia', tavolo: .783, quota: .472, centro: { ...posto(.5, d), y: 1.25 } }
  const p = {
    corpo: c, dist: 1, m, gruppo: { G: { matrixWorld: matrice } }, rif: { stato: 'festa' },
    cose: [{ lato: 'R', tipo: 'forchetta', h: { m: F, v: {} } }, { lato: 'L', tipo: 'coltello', h: { m: C, v: {} } }]
  }
  return { c, m, p, piatto: posto(0, d - .21), canederlo: posto(-.038, d - .21 + .012) }
}
const rebbi = new Vector3(), lama = new Vector3(), bocca = new Vector3(), ultimo = new Vector3()
const mano = new Vector3(), gomito = new Vector3(), asse = new Vector3()
for (const muovi of [AZIONI.siede, gestoTavola]) for (const fps of [20,30,60]) {
  const dt = 1 / fps
  let sf = Infinity, sc = Infinity, vmax = 0, errore = 0, coltello = 0, forchetta = 0, polso = 0, corsa = Infinity
  for (const [j, tipo] of tipi.entries()) for (const d of [.53,.76]) {
    const { c, m, p, piatto, canederlo } = commensale(tipo, 3+j*13, j*.91, d)
    // Anche la presa deve essere quella del confronto originale.
    if (muovi === AZIONI.siede) p.m = {}
    let contatto = Infinity, taglio = Infinity, presa = Infinity, da = Infinity, a = -Infinity
    for (let i = -fps; i < fps * 9; i++) {
      const t = 20 + i * dt
      muovi(c,t,m)
      c.quadro(dt,-1)
      scena.posaCose(p,dt)
      if (i<0) continue
      assert(c.posa.P.every(Number.isFinite) && c.posa.R.every(Number.isFinite))
      sf = Math.min(sf, altezza(0,F) - m.tavolo)
      sc = Math.min(sc, altezza(1,C) - m.tavolo)
      rebbi.set(.111,0,.0024).applyMatrix4(F)
      lama.set(.128,.00556,0).applyMatrix4(C)
      c.posa.punto(bocca,'Labbro')
      c.posa.punto(mano,'R_Hand')
      c.posa.punto(gomito,'R_Forearm')
      polso = Math.max(polso, mano.sub(gomito).angleTo(asse.setFromMatrixColumn(F,0)) * 180 / Math.PI)
      if (lama.y < m.tavolo + .026 && rebbi.y < m.tavolo + .035) {
        const z = c.locale({},lama.x,lama.y,lama.z).z
        da = Math.min(da,z); a = Math.max(a,z)
      }
      if (c.X[B.bocca] > .3) contatto = Math.min(contatto, rebbi.distanceTo(bocca))
      taglio = Math.min(taglio, Math.hypot(lama.x-piatto.x, lama.y-m.tavolo-.007, lama.z-piatto.z))
      presa = Math.min(presa, Math.hypot(rebbi.x-canederlo.x, rebbi.y-m.tavolo-.03, rebbi.z-canederlo.z))
      if (i) vmax = Math.max(vmax, rebbi.distanceTo(ultimo)*fps)
      ultimo.copy(rebbi)
    }
    corsa = Math.min(corsa, Math.max(0, a-da))
    errore = Math.max(errore, contatto)
    coltello = Math.max(coltello,taglio)
    forchetta = Math.max(forchetta,presa)
  }
  console.log(muovi.name, fps, 'Hz', {sf, sc, errore, coltello, forchetta, vmax, polso, corsa})
  if (muovi === gestoTavola) {
    assert(sf > .016 && sc > .007, 'posata sotto il piano o la ceramica')
    assert(errore < .009, 'rebbi lontani dal labbro con bocca aperta')
    assert(coltello < .018 && forchetta < .009, 'taglio fuori dal piatto o dal canederlo')
    assert(corsa > .021, 'lama ferma durante il taglio')
    assert(polso < 80 && vmax < 1.1, 'polso troppo piegato o scatto')
  }
}
