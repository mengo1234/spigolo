// node prove/mondo-giocatore.mjs [--misura]
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'

const { PRESE } = await import('../src/prese.js')
const misura = process.argv.includes('--misura')
const mm = { presa: 0, polso: 0, nodo: 0, neve: 0, salto: 0, variazione: 0, penetrazione: 0, manico: 0, dita: 0 }
const distanza = (nome, a, b) => { mm[nome] = Math.max(mm[nome], 1000 * a.distanceTo(b)) }
const verifica = (ok, messaggio) => { if (!misura) assert(ok, messaggio) }
for (const modo of ['destra', 'sinistra', 'movimento']) {
  const lato = modo === 'sinistra' ? 0 : 1
  let precedente, min = Infinity, max = 0, polsoPrima, percorso = 0
  for (let f = 0; f <= 120; f++) {
    const k = 1 - Math.abs(60 - f) / 60
    const appeso = [0, 0]
    appeso[lato] = k
    const t = Math.PI * f / 60, moto = modo === 'movimento'
    const dondolo = [0, 1].map(() => ({ x: moto ? .22 * Math.sin(t) : -.22, z: moto ? .25 * Math.cos(t) : .25 }))
    tu.applica({ ...posaIdeale(moto ? 42 * Math.sin(t) : lato ? 0 : 42), appeso, tempo: f / 60, ...(modo === 'destra' ? {} : { dondolo }) })
    for (const i of [0, 1]) {
      const b = tu.bastoni[i], g = tu.guanti[i], polso = tu.atleta.braccia[i].polso
      const punto = v => v.applyQuaternion(b.quaternion).add(b.position)
      if (appeso[i] <= .02) distanza('presa', b.position, new Vector3().setFromMatrixPosition(tu.dita.dove(i, 'bastone')))
      if (i !== lato) continue
      if (polsoPrima) percorso += polsoPrima.distanceTo(polso)
      polsoPrima = polso.clone()
      verifica(g.laccio.visible && !g.appeso.visible, 'cambio di nastro')
      const m = g.appeso.visible ? g.appeso : g.laccio
      m.updateMatrix()
      const pos = m.geometry.attributes.position
      const fine = pos.count / 6 - 1
      const locale = v => v.applyMatrix4(m.matrix).applyQuaternion(m.parent.quaternion).add(m.parent.position)
      // Mezzeria della faccia interna della fettuccia, senza usare il codice di posa.
      const punti = Array.from({length: fine + 1}, (_, j) => locale(
        new Vector3().fromBufferAttribute(pos, 6*j+4).lerp(new Vector3().fromBufferAttribute(pos, 6*j+5), .5)))
      let lunghezza = 0
      const localePolso = g.polso.quaternion.clone().invert()
      const attuali = []
      for (let j = 0; j <= fine; j++) {
        if (j) lunghezza += punti[j].distanceTo(punti[j-1])
        const v = punti[j].clone().sub(polso).applyQuaternion(localePolso)
        attuali.push(v)
        if (precedente) distanza('salto', v, precedente[j])
        if (v.z >= -.01 && v.z <= .01) mm.penetrazione = Math.max(mm.penetrazione, 45 - 1000 * Math.hypot(v.x,v.y))
      }
      precedente = attuali
      for (let h = -75; h <= 85; h += 5) {
        const c = punto(new Vector3(0, h/1000, 0)).sub(polso).applyQuaternion(localePolso)
        const distanzaPolso = Math.hypot(c.x, c.y, Math.max(0, Math.abs(c.z) - .01))
        mm.manico = Math.max(mm.manico, 45 + (h >= 55 ? 22 : 18) - 1000 * distanzaPolso)
      }
      // Dita reali dopo lo skinning su ogni fotogramma.
      {
        const mano = g.vera, v = new Vector3()
        tu.gruppo.updateMatrixWorld(true)
        mano.scheletro.update()
        const M = b.matrixWorld.clone().invert().multiply(mano.maglia.matrixWorld)
        for (let j = 0; j < mano.maglia.geometry.attributes.position.count; j++) {
          mano.maglia.getVertexPosition(j,v).applyMatrix4(M)
          if (v.y >= -.077 && v.y <= .085) mm.dita = Math.max(mm.dita, -1000 * PRESE.bastone.forma(v.x,v.y,v.z))
        }
      }
      min = Math.min(min, lunghezza)
      max = Math.max(max, lunghezza)
      distanza('polso', punti[fine/4].clone().lerp(punti[3*fine/4], .5), polso)
      distanza('nodo', punti[0], punto(new Vector3(0, .081, 0)))
      if (appeso[i] > .02) mm.neve = Math.max(mm.neve, 1000 * (.03 - punto(new Vector3(0, -1.11, 0)).y))
    }
  }
  console.log(modo, { min, max, percorso })
  if (modo === 'movimento') verifica(percorso > .1, 'polso immobile')
  mm.variazione = Math.max(mm.variazione, 1000 * (max - min))
}
const polso = new Vector3(.45, .68, -.3)
tu.appendi(1, polso, {}, 1)
const b = tu.bastoni[1]
const punta = new Vector3(0, -1.11, 0).applyQuaternion(b.quaternion).add(b.position)
verifica(Math.abs(punta.y - .03) < 1e-6, 'puntale basso')
console.table(mm)
for (const [nome, limite] of Object.entries({ presa: .01, polso: .01, nodo: .02, salto: 15, variazione: .5, manico: .01, dita: 1, penetrazione: .01, neve: .1 })) {
  verifica(mm[nome] <= limite, nome + ' oltre ' + limite + ' mm')
}
