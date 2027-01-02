// Bere al banco. Niente filmino: il programma di ogni bicchiere si decide lì per lì (quanti sorsi, se si brinda, dove si guarda fra un sorso e l'altro, quanto si resta),
// ogni gesto aspetta quello prima, e in ogni momento puoi sederti sullo sgabello, alzarti o lasciare lì il bicchiere.
import * as THREE from 'three'
import { CIBI } from './dispensa.js'
import { riempi } from './cibi.js'
import { PIANO, DAVANTI } from './oste.js'
import { Fila } from './fila.js'
import { SGABELLO } from './sosta-corpo.js'

const V1 = new THREE.Vector3(), QY = new THREE.Quaternion(), ASSE = new THREE.Vector3(0, 1, 0), UNO = new THREE.Vector3(1, 1, 1), fra = (a, b) => a + (b - a) * Math.random()
/** Dove si guarda fra un sorso e l'altro, [su, a destra] in gradi, in piedi e da seduti: l'oste, l'ospite, il bicchiere, la valle. */
const SGUARDI = { piedi: [[2, 2], [-3, 46], [-20, 8], [4, -38]], seduto: [[3, -14], [-2, 14], [-22, 6], [5, 38]] }

/** Come sarà questo bicchiere. n: quanti ne hai già bevuti in questa sosta; fretta 0..1 (ti cercano); stanco 0..1. */
export function programma(id, { n = 0, fretta = 0, stanco = 0, ultimo = null } = {}, caso = Math.random) {
  const tutto = id === 'grappa', sorsi = tutto ? 1 : fretta > 0.5 ? 1 + (caso() < 0.5) : 2 + Math.floor(caso() * 2.4) - (stanco > 0.7 && caso() < 0.5 ? 1 : 0)
  let brindisi = n === 0 || caso() < 0.45; if (fretta > 0.5) brindisi = false
  const L = []; let resta = 1; for (let i = 0; i < sorsi; i++) { const q = i === sorsi - 1 ? resta : resta * (1 / (sorsi - i)) * (0.75 + 0.5 * caso()); resta -= q; L.push({ quanto: q, sosta: (0.5 + 1.9 * caso()) * (1 - 0.7 * fretta) }) }
  const P = { brindisi, sorsi: L, ritmo: (0.92 + 0.22 * caso()) * (1 + 0.3 * fretta) * (1 - 0.1 * stanco), pulisce: caso() < 0.55, detto: caso() < 0.8, due: caso() < 0.7 }
  if (ultimo && ultimo.brindisi === P.brindisi && ultimo.sorsi.length === P.sorsi.length && ultimo.pulisce === P.pulisce) P.pulisce = !P.pulisce // mai due di fila uguali
  return P
}

export class Bevuta {
  constructor(L) { this.L = L; this.fila = new Fila(); this.ultimo = null }
  get K() { return this.L.dita }
  get attiva() { return !!this.p }
  comincia(id, p) {
    const L = this.L, K = this.K; Object.assign(this, { id, p, livello: 1, meta: 1, k: 0, puoi: false, smette: false, inMano: false, guardaT: 0 }); this.P = this.ultimo = programma(id, { n: L.servito, fretta: L.fretta, stanco: L.fiato.stanco ?? 0, ultimo: this.ultimo }); L.fermi.ritmo = this.P.ritmo; riempi(p, 1)
    this.caldo = id === 'brule' || id === 'cioccolata' || id === 'te'
    this.fila.poi([
      { dopo: 0.05, fa: () => { L.corpo.vai('prende', 0.42); K.prende(1, p.userData.accanto ? L.solo(p) : p, id, { scosta: [0.07, 0.03, 0.05] }) } },
      { dopo: 0.24, fa: () => this.P.detto && L.dici(CIBI[id].detto) },
      { dopo: 0.16, se: () => K.arrivata(1, 0.014), fa: () => { K.stringe(1, p, id); this.inMano = true; L.gioco.graffio?.(); this.P.brindisi ? this.brinda() : this.alza() } },
    ])
  }
  /** Il bicchiere in alto verso l'oste: il suono arriva quando i due vetri si toccano davvero. */
  brinda() {
    const L = this.L, K = this.K, p = this.p; K.posa(1, (M) => M.compose(V1.set(0.115, this.id === 'cioccolata' ? 1.34 : 1.36, 0.27), QY.setFromAxisAngle(ASSE, 0.3), UNO), 9 * this.P.ritmo); this.due(); L.corpo.vai('brinda', 0.5); K.viso.fai('sorride'); L.banco.oste.brinda((v) => L.banco.G.worldToLocal(p.localToWorld(v.set(0, 0.07, 0))))
    this.fila.poi([{ dopo: 0.34, se: () => L.toccano(), pazienza: 0.9, fa: () => { if (!this.fila.scaduta || !L.banco.oste.pronto) [1568, 2093].forEach((f, i) => L.A.suono.nota(f, 0.5, 0.05, i * 0.03)); this.puoi = true } }, { dopo: 0.2, fa: () => this.sorso() }])
  }
  alza() { this.tiene(); this.L.corpo.vai('brinda', 0.5); this.fila.poi([{ dopo: 0.2, se: () => this.K.arrivata(1, 0.05), fa: () => { this.puoi = true; this.sorso() } }]) }
  due() { if (this.caldo && this.P.due) this.K.abbraccia(0, 1) }
  /** Il bicchiere in mano, davanti al petto: segue il corpo, in piedi o seduto. */
  tiene() { const L = this.L; this.K.porta(1, (M) => { const a = L.fermi.w; M.compose(V1.set(0.15 - 0.02 * a, 1.2 - 0.33 * a, -0.4 + 0.02 * a), QY.setFromAxisAngle(ASSE, 0.35), UNO) }, 8 * this.P.ritmo); this.due() }
  sorso() {
    const L = this.L, K = this.K, s = this.P.sorsi[this.k]; if (!s) return this.vuoto(); L.fermi.sg = [0, 0]
    L.corpo.vai('beve', 0.42 / this.P.ritmo); K.allaBocca(1, this.p, this.id, 1, 9 * this.P.ritmo); K.viso.fai(null)
    this.fila.poi([
      { dopo: 0.16, se: () => K.arrivata(1, 0.022), fa: () => { L.gioco.sorso(); K.viso.fai('beve'); this.meta = Math.max(0.02, this.livello - s.quanto) } },
      { dopo: 0.35, se: () => this.livello <= this.meta + 0.004, pazienza: 4, fa: () => { this.k++; K.viso.fai('sorride'); L.corpo.vai('brinda', 0.4 / this.P.ritmo); this.tiene(); this.occhi(); if (this.smette) this.posa(); else this.fila.poi([{ dopo: 0.4, se: () => K.arrivata(1, 0.05), fa: () => K.viso.fai(null) }, { dopo: s.sosta * (1 + 1.6 * L.fermi.w), fa: () => this.sorso() }]) } },
    ])
  }
  /** Gli occhi vanno da qualche parte, mai due volte di fila dalla stessa. */
  occhi() { const S = SGUARDI[this.L.fermi.w > 0.5 ? 'seduto' : 'piedi']; let i; do i = Math.floor(Math.random() * S.length); while (i === this.dove); this.dove = i; this.L.fermi.sg = [S[i][0] + fra(-3, 3), S[i][1] + fra(-5, 5)]; this.guardaT = fra(1.6, 4.2) }
  /** Bicchiere vuoto: in piedi si posa, da seduti si resta lì finché non ti alzi. */
  vuoto() { this.L.fermi.vuole || !this.L.fermi.fermo ? this.fila.poi([{ dopo: 1e9 }]) : this.posa() }
  /** Il bicchiere torna sul legno: prima ci si torna vicino. */
  posa() {
    const L = this.L, K = this.K; if (this.posando) return; this.posando = true; this.puoi = false; L.fermi.sg = [0, 0]; if (this.caldo) K.libera(0)
    if (!this.inMano) return this.fila.poi([{ dopo: 0.1, fa: () => this.fine() }])
    if (L.fermi.via || !L.fermi.fermo) { L.fermi.alzati(); this.tiene() }
    this.fila.poi([
      { se: () => L.fermi.alBanco, pazienza: 9, fa: () => { L.corpo.vai('banco', 0.5); K.riposo(0); K.posa(1, (M) => M.compose(V1.set(DAVANTI[0] + 0.02, PIANO, DAVANTI[1] + 0.05), QY.setFromAxisAngle(ASSE, 0.55), UNO), 10 * this.P.ritmo) } },
      { dopo: 0.18, se: () => K.arrivata(1, 0.012), fa: () => { K.lascia(1); this.inMano = false; L.gioco.graffio?.(); if (this.P.pulisce && this.k) L.pulisce(); else K.riposo(1) } },
      { dopo: this.P.pulisce && this.k ? 0.5 : 0.25, fa: () => this.fine() },
    ])
  }
  fine() { const q = 1 - this.livello, id = this.id; this.p = null; this.posando = false; this.L.bevuto(id, this.meta < 0.05 ? 1 : q) }
  /** «Lascia»: il sorso in corso finisce, poi il bicchiere va giù. */
  lascia() { if (!this.attiva || this.posando || this.smette) return; this.smette = true; this.puoi = false; if (!(this.meta < this.livello - 0.01)) this.posa() }
  /** «Siediti» e «Alzati». */
  siediti() { const L = this.L; if (!this.puoi) return; if (L.fermi.vuole) { L.fermi.alzati(); if (this.k >= this.P.sorsi.length) this.posa() } else { L.fermi.siediti(L.seduta); if (!(this.meta < this.livello - 0.01)) { L.corpo.vai('brinda', 0.4); this.K.viso.fai(null); this.tiene(); this.fila.poi([{ dopo: 0.6, se: () => L.fermi.seduto, pazienza: 9, fa: () => this.occhi() }, { dopo: fra(0.6, 2), fa: () => this.sorso() }]) } } }
  passo(dt) {
    if (!this.p) return; const L = this.L; if (this.meta < this.livello) { this.livello = Math.max(this.meta, this.livello - dt * 0.5 * this.P.ritmo); riempi(this.p, this.livello) }
    if (this.puoi && (this.guardaT -= dt) < 0 && this.K.viso.nome !== 'beve') this.occhi()
    // lontano dal legno la sinistra non ci si appoggia: lungo il fianco, o sulla coscia
    if (L.fermi.via && !this.K.mani[0].sciolta && !(this.caldo && this.P.due)) this.K.libera(0)
    this.fila.passo(dt)
  }
  /** Via tutto, di colpo (si esce dalla scena). */
  chiudi() { this.p = null; this.posando = false; this.fila.poi([]) }
}
export { SGABELLO }
