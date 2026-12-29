// La neve sotto di te, uguale per sci e tavola: quanto è alta la fresca, quanto ci affondi, dove c'è ghiaccio.
// In fresca si galleggia con la velocità e si affonda col peso: chi curva o atterra pesa di più, va giù e poi risale.
// Il ghiaccio è lo stesso che si vede in pista: si legge la stessa trama che disegna aperto.js.
import { limita } from './corpo.js'
import { avanzaTonfo } from './atterraggio.js'

const g = 9.81, liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Chi galleggia: `v` la velocità a cui esci a metà dalla neve, `resta` quanto rimani comunque sotto. La tavola è larga il doppio. */
export const GALLA = { sci: { v: 6.4, resta: 0.2 }, tavola: { v: 5.6, resta: 0.2 } }

/** Un punto della trama (256×256, RGBA, si ripete), sfumato come fa la scheda grafica. */
function trama(t, u, v, c) {
  const n = t.width, a = u * n - 0.5, b = v * n - 0.5, i = Math.floor(a), j = Math.floor(b), x = a - i, y = b - j, q = (I, J) => t.data[((((J % n) + n) % n) * n + (((I % n) + n) % n)) * 4 + c] / 255
  return (q(i, j) * (1 - x) + q(i + 1, j) * x) * (1 - y) + (q(i, j + 1) * (1 - x) + q(i + 1, j + 1) * x) * y
}
/** Quanto ghiaccio c'è in un punto, 0..1. Gli stessi conti di `gelo` in aperto.js. */
export function ghiaccio(M, x, z, margine) {
  if (M.gelo) return M.gelo(x, z)
  const t = M.paesaggio?.U?.uRumore.value.image; if (!t?.data || margine < 1) return 0
  // poco, e solo dove si forma davvero: sul ripido, dove le lamine grattano via la neve
  const v = trama(t, x * 0.0045, z * 0.0068, 3) + (trama(t, x / 410, z / 530, 1) - 0.5) * 0.42 + (trama(t, x / 17, z / 17, 2) - 0.5) * 0.14 + (trama(t, x / 3.1, z / 3.1, 1) - 0.5) * 0.06
  if (v < 0.82) return 0
  const e = 6, ripido = M.grezza ? Math.hypot(M.grezza(x + e, z) - M.grezza(x - e, z), M.grezza(x, z + e) - M.grezza(x, z - e)) / (2 * e) : 0.3
  return liscio(0.95, 1.07, v + (liscio(0.14, 0.36, ripido) - 0.6) * 0.3) * liscio(1, 3, margine)
}

/** Aggiorna d.fresca (0 battuto, 1 fuoripista), d.gelo, d.fonda (metri di fresca) e d.affondo (metri che stai sotto). */
export function neveSotto(d, M, p, dt, chi) {
  const fr = limita((-0.5 - p.margine) / 3, 0, 1) * (1 - (M.battuto?.(d.x, d.z) ?? 0)) * (M.lontanoDaStazioni?.(d.x, d.z) ?? 1) * (1 - (M.calpestato?.(d.x, d.z) ?? 0)) // spianata attorno alle stazioni; sui percorsi segreti la neve è già pestata
  const nuova = M.nevicata?.sotto(d.x, d.z, p.margine) ?? 0 // quella appena caduta (src/nevicata.js): anche in pista si affonda un poco
  d.fresca = Math.max(fr * fr * (3 - 2 * fr), 0.62 * liscio(0.015, 0.16, nuova))
  d.gelo = fr > 0.05 ? 0 : ghiaccio(M, d.x, d.z, p.margine) * (1 - liscio(0.01, 0.07, nuova))
  d.fonda = nuova + fr * fr * (3 - 2 * fr) * (0.36 + 0.13 * Math.sin(d.x * 0.043 + 1.3 * Math.sin(d.z * 0.031)) + 0.07 * Math.sin(d.z * 0.11 + d.x * 0.07)) // accumuli e gobbe di vento
  // dove sei già passato è pestata: ci si affonda poco e si scorre; chi sta attraversando pesta il quadretto quando ne esce, non mentre c'è dentro
  const N = M.nevicata, qui = N?.pestata?.(d.x, d.z) ?? 0; d.pestata = (d.pestata ?? 0) + (qui - (d.pestata ?? 0)) * (1 - Math.exp(-dt * 9)); d.pesante = N?.umida ?? 0
  if (N?.pesta && d.mondo && !d.aria && d.fonda > 0.03) { const o = (d.orma ??= { x: d.x, z: d.z }); for (let l, k = 0; (l = Math.hypot(d.x - o.x, d.z - o.z)) > 1.15; k++) { if (k > 40 || l > 8) { o.x = d.x; o.z = d.z; break } const X = o.x, Z = o.z; o.x += (d.x - X) / l * 0.55; o.z += (d.z - Z) / l * 0.55; if (Math.floor(o.x / 0.8) !== Math.floor(X / 0.8) || Math.floor(o.z / 0.8) !== Math.floor(Z / 0.8)) N.pesta(X, Z) } }
  d.fresca *= 1 - 0.55 * d.pestata; d.fonda *= 1 - 0.7 * d.pestata
  if (d.aria) { d.affondo = Math.max(0, (d.affondo ?? 0) - dt * 1.5); d.sprofonda = 0; return }
  const peso = Math.sqrt(1 + (d.v * Math.abs(d.giro) / g) ** 2), su = chi.resta + (1 - chi.resta) / (1 + (d.v / chi.v) ** 2)
  const mira = d.fonda * Math.min(1.15, su * Math.sqrt(peso) * (1 - 0.22 * d.pesante) * (1 + 0.4 * (d.punte ?? 0) * d.fresca)) // la neve pesante regge di più; buttarsi avanti manda sotto le punte
    + (d.fresca > 0.3 ? 0.03 * Math.sin((d.x + d.z) * 1.1) * liscio(2, 8, d.v) : 0)
  if (d.caduta) { const c = d.caduta, giu = d.fonda * (0.25 + 0.55 * liscio(3, 13, c.v0 ?? d.v)) * liscio(0.05, 0.4, c.t) * (1 - liscio(2.1, 2.9, c.t)); d.affondo += (Math.max(giu, mira * liscio(2.3, 3, c.t)) - d.affondo) * (1 - Math.exp(-dt * 11)); d.sprofonda = 0; d.impatto = 0; return } // chi cade affonda col peso di tutto il corpo, e rialzandosi torna su
  if (d.impatto) { if (!d.tonfo) d.sprofonda = (d.sprofonda ?? 0) + Math.min(2.4, d.impatto * 0.34) * d.fresca; d.impatto = 0 } // una gobba: ci si entra appena
  const giu = avanzaTonfo(d, dt, mira, 2.4 * d.fonda + 0.02); if (giu) { [d.affondo, d.sprofonda] = giu; return } // un salto: src/atterraggio.js
  d.sprofonda = (d.sprofonda ?? 0) + ((mira - (d.affondo ?? 0)) * 58 - (d.sprofonda ?? 0) * 6.6) * dt // molla morbida: giù in curva, su nel cambio
  d.affondo = limita((d.affondo ?? 0) + d.sprofonda * dt, 0, Math.min(0.55, d.fonda * 1.25 + 0.01))
}
/** La resistenza della neve, in m/s²: scorrere, e la fresca da spostare (più sei sotto, più è). `piano` = coseno del pendio. */
export const frenoNeve = (d, piano, v) => g * piano * ((0.044 - 0.016 * d.gelo) * (d.carattere?.scorre ?? 1) + d.fresca * (0.02 + 0.3 * d.affondo + 0.022 * (d.pesante ?? 0))) + d.fresca * (0.0016 + 0.02 * d.affondo) * (1 + 0.45 * (d.pesante ?? 0)) * v * v + (d.tonfo ? 7 * d.tonfo.soffice * d.affondo : 0) // appena atterrati si spinge via la neve col petto
/** Quanta spinta di lato regge la neve, in m/s², con la lamina inclinata di `e` radianti. Sul ghiaccio meno della metà. */
export const tenutaNeve = (d, e, piano) => g * piano * ((0.3 + 1.75 * Math.sin(Math.min(1.25, e))) * (1 - (0.55 - (d.carattere?.ghiaccio ?? 0)) * d.gelo) * (1 - 0.35 * d.fresca) * (d.carattere?.tenuta ?? 1) + 0.28 * d.fresca)
