// La misura originale di gente-scende campiona ogni 30 quadri. A 12 Hz
// alcune classi scompaiono prima di lasciare una serie di 60 campioni.
import assert from 'node:assert/strict'
import { banco, prova } from './gente-scende.mjs'

const { Classe } = await banco.usa('scuola-sci.js')
const { CorpiPista } = await banco.usa('corpi-pista.js')
const segue = Classe.prototype.segue, cuci = CorpiPista.prototype.cuci
const prima = process.env.FPS, caso = Math.random
const errori = []
try {
  // Il banco sostituisce le mesh con triangoli. Evita anche il
  // caricamento asincrono delle forme ravvicinate, che richiede Canvas.
  CorpiPista.prototype.cuci = async () => {}
  Classe.prototype.segue = function (n, dt, d) {
    const o = segue.call(this, n, dt, d)
    if (o && this.stato === 'scende' && this.t >= 6 && this.maestro.vc > 1.5) {
      const [a,b,u] = this.su(n.d)
      errori.push(Math.hypot(o.x - a.x - u*(b.x-a.x), o.z - a.z - u*(b.z-a.z)))
    }
    return o
  }
  for (const fps of [12, 60]) {
    process.env.FPS = String(fps)
    errori.length = 0
    const dati = await prova(1.5, 11)
    errori.sort((a,b) => a-b)
    const p95 = errori[Math.floor(errori.length * .95)]
    console.log({ fps, campioni: errori.length, p95, massimo: errori.at(-1), fila: dati.fila })
    assert.ok(errori.length > 100 && errori.every(Number.isFinite))
    assert.ok(p95 < 1)
    assert.equal(dati.terra.bimbi, 0)
    assert.equal(dati.rotti, 0)
  }
} finally {
  Classe.prototype.segue = segue
  CorpiPista.prototype.cuci = cuci
  Math.random = caso
  if (prima === undefined) delete process.env.FPS
  else process.env.FPS = prima
}
