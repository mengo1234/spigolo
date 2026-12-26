// Passare sulle gobbe. Il fianco che sale ti viene addosso e ti ruba velocità, tanta se le gambe sono rigide; sul rovescio il pendio è più ripido e te la ridà.
// In cima, se vai forte e non pieghi, si stacca; se spingi proprio lì, salti molto più in alto. Gli sci che tagliano la cima ne portano via un po' e la lasciano sotto.
import { limita } from './corpo.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b) => a + (b - a) * Math.random()
/** Quanto assorbono le gambe, 0 rigide … 1. */
export const molle = (piega) => liscio(12, 60, piega) * (1 - 0.3 * liscio(82, 105, piega))
/** Parte di velocità che il fianco ruba in un secondo. su: gradi in salita davanti agli sci; spigolo: chi curva prende la gobba di lato, sul fianco morbido. */
export const frenata = ({ v, su, piega = 45, spigolo = 0 }) => Math.min(2.4, Math.tan(limita(su, 0, 40) / 57.3) * 3.4 * liscio(2, 9, v) * (1.25 - 0.85 * molle(piega)) * (1 - 0.4 * liscio(8, 28, Math.abs(spigolo))))

/** Un passo, prima di decidere se si stacca. Mette d.gobbata { k, cima } quando si batte contro un fianco o si taglia una cima: la neve la muove `neveGobbe`. */
export function sulleGobbe(d, piega, dt) {
  const O = d.onda; if (!O || d.aria || d.caduta || !(dt > 0)) { if (O) { O.sale = false; O.giu = 0 } return }
  if (O.su > 1.5) d.v = Math.max(Math.min(d.v, 2.4), d.v * (1 - dt * frenata({ v: d.v, su: O.su, piega, spigolo: d.spigolo })))
  if (d.spinta && O.h > 0.05) d.spinta *= 1 + 0.55 * liscio(0.05, 0.35, O.h) * liscio(-12, 6, O.su) // spinta sulla cima: la gobba fa da trampolino
  O.picco = Math.max((O.picco ?? 0) * (1 - 2.2 * dt), O.su)
  if (!O.sale && O.su > 5) { O.sale = true; d.gobbata = { k: liscio(3, 20, O.su) * liscio(3, 14, d.v) * (1.15 - 0.6 * molle(piega)), cima: false } }
  else if (O.sale && O.su < 1) { O.sale = false; d.gobbata = { k: liscio(4, 22, O.picco) * liscio(3, 13, d.v), cima: true } }
}

/** La neve: contro il fianco sbuffa in avanti, sulla cima vola via a ventaglio e un poco resta spostata più in basso (neve-mossa.js, non si crea e non si perde). */
export function neveGobbe(fx, d, p, dt) {
  const G = d.gobbata, v = d.v, a = d.corsa ?? d.rotta, x = Math.sin(a), z = -Math.cos(a), sp = fx.sp, Z = fx.zolle, k0 = fx.pieno ?? 1; if (!G) return; d.gobbata = null; const k = G.k; if (k < 0.06 || d.caduta) return
  const granelli = Math.round((G.cima ? 34 : 24) * k * k0), l = Math.sign(d.spigolo) || (Math.random() < 0.5 ? -1 : 1), curva = Math.min(1, Math.abs(d.spigolo) / 25)
  for (let i = 0; i < granelli; i++) { const t = tra(-0.55, 0.55), f = G.cima ? -l * curva * tra(0.5, 3.4) + tra(-1.2, 1.2) : tra(-1.8, 1.8), s = v * (G.cima ? tra(0.75, 1.12) : tra(0.55, 1.2)); sp.lancia(p.x + x * 0.8 - z * t, p.y + 0.06, p.z + z * 0.8 + x * t, x * s - z * f, tra(0.7, 2.9) * (0.6 + 0.7 * k), z * s + x * f, tra(0.018, 0.05), GRANELLO, p.y - 0.25) }
  for (let i = Math.round(5 * k * k0); i > 0; i--) sp.lancia(p.x + x * tra(0.4, 1), p.y + 0.12, p.z + z * tra(0.4, 1), x * v * tra(0.45, 0.8), tra(0.4, 1.2), z * v * tra(0.45, 0.8), tra(0.12, 0.26) * (0.6 + 0.6 * k), NUVOLA, p.y - 0.3, 0.55)
  for (let i = Math.round(9 * k * k0 * (G.cima ? 1 : 0.6)); i > 0; i--) { const f = tra(-1.6, 1.6), s = v * tra(0.5, 1.05); Z.lancia(p.x + x * 0.6 - z * tra(-0.4, 0.4), p.y + 0.08, p.z + z * 0.6 + x * tra(-0.4, 0.4), x * s - z * f, tra(0.8, 2.6), z * s + x * f, 0.01 + 0.035 * Math.random() ** 2, 8) }
  d.scossa = Math.max(d.scossa ?? 0, (G.cima ? 0.1 : 0.22) * k * k)
  const M = fx.mondo.mossa; if (G.cima && M && k > 0.3) { // la cima si lima, la neve si ferma nella conca sotto
    const C = 0.5, I = Math.round(p.x / C), J = Math.round(p.z / C), via = 0.014 + 0.02 * k * (0.5 + curva); let m3 = 0
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = I + i, r = J + j; if (M.nodo(q, r) > -0.14) m3 -= M.metti(q, r, -via * (i || j ? 0.55 : 1), 0) * C * C }
    if (m3 > 0) M.versa(p.x + x * 1.9 - z * l * -0.5, p.z + z * 1.9 + x * l * -0.5, m3, 1.1)
  }
}
