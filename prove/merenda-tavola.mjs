// node prove/merenda-tavola.mjs
// Il corpo e i guanti sono quelli del gioco. La fisica avanza anche tra due disegni.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Zaino } = await import('../src/zaino.js')
const { inTavola } = await import('../src/tavola-scena.js')

const dt = 1 / 60, scena = { tu, t: 0, ap: { altezza: () => 0 } }
const zaino = new Zaino({ v: { zaino: { barretta: 6 } }, togli(id) { this.v.zaino[id]-- }, consuma() {} })
const mm = (x) => (x * 1000).toFixed(1)
zaino.addosso(tu)
const esiti = []
for (const [guardia, F] of [['regular', 1], ['goofy', -1]]) {
  const braccia = { sopraS: [0.3 * F, -0.7, 0.4], sottoS: [0.4 * F, -0.3, 0.4], sopraD: [-0.6 * F, -0.7, -0.2 * F], sottoD: [-0.7 * F, -0.5, -0.2 * F] }
  const d = { v: 7, rotta: 0.4, guardia, x: 0, z: 0, aria: 0, attrezzo: 'tavola', pesoBraccia: [0, 0],
    ritocca(p) {
      const q = zaino.posa(p, d.avantiPetto)
      d.pesoBraccia[1] = zaino.peso
      return q
    } }
  function disegna(curva) {
    d.piega = curva
    d.spigolo = curva
    const p = { ...posaIdeale(0), piega: 45, bustoAvanti: 28, braccia, tempo: scena.t }
    inTavola(scena, d, p, p, dt)
    tu.gruppo.updateMatrixWorld(true)
    zaino.segui(tu)
    zaino.mano.updateMatrix()
  }
  for (const [modo, primo] of [['ripresa al morso', 77], ['ripresa tra i morsi', 89], ['curva a 60 Hz', 1]]) {
    tu.applica(posaIdeale(0))
    tu.gruppo.updateMatrixWorld(true)
    if (primo === 89) disegna(-30 * F)
    assert.equal(zaino.apri('barretta'), 'barretta')
    zaino.ora.v = 1; zaino.avanza = (O, t) => t // qui si guarda la mano alle labbra: il ritmo vario è in zaino-merenda.mjs
    let fotogrammi = 0, mano = 0, mano89 = 0
    const morsi = []
    for (let i = 1; i < 250; i++) {
      scena.t += dt
      zaino.passo(dt, tu)
      if (!zaino.ora) break
      if (i < primo) continue
      disegna(primo === 1 ? 18 * Math.sin(i / 30) : 0)
      fotogrammi++
      const distanza = tu.punti.manine[1].distanceTo(tu.testa.position)
      assert(Number.isFinite(distanza))
      if (i === 89) mano89 = distanza
      if (i >= 77 && i <= 188) mano = Math.max(mano, distanza)
      // Ultimo fotogramma prima che venga consumata la porzione del morso.
      if ([77, 133, 188].includes(i)) {
        const punta = new Vector3(0, 0.0095, -0.058 + 0.06 * (zaino.ora.k ?? 0)).applyMatrix4(zaino.mano.matrix)
        morsi.push(punta.distanceTo(zaino.viso.labbra(new Vector3())))
      }
    }
    assert.equal(zaino.ora, null)
    console.log(guardia, modo, fotogrammi, 'fotogrammi, mano a 1,48 s / massima tra i morsi (mm)', mm(mano89), mm(mano), 'punta alle labbra (mm)', morsi.map(mm).join(' '))
    esiti.push({ guardia, modo, primo, mano89, mano, morsi })
  }
}
for (const { guardia, modo, primo, mano89, mano, morsi } of esiti) {
  assert(mano89 > 0 && mano89 < 0.42, `${guardia} ${modo}, mano a ${mm(mano89)} mm`)
  assert(mano < 0.42, `${guardia} ${modo}, mano tra i morsi a ${mm(mano)} mm`)
  assert.equal(morsi.length, primo === 89 ? 2 : 3)
  for (const distanza of morsi) assert(distanza < 0.02, `${guardia} ${modo}, barretta a ${mm(distanza)} mm dalle labbra`)
}
