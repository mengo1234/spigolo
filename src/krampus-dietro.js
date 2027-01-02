// Cammini fra loro e uno, appena sei passato, ti viene dietro quatto quatto. Ti fermi: si ferma. Ti volti: si tira su e fa finta di niente, guardando da un'altra parte. Riparti: eccolo di nuovo.
// Niente è a tempo: segue te, non una strada. Smette quando l'hai beccato abbastanza, quando gli vai incontro, quando è troppo lontano dalle sue cose o si è stufato.
// Qui c'è chi decide, senza grafica (prove/krampus-dietro.mjs). Il passo quatto è il gesto `quatto` in krampus-vicino.js.
const { hypot, min, max, atan2, sin, cos, abs, exp } = Math, gira = (a) => atan2(sin(a), cos(a))

/** passo: da quanti metri al secondo stai camminando (nella neve fonda, piano, se ne fanno 0,4); dopo: secondi che devi camminare; pensa: quanto ci pensano al massimo, da quando hai superato il primo; da: entro quanti metri; dietro e lato: dove ti sta. La camera è a 3,7 metri, un poco a destra: lui si mette fra te e lei, a destra, così chi gioca lo vede e Bomba no; a sinistra solo se a destra non si passa; vede: l'angolo, dalla tua faccia, entro cui lo vedi; casa: quanto si allontana; perso: oltre questi metri lascia stare. */
export const DIETRO = { passo: .28, dopo: 1.5, pensa: 3.6, da: 7, dietro: 1.7, lato: [1.25, 1.65], vede: 1.15, casa: 24, perso: 10, incontro: 1.9 }
/** Quanto è da lui, da 0 a 1. Il capo non segue nessuno. */
export const OMBRA = { murl: 0, vroni: .6, zottel: .3, zack: .95, perchta: .1, ploff: .5, lumpi: .9, gidi: .15, urschl: .05, hias: 1, hois: .8, burga: .35, vigil: .2, nandl: .9 }
const NIENTE = ['cintura', 'gratta', 'spalle', 'annusa', 'asciuga']

export class Dietro {
  constructor(K) { this.K = K; let n = 911; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.S = null; this.cammini = 0; this.poi = 0; this.gia = null }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** Bomba ce l'ha davanti agli occhi? */
  visto(k, tu) { return abs(gira(atan2(k.x - tu.x, -(k.z - tu.z)) - (tu.rotta ?? 0))) < DIETRO.vede }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; const u = this.A.v, no = occupato || tu.giu || !tu.piedi || K.lite.freddo > 0 || !!tu.arma
    this.cammini = u.v > DIETRO.passo && u.v < 3.4 ? this.cammini + dt : max(0, this.cammini - 2 * dt); if (this.S) { if (no) return this.lascia(); return this.scena(dt) }
    if ((this.poi -= dt) > 0 || no || this.cammini < DIETRO.dopo) { if (!this.cammini) this.pensato = false; return } this.poi = this.tra(1, 2.5); this.parte(tu, u)
  }
  parte(tu, u) {
    const K = this.K, L = K.L.filter((k) => { const dx = k.x - tu.x, dz = k.z - tu.z, l = hypot(dx, dz); return k !== this.gia && OMBRA[k.id] > 0 && l > 1.6 && l < DIETRO.da && dx * u.x + dz * u.z < 0 && !this.visto(k, tu) && this.A.libero(k) && !k.fermo && k.stato !== 'siede' && k.stato !== 'mangia' && !this.A.scavalca(k) && K.M.libera(k.x, k.z, tu.x, tu.z) }).map((k) => ({ k, v: OMBRA[k.id] + .9 * this.caso() })).sort((a, b) => b.v - a.v)
    const k = L[0]?.k; if (!k) return; if (!this.pensato) { this.pensato = true; this.poi = this.tra(0, DIETRO.pensa); return } if (this.caso() > .15 + .6 * OMBRA[k.id] || K.M.bimbi(k.x, k.z, 14)) { this.poi = this.tra(20, 50); this.pensato = false; return } // non gli va: per un po' non ci pensa nessuno
    k.fermo = 'aiuto'; k.via_ = null; this.gia = k; this.S = { k, da: { x: k.x, z: k.z }, lato: 1, largo: this.tra(...DIETRO.lato), fase: 'segue', t: 0, tot: 0, volte: 0, regge: 1 + (this.caso() < .6 ? 1 : 0) + (this.caso() < .3 ? 1 : 0), stufo: this.tra(16, 34), vista: 0 }; K.manda('dietro', k, {})
  }
  quatto(si) { const S = this.S; if (si === !!S.fino) return; if (si) { S.fino = { via: false }; this.A.fa(S.k, 'quatto', { fino: S.fino }, true) } else { S.fino.via = true; S.fino = null } }
  scena(dt) {
    const S = this.S, K = this.K, k = S.k, B = K.banda, tu = K.tu, u = this.A.v; if (k.fermo !== 'aiuto' || k.fase || k.lite) { if (S.fino) S.fino.via = true; this.S = null; this.poi = this.tra(40, 90); return } S.t += dt; S.tot += dt
    const dx = tu.x - k.x, dz = tu.z - k.z, l = hypot(dx, dz) || 1, dove = atan2(dx, -dz), viene = -(u.x * dx + u.z * dz) / l, visto = this.visto(k, tu); S.vista = visto ? S.vista + dt : 0
    k.cura += ((S.fase === 'finge' ? 0 : S.fase === 'segue' ? .8 : 1) - k.cura) * (1 - exp(-dt * 7))
    if (S.fase === 'colto') { B.frena(k, dt); B.volta(k, dove, dt, 2.6); if (S.t > S.resta) this.lascia(); return }
    if (S.fase === 'finge') { // c'entra niente, lui. Guarda di là, si gratta
      B.frena(k, dt); B.volta(k, S.altrove, dt, 3); if (!S.fatto && S.t > .25) { S.fatto = true; this.A.fa(k, S.che, {}, true) }
      if (visto && l < DIETRO.incontro && viene > .3) return this.colto(l); if (visto) S.quiete = this.tra(.5, 1.6); else if ((S.quiete -= dt) < 0) { if (S.volte >= S.regge) return this.lascia(); if (u.v > DIETRO.passo && l > 1.9) { S.fase = 'segue'; S.t = 0; k.via_ = null } else if (S.t > 14) return this.lascia() } return
    }
    if (S.vista > (S.pronto ??= this.tra(.10, .38))) { S.pronto = null; S.volte++; this.quatto(false); if (l < DIETRO.incontro && viene > .3) return this.colto(l); S.fase = 'finge'; S.t = 0; S.fatto = false; S.quiete = 1; S.altrove = gira(dove + (this.caso() < .5 ? -1 : 1) * this.tra(1.3, 2.3)); S.che = NIENTE.filter((n) => n !== S.era)[Math.floor(this.caso() * (NIENTE.length - (S.era ? 1 : 0)))]; S.era = S.che; K.manda('finge', k, { volte: S.volte }); return }
    if (S.tot > S.stufo || l > DIETRO.perso || hypot(k.x - S.da.x, k.z - S.da.z) > DIETRO.casa) { this.quatto(false); if (l < 6 && !visto && this.caso() < .6) this.A.fa(k, this.caso() < .5 ? 'corna' : 'smorfia', {}, true); return this.lascia() }
    // il posto dietro di te, di lato. Se ti fermi si ferma anche lui, un attimo dopo
    if (u.v > DIETRO.passo) S.g = atan2(u.x, -u.z); S.piano = u.v > DIETRO.passo ? 0 : (S.piano ?? 0) + dt; const g = S.g ?? tu.rotta ?? 0, r = DIETRO.dietro - .6 /* mira un po' più avanti di dove vuole stare: così tiene il tuo passo senza fermarsi e ripartire */, da = (w) => ({ x: tu.x - sin(g) * r + cos(g) * w, z: tu.z + cos(g) * r + sin(g) * w }); let p = da(S.lato * S.largo); if (!B.libero(p.x, p.z)) { S.lato = -S.lato; p = da(S.lato * S.largo) } const d = hypot(p.x - k.x, p.z - k.z); S.attesa ??= this.tra(.15, .6)
    if (S.piano > S.attesa || l < 1.55 || d < .46 || !B.libero(p.x, p.z)) { B.frena(k, dt); B.volta(k, dove, dt, 2); if (S.piano > 9) return this.lascia(); return }
    if (S.piano === 0) S.attesa = null; this.quatto(true); const f = min(3.4, max(.1, u.v + .9 * (d - .6)) / (k.chi.passo || 1) / max(.45, k.fatica ?? 1)); if (K.M.libera(k.x, k.z, p.x, p.z)) { k.via_ = null; B.va(k, { ...p, giusto: true }, dt, f, true) /* senza frenare come chi arriva: il posto si muove con te */ } else B.verso(k, p, dt, f)
  }
  /** Gli sei andato incontro: un salto, o ride, e la pianta lì. */
  colto(l) { const S = this.S, k = S.k, che = l < 1.7 || this.caso() < .5 ? 'sussulto' : this.caso() < .6 ? 'ride' : 'prego'; this.quatto(false); S.fase = 'colto'; S.t = 0; S.resta = this.tra(1.5, 2.6); this.A.fa(k, che, che === 'sussulto' ? { amp: .8 } : {}, true); this.K.manda('colto', k, { come: che }) }
  lascia() { const S = this.S, k = S?.k; if (S?.fino) S.fino.via = true; this.S = null; this.poi = this.tra(45, 120); this.pensato = false; if (!k || k.fermo !== 'aiuto') return; k.v = min(k.v, .5); k.via_ = null; k.nota.att = .3; k.nota.poi = max(k.nota.poi, 3); this.A.torna(k) }
}
