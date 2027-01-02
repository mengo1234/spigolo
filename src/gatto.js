// La lama del gatto: raccoglie la neve vera (neve-mossa.js), la spinge in un mucchio che cresce, alzata ne porta via un carico e lo rovescia dove si vuole,
// anche addosso alla gente, che resta sepolta fino alla vita e si libera da sola. Dietro la fresa pareggia e lascia la pista a righe.
import { limita } from './corpo.js'
import { protetto } from './armi.js'
import { dice } from './gente-pista.js'
import { GenteLama } from './gente-lama.js'
import { vivo } from './vivo.js'
import { NeveLama } from './neve-lama.js'
import { CaricoLama, CARICO } from './carico-lama.js'
import { CorpiLama } from './corpi-lama.js'
import { SlitteLama } from './slitte-lama.js'

export const LAMA_GATTO = { avanti: 3.35, larga: 4.7, spessa: 0.9, taglia: 0.14, colma: 11, porta: 3.2, su: 1.6, svelta: 1.15, tocco: 0.32, tutta: 1.1, prima: 0.15, libera: 6.5, vita: 0.95 }
const caso = (a, b) => a + Math.random() * (b - a)
const SEPOLTI = ['Ehi! Sono sepolto!', 'Aiuto, la neve!', 'Mi hai coperto tutto!', 'Hilfe! Ich stecke fest!', 'Guarda che ti denuncio!']

export class Lama {
  constructor(G) { this.G = G; this.b = LAMA_GATTO.prima; this.carico = 0; this.inPala = 0; this.scrolla = 0; this.apre = 0; this.versato = 0; this.sepolti = []; this.fresaSu = false; this.cose = new CaricoLama(G); this.persone = new GenteLama(G); this.corpi = new CorpiLama(G); this.slitte = new SlitteLama(G) }
  get N() { return this.G.M.mossa }
  /** Per il cartellino: giu, pronta (davanti c'è qualcuno o un bel mucchio: è il momento di alzare), su, carica. */
  dice() { const gente = this.corpi.lista.length + this.persone.lista.length, cose = this.cose.pezzi; return (this.meta ?? this.b) > 0.6 ? (this.inPala > 0.4 || gente || cose ? 'carica' : 'su') : gente || this.carico > 2.5 || this.slitte.lista.length ? 'pronta' : 'giu' }
  /** Un tocco: la lama va da sola fino in cima, o giù fino a terra col suo carico. Chi la muove a mano la ferma dov'è. */
  passo(q, dt, c, x0, z0) {
    const f = q.f, L = LAMA_GATTO, N = this.N; if (!N || q !== this.G.q) return; if (this.di !== q) { this.di = q; this.b = q.lama ?? L.prima; this.carico = this.inPala = 0; this.meta = null }
    if (c.tocca) { this.meta = (this.meta ?? this.b) > 0.6 ? 0 : L.su; c.tocca = false } if (c.su || c.giu || c.scende) this.meta = null; if (this.meta !== null && Math.abs(this.meta - this.b) < 0.03) this.meta = null
    const vuole = this.meta ?? NaN, alza = c.su || vuole > this.b, cala = c.giu || c.scende || vuole < this.b, guida = this.G.fase === 'guida', s = Math.sin(f.rotta), k = Math.cos(f.rotta), v = f.v, prima = this.b; const peso = this.cose.massa + this.persone.massa + this.corpi.lista.length * 78, scarica = guida && c.giu && (this.inPala > 0.02 || this.cose.pezzi > 0 || this.persone.lista.length + this.corpi.lista.length > 0) && this.b > 0.45; if (!c.giu) this.vuota = false; if (scarica) this.vuota = true
    if (guida && !scarica && !(this.vuota && c.giu)) this.b = limita(this.b + ((alza ? 1 : 0) - (cala ? 1 : 0)) * L.svelta * (alza ? limita(1.15 - peso / CARICO.regge, 0, 1) : 1) * dt, -0.18, L.su); q.lama = this.b; this.fresaSu = v < -0.2
    const px = f.x + s * L.avanti, pz = f.z - k * L.avanti
    // alzandosi porta con sé quello che ha davanti
    if (this.b > prima && prima < 0.45 && this.b >= 0.45 && this.carico > 0.3) { const via = N.raschia(px + s * 0.75, pz - k * 0.75, s, -k, L.larga, 1.7, N.quotaBase ? this.G.M.altezza(f.x + s * 5.4, f.z - k * 5.4) + 0.04 : 0, 0, 0, -0.02, L.porta); this.inPala = Math.min(L.porta, via); this.carico = 0 }
    if (scarica) this.rovescia(q, s, k, dt); else { this.apre = Math.max(0, this.apre - dt * 3.5); if (this.versato) this.posato() ; if (this.inPala > 0.4 && Math.random() < dt * (3 + Math.abs(v) * 3)) this.briciola(f, s, k) }
    // giù: taglia, spinge, il mucchio cresce davanti e trabocca dai lati
    if (this.b < 0.3 && v > 0.12 && !f.aria && this.inPala < 0.05) {
      const M = this.G.M, l = Math.hypot(f.x - x0, f.z - z0); this.fatta = (this.fatta ?? 0) + l
      if (this.fatta > 0.14) { this.fatta = 0; const quota = f.y + Math.tan(f.becco) * L.avanti + this.b - (this.b < 0.05 ? L.taglia : 0), presa = N.raschia(px, pz, s, -k, L.larga, L.spessa, quota, Math.tan(f.becco), -Math.tan(f.rollio), -0.32)
        if (presa > 0) {
          const avanti = L.avanti + 0.95, tot = presa + N.davanti(px + s * 0.4, pz - k * 0.4, s, -k, L.larga + 1, 3.4), trabocca = limita((tot - L.colma * 0.6) / L.colma, 0, 0.6), m = presa * (1 - trabocca), p = this.quote ??= [0, 0, 0, 0, 0]; let som = 0; this.carico += (Math.min(L.colma * 1.4, tot) - this.carico) * 0.25
          for (let i = 0; i < 5; i++) som += p[i] = [0.9, 1.05, 1, 1.05, 0.9][i] * caso(0.6, 1.4) // un rotolo largo quanto la lama, mai uguale
          for (let i = 0; i < 5; i++) { const la = (i - 2) * 0.98 + caso(-0.25, 0.25), av = avanti + caso(-0.1, 0.35) - 0.07 * (i - 2) ** 2; N.versa(f.x + s * av + k * la, f.z - k * av + s * la, m * p[i] / som, caso(0.85, 1.15), 1.15) }
          this.rotola(f, s, k, avanti, tot); if (trabocca > 0.01) for (const la of [-1, 1]) for (const a of [0.05, 0.55]) N.versa(f.x + s * (L.avanti + a) + k * la * 2.95, f.z - k * (L.avanti + a) + s * la * 2.95, presa * trabocca / 4, 1.1, 0.45)
          if (Math.random() < 0.8) this.sbuffa(px + s * 0.9 + k * caso(-1.8, 1.8), M.altezza(px, pz) + 0.3, pz - k * 0.9 + s * caso(-1.8, 1.8), 2 + tot * 0.4 | 0, 1)
        } else this.carico *= 0.7 }
    } else if (this.inPala < 0.05) this.carico = Math.max(0, this.carico - dt * 3)
    // dietro: i cingoli pressano, la fresa pareggia
    if (Math.abs(v) > 0.2 && (this.dietro = (this.dietro ?? 0) + Math.abs(v) * dt) > 0.4) { this.dietro = 0; for (const la of [-1.5, 1.5]) N.pressa(f.x + k * la, f.z + s * la, 0.9, 0.3); if (v > 0 && q.T.pezzi.includes('fresa')) for (const la of [-1.5, 0, 1.5]) N.pressa(f.x - s * 2.6 + k * la, f.z + k * 2.6 + s * la, 1.1, 0.8) }
    this.scrolla += (this.apre * 1.35 - this.scrolla) * Math.min(1, dt * 9); this.v = v; if (Math.abs(this.b - prima) > 1e-4 && !(this.stride > this.G.ora)) { this.stride = this.G.ora + 0.28; const S = this.G.A?.suono; S?.nota?.(caso(180, 210) + this.b * 90, 0.26, 0.035) }
  }
  /** Le zolle che rotolano giù dal davanti del mucchio. */
  rotola(f, s, k, avanti, m) { const Z = this.G.sc?.fxAp?.zolle; if (!Z || m < 0.6 || Math.random() > 0.55) return; const la = caso(-2, 2), x = f.x + s * (avanti + 0.4) + k * la, z = f.z - k * (avanti + 0.4) + s * la; Z.lancia(x, this.G.M.altezza(x, z) + 0.12, z, s * caso(0.8, 2.2) + k * caso(-0.5, 0.5), caso(0.2, 0.9), -k * caso(0.8, 2.2) + s * caso(-0.5, 0.5), caso(0.04, 0.13), 12) }
  mostra(q, dt = 0.016) { const mio = this.di === q; q.visto.alza(Math.max(0, mio ? this.b : q.lama ?? 0.15), mio ? this.scrolla : 0); (q.visto.neve ??= new NeveLama(q.visto.pala)).mostra(mio ? this.inPala : 0, mio && this.b < 0.3 ? this.carico : 0, this.v ?? 0, mio ? this.apre : 0, dt, mio && this.b > 0.25 && this.cose.pezzi ? 1 - this.apre : 0, mio ? this.corpi.lista : undefined); if (mio) this.cose.passo(q, Math.min(dt, 0.05), this) }
  sbuffa(x, y, z, n, k) { const sp = this.G.M.spruzzi; if (sp) for (let i = 0; i < n; i++) sp.lancia(x + caso(-0.3, 0.3), y, z + caso(-0.3, 0.3), caso(-0.8, 0.8), caso(0.3, 1.8) * k, caso(-0.8, 0.8), i % 2 ? 0.05 : caso(0.2, 0.5), i % 2 ? 0 : 1, y - 0.5) }
  /** Dall'orlo del carico ogni tanto si stacca qualcosa. */
  briciola(f, s, k) { const la = caso(-2.3, 2.3), av = LAMA_GATTO.avanti + 0.5, x = f.x + s * av + k * la, z = f.z - k * av + s * la, y = f.y + this.b + caso(0.1, 0.5); this.G.sc?.fxAp?.zolle.lancia(x, y, z, f.vx + s * 0.3, 0, f.vz - k * 0.3, caso(0.02, 0.06), 6); this.sbuffa(x, y, z, 2, 0.3) }
  /** Un tocco ne lascia cadere una palata; tenendo premuto la lama si inclina sempre di più e la rovescia tutta. */
  rovescia(q, s, k, dt) {
    const f = q.f, L = LAMA_GATTO; if (!this.apre) this.debito = L.tocco; this.apre = Math.min(1, this.apre + dt / 0.7); if (!this.inPala) return // solo legna e ferraglia: scivola giù da sé (carico-lama.js)
    const via = Math.min(this.inPala, Math.max(this.debito * dt * 9, L.porta / L.tutta * this.apre ** 1.5 * dt)); this.debito = Math.max(0, this.debito - via); this.inPala -= via; if (this.inPala < 0.06) this.inPala = 0; this.versato += via
    const av = L.avanti + 0.95 + this.b * 0.12; for (let i = 0; i < 3; i++) { const la = caso(-1.95, 1.95), x = f.x + s * (av + caso(-0.2, 0.3)) + k * la, z = f.z - k * (av + caso(-0.2, 0.3)) + s * la; this.N.versa(x, z, via / 3, caso(0.75, 1.2)) }
    const Z = this.G.sc?.fxAp?.zolle, n = Math.min(5, via * 34 + Math.random()) | 0; for (let i = 0; i < n; i++) { const la = caso(-2.2, 2.2), x = f.x + s * (L.avanti + 0.5) + k * la, z = f.z - k * (L.avanti + 0.5) + s * la, y = f.y + this.b + caso(0, 0.6); Z?.lancia(x, y, z, f.vx + s * caso(0.4, 1.7), caso(-1.2, 0.2), f.vz - k * caso(0.4, 1.7), 0.03 + 0.15 * Math.random() ** 2, 11); this.sbuffa(x, y - 0.2, z, 3, 0.8) }
    for (let i = 0; i < n; i++) this.sbuffa(f.x + s * av + k * caso(-2.1, 2.1), this.G.M.altezza(f.x + s * av, f.z - k * av) + 0.25, f.z - k * av + s * caso(-2.1, 2.1), 4, 1.5) // la polvere che si alza dove batte
    if (!(this.frana > this.G.ora)) { this.frana = this.G.ora + 0.16; this.G.M.urti?.suona('neve', limita(0.25 + via * 6, 0.2, 1), f.x + s * av, f.z - k * av); if (this.G.d) this.G.d.scossa = Math.max(this.G.d.scossa ?? 0, 0.1 + 0.25 * this.apre) }
    this.punto = [f.x + s * av, f.z - k * av]; if (this.versato > 0.9) this.copri(...this.punto, 2.2, this.versato, this.G.S); if (!this.inPala) { this.posato(); this.G.urti.tonfo(q, 0.35) }
  }
  posato() { if (this.punto && this.versato > 0.5) this.copri(...this.punto, 2.2, this.versato, this.G.S); this.versato = 0 }
  /** Neve addosso a chi sta entro r metri: anche dal cannone (cannone-guida.js). */
  copri(x, z, r, m3, S) {
    if (!S || m3 < 0.5) return; this.G.danni.spegneNeve(x, z, r)
    for (const n of S.gente?.lista ?? []) if (n.vivo && !protetto(n) && !n.azione && Math.hypot(n.x - x, n.z - z) < r && !this.sepolti.some((q) => q.n === n)) { const primo = !this.sepolti.some((q) => q.t < 2.5); this.sepolti.push({ n, x: n.x, z: n.z, t: 0, fondo: limita(0.35 + m3 * 0.22, 0.4, LAMA_GATTO.vita) }); if (primo) dice(n, SEPOLTI[Math.random() * SEPOLTI.length | 0], 2.8, 2.35); vivo.manda('sepolto', { n, x: n.x, z: n.z }); vivo.manda('reato', { tipo: 'sepolto', x: n.x, z: n.z, gravita: 0.8 }) }
  }
  /** Dopo che la gente ha fatto il suo passo: chi è sepolto sta fermo lì dentro, si dimena, poi si tira fuori. */
  gente(dt, S = this.G.S) {
    // fermarsi un momento prima di alzare non fa scendere nessuno: a lama bassa aspettano sei secondi, e mentre sale restano dove sono
    const su = this.meta > 0.6 || this.b > 0.2, f = this.di?.f; this.quiete = !f || su || Math.abs(f.v) > 0.4 ? 0 : (this.quiete ?? 0) + dt; if (this.quiete < 6) for (const L of [this.persone.lista, this.corpi.lista]) for (const p of L) { if (this.b > 0.6) p.alto = true; if (!p.alto) p.t = Math.min(p.t, 2) }
    if (this.persone.lista.length) this.persone.passo(dt, S, this); if (this.corpi.lista.length) this.corpi.passo(dt, S, this)
    for (let i = this.sepolti.length - 1; i >= 0; i--) {
      const q = this.sepolti[i], n = q.n; q.t += dt; const T = LAMA_GATTO.libera, u = q.t / T; if (!n.vivo || n.azione || u >= 1) { this.sepolti.splice(i, 1); n.tregua = Math.max(n.tregua ?? 0, 2); if (u >= 1) this.sbuffa(q.x, this.G.M.altezza(q.x, q.z) + 0.3, q.z, 14, 1); continue }
      n.v = 0; n.vc = 0; n.x = q.x; n.z = q.z; const sale = u < 0.62 ? 0 : ((u - 0.62) / 0.38) ** 2, muove = Math.sin(q.t * 9) * 0.05 * (u > 0.15 ? 1 : 0), giu = q.fondo * Math.min(1, q.t * 5) * (1 - sale); n.g.position.set(q.x, this.G.M.altezza(q.x, q.z) + 0.035 - giu + Math.abs(muove) * 0.4, q.z); n.g.rotation.z += muove; if (Math.random() < dt * 5) this.sbuffa(q.x, this.G.M.altezza(q.x, q.z) + 0.1, q.z, 2, 0.6)
    }
  }
}
