// Il ghiaccio si fa sentire. Lontano: un tonfo basso e una crepa che corre da una sponda all'altra, più spesso quando il sole se ne va e l'aria si raffredda. È il ghiaccio
// buono che lavora, e chi lo conosce non si volta. Sotto i piedi, dove è sottile: prima scricchiola, poi si apre a stella, e se si insiste cede.
//   vivo «ghiaccio» { che: 'tonfo' | 'crepa' | 'scricchiola' | 'stella' | 'cede', x, z, forza, lunga }
import { limita } from './corpo.js'
import { regge } from './lago-ghiaccio.js'
import { PERSONA } from './sull-acqua.js'
import { vivo } from './vivo.js'

const caso = (a, b) => a + Math.random() * (b - a)
/** Quante volte il peso di una persona regge il ghiaccio: sotto 1 è acqua, fino a 1,9 (6,8 cm) cede se si resta, fino a 3,4 (9 cm) si lamenta e basta. */
export const margine = (metri, massa = PERSONA) => regge(metri) / massa
export const SOGLIE = { parla: 3.4, cede: 1.9 }

export class GhiaccioParla {
  constructor(vita) { this.V = vita; this.t = 0; this.prossimo = caso(5, 12); this.sforzo = 0; this.passata = 0; this.lamento = 0; this.grazia = 0 }
  /** Un tonfo lontano, con la sua crepa. */
  lavora(d, forza = caso(0.4, 1)) {
    const L = this.V.L, C = this.V.crepe; for (let i = 0; i < 20; i++) { const a = caso(0, 6.283), r = i < 12 ? caso(5, 22) : caso(20, 45), x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r; if (L.spesso(x, z) < 0.12) continue; const verso = Math.atan2(d.x - x, -(d.z - z)) + caso(-0.9, 0.9), lunga = C.corre(x, z, verso, caso(9, 26) * (0.6 + 0.6 * forza), 0.55 + 0.45 * forza); vivo.manda('ghiaccio', { che: 'tonfo', x, z, forza, lunga }); return { x, z, lunga } } return null
  }
  passo(dt, d) {
    const L = this.V.L, C = L.M.cielo, freddo = 1 + 1.2 * (C?.notte ?? 0); this.t += dt; this.prossimo -= dt * freddo; if (this.prossimo <= 0) { this.lavora(d); this.prossimo = Math.random() < 0.25 ? caso(1.2, 3) : caso(14, 38) }
    if (d.piedi?.nuoto) { this.grazia = 7; this.sforzo = 0; return } this.grazia = Math.max(0, this.grazia - dt); if (d.mezzo || d.aria || (d.y ?? 0) > L.livello + 0.4 || L.dentro(d.x, d.z) <= 0) { this.sforzo = Math.max(0, this.sforzo - dt); return }
    const s = L.spesso(d.x, d.z), m = margine(s), sotto = limita((SOGLIE.parla - m) / (SOGLIE.parla - 1), 0, 1); this.sotto = sotto; if (!sotto || m < 1) { this.sforzo = Math.max(0, this.sforzo - dt * 0.5); return }
    // chi scivola svelto non lascia al ghiaccio il tempo di piegarsi; chi sta fermo sì
    const era = this.sforzo, svelto = 1 / (1 + 0.35 * d.v), cima = m < SOGLIE.cede ? 1 : 0.72; this.sforzo = this.grazia > 0 ? 0 : Math.max(Math.min(sotto > 0.86 ? 0.79 : sotto > 0.6 ? 0.51 : sotto > 0.3 ? 0.23 : 0, era + dt * 0.8), Math.min(cima, era + dt * sotto * svelto / 2.3)) /* anche chi non si ferma vede aprirsi le stelle, una per volta, prima dell'acqua */
    if ((this.lamento -= dt) <= 0) { this.lamento = caso(0.35, 1.3) / (0.4 + sotto); vivo.manda('ghiaccio', { che: 'scricchiola', x: d.x, z: d.z, forza: 0.25 + 0.6 * sotto }) }
    for (const [k, r, f] of [[0.22, 0.9, 0.5], [0.5, 1.7, 0.75], [0.78, 2.8, 1]]) if (era < k && this.sforzo >= k) { this.V.crepe.stella(d.x, d.z, r, f); vivo.manda('ghiaccio', { che: 'stella', x: d.x, z: d.z, forza: f, lunga: r }); if (k === 0.22 && this.t - (this.detto ?? -99) > 25) { this.detto = this.t; L.peso.G.A?.avviso?.('Qui il ghiaccio è sottile: torna verso la riva', 'occhio', 2600) } }
    if (this.sforzo >= 1 && d.piedi) { this.sforzo = 0; vivo.manda('ghiaccio', { che: 'cede', x: d.x, z: d.z, forza: 1 }); L.tuffa(d, { v: d.v * 0.5, da: 'piedi', giu: 0.8 }) }
  }
}

