// Quanto tieni gli sci. Tre cose te li portano via: le gobbe prese dritte o con le gambe rigide, la velocità, le curve tirate quando vai già troppo forte.
// Prima gli sci scappano e curvano meno, il corpo sbanda e la camera trema; se non rimedi (ginocchia, una curva, una frenata) si cade.
import { limita } from './corpo.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const CONTROLLO = { soglia: 0.42, sale: 1.6, scende: 0.7 }

/** Quanto controllo si perde, 0 (tutto fermo sotto i piedi) … oltre 1. scossa 0..1: quanto battono le gobbe; piega: gradi delle ginocchia; spigolo: quanto stai curvando. */
export function perdita({ v, scossa = 0, piega = 45, spigolo = 0, sbando = 0, sbatte = 0 }) {
  const gambe = liscio(10, 58, piega) * (1 - 0.3 * liscio(82, 105, piega)), curva = liscio(7, 24, Math.abs(spigolo)), veloce = liscio(13.5, 25, v) // da 50 a 90 all'ora
  const gobbe = scossa * liscio(5.5, 14, v) * (1.32 - 0.82 * gambe) * (1 - 0.5 * curva)
  return gobbe + veloce * ((0.44 + 0.2 * sbatte) * (1.15 - 0.55 * gambe) + 0.55 * curva * liscio(0.12, 0.55, sbando))
}

/** Un passo: aggiorna d.perde (quanto scappano gli sci) e d.traballa (0..1, a 1 si cade). Torna vero se si è caduti. */
export function controllo(d, piega, dt, cadi) {
  const O = d.onda, su = O?.su ?? 0, colpo = O && !d.aria && dt > 0 ? limita(Math.abs(su - (O.prima ?? su)) / dt / 210, 0, 1.4) : 0; if (O) O.prima = su
  d.scossoni = (d.scossoni ?? 0) + (colpo - (d.scossoni ?? 0)) * (1 - Math.exp(-dt * (d.aria ? 0.8 : 2.6))) // conta il ritmo delle botte, non una sola
  if (d.tonfo && d.tonfo !== d.tonfoGia) { d.tonfoGia = d.tonfo; if ((O?.h ?? 0) || d.tonfo.muro) d.scossoni = Math.min(1.2, d.scossoni + 0.09 * limita(d.tonfo.vn - 0.8, 0, 5) * (1.3 - 0.8 * liscio(12, 60, piega))) } // ogni atterraggio fra le gobbe è una botta in più
  const uovo = limita(d.raccolto ?? 0, 0, 1) * 0.3, p = d.immune > 0 ? 0 : perdita({ v: d.v, scossa: limita(d.scossoni * 2, 0, 1), piega, spigolo: d.spigolo, sbando: d.sbando, sbatte: d.carattere?.sbatte ?? 0 }) * (1 - uovo * (1 - limita(d.scossoni * 2, 0, 1))) // raccolti a uovo su neve liscia si va dritti e stabili
  d.perde = (d.perde ?? 0) + (p - (d.perde ?? 0)) * (1 - Math.exp(-dt * 5))
  const oltre = d.perde - CONTROLLO.soglia, T = d.traballa = limita((d.traballa ?? 0) + (d.aria ? 0 : oltre > 0 ? (0.2 + oltre * CONTROLLO.sale) / (1 + 1.1 * (d.aiuto ?? 0)) : -CONTROLLO.scende * (1 - 0.8 * liscio(0.08, 0.24, d.scossoni))) * dt, 0, 1)
  if (!d.aria && d.perde > 0.12) { const t = d.tremo = (d.tremo ?? 0) + dt * (5 + d.v * 0.25); d.rotta += (Math.sin(t * 1.7) + 0.7 * Math.sin(t * 2.9 + 1.3) + 0.4 * Math.sin(t * 4.7)) * 0.62 * Math.min(1, d.perde) * dt } // gli sci cercano strade loro
  if (d.cade) d.rischio = Math.max(d.rischio ?? 0, T * 0.94)
  if (T >= 1) { d.traballa = 0.3; d.scossoni *= 0.4; return cadi(d, d.scossoni > 0.1 ? 'gobbe' : 'veloce') }
  return false
}
/** Quanta presa resta agli sci in curva. */
export const presaRimasta = (d) => 1 - 0.42 * limita(d.perde ?? 0, 0, 1)
