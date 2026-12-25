// Un pendio finto e liscio per provare la tavola senza la montagna: scende verso nord (−z).
import { Discesa } from '../src/fisica.js'
import { cadi, aTerra } from '../src/caduta.js'
import { passoTavola, lamina } from '../src/tavola.js'
export class DiscesaTavola extends Discesa {
  constructor({ pendio = 14, guardia = 'regular', fresca = false, gelo = 0, cade = false }) {
    super({}); const k = Math.tan(pendio * Math.PI / 180)
    this.mondo = { altezza: (x, z) => z * k, urto: () => null, gelo: () => gelo, min: [-1e6, -1e6], max: [1e6, 1e6], piste: { vicina: (x, z, o) => Object.assign(o, { margine: fresca ? -20 : 5, tx: 0, tz: -1, lat: 0, w: 60 }) } }
    Object.assign(this, { z: 0, dove: {}, attrezzo: 'tavola', guardia, fakie: false, cade, k, corsa: undefined, terreno: (x, s) => -s * k })
  }
  get lamina() { return lamina(this) }
  mandaGiu() { this.cade = true; cadi(this, 'controlamina') }
  passo(m, dt) { if (this.y === null) { this.y = this.terreno(this.x, this.s); this.vy = -this.v * this.k } passoTavola(this, m, dt) } // si parte già appoggiati alla neve
  scivola(dt) { aTerra(this, dt); this.x += Math.sin(this.rotta) * this.v * dt; this.z -= Math.cos(this.rotta) * this.v * dt; this.s = -this.z; this.verticale(dt, 60) }
}
