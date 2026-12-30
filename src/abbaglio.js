// L'accecante: un lampo solo, bianco, che ti resta negli occhi se la guardavi; chi ti insegue e la guardava non ti vede per qualche secondo.
// Mai lampi ripetuti. Chi è protetto (bambini, scuola, maestri) qui non viene nemmeno guardato.
import { VISTA } from './vista-fumo.js'
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (v) => v * v * (3 - 2 * v)
export const ABBAGLIO = { raggio: 16, agenti: 22, cieca: [2.5, 6.5] }
/** Quanto prende chi sta in (x,y,z) e guarda verso (gx,gz): 0 niente, 1 tutto. Di spalle resta solo il riverbero della neve. */
export function preso(l, x, y, z, gx, gz, R = ABBAGLIO.raggio) {
  const dx = l.x - x, dz = l.z - z, d = Math.hypot(dx, dz, l.y - y); if (d >= R) return 0; const g = Math.hypot(gx, gz) || 1, c = d < 0.5 ? 1 : (dx * gx + dz * gz) / (Math.hypot(dx, dz) || 1) / g, fronte = liscio(limita((c + 0.15) / 0.75, 0, 1))
  return VISTA.copre?.(x, y, z, l.x, l.y, l.z) ? 0 : (1 - (d / R) ** 1.6) * (0.16 + 0.84 * fronte)
}
/** Gli inseguitori che la guardavano restano senza vista. Torna quanti. */
export function accecaAgenti(caccia, l) {
  let n = 0; for (const u of caccia?.unita ?? []) { if (u.terra || u.via) continue; const alta = u.tipo === 'eli' ? 25 : 1.7, k = preso(l, u.x, l.y + alta - 0.2, u.z, Math.sin(u.yaw), Math.cos(u.yaw), ABBAGLIO.agenti); if (k < 0.12) continue; u.cieca = Math.max(u.cieca ?? 0, caccia.t + ABBAGLIO.cieca[0] + (ABBAGLIO.cieca[1] - ABBAGLIO.cieca[0]) * k); u.vede = false; u.mira = 0; n++ }
  if (n) caccia.sguardo = 0; return n
}
/** Chi scia lì vicino alza la mano davanti agli occhi. bersagli: la lista di armi.js, chi è protetto (`vietato`) resta com'è. Torna quanti. */
export function copronoGliOcchi(bersagli, l) {
  let n = 0; for (const { tipo, o, x, y, z, vietato } of bersagli) { if (vietato || tipo !== 'gente' || o.azione || o.giu) continue; const g = o.yaw ?? 0, k = preso(l, x, y + 1.6, z, Math.sin(g), Math.cos(g)); if (k < 0.08) continue; o.gesto = { nome: 'occhiali', t: 0, dura: 1.6 + 2.4 * k, lato: 1 }; n++ } return n
}
/** Quello che resta negli occhi: bianco pieno, poi la macchia scura del lampo che si scioglie al centro. */
export class Occhi {
  constructor() { this.k = 0; this.t = 9 }
  colpo(k, x = 0.5, y = 0.5) {
    if (k < 0.04 || typeof document === 'undefined') return; if (!this.e) { const e = (this.e = document.createElement('div')); e.id = 'abbaglio'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;will-change:opacity'; document.getElementById('minimappa')?.parentElement.prepend(e) }
    this.k = Math.max(k, this.resta); this.t = 0; this.x = (x * 100).toFixed(0); this.y = (y * 100).toFixed(0); this.passo(0)
  }
  /** Quanto si è ancora accecati, 0–1. */
  get resta() { const u = this.t / (0.6 + 3.2 * this.k || 1); return u >= 1 ? 0 : this.k * (1 - liscio(limita((u - 0.12) / 0.88, 0, 1))) }
  passo(dt) {
    if (this.t > 5) return; this.t += dt; const e = this.e, r = this.resta; if (!e) return; const s = limita((this.t - 0.35) / 1.2, 0, 1); e.style.opacity = r > 0.003 ? Math.min(1, r * 1.25).toFixed(3) : '0'
    e.style.background = s <= 0 ? '#fff' : `radial-gradient(ellipse 34% 40% at ${this.x}% ${this.y}%, rgba(${120 - 70 * s | 0},${96 - 50 * s | 0},${150 - 40 * s | 0},1) 0, rgba(190,180,215,.9) 45%, rgba(255,255,255,.95) 100%)`
  }
  spegni() { this.t = 9; this.k = 0; if (this.e) this.e.style.opacity = '0' }
}
