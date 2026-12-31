// I Krampus nella neve: affondano come chi gioca (la stessa regola, neveSotto in neve.js), lasciano le stesse conche dove è fonda e le orme della gente dov'è battuta.
// Dentro il villaggio la neve è pestata da loro: si cammina sopra, e vale anche per chi gioca. Fuori dai vicoli si va giù.
import { neveSotto } from './neve.js'
import { battuto } from './krampus-vita.js'

/** resta: lo scarpone va giù dritto, come a-piedi.js · vicino: oltre, dalla camera, non si affonda né si scava · fonda: da quanti metri si scava una conca invece di posare un'orma · steso: chi è a terra pesa su tutto il corpo e va giù meno */
export const NEVE = { stivale: { v: 99, resta: .75 }, vicino: 60, scava: 16, fonda: .05, steso: .45, fuori: .9 }
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** Quanto è pestata la neve del villaggio, 0..1. La stessa pianta del foglio di neve battuta che si vede (krampus-vita.js). */
export const pestato = (x, z) => (x < 193 || x > 258 || z < 1293 || z > 1369 ? 0 : 1 - liscio(0, NEVE.fuori, battuto(x, z)))
/** Il mondo lo viene a sapere: una volta sola. */
export function battiVillaggio(M) { if (M.battutoKrampus) return; M.battutoKrampus = true; const prima = M.battuto?.bind(M); M.battuto = (x, z) => Math.max(prima?.(x, z) ?? 0, pestato(x, z)) }

/** Le gambe di uno di loro nella neve. M: il mondo, o: { x, z } l'origine dei corpi. */
export class NelBianco {
  constructor(M, o) { this.M = M; this.o = o; this.n = { v: 0, giro: 0, affondo: 0, sprofonda: 0 }; this.via = {}; this.giu = 0; this.e = [{ t: 1 }, { t: 1 }]; this.fuori = (p) => { p.x += o.x; p.z += o.z } }
  /** Prima del passo del corpo. duro: pavimenti, salti, sedie, sci. steso: è a terra. Dà di quanti metri scendono i piedi. */
  passo(dt, c, lontano, duro, steso) {
    const n = this.n; if (duro || lontano > NEVE.vicino) { n.affondo *= Math.exp(-dt * 6); n.sprofonda = 0; if (n.affondo < .002) n.affondo = 0; return this.va(c, n.affondo) }
    n.x = c.x + this.o.x; n.z = c.z + this.o.z; n.v = Math.hypot(c.vx ?? 0, c.vz ?? 0); neveSotto(n, this.M, this.M.piste.vicina(n.x, n.z, this.via), dt, NEVE.stivale)
    if (!this.nato) { this.nato = true; for (let i = 0; i < 90; i++) neveSotto(n, this.M, this.via, 1 / 30, NEVE.stivale); this.va(c, n.affondo * (steso ? NEVE.steso : 1)) } // la prima volta che lo si vede c'è già dentro
    const mira = n.affondo * (steso ? NEVE.steso : 1); return this.va(c, this.giu + (mira - this.giu) * (1 - Math.exp(-dt * 12)))
  }
  /** I piedi già posati vanno giù col corpo: se no chi sta fermo piegherebbe le ginocchia fino a terra. */
  va(c, giu) { const d = giu - this.giu; this.giu = giu; if (d) for (const f of c.piedi) { f.y -= d; f.y0 -= d; f.y1 -= d } return giu }
  /** Dopo il passo: dove un piede si posa resta il segno. */
  segni(dt, c, lontano, duro) {
    const M = this.M, imp = M.fx?.impronta; if (duro || c.aria || lontano > NEVE.vicino) { for (const e of this.e) e.t = 1; return }
    if (this.giu <= NEVE.fonda || !imp || lontano > NEVE.scava) { c.y += this.giu; for (const f of c.piedi) f.y += this.giu; try { M.persone?.orme?.piedi(c, this.fuori, dt) } finally { c.y -= this.giu; for (const f of c.piedi) f.y -= this.giu } this.nuovo = true; return } // l'orma si disegna sulla cima della neve
    c.piedi.forEach((f, i) => { const e = this.e[i], posa = f.t >= 1 && (e.t < 1 || this.nuovo); e.t = f.t; if (!posa) return; const x = f.x + this.o.x, z = f.z + this.o.z, s = Math.sin(f.g), k = Math.cos(f.g), y = M.altezza(x, z), giu = this.giu + .015; imp.premi(x - s * .09, y + .06, z - k * .09, x + s * .14, y + .06, z + k * .14, .07, giu, giu + .01) }); this.nuovo = false
  }
}
