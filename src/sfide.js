// Le sfide al volo: qualcuno ti si affianca, ti guarda, ti provoca, e si parte subito senza fermarsi. Nessuna scena, nessuna pausa, la camera resta tua.
// Si accetta con un cenno della mano, col tasto «parla» o con «sì»; per rifiutare basta tirare dritto. Anche tu puoi sfidare chi ti scia vicino.
// Solo logica: la riga, le palle e i fumetti sono in sfide-disegno.js e possono non esserci. Per lo schermo c'è dati(). Chi sono: sfide-gente.js.
import { Comparsa, posto, lungo } from './comparse.js'
import { ritmo } from './imprese.js'
import { cadi } from './caduta.js'
import { PASSANTI } from './personaggi.js'
import { RIVALI, DETTI } from './sfide-gente.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), una = (l, c) => l[Math.floor(c * 997) % l.length]
/** Secondi fra un invito e l'altro: il primo, dopo una sfida, dopo che hai tirato dritto (e quanto si allunga se insisti a ignorarli). */
export const PAUSE = { prima: [35, 60], dopo: [100, 170], ignorato: [90, 140], insiste: 1.5, massimo: 480 }
export const LIVELLI = 5, TIENE = 9, avanti = () => (globalThis.innerWidth < globalThis.innerHeight ? 9 : 6) // quanto può migliorare un rivale; quanto aspetta la tua risposta; quanti metri ti sta davanti mentre ti parla (di fianco, su un telefono in piedi, resterebbe fuori dal vetro)

/** Un rivale scia davvero: va di lato quando vuole, con lo spigolo che ci vuole per farlo, e salta. */
export class Rivale extends Comparsa {
  constructor(chi, q = {}) { super(chi, q); this.l = q.l ?? 0; this.base = this.l; this.meta0 = this.l; this.vl = 0; this.amp = 0; this.onda = 44; this.fase = 0; this.vy = 0; this.aria = 0; this.salto = null; this.alza = () => 0; this.presa = 5 }
  /** Verso dove spostarsi: l = metri dal centro della via, presa = quanto è svelto. */
  va(l, presa = 5) { this.meta0 = l; this.presa = presa }
  salta(vy) { if (this.aria || this.fa !== 'scia') return; this.vy = vy; this.aria = 1e-3; this.y = this.alza(this.x, this.z); this.da = [this.x, this.z] }
  passo(dt) {
    if (this.fa !== 'scia' || !this.via) return super.passo(dt)
    this.t += dt; if (this.gesto && (this.gesto.t += dt) > this.gesto.dura) this.gesto = null; if (this.detto && (this.detto.t += dt) > this.detto.dura) this.detto = null
    const vuole = typeof this.vuole === 'function' ? this.vuole(this) : this.vuole; this.v += limita(vuole - this.v, -6 * dt, 5 * dt); this.s = Math.min(this.via.lunga, this.s + this.v * dt); this.frena = vuole < this.v - 0.8 ? 1 : 0
    const a = this.aria ? 0 : limita((this.meta0 - this.base) * this.presa - this.vl * 2.1 * Math.sqrt(this.presa), this.presa > 15 ? -20 : -9, this.presa > 15 ? 20 : 9); this.vl += a * dt; this.base += this.vl * dt
    const k = 6.283 / this.onda, u = this.s * k + this.fase, vo = this.amp * k * this.v * Math.cos(u), ao = -this.amp * k * k * this.v * this.v * Math.sin(u); this.l = this.base + this.amp * Math.sin(u); this.vlat = this.vl + vo
    const P = posto(this.via, this.s, this.l); this.x = P.x; this.z = P.z; this.rotta = Math.atan2(P.tx, -P.tz) + Math.atan2(this.vlat, Math.max(3, this.v))
    this.spigolo += (limita(Math.atan((a + ao) / 9.81) * 74, -54, 54) - this.spigolo) * Math.min(1, dt * 9)
    if (this.aria) { this.aria += dt; this.vy -= 9.81 * dt; this.y += this.vy * dt; const h = this.alza(this.x, this.z); if (this.y <= h && this.aria > 0.1) { this.salto = Math.hypot(this.x - this.da[0], this.z - this.da[1]); this.aria = 0; this.y = null } } else this.y = null
  }
}

/** Ogni sfida: via(G) la prepara (false = qui non si può), passo(G, dt) dice 'vinta', 'persa', 'pari' o null, conto(G) cosa mostrare. G è la gara in corso: { s0, a, liv, C, … }. */
export const TIPI = {
  punto: { nome: 'Chi arriva primo', figura: 'gara', serve: 330,
    via(G, F) { G.a = Math.min(G.via.lunga - 14, G.s0 + 330 + 35 * G.liv); if (G.a - G.s0 < 230) return false; const r = ritmo(G.via, F.H.quota, 1, Math.max(0, G.s0 - 8)), b = 1 + 0.05 * G.liv + (G.C.chi.bravura ?? 0)
      G.cose.push({ tipo: 'traguardo', ...F.punto(G.a), largo: Math.min(18, G.via.w * 0.6) }); Object.assign(G.C, { amp: 1.6, onda: 46, uovo: true }); G.C.vuole = (C) => { const g = C.s - F.s; return r(C.s) * b * (g > 32 ? 0.82 : g > 14 ? 0.92 : g < -30 ? 1.08 : 1) } },
    passo(G, F) { G.C.uovo = G.C.v > 9 && !G.C.gesto; return F.s >= G.a ? 'vinta' : G.C.s >= G.a ? 'persa' : null },
    conto(G, F) { const g = Math.round(F.s - G.C.s); return { dati: [`${Math.max(0, Math.round((G.a - F.s) / 10) * 10)} m`, `${g >= 0 ? '+' : '−'}${Math.abs(g)} m`], bene: g >= 0, k: limita((F.s - G.s0) / (G.a - G.s0), 0, 1) } }, meta: (G, F) => F.punto(G.a) },

  salto: { nome: 'Il salto più lungo', figura: 'salto', serve: 300,
    via(G, F) { G.a = Math.min(G.via.lunga - 14, G.s0 + 300); if (G.a - G.s0 < 200) return false; const r = ritmo(G.via, F.H.quota, 1.12 + 0.02 * G.liv, Math.max(0, G.s0 - 8)); G.mio = G.suo = 0; G.salti = [0.3, 0.62, 0.86].map((k) => G.s0 + (G.a - G.s0) * k); G.C.vuole = (C) => Math.min(r(C.s), Math.max(7, F.d.v + (10 - (C.s - F.s)) * 0.5)); /* davanti a te, perché lo si veda volare */ Object.assign(G.C, { amp: 1.2, onda: 50 }); G.cose.push({ tipo: 'arrivo', ...F.punto(G.a) }) },
    passo(G, F, dt) {
      const d = F.d, C = G.C
      if (G.salti.length && C.s >= G.salti[0] - 5) { C.uovo = true; if (C.s >= G.salti[0]) { G.salti.shift(); C.uovo = false; C.salta((F.leva ? 3.3 + 0.24 * G.liv : 2.9 + 0.2 * G.liv) + 0.5 * F.caso()); F.suona('nota') } }
      if (C.salto) { G.suo = Math.max(G.suo, C.salto); C.salto = null }
      if (d.aria && !G.volo) G.volo = [d.x, d.z]
      if (!d.aria && G.volo) { if (!d.caduta) { const m = Math.hypot(d.x - G.volo[0], d.z - G.volo[1]); if (m > 2 && m > G.mio) { G.mio = m; F.dico(`${m.toFixed(1).replace('.', ',')} m`, m > G.suo ? 'bene' : 'info', 1200); if (m > G.suo) F.suona('bene') } } G.volo = null }
      if (d.caduta) G.volo = null
      return F.s >= G.a && !d.aria && (C.s >= G.a - 2 || F.s > G.a + 25) && !C.aria ? (G.mio > G.suo ? 'vinta' : 'persa') : null },
    conto: (G, F) => ({ dati: [`${G.mio.toFixed(1).replace('.', ',')} m`, `${G.suo.toFixed(1).replace('.', ',')} m`], bene: G.mio || G.suo ? G.mio > G.suo : null, k: limita((F.s - G.s0) / (G.a - G.s0), 0, 1) }), meta: (G, F) => F.punto(G.a) },

  linea: { nome: 'Segui la linea', figura: 'sci', serve: 340,
    via(G, F) { G.a = Math.min(G.via.lunga - 20, G.s0 + 300 + 15 * G.liv); if (G.a - G.s0 < 220) return false; const C = G.C, w = G.via.w / 2; G.larga = 2.6 - 0.13 * G.liv; G.serve = 0.6 + 0.025 * G.liv; G.orme = []; F.disegno?.nuova(G.C.chi.tinta); G.su = G.tot = 0; C.va(0, 1.4); Object.assign(C, { amp: Math.min(3.6 + 0.35 * G.liv, w - 3), onda: 74 - 5 * G.liv, fase: -(C.s * 6.283 / (74 - 5 * G.liv)) }); C.vuole = (Q) => limita(F.d.v + (15 - (Q.s - F.s)) * 0.7, 5, 21) },
    passo(G, F) {
      const C = G.C, n = Math.floor(C.s); for (let s = G.orme.length ? G.orme.at(-1).s + 1 : Math.ceil(G.s0 + 12); s <= n; s++) { const q = { s, l: C.l, x: C.x, z: C.z, ok: 0 }; G.orme.push(q); F.disegno?.riga(q) }
      const q = G.orme[Math.floor(F.s) - (G.orme[0]?.s ?? 0)]
      if (q && !q.ok && F.s > G.s0 + 24) { const su = !F.d.caduta && Math.abs(F.l - q.l) < G.larga; q.ok = su ? 1 : -1; G.tot++; if (su) G.su++; G.ora = su; F.disegno?.segna(q) }
      return F.s >= G.a ? (G.su / Math.max(1, G.tot) >= G.serve ? 'vinta' : 'persa') : null },
    conto(G, F) { const p = G.tot ? G.su / G.tot : 1; return { dati: [`${Math.round(p * 100)}%`, `${Math.max(0, Math.round((G.a - F.s) / 10) * 10)} m`], bene: G.tot > 8 ? p >= G.serve : null, k: p } }, meta: (G) => ({ x: G.C.x, z: G.C.z }) },

  ultimo: { nome: 'L’ultimo in piedi', figura: 'pugno', serve: 360,
    via(G, F) { G.a = G.via.lunga - 16; if (G.a - G.s0 < 260) return false; G.a = Math.min(G.a, G.s0 + 620); G.mio = G.suo = 3; G.fa = 'accanto'; G.t2 = 2; G.lato = Math.sign(G.C.l - F.l) || 1; G.C.vuole = () => F.d.v + limita((0.6 - (G.C.s - F.s)) * 1.6, -5, 6) },
    passo(G, F, dt) {
      const { d } = F, C = G.C, w = G.via.w / 2 - 1; G.t2 -= dt; G.tregua = Math.max(0, (G.tregua ?? 0) - dt)
      if (d.caduta) return 'persa'
      if (G.fa === 'accanto') { if (Math.abs(F.l + G.lato * 2.5) > w && Math.abs(F.l - G.lato * 2.5) < w) G.lato *= -1; C.va(F.l + G.lato * 2.5, 5); if (G.t2 < 0 && Math.abs(C.s - F.s) < 2.4 && Math.abs(C.l - F.l) < 3.4) { G.fa = 'carica'; G.t2 = 0.95 - 0.07 * G.liv; C.fai('spinta', G.t2 + 0.5); C.senti({ rabbia: 0.8 }); F.suona('attento') } } // si vede e si sente che sta per arrivare
      else if (G.fa === 'carica') { C.va(F.l + G.lato * 3.3, 7); if (G.t2 < 0) { G.fa = 'urta'; G.t2 = 0.8; G.dove = F.l - G.lato * 0.4 } }
      else if (G.fa === 'urta') { C.va(G.dove, 26); if (G.t2 < 0) { G.fa = 'accanto'; G.t2 = 2.6 - 0.22 * G.liv + F.caso() * 1.4; C.senti(); if (!G.preso) { G.suo--; C.senti({ stupore: 1 }); F.suona('nota'); F.dico('A vuoto!', 'bene', 1000) } G.preso = false } }
      const dl = C.l - F.l, vicini = Math.abs(dl) < 1.15 && Math.abs(C.s - F.s) < 1.9 && !d.aria
      if (vicini && !G.tregua && (G.fa === 'urta' || F.vl * Math.sign(dl) > 1.1)) {
        const suoColpo = G.fa === 'urta', regge = (d.raccolto ?? 0) > 0.35 || F.vl * Math.sign(dl) > 0.9, mio = !suoColpo || regge; G.tregua = 1.3; G.preso = suoColpo; F.suona('tonfo'); F.disegno?.sbuffo((C.x + d.x) / 2, (d.y ?? 0) + 0.9, (C.z + d.z) / 2, 1.2)
        if (mio) { G.suo--; C.vl = Math.sign(dl) * 6; C.senti({ stupore: 1 }); d.scossa = Math.max(d.scossa ?? 0, 0.4); F.dico('Spallata!', 'bene', 1000) } else { G.mio--; C.vl = Math.sign(dl) * 2.5; d.scossa = 1; d.v *= 0.9; d.rotta -= Math.sign(dl) * 0.2; F.dico(G.mio > 0 ? 'Barcolli!' : '', 'occhio', 1000) }
        if (G.fa === 'urta') { G.fa = 'accanto'; G.t2 = 2.4 - 0.2 * G.liv + F.caso() * 1.4 } G.lato = Math.sign(dl) || 1
      }
      if (G.suo <= 0) { C.uovo = false; C.cade('scontro', Math.sign(dl) || 1); F.disegno?.sbuffo(C.x, F.alt(C.x, C.z) + 0.5, C.z, 2); return 'vinta' }
      if (G.mio <= 0) { d.immune = 0; cadi(d, 'scontro', -Math.sign(dl) || 1); return 'persa' }
      G.fermo = d.v < 1.5 ? (G.fermo ?? 0) + dt : 0; if (G.fermo > 4) return 'persa'
      return F.s >= G.a ? (G.mio === G.suo ? 'pari' : G.mio > G.suo ? 'vinta' : 'persa') : null },
    conto: (G) => ({ dati: ['●'.repeat(Math.max(0, G.mio)) || '–', '●'.repeat(Math.max(0, G.suo)) || '–'], bene: G.mio === G.suo ? null : G.mio > G.suo, k: G.mio / 3 }) },

  neve: { nome: 'Tre palle di neve', figura: 'palla', serve: 340,
    via(G, F) { G.a = Math.min(G.via.lunga - 16, G.s0 + 640); if (G.a - G.s0 < 260) return false; const C = G.C; G.mio = G.suo = 0; G.t2 = 2.2; G.lato = Math.sign(C.l - F.l) || 1; Object.assign(C, { amp: 1 + 0.2 * G.liv, onda: 44 }); C.vuole = () => limita(F.d.v + (11 - (C.s - F.s)) * 0.8, 3.5, 22); F.arma(true) },
    passo(G, F, dt) {
      const { d } = F, C = G.C, w = G.via.w / 2 - 2; G.t2 -= dt
      if (Math.abs(F.l + G.lato * 3.2) > w) G.lato = -Math.sign(F.l) || 1
      C.va(limita(F.l + G.lato * 3.2, -w, w), 2.4)
      if (!G.tira && G.t2 < 0 && Math.hypot(C.x - d.x, C.z - d.z) < 24 && !d.caduta) { G.tira = 0.62; C.fai('lancio', 1.15); C.guarda = 'tu'; F.suona('attento') }
      if (G.tira && (G.tira -= dt) <= 0) { G.tira = 0; G.t2 = 3 - 0.28 * G.liv + F.caso() * 1.5; F.lancia(C) }
      for (const b of F.palle) if (!b.via && Math.hypot(b.x - d.x, b.z - d.z) < 0.62 && Math.abs(b.y - F.alt(d.x, d.z) - 1.1) < 1) { b.via = true; G.suo++; if (!F.X.giochi?.cubi?.corpo?.presa(b)) { d.scossa = 0.9; F.suona('tonfo'); F.disegno?.sbuffo(b.x, b.y, b.z, 1.4) } F.dico(`${G.mio} a ${G.suo}`, 'occhio', 1100) }
      // chi è bravo vede arrivare la tua e scarta
      if (G.liv > 1 && !G.scarta && F.X.giochi?.cubi?.palle.some((b) => !b.rotola && b.t < 0.2 && Math.hypot(b.x - C.x, b.z - C.z) < 16)) { G.scarta = 1.2; if (F.caso() < 0.14 * G.liv) { C.vl += -G.lato * 5; G.lato *= -1 } } G.scarta = Math.max(0, (G.scarta ?? 0) - dt)
      F.riarma(dt); return G.mio >= 3 ? 'vinta' : G.suo >= 3 ? 'persa' : F.s >= G.a ? (G.mio === G.suo ? 'pari' : G.mio > G.suo ? 'vinta' : 'persa') : null },
    colpito(G, F) { if (G.t < (G.riparo ?? 0)) return; G.riparo = G.t + 1.7; G.lato *= -1; G.mio++; F.suona('bene'); G.C.senti({ stupore: 1 }); G.C.v *= 0.8; F.dico(`${G.mio} a ${G.suo}`, 'bene', 1100) }, fine: (G, F) => F.arma(false),
    conto: (G) => ({ dati: ['●'.repeat(G.mio) || '–', '●'.repeat(G.suo) || '–'], bene: G.mio === G.suo ? null : G.mio > G.suo, k: G.mio / 3 }) },
}

export class Sfide {
  /** H: il copione. X: { gare, giochi, gente, azione }. mondo per la quota della neve. disegno: facoltativo. */
  constructor({ H, X = {}, mondo, disegno = null, caso = Math.random }) {
    Object.assign(this, { H, X, disegno, caso, mondo }); this.alt = (x, z) => (mondo?.altezza ? mondo.altezza(x, z) : H.quota(x, z)); H.sfide = this
    const m = H.io.sfide; this.M = H.io.sfide = m && typeof m === 'object' && m.gente ? m : { gente: {}, vinte: 0, perse: 0 }
    this.palle = []; this.C = null; this.G = null; this.fase = null; this.ultimi = []; this.ignorate = 0; this.nuovoGiro()
  }
  tra([a, b]) { return a + (b - a) * this.caso() }
  nuovoGiro() { this.via(); this.attesa = this.tra(PAUSE.prima) }
  memoria(id) { const g = this.M.gente[id]; return { v: 0, p: 0, liv: 0, fila: 0, ...(g && typeof g === 'object' ? g : {}) } }
  /** Tutti i rivali con quello che si sa di loro, per l'interfaccia. */
  rivali() { return RIVALI.map((c) => { const g = this.memoria(c.id), visto = g.v + g.p > 0; return { id: c.id, visto, nome: visto ? c.nome : null, tinta: c.tinta, vinte: g.v, perse: g.p, livello: g.liv } }) }
  get battuti() { return RIVALI.filter((c) => !c.dopo && this.memoria(c.id).v > 0).length }

  // ───────── quello che chiede il copione
  /** C'è qualcuno a cui fare un cenno: solo allora si legge la mano. */
  get ascolta() { return this.fase === 'arriva' || this.fase === 'invita' || (this.fase === 'dopo' ? this.vicinoC(45) : !this.fase && !!this.libero) }
  vicinoC(r) { return !!this.C && this.C.fa === 'scia' && Math.hypot(this.C.x - this.d.x, this.C.z - this.d.z) < r }
  /** Un comando: vero se era per noi. */
  comando(che) {
    if (!this.d) return false
    if (this.fase === 'arriva' || this.fase === 'invita') { if (che === 'parla' || che === 'si') { this.accetta(); return true } if (che === 'no') { this.rifiuta(); return true } return false }
    if (this.fase === 'corre' || this.fase === 'chiama') return che === 'parla'
    if (che !== 'parla' || !this.puo(this.S) || this.d.v < 2) return false
    if (this.fase === 'dopo') { if (!this.vicinoC(45)) return false; this.sfida = true; return this.accetta() }
    const n = this.libero = this.cerca(16); if (!n) return false; this.chiama(n); return true
  }
  meta() { const G = this.G; if (this.fase !== 'corre' || !G) return null; const P = TIPI[G.tipo].meta?.(G, this); return P ? { chiave: 'sfida', x: P.x, z: P.z, nome: this.C.chi.nome, figura: 'gara' } : null }
  /** Per lo schermo: tutto quello che serve a disegnare l'invito, la gara e il risultato. */
  dati() {
    if (!this.fase) return { fase: null, sfidabile: !!this.libero }
    const C = this.C, G = this.G, T = TIPI[G?.tipo ?? this.tipo], g = this.memoria(C?.chi.id)
    return { fase: this.fase, tipo: G?.tipo ?? this.tipo, titolo: T?.nome, figura: T?.figura, chi: C ? { id: C.chi.id, nome: C.chi.nome, tinta: C.chi.tinta } : null, bilancio: [g.v, g.p], livello: g.liv, frase: this.frase, posta: this.posta, resta: this.fase === 'invita' ? limita(1 - this.t / TIENE, 0, 1) : null, conto: G ? T.conto(G, this) : null, esito: this.esito, tasto: 'parla' }
  }

  // ───────── quando si può
  /** Mai a scuola, in gara, in missione, con i carabinieri dietro, in seggiovia, in un percorso segreto o in un rifugio. */
  puo(S) {
    const { H, X } = this, d = S?.d; if (!H.puo?.(S) || !d || d.scena || S.fermati) return false
    return !H.storia?.ora && !H.dialogo && !H.stelle && !(X.azione?.carabinieri?.caccia?.stelle > 0) && !X.azione?.carabinieri?.occupato && !X.giochi?.percorsi?.attiva && !X.sorprese?.occupa
  }
  punto(s, l = 0) { const P = posto(this.G.via, s, l); return { x: P.x, z: P.z, tx: P.tx, tz: P.tz, rotta: Math.atan2(P.tx, -P.tz) } }
  suona(n) { this.H.suona(n) }
  dico(testo, tono = 'info', ms = 1500) { if (testo) this.A?.avviso?.(testo, tono, ms) }
  dice(C, quale, forza = false) { const D = C.chi.detti ?? DETTI, t = this.frase = una(D[quale] ?? DETTI[quale], this.caso()); C.dice(t); { const g = this.memoria(C.chi.id); this.disegno?.fumetto(C, t, g && g.v + g.p > 0 ? C.chi.nome : '', !!this.A?.voce?.accesa) } /* il nome solo dopo la prima sfida */ this.A?.voce?.di?.(t, { forza, ritmo: C.chi.voce?.ritmo ?? 1, tono: C.chi.voce?.tono, timbro: C.chi.voce?.timbro }); return t }

  /** Chi si può sfidare con un cenno: un adulto che scia qui accanto, mai i bambini né la scuola. */
  cerca(r) {
    const { H } = this, d = H.d; if (H.vicino?.(15) || H.incontri?.fermoVicino?.(9) || H.incontri?.sentito) return null
    let m = null; for (const n of H.gente?.lista ?? []) if (n.vivo && !n.bimbo && n.ruolo !== 'allievo' && n.ruolo !== 'maestro' && !n.serve && n.stato === 'scia' && !n.giu && !n.azione) { const l = Math.hypot(n.x - d.x, n.z - d.z); if (l < r) { r = l; m = n } } return m
  }

  // ───────── nascere, affiancarsi, andarsene
  /** Sceglie chi viene e che cosa propone. Chi hai battuto torna prima degli altri. */
  scegli() {
    const L = RIVALI.filter((c) => (c.dopo ?? 0) <= this.battuti && !this.ultimi.includes(c.id)), peso = (c) => { const g = this.memoria(c.id); return c.dopo && !g.v ? 6 : g.v > g.p ? 2.4 : g.v + g.p ? 1.4 : 2 }; let k = this.caso() * L.reduce((a, c) => a + peso(c), 0)
    const chi = L.find((c) => (k -= peso(c)) < 0) ?? L[0]; return [chi, this.caso() < 0.6 ? chi.tipi[0] : una(chi.tipi, this.caso())]
  }
  /** Mette in pista il rivale dietro di te, dove non lo vedi nascere. `forza`: { chi, tipo }. */
  prepara(forza = {}) {
    const { H } = this, P = H.incontri.pista(); if (!P) return false
    let [chi, tipo] = this.scegli(); if (forza.chi) chi = typeof forza.chi === 'string' ? RIVALI.find((c) => c.id === forza.chi) : forza.chi; tipo = forza.tipo ?? (forza.chi ? chi.tipi[0] : tipo); if (!chi || P.s < 28 || P.via.lunga - P.s < TIPI[tipo].serve + 90) return false
    if ([...(H.storia?.datori ?? [])].some((g) => Math.hypot(g.x - H.d.x, g.z - H.d.z) < 60)) return false
    const attore = H.scena?.compagnia?.di(chi); if (attore && !attore.pronto && !forza.subito) { this.aspetta = chi; return false } // prima si prepara il corpo, poi arriva
    const w = P.via.w / 2 - 1.5, lato = this.lato = P.l > 0 ? -1 : 1, C = this.C = new Rivale(chi, { l: limita(P.l + lato * 3, -w, w), abito: chi.abito }); C.alza = this.alt; Object.assign(C, { via: P.via, s: P.s - 26, fa: 'scia', bastoni: 'mano', v: this.d.v + 3, guarda: 'tu', amp: 1.1, onda: 40 }); C.vuole = () => this.accanto(avanti()); C.passo(1e-3)
    this.nomeVia = P.nome; this.viaOra = P.via; this.s = P.s; this.tipo = tipo; this.sfida = false; this.fase = 'arriva'; this.t = 0; this.posta = this.quanto(chi.id); H.pausa = Math.max(H.pausa ?? 0, 25); return true
  }
  quanto(id) { const g = this.memoria(id); return 10 + 5 * g.liv + (id === 'r-zeno' ? 25 : 0) }
  /** La velocità che lo porta `av` metri davanti a te e ce lo tiene. */
  accanto(av) { return Math.max(2.5, this.d.v + limita((av - (this.C.s - this.s)) * 0.9, -5, 9)) }
  /** Tu a uno sciatore qualunque: si prepara la faccia, poi prende il suo posto. */
  chiama(n) { const { H } = this, chi = H.incontri.libero(Math.abs(n.i ?? 0)); this.n = n; this.chi = chi; this.fase = 'chiama'; this.t = 0; H.scena?.compagnia?.di(chi); this.disegno?.dice?.(n, 'Con me?'); this.suona('scelta') }
  prende() {
    const { H, n, chi } = this, P = H.incontri.pista(); this.n = null; if (!P || !n.vivo || n.giu || P.via.lunga - P.s < 300) { this.via(); return }
    const q = lungo(P.via, n.x, n.z, P.s), C = this.C = new Rivale({ ...chi, tipi: Object.keys(TIPI) }, { l: q.l, abito: H.vestito?.((n.i ?? 0) * 5 + 2) }); C.alza = this.alt; Object.assign(C, { via: P.via, s: q.s, fa: 'scia', bastoni: 'mano', v: n.v ?? 7, guarda: 'tu' }); C.vuole = () => this.accanto(avanti()); C.passo(1e-3); H.gente.spegni?.(n)
    this.viaOra = P.via; this.s = P.s; this.nomeVia = P.nome; this.tipo = una(Object.keys(TIPI), this.caso()); this.posta = this.quanto(chi.id); this.accetta()
  }

  accetta() {
    const C = this.C, d = this.d, P = this.H.incontri.pista(); if (!C || !P) return false; if (this.H.d.caduta) return true
    if (P.via !== C.via) { const q = lungo(P.via, C.x, C.z, P.s); C.via = P.via; C.s = q.s; C.base = C.l = q.l } this.viaOra = P.via; this.s = P.s
    if (this.fase === 'dopo') { const L = C.chi.tipi ?? Object.keys(TIPI); this.tipo = L[(L.indexOf(this.tipo) + 1) % L.length] }
    const prova = [this.tipo, ...Object.keys(TIPI).filter((k) => k !== this.tipo)], g = this.memoria(C.chi.id)
    for (const tipo of prova) {
      const G = this.G = { tipo, via: P.via, C, s0: P.s, liv: g.liv, cose: [], t: 0 }; Object.assign(C, { amp: 0, onda: 44, uovo: false, gesto: null, guarda: null }); C.senti(); C.va(C.base, 3)
      if (TIPI[tipo].via(G, this) === false) { this.G = null; continue }
      this.tipo = tipo; this.posta = this.quanto(C.chi.id); this.fase = 'corre'; this.t = 0; this.fuori = 0; this.esito = null; this.ignorate = 0; this.H.cose.push(...G.cose); this.suona('scelta'); this.dico(`${TIPI[tipo].nome}! ${C.chi.nome}`, 'bene', 2000); this.A?.suono?.nota?.(784, 0.12); this.A?.suono?.nota?.(1175, 0.26, 0.15, 0.12); this.H.manda('sfida', { fase: 'via', chi: C.chi.id, tipo }); return true
    }
    this.congeda('ignorato'); return true
  }
  rifiuta() { this.ignorate++; this.congeda('ignorato'); this.attesa = Math.min(PAUSE.massimo, this.tra(PAUSE.ignorato) * PAUSE.insiste ** (this.ignorate - 1)) }
  /** Finito: dice la sua e se ne va sciando; per un po' puoi ancora chiamarlo. */
  congeda(quale) {
    const C = this.C; TIPI[this.G?.tipo]?.fine?.(this.G, this); if (this.G) { const L = this.H.cose; for (const c of this.G.cose) { const i = L.indexOf(c); if (i >= 0) L.splice(i, 1) } this.disegno?.sfuma() } this.G = null; this.palle.length = 0; if (!C) return this.via()
    this.fase = 'dopo'; this.t = 0; C.uovo = false; C.senti(quale === 'vince' ? { sorriso: 1 } : quale === 'perde' ? { stupore: 0.7, sorriso: 0.3 } : {}); this.dice(C, quale); if (C.fa === 'scia') { C.fai({ vince: 'pugno', perde: 'applaude' }[quale] ?? 'spalle', 2.2); C.guarda = 'tu'; C.amp = 2.4; C.onda = 42; C.va(limita(C.base, -C.via.w / 2 + 3, C.via.w / 2 - 3), 2); C.vuole = () => (this.t < (C.s < this.s ? 16 : 7) ? limita(this.d.v + (4 - (C.s - this.s)) * 0.5, 4, 22) : quale === 'ignorato' ? 13 : 9) }
  }
  via() { TIPI[this.G?.tipo]?.fine?.(this.G, this); if (this.G) for (const c of this.G.cose) { const i = this.H.cose.indexOf(c); if (i >= 0) this.H.cose.splice(i, 1) } this.G = null; this.C = null; this.n = null; this.fase = null; this.palle.length = 0; this.disegno?.pulisci(); this.attesa ??= 60 }

  // ───────── la palla di neve: la tua è quella dei cubi, la sua è qui
  arma(si) { const c = this.X.giochi?.cubi; if (!c) return; if (si) { this.prima = c.ho && c.ho.id !== 'palla' ? { ...c.ho } : null; c.dai('palla') } else { if (c.ho?.id === 'palla') c.posa(); if (this.prima) { c.ho = this.prima; c.mostra() } this.prima = null } }
  riarma(dt) { const c = this.X.giochi?.cubi; if (!c || c.ho) return; if ((this.vuota = (this.vuota ?? 0) + dt) > 1.1) { this.vuota = 0; c.dai('palla') } }
  /** Il rivale come lo vede chi mira con le palle di neve. */
  bersaglio() {
    const C = this.C, G = this.G; if (!C || G?.tipo !== 'neve' || C.fa !== 'scia') return null
    const F = this, b = this.b ??= { vivo: true, giu: 0, sta: true, _f: null, get g() { return F.disegno?.corpo(F.C) }, get x() { return F.C.x }, get y() { return F.alt(F.C.x, F.C.z) }, get z() { return F.C.z }, get yaw() { return Math.PI - F.C.rotta }, get v() { return F.C.v }, get fum() { return this._f }, set fum(f) { this._f = f; if (f && F.G?.tipo === 'neve') TIPI.neve.colpito(F.G, F) } }
    return b
  }
  lancia(C) { // mira a dove sarai se tiri dritto: basta cambiare lato
    const d = this.d, y = this.alt(C.x, C.z) + 1.7, dist = Math.hypot(d.x - C.x, d.z - C.z), t = limita(dist / 15, 0.45, 1.1), e = 0.55 - 0.1 * this.G.liv, x = d.x + Math.sin(d.rotta) * d.v * t + (this.caso() - 0.5) * e, z = d.z - Math.cos(d.rotta) * d.v * t + (this.caso() - 0.5) * e, yT = this.alt(x, z) + 1.15
    this.palle.push({ x: C.x, y, z: C.z, vx: (x - C.x) / t, vy: (yT - y) / t + 4.9 * t, vz: (z - C.z) / t, t: 0 })
  }
  voli(dt) { for (const b of this.palle) { b.t += dt; b.vy -= 9.81 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < this.alt(b.x, b.z) || b.t > 3) { if (!b.via) this.disegno?.sbuffo(b.x, b.y, b.z, 0.6); b.via = true } } for (let i = this.palle.length - 1; i >= 0; i--) if (this.palle[i].via) this.palle.splice(i, 1) }

  // ───────── un passo di gioco
  /** Dopo il copione, che ha già mosso il rivale. Restituisce i dati del riquadro, o null. */
  passo(S, dt, A) {
    this.A = A; const { H } = this; if (S !== this.S) { this.S = S; this.nuovoGiro() } const d = this.d = S.d; this.leva = !!S.m?.leva; this.t += dt
    if (!this.puo(S) || this.X.giochi?.yeti?.caccia) { if (this.fase) { const era = this.fase; this.via(); this.attesa = Math.max(this.attesa, 30); if (era === 'corre') this.dico('Sfida rimandata', 'info', 1500) } this.libero = null; return null }
    if (!this.fase) {
      if ((this.guarda = (this.guarda ?? 0) - dt) < 0) { this.guarda = 0.35; this.libero = d.v > 2 && !d.aria && !d.caduta ? this.cerca(14) : null }
      const I = H.incontri; if (I?.q || I?.urto) return null
      if (d.v > 3 && !d.caduta) this.attesa -= dt; if (this.attesa < 0 && d.v > 4 && !d.aria && !d.caduta) { if (!this.prepara()) this.attesa = this.aspetta ? 1 : 5 } return null
    }
    H.pausa = Math.max(H.pausa ?? 0, 15); const C = this.C
    if (this.fase === 'chiama') { const a = H.scena?.compagnia?.di(this.chi); if (this.t > 0.7 && (!a || a.pronto)) this.prende(); else if (this.t > 18) this.via(); return null }
    const via = this.G?.via ?? C.via ?? this.viaOra, P = lungo(via, d.x, d.z, this.s); this.vl = (P.l - (this.l ?? P.l)) / dt * 0.25 + (this.vl ?? 0) * 0.75; if (Math.abs(this.vl) > 15) this.vl = 0; this.s = P.s; this.l = P.l; const w = via.w / 2
    if (this.fase === 'arriva' || this.fase === 'invita') {
      const l = limita(this.l + this.lato * 1.8, -w + 1, w - 1); C.va(Math.abs(l - this.l) < 1.5 ? this.l - this.lato * 1.8 : l, 4); const g = C.s - this.s
      if (this.fase === 'arriva') { if (Math.abs(g - avanti()) < 2.5) { this.fase = 'invita'; this.t = 0; this.gesti = 0; const q = this.memoria(C.chi.id); this.dice(C, q.v + q.p === 0 ? 'invito' : q.ult === 'v' ? 'rivincita' : 'sfotto', true); this.suona('attento'); H.manda('sfida', { fase: 'invito', chi: C.chi.id, tipo: this.tipo }) } else if (this.t > 16 || Math.abs(P.l) > w + 20) { this.via(); this.attesa = 40 } }
      else { if (this.t > this.gesti) { this.gesti += 3.1; C.fai(this.gesti < 4 ? C.chi.gesto ?? 'accusa' : 'accusa', 2) } if (this.t > TIENE || Math.abs(P.l) > w + 24 || Math.abs(g) > 60) this.rifiuta() }
      return null
    }
    if (this.fase === 'dopo') { const r = Math.hypot(C.x - d.x, C.z - d.z); if (this.t > 5 && ((r > 95 && (C.s > this.s || this.t > 16)) || this.t > 40 || C.s >= C.via.lunga - 4 || (C.fa !== 'scia' && r > 40))) { this.via(); this.attesa = Math.max(this.attesa, 20) } return null }
    // si corre
    const G = this.G, T = TIPI[G.tipo]; G.t += dt; if (this.X.gare) this.X.gare.tregua = 3; if (this.X.giochi?.percorsi) this.X.giochi.percorsi.tregua = 3
    this.voli(dt); let esito = T.passo(G, this, dt)
    this.fuori = Math.abs(P.l) > w + 26 || Math.abs(C.s - this.s) > 190 ? this.fuori + dt : Math.max(0, this.fuori - dt); if (!esito && (this.fuori > 6 || G.t > 150)) esito = 'persa'
    if (esito) { this.finita(esito); return null }
    const q = T.conto(G, this); return { nome: T.nome, crono: G.t, dati: q.dati, bene: q.bene }
  }
  finita(esito) {
    const { C, G, M, H, A } = this, id = C.chi.id, g = this.memoria(id), posta = this.posta; let n = 0
    if (esito === 'vinta') { g.v++; g.fila = Math.max(0, g.fila) + 1; g.liv = Math.min(LIVELLI, g.liv + 1); g.ult = 'v'; M.vinte++; n = posta } // chi perde si allena
    else if (esito === 'persa') { g.p++; g.fila = Math.min(0, g.fila) - 1; g.ult = 'p'; M.perse++; n = -Math.min(posta, H.io.monete ?? 0); if (g.fila <= -2) { g.liv = Math.max(0, g.liv - 1); g.fila = 0 } }
    g.t = Date.now(); M.gente[id] = g; this.esito = { esito, monete: n, chi: id, tipo: G.tipo, primo: esito === 'vinta' && g.v === 1 }; if (n) A?.moneta?.(n); H.salva(); this.ultimi = [...this.ultimi, id].slice(-2); this.attesa = this.tra(PAUSE.dopo)
    this.dico(esito === 'vinta' ? `Vinta! +${n}` : esito === 'pari' ? 'Pari!' : n ? `Persa! −${-n}` : 'Persa!', esito === 'vinta' ? 'bene' : 'occhio', 2600); this.suona(esito === 'vinta' ? 'traguardo' : esito === 'persa' ? 'perso' : 'nota'); A?.fatto?.('sfida', { chi: id, tipo: G.tipo, esito }); H.manda('sfida', { fase: 'fine', chi: id, tipo: G.tipo, esito })
    this.congeda(esito === 'vinta' ? 'perde' : 'vince')
  }
}
