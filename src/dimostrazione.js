// Uno sciatore finto che commette errori a turno: serve a mostrare come corregge il maestro, senza fotocamera.
import { BRACCIA } from './sciatore.js'
import { limita } from './corpo.js'
export function pilota() {
  let g = 0, bz = 1, molle = 0
  return (d, t, dt) => {
    const a = 7 + d.v * 0.55, mira = Math.atan2(d.linea(d.s + a) - d.x, a) - d.rotta
    g += (limita(mira * 40, -15, 15) - g) * (1 - Math.exp(-dt * 6)); molle += dt
    const scena = t < 9 ? '' : t < 17 ? 'gambe' : t < 25 ? '' : t < 36 ? 'moto' : t < 43 ? '' : t < 51 ? 'mani' : ''
    bz += ((scena ? 1 : 0) - bz) * (1 - Math.exp(-dt * 3))
    const s = Math.sign(g) || 1, f = Math.min(1, Math.abs(g) / 13), k = (n) => (scena === n ? bz : 0)
    const base = (50 + 3 * Math.sin(molle * 2)) * (1 - 0.78 * k('gambe')), busto = -s * f * 14 * (1 - k('moto')) + s * f * 15 * k('moto')
    const interna = base + 13 * f * (1 - k('gambe')), esterna = base - 5 * f * (1 - k('gambe')), alta = 0.38 - 0.5 * k('mani')
    const giu = k('mani'), mix = (p, q) => p.map((v, i) => v + (q[i] - v) * giu)
    return { t: t * 1000, piegaS: s > 0 ? esterna : interna, piegaD: s > 0 ? interna : esterna, gambe: g, busto, angolazione: g - busto, spalle: -busto, bustoAvanti: 30, caricoD: 0.5 + s * f * (k('moto') ? 0.12 : -0.22), giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { alta, v: 1 }, manoD: { alta, v: 1 }, spostato: 0, visto: 1, polsiSu: false,
      braccia: { sopraS: mix(BRACCIA.sopraS, [-0.2, -0.97, -0.15]), sopraD: mix(BRACCIA.sopraD, [0.2, -0.97, -0.15]), sottoS: mix(BRACCIA.sottoS, [-0.1, -0.95, 0.2]), sottoD: mix(BRACCIA.sottoD, [0.1, -0.95, 0.2]) } }
  }
}
