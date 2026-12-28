// Chi scia nelle prove del bivio: la fisica è quella del gioco (libero.js, tavola.js), qui ci sono solo le gambe.
// `linea` è una linea sola, oppure [[da s, linea], …] per cambiare in corsa. null = sci piatti, decide la guida del gioco.
import { montagna, pianta } from './bivio-mondo.mjs'
import { Percorsi } from '../src/percorsi-segreti.js'
import { DiscesaLibera } from '../src/libero.js'
import { BIVIO, cervello } from '../src/bivio-bosco.js'
import * as BB from '../src/bivio-bosco.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export function campo() {
  const ap = montagna(), P = new Percorsi(ap), V = P.lista.find((v) => v.id === 'bivio'); ap.mira = (x, z, r) => P.mira(x, z, r); const bosco = pianta(ap)
  V.vivo = cervello(V); V.monete = BB.monete(V)
  for (const c of BIVIO.campane) { const p = c.ramo ? V.su(c.ramo, c.s, c.l) : V.posto(c.s, c.l), w = BB.largoPalo(c); for (const q of BB.pali(c)) V.ostacoli.push([p.x + p.tz * w * q, p.z - p.tx * w * q, 0.75]) }
  const L = V.posto(BIVIO.larice, 0.5); V.ostacoli.push([L.x, L.z, 1.15])
  const gettoni = V.monete.map(([s, l, alto]) => { const p = V.posto(s, l); return { s, l, x: p.x, z: p.z, y: ap.altezza(p.x, p.z) + alto, volo: alto > 1.3 } })
  return { ap, P, V, bosco, gettoni }
}
/** Una discesa. forte: 'piano' | 'medio' | 'forte'. lato: scarto voluto dalla linea. errore: s a cui si cade. */
export function scendi({ ap, P, V, gettoni }, { attrezzo = 'sci', linea = null, forte = 'medio', lato = () => 0, errore = 0, da = -16, cade = true, dt = 1 / 60, salta = false } = {}) {
  const d = new DiscesaLibera(ap); d.attrezzo = attrezzo; d.cade = cade; d.aiuto = 0; const q = V.posto(da), out = { eventi: [], urti: [], cadute: [], voli: [], prese: new Set(), v: [], fuori: 0, t: 0, fermo: 0, finita: null, traccia: [] }
  P.attiva = null; P.tregua = 0; P.px = undefined; d.metti(q.x, q.z, Math.atan2(q.tx, -q.tz)); d.v = { piano: 4, medio: 7, forte: 13 }[forte]; const vuole = { piano: 6, medio: 10.5, forte: 19 }[forte]; let volo = null, sbagliato = false, dopo = 0
  const ramo = (s) => { if (typeof linea === 'string') return linea; let r = null; for (const [a, id] of linea ?? []) if (s >= a) r = id; return r }
  for (let k = 0; k < 150 / dt; k++) {
    const e = P.dove(d.x, d.z), s = e?.V === V ? e.s : null, id = s === null ? null : ramo(s), R = id && V.ramo[id]
    let gambe = 0, piega = forte === 'forte' ? 66 : 45, largo = 1
    if (R && s > 1 && s >= R.da - 1 && s <= R.a) { const a = Math.min(R.a, s + 6 + d.v * 0.55), p = V.posto(Math.min(a, V.lunga + 6), R.f(a) + lato(a, id)), scarto = giro(Math.atan2(p.x - d.x, d.z - p.z) - d.rotta); gambe = Math.abs(scarto) < 0.035 ? 0 : limita(scarto * 150 + Math.sign(scarto) * 1.6, -26, 26) }
    if (linea && d.v > vuole) { largo = 1.2 + 0.45 * limita((d.v - vuole) / 3, 0, 1); piega = 40 } // spazzaneve o, sulla tavola, si gratta
    if (errore && !sbagliato && s !== null && s > errore && !d.aria) { sbagliato = true; d.immune = 0; cadi(d, 'atterraggio') }
    if (salta && s !== null && Math.abs(s - salta) < 0.4 && !d.aria) d.salta?.(0.6, 0.3)
    const m = { piegaS: piega, piegaD: piega, gambe, busto: -gambe * 0.4, angolazione: Math.abs(gambe) > 2 ? gambe * 1.3 : 0, bustoAvanti: 28, caricoD: 0.5 - 0.24 * Math.sign(gambe) * Math.min(1, Math.abs(gambe) / 8), largo, lato: 0, visto: 1, basso: 0 }
    d.passo(m, dt); out.t += dt
    for (const ev of d.eventi.splice(0)) { const t = ev.tipo ?? ev; if (t === 'urto') out.urti.push(+s?.toFixed(0)); if (t === 'caduta') out.cadute.push(+s?.toFixed(0)) }
    if (d.aria && !volo) volo = { s, y: d.y, id, cima: 0, l: e?.l }; if (volo) { volo.cima = Math.max(volo.cima, d.y - ap.altezza(d.x, d.z)); if (!d.aria) { volo.a = s; volo.metri = s - volo.s; if (volo.cima > 0.12) out.voli.push(volo); volo = null } }
    for (const [i, c] of gettoni.entries()) if (!out.prese.has(i) && !d.caduta && Math.hypot(d.x - c.x, d.z - c.z) < 1.7 && Math.abs((d.y ?? c.y - 0.9) + 0.9 - c.y) < (c.volo ? 1.6 : 1.4)) out.prese.add(i)
    for (const ev of P.passo(dt, d, false)) { out.eventi.push(ev); if (ev.tipo === 'fine') out.finita = ev }
    if (s !== null) { out.v.push(d.v); out.fuori = Math.max(out.fuori, s > 4 && s < V.lunga - 4 ? e.a : 0); if (k % 10 === 0) out.traccia.push([+s.toFixed(1), +e.l.toFixed(1), +d.v.toFixed(1), V.scelta]) }
    if (d.v < 0.6 && !d.caduta) out.fermo += dt
    if (out.finita) { if ((dopo += dt) > 0.8 && !d.caduta) { out.margine = Math.max(out.margine ?? -99, ap.piste.vicina(d.x, d.z).margine); if (out.margine > 0 || dopo > 8) break } }
    if (out.eventi.some((q) => q.tipo === 'lasciata')) break
  }
  out.media = out.v.reduce((a, b) => a + b, 0) / out.v.length; out.max = Math.max(...out.v); return out
}
import { cadi } from '../src/caduta.js'
