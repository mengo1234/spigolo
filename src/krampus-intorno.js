// Che cosa c'è attorno a un Krampus quando esce dal villaggio. Dentro bastano i muri della pianta (krampus-posti.js); fuori andavano dritti nei tronchi, nei cubi, nella gente, e restavano piantati nei mucchi su cui Bomba sale.
// Si guarda prima di andare: se la linea è chiusa si fa il giro, se ci si è già contro si striscia. La strada è quella degli arresti (arresto-posto.js). Solo numeri: prove/krampus-intorno.mjs.
import { PostoArresto } from './arresto-posto.js'

const { hypot, abs, min, max } = Math, lim = (v, a, b) => min(b, max(a, v)), liscio = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** lontano: oltre, da chi gioca, nessuno li vede e si va dritti · guarda: quanti metri avanti si controlla · oltre: fin dove si cerca dove si torna liberi · sale: il gradino che si fa senza pensarci · largo: le spalle */
export const INTORNO = { lontano: 90, guarda: 9, oltre: 15, sale: .42, largo: .3, finestra: [5.5, 7.5] }

export class Intorno extends PostoArresto {
  /** I: { altezza(x, z), urto(x, z) → [x, z] o null, calp() → i mucchi e le cose su cui si sale (calpestio.js) o null, corpi() → la gente attorno [{ x, z }], dentro(x, z): siamo nel villaggio, lì comanda la pianta } */
  constructor(I) { super({ ...I, solido: (x, z) => this.chiuso(x, z) }); this.tu = null; this.conti = 0; this.ora = 0 }
  passo(dt, tu) { this.tu = tu; this.ora += dt; super.passo(dt) }
  /** Serve guardare? Solo fuori dal villaggio e vicino a chi gioca. */
  vale(x, z) { return !!this.tu && abs(x - this.tu.x) < INTORNO.lontano && abs(z - this.tu.z) < INTORNO.lontano && !this.I.dentro?.(x, z) }
  /** Quanto si sta più alti della neve sopra un mucchio, 0 dove non ce n'è. Al bordo della finestra di calpestio.js si torna giù piano, mai di colpo. */
  sopra(x, z, y = this.I.altezza(x, z) + 1.2) {
    const C = this.I.calp?.(), O = C?.pronto && C.ora; if (!O) return 0; const d = max(abs(x - O.x), abs(z - O.z)); if (d > INTORNO.finestra[1] || this.I.dentro?.(x, z)) return 0
    const h = this.I.altezza(x, z), q = C.piano(x, z, y, INTORNO.sale); return q && q.y > h ? (q.y - h) * (1 - liscio(...INTORNO.finestra, d)) : 0
  }
  chiuso(x, z) {
    if (this.I.dentro?.(x, z)) return false; this.conti++; const u = this.I.urto?.(x, z); if (u) { const r = hypot(x - u[0], z - u[1]); if (!(r > .55 && r < 1.72)) return true } // la stessa misura di chi gioca a piedi: urto si tiene largo, il tronco è più stretto
    const C = this.I.calp?.(); if (!C?.pronto || max(abs(x - C.ora.x), abs(z - C.ora.z)) > INTORNO.finestra[1]) return false
    const q = this.sopra(x, z), y = this.I.altezza(x, z) + q; if (C.tocca(x, y + .75, z, .2) || C.tocca(x, y + 1.45, z, .2)) return true
    return q > 0 && [[.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(([a, b]) => y - this.sopra(x + a, z + b) - this.I.altezza(x + a, z + b) > INTORNO.sale) // un fianco ripido non si sale: ci si gira attorno
  }
  /** Una persona ci sta, o non c'è niente da guardare. */
  posto(x, z, r = .2) { return !this.vale(x, z) || this.sta(x, z, r) }
  /** La strada attorno a quello che c'è fra k e M, solo il pezzo che serve: [{ x, z, stretto, giusto }], o null se si va dritti o non c'è modo. */
  giro(k, M) {
    if (!this.vale(k.x, k.z) || (k.vano ?? 0) > this.ora) return null; const dx = M.x - k.x, dz = M.z - k.z, l = hypot(dx, dz), P = .35, n = Math.floor(min(l, INTORNO.oltre) / P), libero = (i) => this.sta(k.x + dx / l * i * P, k.z + dz / l * i * P, INTORNO.largo); let c = 1
    while (c <= n && libero(c)) c++; if (c > n || c * P > INTORNO.guarda) return null
    // si mira al punto libero più lontano, non al primo: dietro il primo muro di un angolo ce n'è un altro
    let u = n; while (u > c + 1 && !libero(u)) u--; const a = u > c + 1 ? { x: k.x + dx / l * u * P, z: k.z + dz / l * u * P } : this.vicinoA(M), L = a && this.strada(k.x, k.z, a.x, a.z, 1300)
    if (!L) k.vano = this.ora + 1.6 // non c'è strada: si riprova fra un po', non due volte al secondo
    return L?.length ? L.map(([x, z]) => ({ x, z, stretto: true, giusto: true })) : null
  }
  /** Se dove si vuole andare non ci si sta, il posto più vicino dove sì. */
  vicinoA(M) { for (const r of [0, .6, 1.1, 1.7]) for (let i = 0; i < (r ? 10 : 1); i++) { const x = M.x + r * Math.sin(i * .628), z = M.z + r * Math.cos(i * .628); if (this.sta(x, z, .24)) return { x, z } } return null }
  /** L'ultimo passo: contro qualcosa si striscia di fianco, non ci si entra. Chi ci è già dentro ne esce. Cambia k. */
  muovi(k, x, z) {
    if (!this.vale(x, z) || this.sta(x, z, .2) || !this.sta(k.x, k.z, .2)) { k.x = x; k.z = z; return true } if (this.sta(x, k.z, .2)) k.x = x; else if (this.sta(k.x, z, .2)) k.z = z; k.v *= .9; k.via_ = null; k.rivedi = min(k.rivedi ?? 0, .15); return false
  }
  /** Quanto si cammina con la neve alle ginocchia: la stessa regola di Bomba, ma loro sono grossi e ci sono nati. n: le gambe nella neve (krampus-neve.js); giu: quanto scende la strada, metri per metro. */
  static fatica(n, giu = 0) { return (1 - .5 * (n?.fresca ?? 0) * min(1, (n?.affondo ?? 0) / .35 + .3)) * lim(1 + giu * 1.25, .35, 1.12) }
}
