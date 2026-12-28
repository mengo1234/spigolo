// node prove/animali-fuga.mjs. Usa gli scheletri letti dai .dat del gioco.
import assert from 'node:assert/strict'
import { officina } from './animali-officina.mjs'

const { carica, Corpo, TERRA } = await officina()
const zero = () => 0
for (const nome of TERRA) {
  const { O, S } = await carica(nome), h = O.anca
  const nuovo = () => Object.assign(new Corpo(O), { t: 4.7, fase: .325 })
  const C = nuovo()
  // Scatto da fermo, curva e frenata. Il peso passa dalla parte della
  // curva, poi il tronco si scarica anche a sterzo e velocità già nulli.
  let x = 0, z = 0, r = 0, accelerazione = 0, frenata = 0, piega = 0
  for (let j = 0; j < 420; j++) {
    const t = j / 60, v = Math.max(0, Math.min(t * 11, S.corre, (5 - t) * 9))
    if (t > 1 && t < 2.8) r += 1.24 / 60
    x += Math.sin(r) * v / 60; z += Math.cos(r) * v / 60
    C.muovi(1 / 60, x, z, r, v, v > S.galoppa ? S.corsa : v > S.trotta ? 'trotto' : 'passo', zero, zero)
    assert.ok(C.P.every(Number.isFinite) && C.R.every(Number.isFinite))
    accelerazione = Math.max(accelerazione, C.spinta)
    frenata = Math.min(frenata, C.spinta)
    piega = Math.max(piega, C.inclina)
  }
  if (nome === 'lupo') {
    assert.equal(accelerazione, 0)
    assert.equal(frenata, 0)
    assert.equal(piega, 0)
    continue
  }
  assert.ok(accelerazione > .02 && frenata < -.02 && piega > .06 && piega <= .23, nome)
  assert.ok(Math.abs(C.spinta) + Math.abs(C.inclina) < .001)
  let errore = 0, distanza = 0
  for (const pendenza of [0, -.23, .23]) for (const hz of [30, 60]) {
    const B = nuovo(), suolo = (x, z) => z * pendenza, dt = 1 / hz
    const passi = [0, 0, 0, 0]
    let x = 0, z = 0, r = 0
    for (let j = 0; j < 4 * hz; j++) {
      if (j > hz && j < hz * 3) r += 1.24 * dt
      const sn = Math.sin(r), cs = Math.cos(r)
      x += sn * S.corre * dt; z += cs * S.corre * dt
      const impronte = B.muovi(dt, x, z, r, S.corre, S.corsa, suolo, zero)
      if (j < hz) continue
      for (let i = 0; i < 4; i++) {
        const g = O.gambe[i], p = B.piedi[i], a = g.ossa[3] * 3
        distanza = Math.max(distanza, Math.hypot(p.x - x - sn * g.z, p.z - z - cs * g.z) / h)
        if (impronte & (1 << i)) {
          passi[i]++
          assert.ok(!p.su && p.tocca)
        }
        if (!p.su) {
          errore = Math.max(errore, Math.abs(B.P[a + 1] - suolo(B.P[a], B.P[a + 2]) - g.yN) / h)
          if (p.ferma && !p.tocca) assert.ok(p.x === p.ex && p.z === p.ez, nome + ' impronta scivolata')
        }
        p.ferma = !p.su; p.ex = p.x; p.ez = p.z
      }
    }
    assert.ok(Math.min(...passi) > 3 && Math.max(...passi) - Math.min(...passi) <= 1, nome + ' ' + passi)
  }
  assert.ok(distanza < .7 && errore < .008, nome + ' ' + distanza + ' ' + errore)
  console.log(nome, 'scarto verticale massimo in mm', (1000 * errore * h).toFixed(2), 'inclinazione in gradi', (piega * 180 / Math.PI).toFixed(1))
}
