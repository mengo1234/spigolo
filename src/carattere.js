// Il carattere di sci e tavole: come si comportano lo dicono le stesse misure con cui sono disegnati (attrezzi-forme.js), non una tabella a parte.
// Sciancratura → raggio della curva; larghezza e rigidità → tenuta; superficie e spatole lunghe → galleggiamento; volume e attacco → peso.
// Le differenze sono piccole apposta: si sentono, ma nessun modello punisce. Il primo di ogni fila (Cresta) vale 1 dappertutto.
// Vale solo nel mondo aperto: a Scuola gli sci sono uguali per tutti, così lezioni e progressi restano confrontabili.
import { FORME_SCI, FORME_TAVOLA, taglio } from './attrezzi-forme.js'
import { SCI, TAVOLE } from './attrezzi-grafiche.js'
import { GALLA } from './neve.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), ATTACCO = { gara: 2.9, pista: 2.3, libero: 2.4, alpinismo: 0.8, bimbo: 1.3 } // chili al paio
/** Le misure che contano. raggio in metri, area in m² (tutti e due gli sci), kg con gli attacchi. */
export function misura(id) {
  const tav = id.startsWith('t-'), D = (tav ? TAVOLE : SCI)[id], F = (tav ? FORME_TAVOLA : FORME_SCI)[D.forma], [a, c, b] = F.larghi, L = F.tocca[0] + F.tocca[1], tot = F.avanti + F.dietro
  let area = 0, vol = 0; const n = 160; for (let i = 0; i < n; i++) { const s = taglio(F, -F.avanti + (i + 0.5) / n * tot), w = 2 * (s.w - s.h) * tot / n; area += w; vol += w * s.sp }
  const alza = 1 - L / tot, rigido = D.rigido ?? F.rigido // alza: quanta lunghezza sta su, staccata dalla neve battuta; punta: la spatola che in fresca esce per prima
  return { raggio: L * L / (2 * (a + b - 2 * c)) * (1 + 1.2 * alza), area: area * (tav ? 1 : 2), alza, punta: a * (F.avanti - F.tocca[0]), rigido, vita: c, kg: tav ? vol * 620 * (D.denso ?? 1) + 1.7 : vol * 2 * 700 * (D.denso ?? 1) + ATTACCO[F.attacco] }
}
/** Tutto a 1: gli sci della Scuola e chi non ha scelto. */
export const NEUTRO = { raggio: 1, tenuta: 1, ghiaccio: 0, entra: 1, scorre: 1, sbatte: 0, spinta: 1, molla: 1, gira: 1, galla: null }

function calcola(id) {
  const tav = id.startsWith('t-'), q = misura(id), r = misura(tav ? 't-cresta' : 'cresta'), base = tav ? GALLA.tavola : GALLA.sci, S = q.area / r.area, dr = q.rigido - r.rigido, stretto = (r.vita - q.vita) / (tav ? 0.04 : 0.05)
  return {
    ...q,
    raggio: limita((q.raggio / r.raggio) ** (tav ? 0.32 : 0.5), 0.78, 1.25), // la radice: chi ha metà raggio gira più stretto, ma non il doppio
    tenuta: limita(1 + 0.1 * dr + 0.05 * stretto, 0.9, 1.08), // quanto regge la lamina
    ghiaccio: limita(0.07 * dr + 0.045 * stretto, -0.09, 0.09), // e quanto in più o in meno sul duro
    entra: limita(1 + 0.22 * dr, 0.82, 1.1), // uno sci morbido si piega subito, uno da gara va spinto
    scorre: limita(1 - 0.09 * dr + 0.05 * (q.alza - r.alza), 0.94, 1.07),
    sbatte: limita(-dr, 0, 0.7), // in velocità i morbidi vibrano e perdono un po' di presa
    spinta: limita((r.kg / q.kg) ** 0.35, 0.92, 1.14), molla: limita(1 + 0.05 * (r.kg / q.kg - 1) + (tav ? 0.05 * (q.alza > 0.35) : 0), 0.96, 1.08), gira: limita((r.kg / q.kg) ** 0.6, 0.88, 1.2),
    galla: { v: base.v * limita(S ** -0.6 * (1 - 1.9 * (q.punta - r.punta)), 0.65, 1.08), resta: base.resta * limita(S ** -1 * (1 - 2.6 * (q.punta - r.punta)), 0.55, 1.12) }, // superficie e spatole tengono su
  }
}
const fatti = new Map()
export const carattere = (id) => { if (!(id?.startsWith('t-') ? TAVOLE : SCI)[id]) return NEUTRO; if (!fatti.has(id)) fatti.set(id, calcola(id)); return fatti.get(id) }

/** Le tacche dell'armadio, 1..5: tenuta di lamina, galleggiamento, leggerezza o peso, curva stretta. Si misurano dentro la stessa fila. */
export function tacche(id) {
  const tav = id.startsWith('t-'), tutti = Object.keys(tav ? TAVOLE : SCI).map(carattere), C = carattere(id)
  const passo = (f) => { const v = tutti.map(f), a = Math.min(...v), b = Math.max(...v); return 1 + Math.round(4 * (f(C) - a) / (b - a || 1)) }
  return { lamina: passo((c) => c.tenuta + c.ghiaccio), galla: passo((c) => -c.galla.v), curva: passo((c) => -c.raggio), peso: passo((c) => c.kg) }
}
/** In velocità l'attrezzo morbido vibra: di quanto cala la presa (0..0,09). */
export const vibra = (C, v) => { const t = limita((v - 15) / 9, 0, 1); return 0.13 * C.sbatte * t * t * (3 - 2 * t) }
