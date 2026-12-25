// Ogni sci e ogni tavola va a modo suo, ma nessuno punisce. node prove/carattere.mjs
import { DiscesaLibera } from '../src/libero.js'
import { carattere, misura, tacche } from '../src/carattere.js'
import { SCI, TAVOLE } from '../src/attrezzi-grafiche.js'
const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }, dt = 1 / 60
let male = 0; const attesa = (ok, cosa, dato = '') => { console.log(ok ? 'ok ' : 'NO ', cosa, dato); if (!ok) male++ }
const nuova = (id, pendio, { fresca = false, gelo = 0, v = 8, cade = false } = {}) => {
  const k = Math.tan(pendio * Math.PI / 180), M = { altezza: (x, z) => z * k, urto: () => null, gelo: () => gelo, min: [-1e6, -1e6], max: [1e6, 1e6], piste: { vicina: (x, z, o) => Object.assign(o, { margine: fresca ? -20 : 5, tx: 0, tz: -1, lat: 0, w: 60 }) } }
  const d = new DiscesaLibera(M); d.metti(0, 0, 0); d.attrezzo = id?.startsWith('t-') ? 'tavola' : 'sci'; d.guardia = 'regular'; d.cade = cade; d.carattere = id && carattere(id); d.y = 0; d.v = v; d.vy = -v * k; return d
}
const vai = (d, m, sec, ogni) => { for (let t = 0; t < sec; t += dt) { d.passo({ ...base, ...m }, dt); ogni?.(t) } return d }
const curva = (id, q = 1, forte = 1) => ({ gambe: 15 * q * forte, angolazione: 14 * q * forte, ...(id.startsWith('t-') ? {} : { caricoD: q > 0 ? 0.2 : 0.8 }) })
const giro = (id, o, forte = 1) => { const d = nuova(id, 12, o); let r = 0, sb = 0; vai(d, curva(id, 1, forte), 0.75, (t) => { if (t > 0.35) { r = Math.max(r, Math.abs(d.giro) / d.v); sb = Math.max(sb, d.sbando) } }); return { raggio: 1 / r, g: d.v * d.v * r / 9.81, sb } }
// la stessa discesa per tutti: curve in pista, poi fresca, poi ghiaccio; deve arrivare in piedi e con tempi vicini
const discesa = (id) => { const d = nuova(id, 15, { v: 6, cade: true }); let v = 0, n = 0, cadute = 0; for (let k = 0; k < 16; k++) vai(d, curva(id, k % 2 ? 1 : -1, 0.8), 1.1, () => { v += d.v; n++; if (d.caduta) cadute++ }); return { v: v / n * 3.6, cadute } }
const tab = {}
for (const id of [...Object.keys(SCI), ...Object.keys(TAVOLE)]) {
  const m = misura(id), T = tacche(id), tav = id.startsWith('t-'), v = tav ? 8 : 9
  tab[id] = { 'raggio vero': +m.raggio.toFixed(1), kg: +m.kg.toFixed(1), 'curva m': +giro(id, { v }, 0.5).raggio.toFixed(1), 'g battuto': +giro(id, { v: 20 }).g.toFixed(2), 'g ghiaccio': +giro(id, { v: 20, gelo: 1 }).g.toFixed(2), 'fresca cm': +(vai(nuova(id, 14, { fresca: true, v: 6 }), {}, 6).affondo * 100).toFixed(1), 'piatto km/h': +(vai(nuova(id, 16), {}, 14).v * 3.6).toFixed(1), 'media km/h': +discesa(id).v.toFixed(1), tacche: Object.values(T).join(' ') }
}
console.table(tab)
const q = (id, k) => tab[id][k]
for (const id of ['cresta', 't-cresta']) { const a = vai(nuova(id, 14, { v: 9 }), curva(id), 2), b = nuova(id, 14, { v: 9 }); b.carattere = null; vai(b, curva(id), 2); attesa(Math.hypot(a.x - b.x, a.z - b.z) < 1e-9, `${id} è il metro: va come prima`) }
attesa(q('brace', 'curva m') < q('cresta', 'curva m') * 0.88, 'lo sci da slalom curva più stretto del gigante', `${q('brace', 'curva m')} contro ${q('cresta', 'curva m')} m`)
attesa(q('nuvola', 'fresca cm') < q('cresta', 'fresca cm') * 0.8, 'lo sci largo galleggia', `${q('nuvola', 'fresca cm')} contro ${q('cresta', 'fresca cm')} cm`)
attesa(q('nuvola', 'g ghiaccio') < q('cresta', 'g ghiaccio') * 0.92, 'ma sul ghiaccio tiene meno', `${q('nuvola', 'g ghiaccio')} contro ${q('cresta', 'g ghiaccio')} g`)
attesa(q('t-lampo', 'g ghiaccio') > q('t-cresta', 'g ghiaccio') * 1.04, 'la tavola da conduzione tiene di più', `${q('t-lampo', 'g ghiaccio')} contro ${q('t-cresta', 'g ghiaccio')} g`)
attesa(q('t-fiocco', 'fresca cm') < q('t-cresta', 'fresca cm') * 0.92, 'la tavola a pesce galleggia', `${q('t-fiocco', 'fresca cm')} contro ${q('t-cresta', 'fresca cm')} cm`)
attesa(q('fuorivia', 'kg') < q('cresta', 'kg') * 0.7, 'lo sci da salita è leggero', `${q('fuorivia', 'kg')} contro ${q('cresta', 'kg')} kg`)
for (const F of [SCI, TAVOLE]) {
  const ids = Object.keys(F), rif = ids[0], nome = F === SCI ? 'sci' : 'tavole', S = ids.map((id) => q(id, 'media km/h') / q(rif, 'media km/h'))
  attesa(Math.min(...S) > 0.88 && Math.max(...S) < 1.12, `${nome}: in serpentina la velocità media è vicina per tutti`, `${Math.min(...S).toFixed(2)}…${Math.max(...S).toFixed(2)}`)
  attesa(ids.every((id) => !discesa(id).cadute), `${nome}: nessun modello fa cadere chi scia bene`)
  const G = ids.map((id) => q(id, 'g ghiaccio') / q(rif, 'g ghiaccio')); attesa(Math.min(...G) > 0.72, `${nome}: anche il peggiore sul ghiaccio resta guidabile`, Math.min(...G).toFixed(2))
  const firme = new Set(ids.map((id) => JSON.stringify([q(id, 'curva m'), q(id, 'g battuto'), q(id, 'fresca cm'), q(id, 'kg')]))); attesa(firme.size === ids.length, `${nome}: non ce ne sono due uguali`)
}
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
