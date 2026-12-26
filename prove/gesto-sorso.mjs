// Bordo e fondo sulle geometrie vere, trasformate dalla presa usata in partita.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { Persone } from '../src/persone.js'
import { FORME } from '../src/persone-cose.js'
import { gestoSorso } from '../src/gesto-sorso.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

const M = new Matrix4(), palmo = new Matrix4(), bocca = new Vector3(), mano = new Vector3(), gomito = new Vector3(), asse = new Vector3()
const scena = Object.assign(Object.create(Persone.prototype), {
  Q: { cose: 14, casco: 8 },
  cose: { metti(_, m) { M.copy(m) } },
  schizzi: { butta() {} }
})
const tipi = ['boccale', 'vino', 'bombardino', 'grappino']
const corpi = ['sciatrice','montanaro','nonno','piumino']
function cliente(j, i, tipo) {
  const seme = 71*j + 3 + i, giro = 1.71 * j + .33 * i
  const spec = vesti(corpi[j], seme)
  const c = new Corpo(new Posa(spec.forma, spec.scala), seme)
  Object.assign(c, { x: 5.3, z: -5.8, giro })
  c.pianta()
  const d = j % 2 ? .76 : .53
  const centro = { x: c.x + d * Math.sin(giro), y: 1.25, z: c.z + d * Math.cos(giro) }
  const m = { fa: i ? 'beve' : 'parla', bicchiere: i, tavolo: .783, quota: .472, centro }
  const lato = i ? 'R' : 'L'
  const p = {
    corpo: c, d: { fa: 'siede' }, dist: 1, m, gruppo: { G: { matrixWorld: new Matrix4() } }, rif: { stato: 'festa' },
    cose: [{ lato, tipo, h: { v: {} } }], pieno: .41 + .49 * i
  }
  return { c, p, m, lato }
}
const centro = new Vector3(), ultimo = new Vector3(), punto = new Vector3()
for (const muovi of [AZIONI.siede, gestoSorso]) for (const fps of [20,30,60]) {
  const dt = 1 / fps
  let sf = Infinity, vmax = 0, errore = 0, mentreBeve = 0, polso = 0, consumato = Infinity
  for (const [j, tipo] of tipi.entries()) for (const i of [1,0]) {
    const { c, p, m, lato } = cliente(j, i, tipo)
    if (muovi === AZIONI.siede) p.d.fa = null // anche la presa precedente
    const forme = FORME[tipo](), g = forme[0][0]
    const cannuccia = tipo === 'bombardino' ? forme[4][0].attributes.position.array : null
    g.computeBoundingBox()
    const bordo = g.boundingBox.max.y, a = g.attributes.position.array
    let contatto = Infinity
    for (let frame = -fps; frame < fps * 16; frame++) {
      const t = 20 + frame * dt, prima = p.pieno
      muovi(c,t,m,p)
      c.quadro(dt,-1)
      scena.posaCose(p,dt)
      if (frame < 0) continue
      assert(c.posa.P.every(Number.isFinite) && c.posa.R.every(Number.isFinite))
      c.posa.punto(bocca,'Labbro')
      let dist = Infinity
      for (let n = 0; n < a.length; n += 3) {
        punto.fromArray(a,n).applyMatrix4(M)
        sf = Math.min(sf, punto.y - m.tavolo)
        if (Math.abs(a[n+1] - bordo) < .0001) dist = Math.min(dist, punto.distanceTo(bocca))
      }
      if (cannuccia) {
        dist = Infinity
        for (let n = 0; n < cannuccia.length; n += 3) if (cannuccia[n+1] > .11)
          dist = Math.min(dist, punto.fromArray(cannuccia,n).applyMatrix4(M).distanceTo(bocca))
      }
      contatto = Math.min(contatto,dist)
      if (p.pieno < prima) mentreBeve = Math.max(mentreBeve,dist)
      c.posa.punto(mano,lato+'_Hand')
      c.posa.punto(gomito,lato+'_Forearm')
      polso = Math.max(polso, mano.sub(gomito).angleTo(asse.setFromMatrixColumn(scena.presa(p,lato,palmo,0),0))*180/Math.PI)
      centro.setFromMatrixPosition(M)
      if (frame) vmax = Math.max(vmax, centro.distanceTo(ultimo)*fps)
      ultimo.copy(centro)
    }
    errore = Math.max(errore,contatto)
    consumato = Math.min(consumato,.41+.49*i-p.pieno)
  }
  console.log(muovi.name,fps,'Hz', {sf, errore, mentreBeve, polso, vmax, consumato})
  if (muovi === gestoSorso) {
    assert(sf > 0 && sf < .003, 'il fondo attraversa il piano o resta sospeso')
    assert(errore < .004 && mentreBeve < .014, 'bordo o cannuccia lontani dalle labbra')
    assert(consumato > .045, 'non scende il livello del liquido')
    assert(polso < 75 && vmax < 1, 'scatto o polso troppo piegato')
  }
}
