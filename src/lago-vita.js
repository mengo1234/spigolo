// Il lago gelato come posto dove si sta: i pattini alla panca, la partita di hockey, i birilli tirolesi, chi gira per conto suo, il ghiaccio che parla.
// Nasce quando ci si avvicina e sta tutto in `mondo.lago.vita`. Qui si montano le cose e si disegnano; le regole stanno in hockey-conti.js e birilli-conti.js.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { cadi } from './caduta.js'
import { vivo } from './vivo.js'
import { CAMPO, PICCOLI } from './lago-ghiaccio.js'
import { NOLEGGIO, arredo, formaDaube, formaDisco, formaLama, formaMazza, formaStock, vasca } from './lago-cose.js'
import { Crepe, Solchi } from './lago-solchi.js'
import { GhiaccioParla } from './ghiaccio-parla.js'
import { Pattini } from './pattini.js'
import { fermaCampo, fermaPiccoli } from './hockey-conti.js'
import { HockeyLago } from './hockey-lago.js'
import { Birilli } from './birilli-ghiaccio.js'
import { GenteLago } from './lago-gente.js'

export const VICINO = 330, LONTANO = 420, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1), E = new THREE.Euler(0, 0, 0, 'YXZ')
export class LagoVita {
  constructor(L) { this.L = L; this.M = L.M; this.y = L.livello + 0.004; this.acceso = false; this.t = 0; this.ms = 0 }
  get P() { return this.M.pedone }
  get tuoi() { const m = this.P?.modo; return m?.pattini ? m : null }
  avviso(testo, tipo = 'info', ms = 2400) { this.L.peso.G.A?.avviso?.(testo, tipo, ms) }
  /** Costruisce a fette, qualche millesimo per fotogramma. */
  * nasce() {
    const s = this.M.scena; const a = arredo(); let r; while (!(r = a.next()).done) yield; this.ferme = r.value; this.ferme.position.y = this.y; s.add(this.ferme); yield
    this.solchi = new Solchi(s, this.L.livello); this.crepe = new Crepe(s, this.L.livello, (x, z) => this.L.spesso(x, z) > 0.03); this.parla = new GhiaccioParla(this); yield
    this.lame = vasca(s, formaLama(), 28); yield; this.mazze = vasca(s, formaMazza(), 8); yield; this.disco = vasca(s, formaDisco(), 1); this.stock = ['#b3261e', '#1f4fa3'].map((c) => vasca(s, formaStock(c), 8)); yield; this.dadi = vasca(s, formaDaube(), 4)
    this.hockey = new HockeyLago(this); yield; this.birilli = new Birilli(this); yield; this.gente = new GenteLago(this); this.offerte()
  }
  offerte() {
    this.P.offri((x, z) => { const m = this.P.modo, d = this.L.peso.G.d ?? this.P.d; if (!this.acceso || d.scena || Math.hypot(x - NOLEGGIO.x, z - NOLEGGIO.z) > 3.4) return null; return m?.pattini ? { ...NOLEGGIO, r: 3, nome: 'Togli i pattini', figura: 'scarpone', fai: () => m.toglie() } : m ? null : { ...NOLEGGIO, r: 3.2, prima: 1, nome: 'Metti i pattini', figura: 'scarpone', fai: () => this.pattini() } })
    this.P.offri((x, z) => (this.acceso ? this.hockey.offerta(x, z) : null)); this.P.offri((x, z) => (this.acceso ? this.birilli.offerta(x, z) : null))
  }
  /** Ci si allaccia i pattini: da qui comanda pattini.js. */
  pattini() { const m = new Pattini(this.P, this); if (!this.dettoP) { this.dettoP = 1; this.avviso('Spingi di lato, inclinati per curvare, tira indietro per frenare', 'info', 3600) } return m }

  // ───────── Chi non passa attraverso sponde e porte
  ferma(S, x0, z0, resta) { return this.acceso ? Math.max(fermaCampo(S, x0, z0, resta), fermaPiccoli(S, x0, z0)) : 0 }
  /** Coi pattini non si passa attraverso la gente: ci si appoggia e si gira attorno. Contro i bambini ci si ferma prima. */
  scosta(S, dt) {
    for (const G of [this.hockey?.gruppo, this.birilli?.gruppo, this.gente?.gruppo]) { if (!G?.pronto) continue; const o = G.G.position; for (const p of G.gente) { if (p.rif.stato !== 'festa') continue; const x = S.x - p.corpo.x - o.x, z = S.z - p.corpo.z - o.z, l = Math.hypot(x, z), r = p.rif.bambino ? 0.95 : 0.56; if (l >= r || l < 1e-3) continue; const nx = x / l, nz = z / l, q = (r - l) * Math.min(1, dt * 16); S.x += nx * q; S.z += nz * q; S.tocca(nx, nz); S.rimbalza(nx, nz, 0) } }
  }
  vicinoCampo(x, z) { return this.acceso && (Math.abs(x - CAMPO.x) < CAMPO.a + 2 && Math.abs(z - CAMPO.z) < CAMPO.b + 2 || Math.hypot(x - PICCOLI.x, z - PICCOLI.z) < PICCOLI.r + 2) }
  fermaPedone(P, x0, z0) { const d = P.d; if (!this.vicinoCampo(d.x, d.z) || (d.y ?? 0) > this.y + 0.6) return; const S = (this.sP ??= {}); S.x = d.x; S.z = d.z; S.vx = P.vx; S.vz = P.vz; fermaCampo(S, x0, z0, 0, 0.24); fermaPiccoli(S, x0, z0, 0.2); d.x = S.x; d.z = S.z; P.vx = S.vx; P.vz = S.vz }
  /** Chi arriva con gli sci: contro le sponde ci si ferma, e forte si cade. */
  fermaSci(d, x0, z0) { if (!this.vicinoCampo(d.x, d.z)) return; const a = d.corsa ?? d.rotta, S = { x: d.x, z: d.z, vx: Math.sin(a) * d.v, vz: -Math.cos(a) * d.v }, c = Math.max(fermaCampo(S, x0, z0, 0.1, 0.45), fermaPiccoli(S, x0, z0, 0.45)); if (!c) return; d.x = S.x; d.z = S.z; d.v = Math.hypot(S.vx, S.vz) * 0.8; vivo.manda('hockey', { che: 'sponda', x: d.x, z: d.z, forza: limita(c / 10, 0.1, 1), corpo: true }); if (c > 5) { d.immune = 0; cadi(d, 'scontro', 0.6) } else if (d.v > 0.3) d.rotta = Math.atan2(S.vx, -S.vz) }

  passo(dt, d, S, A) {
    const c = this.M.paesaggio.centro, l = Math.hypot(d.x - c[0], d.z - c[1]); dt = Math.min(dt, 0.1); void S; void A
    if (!this.finito) { if (l > VICINO && !this.nascita) return; this.nascita ??= this.nasce(); const t = performance.now(); while (performance.now() - t < 3) if (this.nascita.next().done) { this.finito = true; break } if (!this.finito) return }
    const ora = l < (this.acceso ? LONTANO : VICINO); if (ora !== this.acceso) { this.acceso = ora; for (const o of [this.ferme, this.lame, this.mazze, this.disco, ...this.stock, this.dadi]) o.visible = ora; if (!ora) { this.solchi.o.visible = false; this.hockey.esce() } } if (!ora) return
    this.t += dt; this.parla.passo(dt, d); this.crepe.passo(dt); this.hockey.passo(dt, d); this.birilli.passo(dt, d); this.gente.passo(dt, d); this.disegna(); this.solchi.passo(dt)
  }
  /** La gente si è appena mossa (persone.js): lame, mazze e birilli vanno dove sono mani e piedi adesso. Una volta sola, dopo l'ultimo gruppo. */
  dopoGente(g) { if (!this.acceso || !this.gente) return; const L = [this.hockey, this.birilli, this.gente].filter((q) => q.gruppo?.pronto); if (L.at(-1)?.gruppo === g) this.disegna() }
  // ───────── Le cose che si muovono: chi le ha le scrive in lista, qui vanno sullo schermo
  metti(v, i, x, y, z, ry = 0, rx = 0, rz = 0) /* ordine: giro, poi pendenza, poi rollio */ { v.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), UNO)) }
  disegna() {
    const H = this.hockey, D = H.partita.disco; this.metti(this.disco, 0, D.x, this.y + D.y, D.z, D.gira); this.disco.count = 1; this.disco.instanceMatrix.needsUpdate = true
    let n = 0; const lame = (figure) => { for (const f of figure) if (f.p.liv < 4 && f.p.riga >= 0 && f.p.rif.stato === 'festa') /* chi scappa corre a piedi: niente lame rimaste sul ghiaccio */ for (const q of f.lame ?? []) if (n < 28) this.metti(this.lame, n++, q.x, this.y + q.y, q.z, -q.r, 0, -q.rolla) }; lame(H.persone); lame(this.gente.persone); this.lame.count = n; this.lame.instanceMatrix.needsUpdate = true
    n = 0; for (const e of H.mazze()) { M.fromArray(e); this.mazze.setMatrixAt(n++, M) } this.mazze.count = n; this.mazze.instanceMatrix.needsUpdate = true
    this.birilli.disegna(this.stock, this.dadi)
  }
}
