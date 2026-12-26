// Il male che ti sei fatto: una botta alla testa, al busto, a un braccio o a una gamba di chi gioca. Lo mettono le cadute (caduta.js) e chi ti colpisce
// (ferisci); si vede (si zoppica, ci si tiene il braccio o il fianco, si sta storditi), toglie fiato e passa col tempo, al rifugio subito.
// Non ferma mai il gioco: sugli sci si va come prima. Solo conti: il sangue e la tuta macchiata stanno in male-scena.js. Provato in prove/cadute.mjs.
import { limita } from './corpo.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const PARTI = ['testa', 'busto', 'braccioS', 'braccioD', 'gambaS', 'gambaD']
const COME = { testa: 'testa', viso: 'testa', faccia: 'testa', collo: 'testa', busto: 'busto', petto: 'busto', pancia: 'busto', schiena: 'busto', fianco: 'busto', sedere: 'busto', anca: 'busto', spalla: 'braccio', braccio: 'braccio', gomito: 'braccio', mano: 'braccio', mani: 'braccio', polso: 'braccio', gamba: 'gamba', gambe: 'gamba', coscia: 'gamba', ginocchio: 'gamba', piede: 'gamba' }
/** Da «spalla», «viso», «ginocchio»… alla parte che fa male. lato: −1 sinistra, +1 destra. */
export const parteDi = (dove, lato = 1) => { if (PARTI.includes(dove)) return dove; const p = COME[dove] ?? 'busto'; return p === 'testa' || p === 'busto' ? p : p + (lato < 0 ? 'S' : 'D') }

/**
 * Chi gioca si fa male. d: la fisica (S.d).
 *   dove    'testa' 'viso' 'busto' 'schiena' 'fianco' 'spalla' 'braccio' 'mano' 'gamba' 'ginocchio' …, oppure già col lato: 'braccioS', 'gambaD'
 *   quanto  0 un graffio … 1 il peggio · lato −1 sinistra, +1 destra (se manca, a caso)
 *   sangue  true o false per deciderlo; se manca esce solo dalle botte forti, e non sempre · da: da che parte arriva, in radianti rispetto a dove guardi (0 davanti, + destra)
 * Torna { parte, quanto, sangue, lato }. Non fa cadere: per quello c'è cadi() di caduta.js.
 */
export function ferisci(d, { dove = 'busto', quanto = 0.4, lato, sangue, da } = {}) {
  quanto = limita(+quanto || 0, 0, 1); if (!d || quanto <= 0) return null
  lato = Math.sign(lato ?? 0) || (Math.random() < 0.5 ? -1 : 1); if (/[SD]$/.test(dove) && PARTI.includes(dove)) lato = dove.endsWith('S') ? -1 : 1
  const M = d.male ??= { ...Object.fromEntries(PARTI.map((p) => [p, 0])), affanno: 0, fatica: 0, fase: 0, k: 0, lato: 1, nuove: [] }, parte = parteDi(dove, lato)
  M[parte] = limita(M[parte] + quanto * (1 - 0.5 * M[parte]), 0, 1); M.affanno = limita(Math.max(M.affanno, quanto) + 0.15 * quanto, 0, 1); M.fatica += 0.05 * quanto; if (parte === 'busto') M.lato = lato
  sangue ??= quanto > 0.5 && Math.random() < 0.3 + 0.9 * (quanto - 0.5)
  const q = { dove, parte, quanto, sangue, lato, da }; if (M.nuove.length < 6) M.nuove.push(q); d.eventi?.push({ tipo: 'ferito', ...q }); return q
}
/** Il peggio che hai adesso, 0..1. */
export const quantoMale = (d) => (d?.male ? Math.max(...PARTI.map((p) => d.male[p])) : 0)
/** Il tempo che passa: una botta forte si sente per un minuto, una piccola per pochi secondi. cura > 1: al caldo del rifugio. */
export function soffri(d, dt, cura = 1) {
  const M = d.male; if (!M) return; if (d.caduta && cura <= 1) return
  let resta = 0; for (const p of PARTI) { M[p] = Math.max(0, M[p] - dt * cura / (M[p] > 0.5 ? 70 : 46)); resta += M[p] } M.affanno = Math.max(0, M.affanno - dt * cura / 24)
  if (!resta && !M.affanno) d.male = null
}
/** Quanto più piano ci si rialza: 1 come sempre, fino a 0,45. */
export const lentezza = (d) => 1 - 0.55 * liscio(0.15, 0.95, quantoMale(d))

const verso = (p, n, a, k) => { p.braccia[n] = p.braccia[n].map((v, i) => v + (a[i] - v) * k) }
/** Come si porta il male, in piedi: ritocca la posa pronta (gradi, come in sciatore.js). In volo, a uovo e in trick il corpo è tuo. */
export function posaMale(p, d, dt) {
  const M = d.male; if (!M) return p
  const vuole = d.caduta || d.aria || d.trick || p.tiene ? 0 : 1 - (p.uovo ?? 0); M.k += (vuole - M.k) * (1 - Math.exp(-dt * 3)); if (M.k < 0.01 || !p.braccia) return p
  const lento = 1 - 0.45 * liscio(6, 15, d.v ?? 0); M.fase += dt * (1.1 + 1.6 * liscio(0.4, 5, d.v ?? 0) + 0.9 * M.affanno); const e = Math.sin(M.fase * 2.4), k = M.k, S = (x) => liscio(0.12, 0.7, x) * k
  // la gamba: il peso va sull'altra, da fermi il piede si alza appena, e a ogni appoggio il corpo cede
  const gs = S(M.gambaS), gd = S(M.gambaD), g = Math.max(gs, gd) * lento, l = gs > gd ? -1 : 1
  if (g > 0.01) { const appoggia = Math.max(0, e); p[l < 0 ? 'alzaS' : 'alzaD'] = Math.max(p[l < 0 ? 'alzaS' : 'alzaD'] ?? 0, g * 0.07 * (1 - liscio(1.2, 4, d.v ?? 0))); p.angolazione = (p.angolazione ?? 0) - l * 7 * g; p.rollio = (p.rollio ?? 0) - l * g * (2 + 3.5 * appoggia); p.piega = Math.min(105, p.piega + g * (5 + 9 * appoggia)); p.bustoAvanti = Math.min(84, (p.bustoAvanti ?? 27) + 6 * g) }
  // il braccio al petto, l'altra mano che lo regge; oppure la mano sul fianco
  const bs = S(M.braccioS), bd = S(M.braccioD), b = Math.max(bs, bd), f = S(M.busto) * (1 - b); p.braccia = { ...p.braccia }
  const piega = (i, q) => { const n = i < 0 ? 'S' : 'D'; verso(p, 'sopra' + n, [i * 0.16, -0.96, 0.16], q); verso(p, 'sotto' + n, [-i * 0.72, 0.2 + 0.04 * e, 0.66], q) }
  if (b > 0.01) { const i = bs > bd ? -1 : 1, regge = liscio(0.35, 0.8, b) * lento * (1 - liscio(3, 9, d.v ?? 0)); piega(i, b * 0.92); const n = i < 0 ? 'D' : 'S'; verso(p, 'sopra' + n, [-i * 0.04, -0.88, 0.46], regge); verso(p, 'sotto' + n, [i * 0.86, -0.06, 0.5], regge); p.giroSpalle = (p.giroSpalle ?? 0) - i * 8 * b; p.angolazione = (p.angolazione ?? 0) + i * 4 * b }
  if (f > 0.01) { const i = M.lato, n = i < 0 ? 'S' : 'D', q = f * lento; verso(p, 'sopra' + n, [i * 0.5, -0.82, -0.26], q); verso(p, 'sotto' + n, [-i * 0.72, -0.42, 0.54], q); p.angolazione = (p.angolazione ?? 0) + i * 9 * f; p.bustoAvanti = Math.min(84, (p.bustoAvanti ?? 27) + 11 * f) }
  // la testa pesa e ciondola; il respiro alza e abbassa le spalle
  const t = S(M.testa), a = M.affanno * k; p.testaS = (p.testaS ?? 0) - 13 * t + 4 * a * e; p.testaL = (p.testaL ?? 0) + 9 * t * Math.sin(M.fase * 0.9); p.testaG = (p.testaG ?? 0) + 7 * t * Math.sin(M.fase * 0.61 + 1); p.bustoAvanti = Math.min(84, (p.bustoAvanti ?? 27) + a * (4 + 3.5 * e))
  return p
}
