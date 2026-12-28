import assert from 'node:assert/strict'
import { Mezzi } from '../src/guidare.js'
import { Gatto, Slitta } from '../src/fisica-mezzi.js'

function percorri(Tipo, auto, tempi, espulso = false) {
  const f = new Tipo({ h: () => 0, fresca: () => 0 })
  const c = { gas: .5, sterzo: 0, freno: false }
  const q = { f, T: { di: Tipo === Gatto ? 'gatto' : 'slitta' }, vita: 1, motore: true, chi: { fa: c }, visto: { segui() {} } }
  let urti = 0, letture = 0, quadri = 0, simulato = 0, massimo = 0
  const m = Object.assign(Object.create(Mezzi.prototype), {
    q: auto ? null : q, giro: { d: { max: 0 } }, fase: 'guida', t: 10, c, colCorpo() { letture++ },
    lama: { carico: 0, cose: { massa: 0, spinge: 0 }, passo() {} }, pesa() {},
    M: { piste: { vicina() {} } }, peso: { passo() {} }, traccia() {}, orma() {},
    urti: { salva(_, dt) { simulato += dt; massimo = Math.max(massimo, dt) },
      passo() { urti++; if (espulso) m.q = null }, tonfo() {} }
  })
  for (let t = 0; t < 30 - 1e-8 && (auto || m.q);) {
    const dt = Math.min(30 - t, tempi[quadri++ % tempi.length])
    if (auto) m.daSolo(q, dt)
    else m.passo(dt, {})
    t += dt
  }
  assert.equal(letture, auto ? 0 : quadri)
  if (!process.argv.includes('--prima')) assert.ok(massimo <= .05)
  if (espulso) assert.equal(urti, 1)
  return { strada: -f.z, simulato }
}
for (const T of [Slitta, Gatto]) {
  percorri(T, false, [.09], true)
  for (const auto of [false, true]) {
    const serie = [[1/60], [1/12], [.012,.09,.04,.034,.08,.019,.1]].map(dt => percorri(T, auto, dt))
    console.log(T.name, auto ? 'autista' : 'giocatore', serie.map(x => x.strada.toFixed(2)))
    if (!process.argv.includes('--prima')) for (const x of serie) {
      assert.ok(Math.abs(x.simulato - 30) < 1e-7)
      assert.ok(x.strada > 70 && Math.abs(serie[0].strada - x.strada) < .3)
    }
  }
}
