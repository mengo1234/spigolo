// Le prove delle missioni: scendere fra le porte, portare il brodo, scortare, sparire nel buio, pedinare… Ognuna è una classe piccola con
// inizia(), passo(dt) → null | 'fatta' | { persa }, compito() per lo schermo e meta() per la freccia. Solo logica: quello che si vede
// (porte, torce, slitta, notte) è descritto in X.cose e X.aria, e lo disegna scenografia.js. Le usano sia la storia sia i lavoretti.
// X: { d, m, mondo, quota, caso, radio(id, testo, forza), suona(nome), fx(nome, dati), comparse, cose, aria, rampe, manda, lista }
import { vivo } from './vivo.js' // UNITO: audio
import { Comparsa, posto, lungo, durata } from './comparse.js'
import { cadi } from './caduta.js'
import { partenza } from './partenza.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), kmh = (v) => v * 3.6
export const FIACCO = 28 // gradi di lamina da cui una curva si dice «sulla lamina»

/** Il passo di uno sciatore su questa via, metro per metro: v(s). bravura 1 = chi scia bene, sta basso in piano e taglia le curve. */
export function ritmo(via, quota, bravura = 1, da = 0) {
  const K = []; let v = 5; const h = (s) => quota(...via.p(s))
  for (let s = da; s <= via.lunga; s += 4) {
    const i = (h(s - 4) - h(s + 8)) / 12, c = 1 / Math.hypot(1, i), a = 9.81 * (i * c - 0.05 * c) - 0.0056 * v * v - 0.35
    v = Math.sqrt(Math.max(22, v * v + 8 * a)); K.push(Math.min(v, 24) * bravura)
  }
  return (s) => K[limita((s - da) / 4 | 0, 0, K.length - 1)]
}

export class Tappa {
  constructor(q, X) { this.q = q; this.X = X; this.t = 0; this.via = q.via; this.da = q.da ?? 0; this.a = Math.min(q.a ?? 1e9, q.via ? q.via.lunga - 4 : 1e9); this.s = this.da; this.l = 0; this.fuori = 0; this.detti = 0; this.cadute = 0; this.giu = false }
  inizia() {}
  finisci() {}
  /** Quello che vale per tutte: dove sei sulla via, le cadute, la radio, e se te ne sei andato. */
  segui(dt) {
    const { d } = this.X; this.t += dt
    if (d.caduta && !this.giu) { this.giu = true; this.cadute++; this.X.cadute++ } else if (!d.caduta) this.giu = false
    if (!this.via) return null
    const P = lungo(this.via, d.x, d.z, this.s); this.s = P.s; this.l = P.l; this.tx = P.tx; this.tz = P.tz
    this.fuori = Math.abs(P.l) > this.via.w / 2 + 22 ? this.fuori + dt : Math.max(0, this.fuori - dt * 2)
    for (const R = this.q.radio ?? []; this.detti < R.length && this.s >= R[this.detti][0] + this.da && !(this.conTe && R[this.detti][1] === this.q.chi && this.lontani() > 25) /* chi scende con te non parla a uno che non c'è: aspetta che arrivi */; this.detti++) this.X.radio(R[this.detti][1], R[this.detti][2])
    return this.fuori > 7 ? { persa: 'Fuori strada' } : null
  }
  arrivato() { return this.s >= this.a }
  lontani(C = this.C) { return C ? Math.hypot(C.x - this.X.d.x, C.z - this.X.d.z) : 0 }
  // ───── chi scende con te (Fabio: «mi aspettano, in maniera intelligente»). Chi scappa, chi gareggia, chi pedini e le guardie non passano di qui.
  /** Parte da dove si trova, se è già lì vicino: fra una tappa e l'altra nessuno salta di posto. */
  insieme(C, s, v, { amp = 1.2, onda = 42, scarto = 3 } = {}) {
    const { d } = this.X; if (Math.hypot(C.x - d.x, C.z - d.z) < 25) { const P = lungo(this.via, C.x, C.z, this.s); s = P.s; scarto = P.l - amp * Math.sin(s * 6.283 / onda) }
    C.segui(this.via, { s, v, amp, onda, scarto }); C.scatto = 4.5
  }
  /** Il suo passo è il tuo, `meta` metri più avanti. Se resti indietro rallenta, poi si ferma e ti aspetta; se cadi o ti fermi si ferma anche lui; riparte quando gli sei quasi accanto. */
  passoCon(C, { meta = 7, corre = 13 } = {}) {
    const { d } = this.X, g = C.s - this.s, fermo = d.caduta || d.v < 0.8
    if (C.attende) { if (!fermo && g < 6 + d.v * 1.2) C.attende = false } else if (g > 25 || fermo && g > -1) C.attende = true
    return C.attende ? 0 : fermo ? 4 : limita(d.v + (meta - g) * 0.5, 0, corre)
  }
  /** Sta di fianco a te, non sulla tua riga; e quando aspetta si mette di traverso e ti guarda arrivare. */
  accanto(dt, C, largo = 2.5) {
    const w = this.via.w / 2 - 2, l0 = this.l; C.parte ??= C.l < l0 ? -1 : 1; if (Math.abs(l0 + C.parte * largo) > w && Math.abs(l0) < w) C.parte = l0 > 0 ? -1 : 1
    C.scarto += limita(limita(l0 + C.parte * largo, -w, w) - C.scarto, -1.8 * dt, 1.8 * dt) * Math.min(1, C.v / 4)
    const { d } = this.X, base = Math.atan2(this.tx, -this.tz), q = Math.atan2(d.x - C.x, -(d.z - C.z)) - base, vuole = C.v < 1 && this.lontani(C) > 2 ? limita(Math.atan2(Math.sin(q), Math.cos(q)), -1.45, 1.45) : 0
    C.volta += limita(vuole - C.volta, -1.8 * dt, 1.8 * dt); if (C.v < 0.3) C.mettiti(); if (C.attende) C.guarda = 'tu'
  }
  meta() { return this.via ? this.punto(this.a) : null }
  punto(s, l = 0) { const P = posto(this.via, s, l); return { x: P.x, z: P.z, rotta: Math.atan2(P.tx, -P.tz), tx: P.tx, tz: P.tz } }
  get k() { return limita((this.s - this.da) / (this.a - this.da), 0, 1) }
  get manca() { return `${Math.max(0, Math.round((this.a - this.s) / 10) * 10)} m` }
}

/** Fino a un punto della via, senza altro da fare. */
class Vai extends Tappa {
  inizia() { this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) }) }
  passo(dt) { return this.segui(dt) ?? (this.arrivato() ? 'fatta' : null) }
  compito() { return { figura: this.q.figura ?? 'sci', testo: this.manca, k: this.k } }
}

/** Porte con lo spigolo: contano quelle prese e le curve fatte sulla lamina. */
class Porte extends Tappa {
  inizia() {
    const { ogni = 34, largo = 5.5, buio } = this.q; this.porte = []; let v = this.X.caso() < 0.5 ? 1 : -1
    for (let s = this.da + 45; s < this.a - 20; s += ogni * (0.9 + 0.2 * this.X.caso())) { const l = v * (this.q.amp ?? 5) * (0.75 + 0.4 * this.X.caso()), P = this.punto(s, l), g = { tipo: buio ? 'torcia' : 'porta', s, l, ...P, largo, stato: 0, n: this.porte.length }; this.porte.push(g); this.X.cose.push(g); v = -v }
    this.i = this.prese = this.lame = 0; this.picco = 0; if (buio) this.X.aria.notte = 1
  }
  get serve() { return Math.ceil(this.porte.length * (this.q.serve ?? 0.6)) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X; if (!d.aria && !d.caduta) this.picco = Math.max(this.picco, Math.abs(d.spigolo))
    if (this.q.buio && this.cadute > (this.q.cadute ?? 2)) return { persa: 'La lampada è rotta' }
    const g = this.porte[this.i]
    if (g && this.s >= g.s) {
      const ok = Math.abs(this.l - g.l) < g.largo * 0.5 + 0.7, lama = this.picco >= (this.q.lama ?? FIACCO); g.stato = ok ? 1 : -1; this.i++
      if (ok) { this.prese++; if (lama) this.lame++; this.X.suona(lama ? 'bene' : 'nota') } else this.X.suona('sbaglio')
      if (ok && !lama && this.i % 4 === 2 && this.q.lezione) this.X.radio(this.q.maestro ?? 'toni', this.q.lezione, false); this.picco = 0
      if (this.porte.length - this.i + this.prese < this.serve) return { persa: 'Troppe porte saltate' }
    }
    if (!this.arrivato()) return null
    this.X.tecnica('lama', this.lame / Math.max(1, this.prese)); return this.prese >= this.serve ? 'fatta' : { persa: 'Troppe porte saltate' }
  }
  meta() { const g = this.porte[this.i]; return g && g.s - this.s < 90 ? { x: g.x, z: g.z } : this.punto(this.a) }
  compito() { return { figura: this.q.buio ? 'spia' : 'sci', testo: `${this.prese}/${this.serve}`, k: this.k, tono: this.prese + 1 < this.i - this.prese ? 'occhio' : 'bene' } }
}

/** Il brodo: gli strappi lo rovesciano. Conta quanto cambia in fretta l'accelerazione; oltre i quaranta all'ora trema da solo. */
class Brodo extends Tappa {
  inizia() { this.livello = 1; this.ax = this.ay = 0; this.v0 = this.X.d.v; this.aria = 0; this.X.d.porta = this.q.porta ?? 'thermos'; this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) }) }
  finisci() { this.X.d.porta = null }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, lat = d.v * (d.giro ?? 0), av = limita((d.v - this.v0) / Math.max(dt, 1e-3), -9, 9); this.v0 = d.v
    const f = 1 - Math.exp(-dt / 0.55), mx = lat - this.ax, my = av - this.ay; this.ax += mx * f; this.ay += my * f
    if (this.t > 1.5) { this.onda = (this.onda ?? 0) + (Math.hypot(mx, my * 0.5) + Math.max(0, d.v - 11.5) * 0.9 - (this.onda ?? 0)) * Math.min(1, dt * 12); const troppo = this.onda - (this.q.calma ?? 2.6); if (troppo > 0 && !d.caduta) { this.livello -= troppo * dt * 0.055; if (troppo > 1.4 && (this.schizzo = (this.schizzo ?? 0) - dt) <= 0) { this.schizzo = 1.6; this.X.suona('schizzo'); this.X.fx('schizzo') } } }
    if (d.aria) this.aria += dt; else { if (this.aria > 0.35) this.livello -= 0.08; this.aria = 0 }
    if (this.giu && !this.versato) { this.versato = true; this.livello -= 0.42; this.X.suona('schizzo') } else if (!this.giu) this.versato = false
    const serve = this.q.serve ?? 0.35; if (this.livello < serve) return { persa: this.q.vuoto ?? 'Il brodo è per terra' }
    if (!this.arrivato()) return null
    this.X.tecnica('calma', (this.livello - serve) / (1 - serve)); return 'fatta'
  }
  compito() { const k = (this.livello - (this.q.serve ?? 0.35)) / (1 - (this.q.serve ?? 0.35)); return { figura: 'brinda', testo: this.X.d.v > 11.5 ? 'Piano!' : this.manca, k, tono: k < 0.25 ? 'male' : k < 0.5 ? 'occhio' : 'bene' } }
}

/** Qualcuno ti segue: se scappi si perde, se corri troppo cerca di starti dietro e vola. */
export class Scorta extends Tappa {
  inizia() {
    const C = this.C = this.X.persona(this.q.chi), P = this.punto(this.da + 6, 2.5); C.x = P.x; C.z = P.z; this.paura = 0; this.lontano = 0; this.voli = 0; this.vmax = this.q.vmax ?? 9.5
    C.segui(this.via, { s: Math.max(0, this.da - 4), v: () => this.passoSuo(), amp: 1.2, onda: 40, scarto: 3 }); C.scatto = 4; C.guarda = 'tu'; this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) })
  }
  get conTe() { return true }
  /** Ti sta di fianco, un paio di metri più su: se rallenti rallenta, se ti fermi si ferma. Più forte di così però non sa andare. */
  passoSuo() { const g = this.s - this.C.s, v = this.X.d.v; return v < 0.8 || this.X.d.caduta ? (g < 4 ? 0 : 3.5) : limita(v + (g - 2.5) * 0.3, 0, this.vmax * 1.1) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const C = this.C, d = this.X.d, g = this.s - C.s
    if (C.fa === 'fermo' && this.voli) { this.insieme(C, C.s, () => this.passoSuo(), { onda: 40 }); C.senti({ triste: 0.6 }) }
    if (C.fa === 'scia') this.accanto(dt, C, 4.2)
    const troppo = Math.max(0, d.v - this.vmax); this.paura = limita(this.paura + (g < 45 && C.fa === 'scia' ? troppo * 0.055 : 0) * dt - (troppo ? 0 : 0.07 * dt), 0, 1)
    C.senti({ stupore: this.paura, triste: this.paura * 0.6 }); C.frena = this.paura > 0.5 ? 1 : C.frena
    if (this.paura > 0.6 && !this.avvisato) { this.avvisato = true; this.X.radio(C.chi.id, this.q.piano ?? 'Più piano, per favore. Così non le sto dietro.') } else if (this.paura < 0.25) this.avvisato = false
    if (this.paura >= 1 && C.fa === 'scia') { C.cade('avanti'); this.paura = 0.2; this.voli++; this.X.suona('tonfo'); if (this.voli > (this.q.voli ?? 1)) return { persa: this.q.perde ?? 'Il ragioniere si è fatto male' }; this.X.radio(C.chi.id, this.q.volo ?? 'Sto bene. Però andiamo più piano.') }
    this.lontano = g > 62 ? this.lontano + dt : 0; if (this.lontano > 1.5 && !this.chiama) { this.chiama = true; this.X.radio(C.chi.id, this.q.aspetta ?? 'Mi aspetta? Non la vedo più.') } else if (!this.lontano) this.chiama = false
    if (this.lontano > 11) return { persa: 'L’hai perso' }
    if (this.arrivato() && g < 30) { this.X.tecnica('calma', 1 - this.voli * 0.5); return 'fatta' }
    return null
  }
  compito() { const g = this.s - this.C.s, v = this.X.d.v; return { figura: g > 45 ? 'tempo' : 'aiuto', testo: this.lontano ? 'Aspetta!' : v > this.vmax ? 'Piano!' : this.manca, k: 1 - this.paura, tono: this.paura > 0.6 ? 'male' : this.paura > 0.3 || this.lontano ? 'occhio' : 'bene' } }
}

/** La festa sulla pista: si passa fra la gente che balla. */
class Folla extends Tappa {
  inizia() {
    this.gente = []; this.urti = 0; this.pausa = 0; const w = Math.min(this.via.w / 2 - 2, 13); let varco = 0, n = 0
    for (let s = this.da + 34; s < this.a - 12; s += this.q.ogni ?? 17) { // a ogni fila c'è sempre un varco largo, spostato di poco dal precedente
      varco = limita(varco + (this.X.caso() < 0.5 ? -1 : 1) * (3.2 + 2.8 * this.X.caso()), -w + 3, w - 3)
      for (let l = -w; l <= w; l += 2.1 + 1.6 * this.X.caso()) if (Math.abs(l - varco) > (this.q.varco ?? 2.9)) { const P = this.punto(s + 3 * (this.X.caso() - 0.5), l); this.gente.push({ tipo: 'ballerino', n: n++, ...P, rotta: this.X.caso() * 6.28, s, colpito: 0 }) }
    }
    this.X.cose.push(...this.gente, { tipo: 'arrivo', ...this.punto(this.a) })
  }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X; this.pausa -= dt
    if (this.pausa <= 0 && !d.aria) for (const g of this.gente) if (!g.colpito && Math.abs(g.s - this.s) < 6 && Math.hypot(g.x - d.x, g.z - d.z) < 0.95) { g.colpito = 1; this.urti++; this.pausa = 0.8; this.X.suona('tonfo'); d.v *= 0.72; this.X.radio('festa', this.X.scegli(['Ehi, la birra.', 'Ahi. Piano, c’è gente.', 'Guarda dove vai, no?', 'Me l’hai rovesciata addosso.']), false); if (this.urti > (this.q.urti ?? 4)) return { persa: 'La festa ti ha buttato fuori' }; break }
    if (!this.arrivato()) return null
    this.X.tecnica('strette', 1 - this.urti / 5); return 'fatta'
  }
  compito() { const n = (this.q.urti ?? 4) - this.urti + 1; return { figura: 'brinda', testo: this.manca, k: n / ((this.q.urti ?? 4) + 1), tono: n < 2 ? 'male' : n < 4 ? 'occhio' : 'bene' } }
}

/** Lo sguardo di chi non ti deve vedere: cresce se ti muovi mentre guarda. */
class Sguardo extends Tappa {
  /** Chi ti fissa si deve vedere: da fermo stai di traverso e la camera guarderebbe altrove. Lo tiene accanto a te, 9° di lato, sennò lo copri (la legge scena.js, vale un fotogramma). */
  bada(C) { const { d } = this.X; if (d.v > 6) return; const a = Math.atan2(C.x - d.x, d.z - C.z), k = a - d.rotta; d.bada = a - Math.sign(Math.atan2(Math.sin(k), Math.cos(k)) || 1) * 0.157 }
  sospetta(dt, C, dist, svelto = 1) {
    const { d } = this.X, vede = C.scruta && dist < 58, mossa = d.v > 1.4 || (d.caduta && d.v > 0.5)
    this.sospetto = limita((this.sospetto ?? 0) + (vede ? (mossa ? (0.62 - dist * 0.006) * svelto : -0.1) : dist < 9 ? 0.45 : -0.12) * dt, 0, 1); C.senti({ stupore: vede && mossa ? 1 : 0, rabbia: this.sospetto * 0.6 })
    if (vede && mossa && !this.occhio) { this.occhio = true; this.X.suona('occhio') } else if (!vede) this.occhio = false
    return this.sospetto >= 1
  }
}
/** Pedinare: lui scia, si ferma, si volta. Quando si volta, tu sei fermo. */
class Pedina extends Sguardo {
  inizia() { const C = this.C = this.X.persona(this.q.chi); this.fase = 'va'; this.resta = 7; this.lontano = 0; this.freni = this.occasioni = 0; C.segui(this.via, { s: this.da + 34, v: () => this.suo(), amp: 4, onda: 38 }) }
  suo() { return this.fase === 'va' ? limita(8.6 - (this.C.s - this.s - 45) * 0.075, 2.6, 9.5) : 0 }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const C = this.C, g = C.s - this.s, dist = Math.hypot(C.x - this.X.d.x, C.z - this.X.d.z); this.resta -= dt
    if (this.fase === 'va' && this.resta < 0 && C.s < this.a - 40) { this.fase = 'rallenta'; this.resta = 1.9; this.X.suona('attento') } // il segnale: rallenta, e tu cominci a frenare
    else if (this.fase === 'rallenta' && this.resta < 0) { this.fase = 'guarda'; this.resta = 3.4 + 1.6 * this.X.caso(); this.occasioni++; C.scruta = true; C.guarda = 'tu'; C.fa = 'fermo'; C.siGira(this.X.d.x, this.X.d.z); C.fai('testa', 2.4) }
    else if (this.fase === 'guarda' && this.resta < 0) { if (this.sospetto < 0.4) this.freni++; this.fase = 'va'; this.resta = 7 + 5 * this.X.caso(); C.scruta = false; C.guarda = null; C.segui(this.via, { s: C.s, v: () => this.suo(), amp: 4, onda: 38 }) }
    if (C.scruta) this.bada(C)
    if (this.q.cieco) { if (C.scruta && dist < 58 && this.fase === 'guarda' && this.resta < 2.4 && !this.visto) { this.visto = true; this.X.radio('bomba', this.q.cieco) } } /* ti guarda e non ti vede */ else if (this.sospetta(dt, C, dist)) return { persa: 'Ti ha visto' }
    if (g < -4) return { persa: 'L’hai superato' }
    this.lontano = g > 125 ? this.lontano + dt : 0; if (this.lontano > 9) return { persa: 'L’hai perso' }
    if (C.s < this.a) return null
    this.X.tecnica('freno', this.freni / Math.max(1, this.occasioni)); return 'fatta'
  }
  meta() { return { x: this.C.x, z: this.C.z } }
  compito() { const f = this.fase; return { figura: 'spia', testo: f === 'guarda' ? 'Fermo!' : f === 'rallenta' ? 'Frena!' : `${Math.max(0, Math.round(this.C.s - this.s))} m`, k: 1 - this.sospetto, tono: this.sospetto > 0.6 ? 'male' : f !== 'va' || this.sospetto > 0.3 ? 'occhio' : 'bene' } }
}
/** Il sabotaggio: ci si avvicina quando la guardia guarda altrove, si resta fermi quando si volta, e si lavora sugli sci piegandosi e rialzandosi. */
class Furto extends Sguardo {
  inizia() {
    const g = this.X.persona(this.q.chi), P = this.punto(this.a + 5, 4), R = this.punto(this.a, -1.5); this.C = g; Object.assign(g, { x: P.x, z: P.z, rotta: P.rotta, fa: 'fermo', scruta: false }); this.resta = 4; this.fatto = 0; this.R = R; this.piega0 = 0; this.freni = this.occasioni = 0
    this.X.cose.push({ tipo: 'rastrelliera', ...R })
  }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d, m } = this.X, C = this.C, dist = Math.hypot(C.x - d.x, C.z - d.z), qui = Math.hypot(this.R.x - d.x, this.R.z - d.z); this.resta -= dt
    if (this.resta < 0) { if (this.volta) { C.scruta = this.volta = false; this.resta = 4.5 + 2.5 * this.X.caso(); C.guarda = null; const P = this.punto(this.a + 30, 0); C.siGira(P.x, P.z); if (this.sospetto < 0.4) this.freni++ } else if (!this.segno) { this.segno = true; this.resta = 1.4; C.fai('gratta', 1.4); this.X.suona('attento') } else { this.segno = false; this.volta = C.scruta = true; this.occasioni++; this.resta = 2.8 + 1.2 * this.X.caso(); C.guarda = 'tu'; C.siGira(d.x, d.z) } }
    const p = m ? m.piegaPosa ?? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : m.piega ?? 40) : 40, sfrega = Math.abs(p - this.piega0) / Math.max(dt, 1e-3); this.piega0 = p; this.sfrega = (this.sfrega ?? 0) + (Math.min(sfrega, 200) - (this.sfrega ?? 0)) * Math.min(1, dt * 5)
    this.lavora = qui < 6.5 && d.v < 1.2
    if (this.lavora) { const forza = this.sfrega > 14 ? 0.26 : 0.075; if (!C.scruta) this.fatto = Math.min(1, this.fatto + forza * dt); else if (this.sfrega > 26) this.sospetto = limita((this.sospetto ?? 0) + 0.5 * dt, 0, 1) }
    if (this.sospetta(dt, C, dist, 1.15)) return { persa: 'Beccato' }
    if (this.s > this.a + 30) return { persa: 'Sei andato lungo' }
    if (this.fatto < 1) return null
    this.X.tecnica('freno', this.freni / Math.max(1, this.occasioni)); return 'fatta'
  }
  meta() { return { x: this.R.x, z: this.R.z } }
  compito() { return this.lavora ? { figura: 'segreto', testo: this.C.scruta ? 'Fermo!' : 'Su e giù!', k: this.fatto, tono: this.C.scruta ? 'occhio' : 'bene' } : { figura: 'spia', testo: this.C.scruta ? 'Fermo!' : this.segno ? 'Frena!' : this.manca, k: 1 - (this.sospetto ?? 0), tono: this.sospetto > 0.6 ? 'male' : this.C.scruta ? 'occhio' : 'bene' } }
}

/** La foto al camoscio: arrivare piano, fermarsi vicino, non muoversi. */
class Foto extends Tappa {
  inizia() { this.salti = 0; this.fermo = 0; this.allarme = 0; this.metti(this.da + 170) }
  metti(s) { this.lato ??= this.X.caso() < 0.5 ? -1 : 1; this.sa = Math.min(s, this.a - 30); const P = this.punto(this.sa, this.lato * (this.via.w / 2 + 3)); if (!this.b) this.X.cose.push(this.b = { tipo: 'camoscio' }); Object.assign(this.b, P, { rotta: P.rotta + this.lato * 1.9, fa: 'bruca', t: 0 }) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, b = this.b, r = Math.hypot(b.x - d.x, b.z - d.z); b.t += dt
    if (b.fa === 'fugge') { b.x += b.tx * 11 * dt - b.tz * this.lato * 2 * dt; b.z += b.tz * 11 * dt + b.tx * this.lato * 2 * dt; if (b.t > 3) this.metti(this.sa + 150); return null }
    const rumore = r < 50 ? Math.max(0, d.v - (r < 26 ? 3.4 : 6.5)) * 0.11 + (d.caduta ? 0.8 : 0) + (this.X.sparo > 0 ? 3 : 0) : 0
    this.allarme = limita(this.allarme + (rumore || -0.16) * dt, 0, 1); b.fa = this.allarme > 0.35 ? 'guarda' : 'bruca'
    if (this.allarme >= 1 || r < 3) { this.allarme = 0; if (++this.salti > (this.q.fughe ?? 2)) return { persa: 'È scappato nel bosco' }; Object.assign(b, { fa: 'fugge', t: 0, ...this.punto(this.sa, this.lato * (this.via.w / 2 + 3)) }); this.X.radio(this.q.chi ?? 'greta', this.X.scegli(['Ti ha sentito. Si è spostato più giù.', 'Hai frenato tardi, è scappato. Riprova più giù.']), false); return null }
    if (this.s > this.sa + 45) { if (++this.salti > (this.q.fughe ?? 2)) return { persa: 'L’hai passato' }; this.metti(this.sa + 150); return null }
    this.fermo = r < 24 && d.v < 0.9 && !d.caduta ? this.fermo + dt : Math.max(0, this.fermo - dt * 2)
    if (this.fermo < 2.4) return null
    this.X.fx('scatto'); this.X.suona('scatto'); this.X.tecnica('freno', 1 - this.salti * 0.4); return 'fatta'
  }
  meta() { return { x: this.b.x, z: this.b.z } }
  compito() { const r = Math.hypot(this.b.x - this.X.d.x, this.b.z - this.X.d.z); return { figura: 'foto', testo: r < 24 ? 'Fermo…' : `${Math.round(r)} m`, k: r < 24 ? this.fermo / 2.4 : 1 - this.allarme, tono: this.allarme > 0.35 ? 'male' : r < 50 ? 'occhio' : 'bene' } }
}

/** La slitta del soccorso: sbanda se curvi secco, e chi c'è sopra lo sente. */
class Slitta extends Tappa {
  inizia() { const { d } = this.X, P = this.punto(this.da); this.psi = P.rotta; this.male = 0; this.X.cose.push(this.sl = { tipo: 'slitta', x: P.x, z: P.z, rotta: P.rotta, da: this.q.chi, vecchia: !!this.q.storta }, { tipo: 'arrivo', ...this.punto(this.a) }); this.v0 = d.v; const C = this.C = this.X.persona(this.q.chi); Object.assign(C, { fa: 'seduto', sci: false, bastoni: 'no' }) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, giro = Math.atan2(Math.sin(d.rotta - this.psi), Math.cos(d.rotta - this.psi)); this.psi += (Math.sin(giro) * Math.max(d.v, 1.5) / 3.1 - (this.q.storta ?? 0) * limita(d.v / 8, 0, 1)) * dt; if (this.q.storta && d.v > 3 && !d.caduta) d.rotta -= 0.1 * this.q.storta * dt // la slitta vecchia tira a sinistra, e un po' tira anche te
    const sb = Math.abs(giro), frenata = Math.max(0, (this.v0 - d.v) / Math.max(dt, 1e-3) - 5); this.v0 = d.v; this.sbanda = (this.sbanda ?? 0) + (sb - (this.sbanda ?? 0)) * Math.min(1, dt * 8)
    const urla = Math.max(0, this.sbanda - 0.27) * d.v * 0.085 + Math.max(0, d.v - (this.q.vmax ?? 15)) * 0.05 + Math.min(frenata, 6) * 0.02
    this.male = limita(this.male + (d.caduta ? 0.12 : urla) * dt - (urla ? 0 : 0.012 * dt), 0, 1)
    Object.assign(this.sl, { x: d.x - Math.sin(this.psi) * 3.1, z: d.z + Math.cos(this.psi) * 3.1, rotta: this.psi, sbanda: giro }); Object.assign(this.C, { x: this.sl.x, z: this.sl.z, rotta: this.psi }); this.C.senti({ triste: 0.4 + this.male * 0.6, stupore: urla > 0.05 ? 1 : 0 })
    if (urla > 0.05 && (this.zitto = (this.zitto ?? 0) - dt) <= 0) { this.zitto = 7; this.X.radio(this.q.chi, this.X.scegli(this.q.lamenti ?? ['Ahi, la gamba.', 'Più piano, per favore.', 'Curve più larghe.']), false) }
    if (this.male >= 1) return { persa: 'Il ferito vuole scendere a piedi' }
    if (!this.arrivato()) return null
    this.X.tecnica('tonde', 1 - this.male); return 'fatta'
  }
  compito() { return { figura: 'aiuto', testo: this.manca, k: 1 - this.male, tono: this.male > 0.65 ? 'male' : this.male > 0.35 ? 'occhio' : 'bene' } }
}

/** L'inseguimento. In piano sta lì, in uovo lo prendi; una palla di neve lo rallenta. */
class Caccia extends Tappa {
  inizia() { const C = this.C = this.X.persona(this.q.chi); this.v = ritmo(this.via, this.X.quota, this.q.bravura ?? 0.86, this.da); this.preso = 0; this.lontano = 0; this.uovo = 0; this.lento = 0; this.lascia = 9; C.segui(this.via, { s: this.da + (this.q.vantaggio ?? 45), v: () => this.suo(), amp: 5, onda: 44 }) }
  suo() { const g = this.C.s - this.s; return this.lento > 0 ? 5 : this.v(this.C.s) * (g > 100 ? 0.9 : g > 60 ? 0.95 : g < 14 ? 1.05 : 1) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const C = this.C, d = this.X.d, g = C.s - this.s, r = Math.hypot(C.x - d.x, C.z - d.z); this.lento -= dt; if (d.raccolto > 0.3) this.uovo += dt
    if (this.X.colpiti.has(C)) { this.lento = 2.2; this.X.suona('tonfo'); this.X.radio(C.chi.id, 'Ma mi tiri le palle di neve?', false); C.fai('testa', 1.2) }
    if ((this.lascia -= dt) < 0 && g > 10 && g < 60 && this.q.ostacoli !== false) { this.lascia = 8 + 5 * this.X.caso(); const P = this.punto(C.s - 3, C.l); this.X.cose.push({ tipo: 'cassa', ...P, s: C.s - 3 }); C.fai('getta', 0.9) }
    for (const o of this.X.cose) if (o.tipo === 'cassa' && !o.resta && !o.rotta2 && !d.aria && Math.hypot(o.x - d.x, o.z - d.z) < 0.9) { o.rotta2 = true; o.colpita = 1; d.v *= 0.62; this.X.suona('tonfo') }
    this.preso = r < 5.5 || (Math.abs(g) < 4.5 && r < 8) ? this.preso + dt : Math.max(0, this.preso - dt); if (this.preso > 0.55 || g < -6) { this.X.tecnica('uovo', limita(this.uovo / Math.max(6, this.t * 0.3), 0, 1)); C.cade('scontro'); return 'fatta' }
    this.lontano = g > 150 ? this.lontano + dt : 0; if (this.lontano > 7 || C.s >= this.via.lunga - 6 || C.s > this.a) return { persa: 'È scappato' }
    return null
  }
  meta() { return { x: this.C.x, z: this.C.z } }
  compito() { const g = Math.max(0, Math.round(this.C.s - this.s)); return { figura: 'pugno', testo: `${g} m`, k: 1 - g / 150, tono: g > 90 ? 'male' : g > 45 ? 'occhio' : 'bene' } }
}

/** La valanga: basta non fermarsi e stare bassi. */
class Valanga extends Tappa {
  inizia() { this.f = this.s - (this.q.dietro ?? 34); this.v = 6; this.preso = false; this.X.aria.valanga = this; this.X.suona('stacco'); this.X.manda('paura', { x: this.X.d.x, z: this.X.d.z, r: 200, perche: 'valanga' }) }
  finisci() { if (this.X.aria.valanga === this) this.X.aria.valanga = null }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, gap = this.gap = this.s - this.f, vicina = 26 - 12 * this.k, uovo = (d.raccolto ?? 0) > 0.3 ? 2 : 0; if (uovo) this.uovo = (this.uovo ?? 0) + dt
    const v = limita(d.v + (gap - vicina) * 0.3 - uovo, 8, 22); this.v += (v - this.v) * Math.min(1, dt * 2.5); this.f += this.v * dt; this.forza = limita(1.15 - gap / 36, 0.12, 1); if (!d.aria) d.scossa = Math.max(d.scossa ?? 0, this.forza * 0.7)
    if (gap < 3) { this.preso = true; d.immune = 0; cadi(d, 'valanga'); return { persa: 'Ti ha preso la neve' } }
    if (!this.arrivato()) return null
    this.X.tecnica('uovo', limita((this.uovo ?? 0) / Math.max(4, this.t * 0.4), 0, 1)); return 'fatta'
  }
  compito() { const g = Math.max(1, Math.round(this.gap ?? 34)); return { figura: 'via', testo: `${g} m`, k: g / 40, tono: g < 12 ? 'male' : g < 20 ? 'occhio' : 'bene' } }
}

/** La sfida dei salti: punti per l'aria e per i trick riusciti, contro quelli di chi ti sfida. */
class Salti extends Tappa {
  inizia() { this.punti = 0; this.lui = 0; this.resta = this.q.secondi ?? 150; this.aria = 0; this.puliti = this.tutti = 0; this.k0 = 0 }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X; this.resta -= dt; const T = d.trick; if (T) { this.T = T; if (T.fatto) this.bello = T.t.nome }
    if (d.aria) this.aria += dt
    else { if (this.aria > 0.3 && !d.caduta) this.atterra = { t: 0.35, a: this.aria, b: this.bello }; if (this.aria) { this.aria = 0; this.bello = null } }
    if (this.atterra) { if (d.caduta) { this.atterra = null; this.tutti++; this.X.radio(this.q.chi, this.X.scegli(['Caduta. Questa non la conto.', 'Tutto a posto? Riprova con calma.']), false) } else if ((this.atterra.t -= dt) < 0) { const q = this.atterra, p = q.b ? 25 + Math.round(10 * q.a) : q.a > 0.85 ? Math.round(10 * q.a) : 2; this.punti += p; this.tutti++; this.puliti++; this.atterra = null; this.X.suona('bene'); this.X.fx('punti', { p, nome: q.b }) } }
    const serve = this.q.serve ?? 60; this.lui = Math.min(serve - 1, serve * (1 - this.resta / (this.q.secondi ?? 150)) ** 0.8 | 0)
    if (this.punti >= serve) { this.X.tecnica('salti', this.puliti / Math.max(1, this.tutti)); return 'fatta' }
    return this.resta <= 0 ? { persa: 'Ha vinto lui' } : null
  }
  meta() { // il prossimo salto più in basso di te, non quello appena fatto
    const { d, rampe, quota } = this.X; let m = null, v = 1e9; const h = quota(d.x, d.z); for (const r of rampe ?? []) { const dx = r.x - d.x, dz = r.z - d.z, l = Math.hypot(dx, dz), av = dx * Math.sin(d.rotta) - dz * Math.cos(d.rotta); if (l < 6 || av < -2 || quota(r.x, r.z) > h + 1) continue; const q = l + Math.abs(dx * Math.cos(d.rotta) + dz * Math.sin(d.rotta)) * 1.5; if (q < v) { v = q; m = r } } return m ? { x: m.x, z: m.z } : this.via ? this.punto(this.a) : null
  }
  compito() { return { figura: 'tempo', testo: `${this.punti}/${this.q.serve ?? 60} · ${Math.max(0, Math.ceil(this.resta))}″`, k: this.punti / (this.q.serve ?? 60), tono: this.punti < this.lui ? 'occhio' : 'bene' } }
}

/** Una corsa contro qualcuno. Nella gara finale, se gli stai addosso, sbaglia: e allora decidi tu. */
class Gara extends Tappa {
  inizia() {
    const C = this.C = this.X.persona(this.q.chi); this.v = ritmo(this.via, this.X.quota, this.q.bravura ?? 1, this.da); this.uovo = 0; this.conto = this.q.conto ?? 3.2; this.n = 4; this.picchi = []
    const P = this.punto(this.da + 1, 2.6); Object.assign(C, { x: P.x, z: P.z, rotta: P.rotta, fa: 'fermo', bastoni: 'mano' }); this.X.cose.push({ tipo: 'traguardo', ...this.punto(this.a), largo: this.via.w * 0.6 }); if (this.q.pubblico) this.X.cose.push({ tipo: 'pubblico', ...this.punto(this.a - 8), largo: this.via.w * 0.5 })
    this.porte = []; this.i = this.saltate = 0; this.lancio = 0; this.picco = 0; this.lame = 0
    if (this.q.ogni) for (let s = this.da + 90, v = 1; s < this.a - 60; s += this.q.ogni, v = -v) { const l = v * (this.q.amp ?? 5), g = { tipo: 'porta', s, l, ...this.punto(s, l), largo: this.q.largo ?? 6.5, stato: 0, n: this.porte.length }; this.porte.push(g); this.X.cose.push(g) } // chi tira dritto non passa: servono le lamine
  }
  suo() {
    const C = this.C, g = C.s - this.s, q = this.q; let k = 1; if (g > 70) k = 0.9; else if (g > 40) k = 0.95; else if (g < -14) k = 1 + Math.min(0.24, (-g - 14) * 0.006) // un filo di elastico: la gara resta viva, ma chi scia male non lo riprende
    if (q.sbaglia && !this.fallo) { const f = (C.s - this.da) / (this.a - this.da); if (f > q.sbaglia - 0.14 && g < 20 && g > -70) k = 1.4 } // sente il fiato sul collo e forza
    if (this.lancio > 0) k *= 1.3 // ogni porta che salti, lui guadagna
    C.uovo = this.quasiPiano(C.s); return this.v(C.s) * k
  }
  quasiPiano(s) { const h = this.X.quota; return h(...this.via.p(s)) - h(...this.via.p(s + 20)) < 2.4 }
  passo(dt) {
    const { d } = this.X, C = this.C
    if (this.conto > 0) { d.trattieni = true; if (this.n > 3 && partenza.aspetta(dt)) { this.s = this.da; return null } this.conto -= dt; const n = Math.ceil(this.conto); if (n < this.n && n >= 0) { this.n = n; partenza.conta(n); this.X.fx('conta', { n }) } if (this.conto <= 0) C.segui(this.via, { s: this.da + 1, v: () => this.suo(), amp: 3.4, onda: 46, scarto: 1 }); this.s = this.da; return null }
    const via = this.segui(dt); if (via) return via
    if (d.raccolto > 0.3) this.uovo += dt; const g = C.s - this.s, q = this.q, P = this.porte[this.i]; this.lancio -= dt; if (!d.aria && !d.caduta) this.picco = Math.max(this.picco, Math.abs(d.spigolo))
    if (P && this.s >= P.s) { const ok = Math.abs(this.l - P.l) < P.largo * 0.5 + 0.7; P.stato = ok ? 1 : -1; this.i++; if (ok) { this.X.suona('nota'); if (this.picco >= FIACCO) this.lame++ } else { this.saltate++; this.lancio = 2; this.X.suona('sbaglio'); if (this.saltate > this.porte.length * (q.persine ?? 0.4)) return { persa: 'Troppe porte saltate' } } this.picco = 0 }
    if (this.X.colpiti.has(C)) { C.v *= 0.6; C.fai('testa', 1) }
    const f = (C.s - this.da) / (this.a - this.da); if (q.sbaglia && !this.fallo && f > q.sbaglia && (g > 9 || f > q.sbaglia + 0.09) && Math.abs(g) < (q.pressione ?? 45)) { // cade davanti a te, così lo vedi
      this.fallo = true; C.cade('interno', -1); this.X.suona('tonfo'); this.X.fx('fallo'); this.X.radio(C.chi.id, q.urlo ?? 'Il ginocchio! Fermati!')
    }
    if (this.fallo && C.fa !== 'scia') { // a terra non riparte più: fermarsi o tirare dritto è la scelta
      if (C.giu > 1.6 || C.fa === 'fermo') { C.fa = 'seduto'; C.guarda = 'tu'; C.senti({ triste: 1 }) }
      const r = Math.hypot(C.x - d.x, C.z - d.z); this.fermo = d.v < 1.3 && (r < 13 || (this.s > C.s && r < 140)) ? /* anche se eri già davanti: fermarsi vuol dire tornare su */ (this.fermo ?? 0) + dt : 0
      if (r < 40 && d.v < 6 && !this.detto) { this.detto = true; this.X.radio(C.chi.id, 'Ma non ti fermi?') }
      if (this.fermo > 1.1) return { scelta: 'corda' }
    }
    if (this.arrivato()) { this.X.tecnica('uovo', limita(this.uovo / Math.max(6, this.t * 0.25), 0, 1)); return 'fatta' }
    return !this.fallo && C.s >= this.a - 1 ? { persa: q.perde ?? 'Ha vinto lui' } : null
  }
  meta() { if (this.fallo && this.s < this.C.s - 3) return { x: this.C.x, z: this.C.z }; const g = this.porte[this.i]; return g && g.s - this.s < 90 ? { x: g.x, z: g.z } : this.punto(this.a) }
  compito() { if (this.conto > 0) return { figura: 'gara', testo: 'Pronti…', k: null }; if (this.fallo && this.s < this.C.s + (this.fermo ? 140 : 25)) return { figura: 'cuore', testo: 'È a terra', k: this.fermo ? this.fermo / 1.1 : null, tono: 'occhio' }; const g = this.s - this.C.s; return { figura: 'gara', testo: this.fallo ? this.manca : `${g < 0 ? '−' : '+'}${Math.abs(Math.round(g))} m`, k: this.k, tono: g < -40 ? 'male' : g < 0 ? 'occhio' : 'bene' } }
}

// ───────── Il capitolo della Valquieta
/** Il giro dei pali: fermarsi accanto a ognuno finché timbra, prima che finisca il turno. L'ultimo ronza. */
class Ronda extends Tappa {
  inizia() {
    const n = this.q.punti ?? 4, w = this.via.w / 2 - 5, passo = (this.a - this.da - 40) / n; this.resta = this.q.secondi ?? 170; this.i = this.fatti = this.fermo = this.freni = 0
    this.pali = Array.from({ length: n }, (_, k) => { const s = this.da + 20 + passo * (k + 0.65), l = (k % 2 ? 1 : -1) * w * (0.55 + 0.35 * this.X.caso()); return { tipo: 'sonda', s, l, ...this.punto(s, l), largo: 1.2, stato: 0, n: k } }); this.X.cose.push(...this.pali)
  }
  get salta() { return this.q.salta ?? 1 }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, p = this.pali[this.i]; if (!p) return this.fatti >= this.pali.length - this.salta ? 'fatta' : { persa: 'Il giro ha troppi buchi' }
    if ((this.resta -= dt) <= 0) return { persa: 'Il turno è finito, il giro no' }
    const r = Math.hypot(p.x - d.x, p.z - d.z), ultimo = this.i === this.pali.length - 1
    if (ultimo && r < 70 && (this.colpo = (this.colpo ?? 0) - dt) <= 0) { this.colpo = 0.4; vivo.manda('ronzio', { x: p.x, y: d.y, z: p.z, forza: 1, vicino: 1 - r / 70 }) } /* UNITO: diario claude-audio */ // il quattro si sente prima di vederlo
    this.fermo = r < 7.5 && d.v < 1.3 && !d.caduta ? this.fermo + dt : Math.max(0, this.fermo - dt * 2)
    if (this.fermo > 0.9) { p.stato = 1; this.fatti++; this.i++; this.fermo = 0; if (r < 4.5) this.freni++; this.X.suona('bene'); if (ultimo) { if (this.q.ultimo) this.X.radio(...this.q.ultimo); this.X.tecnica('freno', this.freni / this.pali.length) } return null }
    if (this.s > p.s + 16) { p.stato = -1; this.i++; this.fermo = 0; this.X.suona('sbaglio'); if (ultimo) return { persa: 'Hai saltato il palo quattro' }; if (this.i - this.fatti > this.salta) return { persa: 'Il giro ha troppi buchi' } }
    return null
  }
  meta() { const p = this.pali[this.i]; return p ? { x: p.x, z: p.z } : null }
  compito() { const p = this.pali[this.i], r = p ? p.s - this.s : 0; return { figura: 'tempo', testo: this.fermo ? 'Timbra…' : r < 40 && this.X.d.v > 5 ? 'Frena!' : `${this.fatti}/${this.pali.length} · ${Math.max(0, Math.ceil(this.resta))}″`, k: this.fermo ? this.fermo / 0.9 : this.resta / (this.q.secondi ?? 170), tono: this.resta < 20 ? 'male' : this.resta < 45 ? 'occhio' : 'bene' } }
}

/** Trovare a orecchio quello che non si vede: i colpi si infittiscono vicino al palo, ma solo se vai adagio. */
class Ascolto extends Tappa {
  inizia() { this.trovate = this.sviste = this.fermo = 0; this.batti = 0; this.nuova(this.da + 70) }
  nuova(s) { const w = this.via.w / 2 - 5; this.lato = this.lato ? -this.lato : this.X.caso() < 0.5 ? -1 : 1; s = Math.min(s + 50 * this.X.caso(), this.a - 30); this.F = { s, ...this.punto(s, this.lato * w * (0.45 + 0.5 * this.X.caso())), l: 0 } }
  get r() { return Math.hypot(this.F.x - this.X.d.x, this.F.z - this.X.d.z) }
  get sente() { return this.X.d.v < 7 && !this.X.d.aria && !this.X.d.caduta }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, r = this.r, forza = limita(1 - r / 85, 0, 1); this.forza = this.sente ? forza : 0
    if ((this.batti = (this.batti ?? 0) - dt) <= 0) { this.batti = 0.4; vivo.manda('ronzio', { x: this.F.x, y: d.y, z: this.F.z, forza: this.sente ? 1 : 0, vicino: forza }) } // UNITO: diario claude-audio
    this.fermo = r < 6.5 && d.v < 1.3 && !d.caduta ? this.fermo + dt : Math.max(0, this.fermo - dt * 2)
    if (this.fermo > 1.2) {
      const F = this.F; this.fermo = 0; this.trovate++; this.X.cose.push({ tipo: 'cassa', x: F.x, z: F.z, tx: F.tx, tz: F.tz, rotta: F.rotta, s: F.s }); this.X.suona('bene')
      if (this.trovate >= (this.q.fonti ?? 1)) { if (this.q.trovata) this.X.radio(...this.q.trovata); this.X.tecnica('calma', 1 - this.sviste * 0.3); return 'fatta' }
      this.nuova(this.s + 90); return null
    }
    if (this.s > this.F.s + 14) { this.X.suona('sbaglio'); if (++this.sviste > (this.q.sviste ?? 2) || this.s + 130 > this.a) return { persa: 'Non si sente più niente' }; this.nuova(this.s + 60) }
    return null
  }
  /** La freccia porta solo dove finisce la zona: il palo lo trovano le orecchie. */
  meta() { return this.punto(this.a) }
  /** Da che parte viene il suono, quando si sente bene. */
  get parte() { const d = this.X.d, x = this.F.x - d.x, z = this.F.z - d.z, l = x * Math.cos(d.rotta) + z * Math.sin(d.rotta); return Math.abs(l) < 2.5 ? 'Dritto' : l > 0 ? 'A destra' : 'A sinistra' }
  compito() { const r = this.r; return { figura: 'spia', testo: !this.sente ? 'Troppo veloce' : r < 6.5 ? 'Fermo…' : r < 48 ? this.parte : 'Ascolta', k: r < 6.5 ? this.fermo / 1.2 : this.forza ?? 0, tono: !this.sente ? 'male' : r < 48 ? 'bene' : 'occhio' } }
}

/** Scendere accanto a chi ti sospetta. Lui tiene il tuo passo e ti aspetta: il dubbio cresce solo se scappi via, gli stai alla larga o ti pianti senza motivo, e quando ti guarda conta il doppio. */
class Fianco extends Tappa {
  inizia() { const C = this.C = this.X.persona(this.q.chi); this.dubbio = this.q.sospetto ?? 0; this.sguardo = 9; this.guarda = false; this.bene = 0; this.pianta = 0; this.insieme(C, this.da + 9, () => this.passoCon(C), { amp: 0.6 }) }
  get conTe() { return true }
  get g() { return this.C.s - this.s }
  get vicino() { const g = this.g; return g > -12 && g < 20 && Math.abs(this.C.l - this.l) < 13 }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const C = this.C, d = this.X.d, giu = !!d.caduta; this.accanto(dt, C); this.pianta = d.v < 0.8 && !giu ? this.pianta + dt : 0; const ok = giu || this.vicino && this.pianta < 9 // se cadi ti aspetta e basta: cadere non è sospetto
    if (this.t > 5 && (this.sguardo -= dt) < 0) { this.guarda = !this.guarda; this.sguardo = this.guarda ? 3.2 : 7 + 4 * this.X.caso(); C.guarda = this.guarda ? 'tu' : null; if (this.guarda) { C.fai('testa', 2); this.X.suona('occhio') } }
    if (this.t > 4) this.dubbio = limita(this.dubbio + (ok ? -0.05 : 0.09 * (this.guarda ? 2 : 1)) * dt, 0, 1); if (ok) this.bene += dt
    C.senti({ rabbia: this.dubbio * 0.7 })
    if (this.dubbio > 0.5 && !this.detto) { this.detto = true; this.X.radio(C.chi.id, this.pianta > 9 ? 'Perché ti sei fermato?' : this.g < -10 ? 'Dove corri?' : 'Perché mi stai alla larga?') } else if (this.dubbio < 0.25) this.detto = false
    if (this.dubbio >= 1) return { persa: 'Ha aperto il tuo zaino' }
    if (!this.arrivato()) return null
    this.X.tecnica('tonde', this.bene / Math.max(1, this.t)); return 'fatta'
  }
  meta() { return { x: this.C.x, z: this.C.z } }
  compito() { const g = this.g; return { figura: 'sci', testo: this.pianta > 6 ? 'Riparti!' : g <= -12 ? 'Aspettalo!' : !this.vicino ? 'Più vicino!' : this.guarda ? 'Ti guarda' : this.manca, k: 1 - this.dubbio, tono: this.dubbio > 0.6 ? 'male' : !this.vicino || this.guarda ? 'occhio' : 'bene' } }
}

/** Il pendio carico: ogni spigolata, salto o corsa lo carica. Quando i pali ronzano, il doppio. */
class Leggero extends Tappa {
  inizia() { this.carico = 0; this.onda = 6; this.ronza = false; this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) }) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X; if ((this.onda -= dt) < 0) { this.ronza = !this.ronza; this.onda = this.ronza ? 3.4 : 6 + 3 * this.X.caso(); this.segno = false } else if (!this.ronza && this.onda < 1.3 && !this.segno) { this.segno = true; this.X.suona('attento') }
    if (this.ronza && (this.colpo = (this.colpo ?? 0) - dt) <= 0) { this.colpo = 0.4; vivo.manda('ronzio', { x: d.x, y: d.y, z: d.z, forza: 1, vicino: 0.8 }); d.scossa = Math.max(d.scossa ?? 0, 0.16) }
    const spigolo = Math.max(0, Math.abs(d.spigolo) - (this.ronza ? 13 : 24)) * 0.011, corsa = Math.max(0, d.v - 13) * 0.05
    if (d.aria) this.volo = (this.volo ?? 0) + dt; else { if (this.volo > 0.35) this.carico += 0.16; this.volo = 0 }
    this.carico = limita(this.carico + (d.caduta ? 0.22 : spigolo + corsa ? (spigolo + corsa) * (this.ronza ? 1.6 : 1) : -0.045) * dt, 0, 1)
    if (this.carico > 0.6 && !this.detto) { this.detto = true; this.X.radio(this.q.voce ?? 'thea', 'Si muove. Togli spigolo, adesso.') } else if (this.carico < 0.3) this.detto = false
    if (this.carico >= 1) { this.X.suona('stacco'); d.immune = 0; cadi(d, 'valanga'); return { persa: 'Il pendio ha ceduto' } }
    if (!this.arrivato()) return null
    this.X.tecnica('calma', 1 - this.carico); return 'fatta'
  }
  compito() { return { figura: 'calma', testo: this.ronza ? 'Sci piatti!' : this.X.d.v > 13 ? 'Più piano' : this.segno ? 'Sta per ronzare' : this.manca, k: 1 - this.carico, tono: this.carico > 0.6 ? 'male' : this.ronza || this.carico > 0.3 ? 'occhio' : 'bene' } }
}

/** Scappare da qualcuno: file di casse di traverso con un varco solo, e lui che non molla. */
class Fuga extends Tappa {
  inizia() {
    const w = this.via.w / 2 - 2; this.varchi = []; this.preso = this.lento = this.uovo = 0; let l = 0
    for (let s = this.da + 110; s < this.a - 40; s += 105) { l = limita(l + (this.X.caso() < 0.5 ? -1 : 1) * (4 + 3 * this.X.caso()), -w + 5, w - 5); this.varchi.push({ s, l }); for (let k = -w; k <= w; k += 2.2) if (Math.abs(k - l) > 4.4) this.X.cose.push({ tipo: 'cassa', ...this.punto(s, k), s }) }
    this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) }); const C = this.C = this.X.persona(this.q.chi); this.v = ritmo(this.via, this.X.quota, this.q.bravura ?? 0.8, 0)
    this.s = lungo(this.via, this.X.d.x, this.X.d.z, this.da).s; C.segui(this.via, { s: Math.max(0, this.s - (this.q.dietro ?? 50)), v: () => this.suo(), amp: 3, onda: 50 })
  }
  get g() { return this.s - this.C.s }
  suo() { const g = this.g; return this.lento > 0 ? 4 : this.v(this.C.s) * (g > 70 ? 1.2 : g > 45 ? 1.06 : g < 12 ? 0.94 : 1) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, C = this.C; this.lento -= dt; if (d.raccolto > 0.3) this.uovo += dt
    if (this.X.colpiti.has(C)) { this.lento = 2; this.X.suona('tonfo'); C.fai('testa', 1) }
    for (const o of this.X.cose) if (o.tipo === 'cassa' && !o.resta && !o.rotta2 && !d.aria && Math.hypot(o.x - d.x, o.z - d.z) < 1.05) { o.rotta2 = true; o.colpita = 1; d.v *= 0.55; this.X.suona('tonfo') }
    this.preso = this.g < 4 ? this.preso + dt : Math.max(0, this.preso - dt * 2); if (this.preso > 0.6) return { persa: `${C.chi.nome} ti ha preso` }
    if (!this.arrivato()) return null
    this.X.tecnica('uovo', limita(this.uovo / Math.max(6, this.t * 0.3), 0, 1)); return 'fatta'
  }
  meta() { const q = this.varchi.find((v) => v.s > this.s); return q ? this.punto(q.s, q.l) : this.punto(this.a) }
  compito() { const g = Math.max(0, Math.round(this.g)); return { figura: 'via', testo: `${g} m`, k: limita(g / 60, 0, 1), tono: g < 14 ? 'male' : g < 28 ? 'occhio' : 'bene' } }
}

// ───────── I capitoli della firma
/** Tirare il cavo: si segue una linea di paletti che serpeggia. Se ti allontani il cavo si tende, se resti fuori si strappa. */
class Filo extends Tappa {
  inizia() {
    this.tensione = 0; this.dentro = 0; this.fase = this.X.caso() * 6.28; this.paletti = []
    for (let s = this.da + 30; s < this.a - 8; s += 26) { const l = this.linea(s); this.paletti.push({ tipo: 'paletto', n: 0, s, l, ...this.punto(s, l), largo: 2 * this.largo, stato: 0 }) }
    this.cavo = { tipo: 'cavo', punti: [], tensione: 0, max: Math.ceil((this.a - this.da) / 1.5 * 1.6) + 40 }; this.X.cose.push(...this.paletti, this.cavo, { tipo: 'arrivo', ...this.punto(this.a) })
  }
  get largo() { return this.q.largo ?? 2.7 }
  linea(s) { const e = limita((s - this.da) / 60, 0, 1); return e * Math.min(this.via.w / 2 - 6, 7) * Math.sin((s - this.da) / (this.q.onda ?? 34) + this.fase) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, r = this.scarto = this.linea(this.s) - this.l, fuori = Math.max(0, Math.abs(r) - this.largo); if (!fuori) this.dentro += dt
    if (this.s > this.da + 25) this.tensione = limita(this.tensione + (fuori ? 0.1 + Math.min(fuori, 5) * 0.075 : -0.3) * dt + (d.caduta ? 0.12 * dt : 0), 0, 1)
    const u = this.cavo.punti.at(-1); if (!u || Math.hypot(u.x - d.x, u.z - d.z) > 1.5) this.cavo.punti.push({ x: d.x, z: d.z }); this.cavo.tensione = this.tensione // resta sulla neve dove sei passato
    for (const p of this.paletti) if (!p.stato && this.s >= p.s) { p.stato = fuori ? -1 : 1; this.X.suona(fuori ? 'sbaglio' : 'nota') }
    for (const p of this.paletti) for (const u of p.giu ?? []) if (u && !u.contato) { u.contato = true; this.tensione = limita(this.tensione + 0.12, 0, 1) } // il cavo si impiglia nel paletto coricato
    if (this.tensione > 0.55 && !this.tira) { this.tira = true; this.X.suona('attento') } else if (this.tensione < 0.2) this.tira = false
    if (this.tensione >= 1) return { persa: 'Il cavo si è strappato' }
    if (!this.arrivato()) return null
    this.X.tecnica('tonde', this.dentro / Math.max(1, this.t)); return 'fatta'
  }
  meta() { const p = this.paletti.find((q) => q.s > this.s + 2); return p ? { x: p.x, z: p.z } : this.punto(this.a) }
  /** Da che parte tornare: s cresce scendendo, l cresce verso la destra di chi scende. */
  compito() { const r = this.scarto ?? 0; return { figura: 'sci', testo: Math.abs(r) <= this.largo ? this.manca : r > 0 ? 'Più a destra' : 'Più a sinistra', k: 1 - this.tensione, tono: this.tensione > 0.55 ? 'male' : Math.abs(r) > this.largo ? 'occhio' : 'bene' } }
}

/** Di notte fra le guardie: quando una alza la torcia verso di te stai fermo, quando si gira passi. */
class Passaggio extends Sguardo {
  inizia() {
    const G = this.q.guardie, n = G.length, w = this.via.w / 2 - 4, passo = (this.a - this.da - 50) / n; this.sospetto = 0; this.fermate = this.occasioni = 0; this.i = 0
    this.guardie = G.map((id, k) => { const s = this.da + passo * (k + 0.75) + 10, P = this.punto(s, (k % 2 ? 1 : -1) * Math.min(w, 8)), C = this.X.persona(id); Object.assign(C, { x: P.x, z: P.z, rotta: P.rotta, fa: 'fermo', via: null, v: 0, guarda: null, gira: null, scruta: false }); return { C, s, giu: P.rotta, fase: 'via', resta: 2 + k * 0.7 } })
    for (const g of this.guardie) for (const l of [-2.2, 2.2]) this.X.cose.push({ tipo: 'torcia', n: 0, s: g.s, ...this.punto(g.s + 1, lungo(this.via, g.C.x, g.C.z, g.s).l + l), largo: 1, stato: 0 })
    this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) }); if (this.q.buio) this.X.aria.notte = 1
  }
  get g() { return this.guardie[this.i] }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X; while (this.g && this.s > this.g.s + 5) { const C = this.g.C; C.scruta = false; C.guarda = null; C.siGira(...this.dove(C, this.g.giu)); C.senti(); this.i++ }
    const g = this.g; this.C = g?.C
    if (g && (g.resta -= dt) < 0) {
      if (g.fase === 'via') { g.fase = 'segno'; g.resta = 1.3; g.C.siGira(d.x, d.z); if (g.s - this.s < 75) this.X.suona('attento') } // si volta: hai il tempo di frenare
      else if (g.fase === 'segno') { g.fase = 'guarda'; g.resta = 2.6 + 0.8 * this.X.caso(); g.C.scruta = true; g.C.guarda = 'tu'; g.C.fai('indica', 2); if (g.s - this.s < 58) this.occasioni++ }
      else { if (g.s - this.s < 58 && this.sospetto < 0.4) this.fermate++; g.fase = 'via'; g.resta = this.q.pausa ?? 4.6; g.C.scruta = false; g.C.guarda = null; g.C.siGira(...this.dove(g.C, g.giu)) }
    }
    if (g?.C.scruta && g.s - this.s < 62) this.bada(g.C)
    if (g) { if (this.guarda(dt, g)) return { persa: 'Ti hanno visto' } } else this.sospetto = Math.max(0, this.sospetto - 0.2 * dt)
    if (!this.arrivato()) return null
    this.X.tecnica('freno', this.fermate / Math.max(1, this.occasioni)); return 'fatta'
  }
  guarda(dt, g) { const r = Math.hypot(g.C.x - this.X.d.x, g.C.z - this.X.d.z); return this.sospetta(dt, g.C, Math.max(r, 9), 1.8) } // passargli accanto mentre è girato non basta a tradirti
  dove(C, r) { return [C.x + Math.sin(r) * 9, C.z - Math.cos(r) * 9] }
  compito() { const g = this.g, vicino = g && g.s - this.s < 62; return { figura: 'spia', testo: !vicino ? this.manca : g.fase === 'guarda' ? 'Fermo!' : g.fase === 'segno' ? 'Frena!' : 'Vai!', k: 1 - this.sospetto, tono: this.sospetto > 0.6 ? 'male' : vicino && g.fase !== 'via' || this.sospetto > 0.3 ? 'occhio' : 'bene' } }
}

/** Raggiungere qualcuno che scende, uno alla volta: di fianco, alla sua velocità, il tempo di dirgli due parole. */
class Raggiungi extends Tappa {
  inizia() {
    const n = this.q.chi.length, passo = (this.a - this.da - 110) / n; this.resta = this.q.secondi ?? 120; this.fatti = 0; this.liscio = 0; this.tagli = 0
    this.lista = this.q.chi.map((id, k) => { const C = this.X.persona(id), g = { id, C, con: 0, s0: this.da + (this.q.avanti ?? 38) + passo * k }; C.senti(); C.segui(this.via, { s: g.s0, v: () => this.suo(g), amp: 2.2, onda: 48, scarto: k % 2 ? 4 : -4, fase: k }); return g }); this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) })
  }
  get g() { return this.lista.find((g) => !g.fatto) }
  /** Va piano finché non arrivi, e se lo superi ti raggiunge lui: nessuno resta indietro per sempre. */
  suo(g) { const C = g.C; if (g.parla > 0) return this.passoCon(C, { meta: 6, corre: 10 }); if (C.s > this.a - 14 || g.fatto) return 0; if (g === this.g && this.lontani(C) < 14) return this.X.d.caduta ? 0 : limita(this.X.d.v + (1 - C.s + this.s) * 0.3, 0, 9) /* sei arrivato: scende con te */; if (g !== this.g) return this.s < C.s - 60 ? 0 : 2.4; const e = C.s - this.s; return e < -4 ? 8.5 : this.q.passo ? (e > 85 ? 4 : this.q.passo) : e > 70 ? 2 : 5.2 }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    for (const q of this.lista) if (q.parla > 0) { this.accanto(dt, q.C); if ((q.parla -= dt) <= 0) q.C.guarda = null } // finché ti sta parlando resta con te
    const { d } = this.X, g = this.g; this.C = g?.C; if (!g) return 'fatta'
    if ((this.resta -= dt) <= 0) return { persa: this.q.perde ?? 'Troppo tardi' }
    const r = this.r = Math.hypot(g.C.x - d.x, g.C.z - d.z), pari = Math.abs(d.v - g.C.v)
    if (r < 1.1 && pari > 4 && !this.botta) { this.botta = true; this.tagli++; this.X.suona('tonfo'); d.v *= 0.6 } else if (r > 4) this.botta = false
    g.con = r < 6.5 && pari < 4.5 && !d.caduta && !d.aria ? g.con + dt : Math.max(0, g.con - dt); g.C.guarda = r < 14 ? 'tu' : null
    if (g.con > 1) { g.fatto = true; this.fatti++; this.X.suona('bene'); g.C.guarda = 'tu'; g.C.fai('annuisce', 1.6); g.parla = this.q.frasi?.[g.id] ? durata(this.q.frasi[g.id]) : 1; if (this.q.frasi?.[g.id]) this.X.radio(g.id, this.q.frasi[g.id]); if (this.g) return null; this.X.tecnica('tonde', 1 - this.tagli * 0.25); return 'fatta' }
    return this.s > this.a + 4 ? { persa: this.q.perde ?? 'Troppo tardi' } : null
  }
  meta() { const C = (this.g ?? this.lista.at(-1)).C; return { x: C.x, z: C.z } }
  compito() { const g = this.g, e = g ? g.C.s - this.s : 0; return { figura: 'parla', testo: g?.con ? 'Resta lì…' : e < -4 ? 'Aspettalo!' : this.r < 20 && this.X.d.v > g.C.v + 4.5 ? 'Più piano!' : `${this.fatti}/${this.lista.length} · ${Math.max(0, Math.ceil(this.resta))}″`, k: g?.con ? g.con : limita(this.resta / (this.q.secondi ?? 120), 0, 1), tono: this.resta < 15 ? 'male' : this.resta < 35 || e < -4 ? 'occhio' : 'bene' } }
}

export const TAPPE = { filo: Filo, passaggio: Passaggio, raggiungi: Raggiungi, ronda: Ronda, ascolto: Ascolto, fianco: Fianco, leggero: Leggero, fuga: Fuga,  vai: Vai, porte: Porte, brodo: Brodo, scorta: Scorta, folla: Folla, pedina: Pedina, furto: Furto, foto: Foto, slitta: Slitta, caccia: Caccia, valanga: Valanga, salti: Salti, gara: Gara }
export const creaTappa = (q, X) => new TAPPE[q.tipo](q, X)
export { Comparsa, kmh }
