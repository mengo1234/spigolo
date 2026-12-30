// Che cosa fa il corpo di un Krampus quando chi gioca lo colpisce: la testa, il fianco o la gamba presa davvero (reazione.js, guidata), e giù per terra quando krampus-lite.js dice che è finito il fiato.
// Il fiato, i turni e chi attacca li decide krampus-lite.js: qui si muove solo il corpo. Le posizioni sono quelle del villaggio, col suo centro in (0, 0).
import { tocca } from './punti-corpo.js'

const T = {}, sposta = (p, o) => ({ x: p.x - o.x, y: p.y, z: p.z - o.z })
/** Le armi a distanza e la neve non stanno nella tabella dei pesi: a che cosa somigliano. */
const COME = { palla: 'jab', fucile: 'mazza', sparo: 'mazza', botto: 'mazza' }
export class Botte {
  /** M: le sue Mosse; k: lui nella giornata; o: il centro del villaggio nel mondo; libero(x, z): se lì ci si può stare, nel mondo. */
  constructor(M, k, o, libero) { this.M = M; this.k = k; this.o = o; this.libero = libero; this.poi = null; this.tu = null }
  /** Prende in mano il corpo, se si può: seduto, sugli sci o con un bambino vicino no. */
  apre() {
    const { M, k, o } = this, c = M.c; if (M.R) return M.R; if (M.S || M.stare !== 'piedi' || !this.tu) return null
    const casa = { nemico: () => this.tu, colpisce: () => 0, ostacoli: [], resta: () => k.lite?.giu > 0 || k.fase === 'stordito' && k.giu > 3,
      guida: () => { const R = M.R, x = c.x + R.vx * R.dt, z = c.z + R.vz * R.dt; if (this.libero(x + o.x, z + o.z) || !this.libero(c.x + o.x, c.z + o.z)) return { x, z }; R.vx *= .3; R.vz *= .3; return { x: c.x, z: c.z } } } // contro un muro o una panca si ferma lì
    return M.zuffa(casa)
  }
  /** d: { arma, botta, saldo } di 'krampus:preso'. saldo: sta già menando e non si scompone. tu: chi gioca, nel villaggio. */
  preso({ arma, botta, saldo }, tu) {
    this.tu = tu; const { M, o } = this, c = M.c, l = Math.hypot(c.x - tu.x, c.z - tu.z) || 1, b = botta ?? { che: 'diretto', x: (c.x - tu.x) / l, z: (c.z - tu.z) / l }, R = saldo || M.R?.giu || c.leva ? null : this.apre()
    if (!R) { if (!M.R) M.urto(b.x, b.z, .45); return null }
    const q = b.da && b.a ? tocca(c.posa, sposta(b.da, o), sposta(b.a, o), .06, T) : null, davanti = -(b.x * Math.sin(c.giro) + b.z * Math.cos(c.giro)) > 0, dietro = q?.punto === 'nuca' || q?.punto === 'schiena', punto = q && !(davanti && dietro) /* sono curvi in avanti: un gancio può passare dietro la testa, ma da davanti non si prende la nuca */ ? q.punto : b.dove ?? 'petto', lato = b.lato ?? (-Math.sign(b.x * Math.cos(c.giro) - b.z * Math.sin(c.giro)) || 1)
    R.prende({ che: COME[b.che] ?? b.che ?? COME[arma] ?? 'diretto', dove: punto, parte: q?.lato || 0, x: b.x, z: b.z, lato, corsa: b.corsa, forza: b.forza ?? 1, fermo: b.fermo }); this.verso = b; return R
  }
  /** Finito il fiato: va giù, e ci resta finché dura. Falso se il corpo non è libero di cadere: allora basta un gesto. */
  aTerra(tu) { this.tu = tu; const R = this.apre(); if (!R) return false; const b = this.verso ?? { x: 0, z: 1 }; R.cadi({ x: b.x, z: b.z, che: b.che }); this.poi = null; return true }
  /** Un gesto chiesto mentre il corpo è preso: si fa appena è libero. Se è la sua carica, il dolore finisce adesso. */
  dopo(nome, m) { const R = this.M.R; if (!R) return false; this.poi = [nome, m]; if (!R.giu && !this.M.c.leva && (nome === 'colpo' || nome === 'spintone')) R.finita = true; return true }
  /** Dopo il passo del corpo. Dice alla lite se è per terra o ancora scosso. */
  passo() { const { M, k } = this; if (this.poi && !M.R && !M.S) { const [n, m] = this.poi; this.poi = null; M.chiedi(n, m) } k.scosso = M.R ? (M.R.giu || M.c.leva ? 'terra' : 'preso') : null }
}
