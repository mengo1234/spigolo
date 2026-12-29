// Dal nome di un rifugio (o da un isolato del paese) ai suoi numeri: gira nel lavoratore, o nella pagina quando serve subito.
import { officina as krampus } from './krampus-officina.js'
import { Cantiere, materiali } from './edile.js'
import { VERI } from './rifugi-veri.js'
import { monta } from './casa.js'
import { chiesa } from './chiesa.js'
import { biglietteria } from './biglietteria.js'
import { tettoia } from './tettoia-valle.js'
import { fermata } from './fermata.js'
import { marciapiede, cartello } from './marciapiedi.js'
import { infittisci, volume, ombreggia, stringi } from './occlusione.js'

/** Il terreno attorno a una casa, dalla griglia di quartiere.js: quota (in mezzo ai punti si interpola) e posti presi da strade, piste e altri muri. */
function conTerra(c) {
  if (!c.terra) return c
  const { R, n, h, preso } = c.terra, in_ = (t) => Math.max(0, Math.min(n - 1.001, t + R))
  const suolo = (u, v) => { const x = in_(u), y = in_(v), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, k = j * n + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b }
  const libero = (u, v, r) => { for (let k = 0; k < 9; k++) { const a = k * Math.PI / 4, i = Math.round(in_(u + (k < 8 ? r * Math.cos(a) : 0))), j = Math.round(in_(v + (k < 8 ? r * Math.sin(a) : 0))); if (preso[j * n + i]) return false } return true }
  return { ...c, suolo, libero }
}
const COSTRUTTORI = { casa: (c) => (C) => monta(C, conTerra(c)), chiesa: (c, dato) => (C) => chiesa(C, dato), biglietteria: () => biglietteria, tettoia: () => tettoia, fermata: () => fermata, marciapiede: (c, dato) => (C) => marciapiede(C, dato), cartello: (c, dato) => (C) => cartello(C, dato) }
/** { tipo: 'rifugio', nome }, { tipo: 'pronto', dati: C.chiudi() } o { tipo: 'isolato', case: [{ che, c, dato, x, y, z, giro }] }: la base, ancora a triangoli sciolti. */
export function costruisci(L) {
  if (L.tipo === 'pronto') return L.dati // numeri già chiusi da un cantiere aperto nella pagina: le terrazze delle feste
  if (L.tipo === 'krampus') return krampus(L)
  if (L.tipo === 'rifugio') { const g = VERI[VERI[L.nome] ? L.nome : 'capanna'](materiali()); let q = g.next(); while (!q.done) q = g.next(); return q.value }
  const C = new Cantiere(); C.raccolto = true // meno maglie: qui gli arredi non spariscono mai da soli
  for (const { che, c, dato, x, y, z, giro } of L.case) { const passi = COSTRUTTORI[che](c, dato)(C); let fine = false; while (!fine) C.entro(x, y, z, giro, () => { fine = passi.next().done }) }
  return C.chiudi({ lato: 1.6, voxel: 0.34, suolo: -1e9 })
}
const chiaro = (t) => t === 'lastra' || t === 'orme' || t === 'pesta'
/** La base con l'ombra negli angoli, in poche maglie e pochi byte; `vol` serve poi ai pezzi fini. */
export function rifinisci(dati) {
  const grezzo = dati.voxel > 0.3 // un isolato intero: l'ombra si spezza meno fitta che nei rifugi
  const vol = volume(dati.maglie.filter((m) => !chiaro(m.tipo)), dati.voxel, dati.suolo), M = dati.maglie.map((m) => ({ ...m, ...infittisci(m.v, chiaro(m.tipo) ? 1e9 : grezzo ? m.lato * 0.7 : Math.min(m.lato, 0.75), vol.cielo, grezzo ? 0.2 : 0.13, grezzo ? 4.5 : 2.4, chiaro(m.tipo) || m.tipo === 'vetro' || m.g ? 0 : 1.1) })), per = new Map()
  for (const m of M) { const k = m.tipo + m.g + m.ombra, a = per.get(k); m.ao = chiaro(m.tipo) ? null : ombreggia(m, vol.cielo, m.g ? 0 : 0.2); if (a) a.push(m); else per.set(k, [m]) }
  const maglie = [...per.values()].map((q) => {
    const n = q.reduce((a, m) => a + m.n, 0), ni = q.reduce((a, m) => a + m.i.length, 0), v = new Float32Array(n * 13), i = new Uint32Array(ni), ao = q[0].ao && new Uint8Array(n); let b = 0, e = 0
    for (const m of q) { v.set(m.v, b * 13); ao?.set(m.ao, b); for (let k = 0; k < m.i.length; k++) i[e + k] = m.i[k] + b; b += m.n; e += m.i.length }
    return { tipo: q[0].tipo, g: q[0].g, ombra: q[0].ombra, ...stringi({ v, n, i }, ao) }
  })
  return { maglie, vol }
}
