// I modi di giocare delle storie personali: perdere una gara senza farsi scoprire, aprire la strada a un gatto delle nevi restando nei suoi fari,
// guidare qualcuno nella bufera, cercare con l'Artva, riprendere chi scia. Stesse regole di imprese.js: inizia, passo, compito, meta. Solo logica.
import { TAPPE, Tappa, Scorta, ritmo } from './imprese.js'
import { lungo } from './comparse.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), diritto = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** Quanto uno si piega e si rialza: serve a chi lavora con le mani restando sugli sci. */
const piegaDi = (m) => (m ? m.piegaPosa ?? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : m.piega ?? 40) : 40)

/** Arrivare secondi senza farsi scoprire: chi frena si tradisce, chi allarga le curve no. `solo: 'secondo'` è l'allenamento; senza, chi arriva primo lo decidono gli sci. */
export class Perdi extends Tappa {
  inizia() {
    const C = this.C = this.X.persona(this.q.chi), P = this.punto(this.da + 1, 2.6); this.v = ritmo(this.via, this.X.quota, this.q.bravura ?? 0.8, this.da); this.conto = 3.2; this.n = 4; this.sospetto = 0; this.frena = 0; this.v0 = 0; this.larghe = 0; this.uovo = 0
    Object.assign(C, { x: P.x, z: P.z, rotta: P.rotta, fa: 'fermo', bastoni: 'mano' }); this.X.cose.push({ tipo: 'traguardo', ...this.punto(this.a), largo: this.via.w * 0.6 })
    this.folle = this.q.pubblico ? [this.da + (this.a - this.da) * 0.5, this.a - 8] : []; for (const s of this.folle) this.X.cose.push({ tipo: 'pubblico', ...this.punto(s), largo: this.via.w * 0.5 })
  }
  /** Lui avanti di quanti metri. */
  get g() { return this.C.s - this.s }
  suo() { const g = this.g, k = g > 45 ? 0.72 : g > 26 ? 0.86 : this.q.solo ? (g < -6 ? 1.4 : g < 4 ? 1.22 : 1) ** (this.q.stanco ? 0.5 : 1) : g < -25 ? 1.16 : g < -8 ? 1.08 : 1; return this.v(this.C.s) * k }
  get guardano() { return this.folle.some((s) => this.s > s - 90 && this.s < s + 12) }
  passo(dt) {
    const { d, m } = this.X, C = this.C
    if (this.conto > 0) { d.trattieni = true; this.conto -= dt; const n = Math.ceil(this.conto); if (n < this.n && n >= 0) { this.n = n; this.X.fx('conta', { n }) } if (this.conto <= 0) C.segui(this.via, { s: this.da + 1, v: () => this.suo(), amp: 3.4, onda: 46, scarto: 1 }); this.s = this.da; return null }
    const via = this.segui(dt); if (via) return via
    const g = this.g, giu = (this.v0 - d.v) / Math.max(dt, 1e-3); this.v0 = d.v; if ((d.raccolto ?? 0) > 0.3) this.uovo += dt
    const f = !d.aria && !d.caduta && d.v > 4 && ((m?.lato ?? 0) > 30 || (m?.largo ?? 1) > 1.28 || giu > 6) ? 1 : 0; this.frena += (f - this.frena) * Math.min(1, dt * 8)
    const occhi = (this.q.severo ?? 1) * (this.guardano ? 1.7 : 1), lontano = Math.max(0, g - 38); if (Math.abs(d.spigolo) > 16) this.larghe += dt
    if (this.t > 5) this.sospetto = limita(this.sospetto + (this.frena > 0.5 ? 0.17 * occhi : lontano ? 0.03 + Math.min(0.1, lontano * 0.004) : Math.abs(d.spigolo) > 16 ? -0.1 : -0.05) * dt, 0, 1)
    if (this.sospetto > 0.55 && !this.detto) { this.detto = true; this.X.suona('occhio'); this.X.radio(this.q.voce ?? 'rudi', this.frena > 0.5 ? 'Stai frenando. Si vede da lontano!' : 'Troppo indietro. Così non ci crede nessuno.') } else if (this.sospetto < 0.25) this.detto = false
    if (this.sospetto >= 1) return { persa: this.frena > 0.5 ? 'Hanno visto che frenavi' : 'Troppo indietro: non ci crede nessuno' }
    if (this.arrivato()) { if (this.q.solo) return { persa: 'Hai vinto. Non era il patto' }; this.X.tecnica('uovo', limita(this.uovo / Math.max(6, this.t * 0.25), 0, 1)); return { scelta: 'primo' } }
    if (C.s < this.a - 1) return null
    this.X.tecnica('tonde', 1 - this.sospetto); return this.q.solo ? 'fatta' : { scelta: 'secondo' }
  }
  compito() {
    if (this.conto > 0) return { figura: 'gara', testo: 'Pronti…', k: null }
    const g = this.g, troppo = this.frena > 0.5 && this.sospetto > 0.12; return { figura: 'gara', testo: troppo ? 'Non frenare!' : g > 38 ? 'Più vicino!' : this.q.solo && g < 1 ? 'Allarga!' : `${g > 0 ? '−' : '+'}${Math.abs(Math.round(g))} m`, k: 1 - this.sospetto, tono: this.sospetto > 0.6 ? 'male' : troppo || g > 38 || this.q.solo && g < 1 ? 'occhio' : 'bene' }
  }
}

/** Di notte davanti a un gatto delle nevi: fuori dai suoi fari non si vede niente. Su ogni buca si pianta una bandierina prima che arrivi lui. */
export class Fari extends Tappa {
  inizia() {
    const w = Math.min(this.via.w / 2 - 3, 7.5), ogni = this.q.ogni ?? 50; this.buche = []; this.messe = this.colpi = this.buio = this.sotto = this.sosta = 0; let l = this.X.caso() < 0.5 ? 1 : -1
    for (let s = this.da + 58; s < this.a - 22; s += ogni * (0.88 + 0.24 * this.X.caso())) { l = -l; const q = l * w * (0.35 + 0.6 * this.X.caso()); this.buche.push({ tipo: 'buca', n: this.buche.length, s, l: q, ...this.punto(s, q), largo: 1.6, stato: 0 }) }
    this.gatto = { tipo: 'gatto', colore: '#6b3f5c', fari: true, mobile: true, s: Math.max(0, this.da - 22), v: 0, via: this.via }; this.mettiGatto(); this.X.cose.push(...this.buche, this.gatto, { tipo: 'arrivo', ...this.punto(this.a) }); this.X.aria.notte = 1
  }
  mettiGatto() { const G = this.gatto; Object.assign(G, this.punto(G.s)) }
  /** Quanti metri gli sei davanti. */
  get g() { return this.s - this.gatto.s }
  get prossima() { return this.buche.find((b) => !b.stato) }
  get inLuce() { const g = this.g; return g > 5 && g < 48 && Math.abs(this.l) < 5.5 + g * 0.3 }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d } = this.X, G = this.gatto, b = this.prossima, g = this.g, svelto = this.q.svelto ?? 6.6
    let vuole = g < 8 ? 0 : g < 16 ? Math.min(svelto, 2 + (g - 8) * 0.45) : g > 40 ? svelto * 1.12 : svelto
    if (b && b.s - G.s < 9) { vuole = 0; if (!this.sosta) { this.sosta = 3.6; this.colpi++; this.X.suona('tonfo'); this.X.radio(this.q.voce ?? 'p3', this.X.scegli(['Una buca senza bandierina! Mi fermo.', 'Questa l’ho sentita con la schiena.', 'Bombardino, la buca! Dov’era la bandierina?']), false) } else if ((this.sosta -= dt) <= 0) { b.stato = -1; this.sosta = 0 } } else if (!b || b.s - G.s > 12) this.sosta = 0
    G.v += limita(vuole - G.v, -5 * dt, 1.8 * dt); G.s = Math.min(this.via.lunga - 4, G.s + G.v * dt); this.mettiGatto()
    for (const q of this.buche) { if (q.stato || Math.abs(q.s - this.s) > 5) continue; if (Math.abs(q.l - this.l) < 3.8 && !d.aria && !d.caduta) { if (d.v > 12.5) { if (!this.forte) { this.forte = true; this.X.radio(this.q.voce ?? 'p3', 'Troppo veloce, la bandierina è volata via.', false) } } else { q.stato = 1; this.messe++; this.X.suona('bene') } } }
    if (d.v < 10) this.forte = false
    this.buio = !this.inLuce && this.t > 4 ? this.buio + dt : Math.max(0, this.buio - dt * 2); if (this.buio > 1.4 && !this.detto) { this.detto = true; this.X.suona('attento'); this.X.radio(this.q.voce ?? 'p3', g > 48 ? 'Non la vedo più! Mi aspetti!' : 'Dov’è? Torni nella luce!') } else if (!this.buio) this.detto = false
    if (this.buio > 7) return { persa: 'Sei uscito dalla luce' }
    this.sotto = g < 4.5 && Math.abs(this.l) < 3.2 && G.v > 0.4 ? this.sotto + dt : 0; if (this.sotto > 0.5) return { persa: 'Otto ha frenato appena in tempo' }
    if (this.colpi > (this.q.colpi ?? 2)) return { persa: 'Il gatto si è piantato' }
    if (!this.arrivato()) return null
    this.X.tecnica('strette', this.messe / Math.max(1, this.buche.length)); return 'fatta'
  }
  meta() { const b = this.buche.find((q) => !q.stato && q.s > this.s - 2); return b ? { x: b.x, z: b.z } : this.punto(this.a) }
  compito() { const g = this.g, n = this.buche.length; return { figura: 'spia', testo: this.buio > 0.3 ? 'Torna nella luce!' : g < 9 ? 'Troppo vicino!' : this.X.d.v > 12.5 ? 'Più piano!' : `${this.messe}/${n}`, k: this.buio > 0.3 ? 1 - this.buio / 7 : 1 - this.colpi / ((this.q.colpi ?? 2) + 1), tono: this.buio > 3 || this.colpi >= (this.q.colpi ?? 2) ? 'male' : this.buio > 0.3 || g < 9 ? 'occhio' : 'bene' } }
}

/** Nella bufera con qualcuno dietro: si va da un segnavia all'altro, quando tira la raffica ci si piega, e si aspetta chi viene a orecchio. */
export class Bufera extends Scorta {
  inizia() {
    super.inizia(); const w = this.via.w / 2 - 7; this.pali = []; this.presi = this.saltati = this.staccato = 0; this.fase = 'calma'; this.resta = 5; this.verso = this.X.caso() < 0.5 ? 1 : -1; this.aria2 = this.X.aria.bufera = { forza: 0.45, x: 1, z: 0 }; let l = this.verso
    for (let s = this.da + 34; s < this.a - 14; s += 40) { l = -l; const q = l * w * (0.35 + 0.6 * this.X.caso()); this.pali.push({ tipo: 'segnavia', n: this.pali.length, s, l: q, ...this.punto(s, q), largo: 1, stato: 0, vista: 62 }) } this.X.cose.push(...this.pali)
  }
  finisci() { if (this.X.aria.bufera === this.aria2) this.X.aria.bufera = null }
  /** Nella raffica si ferma anche lui: se gli sei vicino ti sente ancora. */
  passoSuo() { return this.fase === 'raffica' && this.s - this.C.s < 24 ? Math.min(3, super.passoSuo()) : super.passoSuo() }
  get prossimo() { return this.pali.find((p) => !p.stato) }
  passo(dt) {
    const r = super.passo(dt); if (r) return r
    const { d } = this.X, p = this.prossimo, piega = piegaDi(this.X.m), g = this.s - this.C.s
    if ((this.resta -= dt) < 0) {
      if (this.fase === 'calma') { this.fase = 'segno'; this.resta = 1.5; this.verso = this.X.caso() < 0.5 ? -1 : 1; this.X.suona('attento') } else if (this.fase === 'segno') { this.fase = 'raffica'; this.resta = this.q.raffica ?? 3.2; this.colpita = false } else { this.fase = 'calma'; this.resta = 5.5 + 3 * this.X.caso() }
    }
    const forza = this.fase === 'raffica' ? 1 : this.fase === 'segno' ? 0.7 : 0.45, A = this.aria2; A.forza += (forza - A.forza) * Math.min(1, dt * 4); A.x = -this.tz * this.verso + this.tx * 0.25; A.z = this.tx * this.verso + this.tz * 0.25
    if (this.fase === 'raffica' && !d.aria && !d.caduta && d.v > 1) { this.basso = piega > 62; const k = (this.basso ? 0.7 : 2.7) * (this.q.vento ?? 1) * dt; d.x += -this.tz * this.verso * k; d.z += this.tx * this.verso * k; if (this.basso) this.bassi = (this.bassi ?? 0) + dt; this.raffiche = (this.raffiche ?? 0) + dt }
    if (p) { if (Math.abs(p.s - this.s) < 6 && Math.abs(p.l - this.l) < 5.8) { p.stato = 1; this.presi++; this.X.suona('bene') } else if (this.s > p.s + 7) { p.stato = -1; this.saltati++; this.X.suona('sbaglio'); if (this.saltati > (this.q.salta ?? 3)) return { persa: 'Avete perso la pista' } } }
    this.staccato = limita(this.staccato + (g > 30 ? 0.13 : this.fase === 'raffica' && g > 16 ? 0.09 : -0.12) * dt, 0, 1); if (this.staccato >= 1) return { persa: 'Toni non ti sente più' }
    if (this.raffiche > 1) this.X.aria.bassi = this.bassi / this.raffiche; return null
  }
  meta() { const p = this.prossimo; return p && p.s - this.s < 62 ? { x: p.x, z: p.z } : this.punto(this.a) }
  compito() {
    const p = this.prossimo, e = p ? p.l - this.l : 0, g = this.s - this.C.s
    return { figura: 'aiuto', testo: this.fase === 'raffica' ? (this.basso ? 'Resta basso' : 'Piegati!') : this.fase === 'segno' ? 'Arriva il vento' : g > 22 ? 'Aspetta Toni' : this.X.d.v > this.vmax ? 'Piano!' : !p ? this.manca : Math.abs(e) < 4 ? `Segnavia: ${Math.max(0, Math.round(p.s - this.s))} m` : e > 0 ? 'Segnavia a destra' : 'Segnavia a sinistra', k: 1 - Math.max(this.staccato, this.paura), tono: this.staccato > 0.6 || this.paura > 0.6 ? 'male' : this.fase !== 'calma' || g > 22 ? 'occhio' : 'bene' }
  }
}

/** Cercare chi è sotto la neve: i numeri dell'Artva calano se vai bene, la freccia fa la curva come il campo vero. Poi la sonda, poi la pala. Nessuno muore: se tardi, arriva prima la squadra. */
export class Artva extends Tappa {
  inizia() {
    const w = Math.min(this.via.w / 2 - 6, 10), s = this.da + (this.a - this.da) * (0.52 + 0.22 * this.X.caso()), l = (this.X.caso() < 0.5 ? -1 : 1) * w * (0.4 + 0.6 * this.X.caso()); this.F = { s, l, ...this.punto(s, l) }; this.asse = this.X.caso() * 3.14; this.fase = 'cerca'; this.resta = this.q.secondi ?? 170; this.letto = 0; this.metri = null; this.lato = 0; this.batti = 0; this.fatto = 0; this.piega0 = 0; this.sfrega = 0; this.passati = 0
    this.X.cose.push({ tipo: 'macerie', ...this.punto(s - 14), lungo: 46, largo: this.via.w * 0.4, blocchi: 170, n: 7 }); this.scavo = { tipo: 'scavo', x: this.F.x, z: this.F.z, tx: this.F.tx, tz: this.F.tz, rotta: this.F.rotta, k: 0 }
  }
  get r() { return Math.hypot(this.F.x - this.X.d.x, this.F.z - this.X.d.z) }
  legge() {
    const { d } = this.X, dx = this.F.x - d.x, dz = this.F.z - d.z, r = Math.hypot(dx, dz); if (r > (this.q.portata ?? 120)) { this.metri = null; return }
    const a = Math.atan2(dx, -dz), storto = Math.sin(2 * (a - this.asse)); this.metri = Math.max(0.4, Math.round(Math.hypot(r, 0.9) * (1 + 0.16 * Math.abs(storto)) * 10) / 10); this.lato = diritto(a + 0.38 * storto * limita((r - 7) / 25, 0, 1) - (d.corsa ?? d.rotta))
  }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    const { d, m } = this.X, r = this.r, p = piegaDi(m); this.sfrega += (Math.min(Math.abs(p - this.piega0) / Math.max(dt, 1e-3), 200) - this.sfrega) * Math.min(1, dt * 5); this.piega0 = p
    if ((this.resta -= dt) <= 0) return { persa: this.q.perde ?? 'La squadra è arrivata prima di te' }
    if ((this.letto -= dt) <= 0) { this.letto = 0.33; const era = this.metri; this.legge(); if (era === null && this.metri !== null) this.X.suona('attento') }
    if (this.metri !== null && this.fase === 'cerca' && (this.batti -= dt) <= 0) { this.batti = limita(this.metri / 26, 0.12, 1.5); this.X.suona(this.metri < 5 ? 'scelta' : 'nota') }
    const qui = r < 4.4 && d.v < 1.3 && !d.caduta
    if (this.fase === 'cerca') { if (qui) { this.fase = 'sonda'; this.fatto = 0; this.X.suona('bene') } }
    else if (r > 6.5) this.fase = 'cerca'
    else if (qui) {
      this.fatto += (this.sfrega > 14 ? 1 : 0.3) * (this.fase === 'sonda' ? 0.42 : 0.17) * dt
      if (this.fase === 'sonda' && this.fatto >= 1) { this.fase = 'scava'; this.fatto = 0; this.X.suona('tonfo'); this.X.radio('bomba', 'L’ho sentito! È qui sotto!'); if (!this.X.cose.includes(this.scavo)) this.X.cose.push(this.scavo) }
      if (this.fase === 'scava') { this.scavo.k = limita(this.fatto, 0, 1); if (this.fatto >= 1) { this.X.suona('traguardo'); this.X.tecnica('freno', limita(1 - this.passati * 0.3, 0, 1)); return 'fatta' } }
    }
    if (this.s > this.F.s + 11 && r > 8) { this.passati++; this.resta -= 8; this.X.suona('sbaglio'); this.X.radio(this.q.voce ?? 'cardamone', 'I numeri salgono: l’hai passato! Torna su di qualche metro.'); const P = this.punto(this.F.s - 26, limita(this.l, -8, 8)); this.X.sposta?.(P); this.s = this.F.s - 26 } // risale a scaletta: qualche secondo perso, e si riprova
    return null
  }
  /** La freccia grande tace: da che parte è lo dice l'apparecchio. */
  meta() { return null }
  compito() {
    const m = this.metri, a = this.lato, dove = Math.abs(a) < 0.3 ? 'dritto' : a > 0 ? 'a destra' : 'a sinistra', giu = this.r < 6.5
    return { figura: this.fase === 'cerca' ? 'spia' : 'aiuto', testo: this.fase !== 'cerca' ? (this.sfrega > 14 ? (this.fase === 'sonda' ? 'Sonda…' : 'Scava…') : this.fase === 'sonda' ? 'Sonda: su e giù!' : 'Scava: su e giù!') : m === null ? 'Nessun segnale' : giu ? `${m} m · fermati!` : `${m} m · ${dove}`, k: this.fase === 'cerca' ? limita(this.resta / (this.q.secondi ?? 170), 0, 1) : this.fatto, tono: this.resta < 30 ? 'male' : this.fase === 'cerca' && giu || this.resta < 60 ? 'occhio' : 'bene' }
  }
}

/** Riprendere chi scia: tenerlo in mezzo all'inquadratura e alla distanza giusta, mentre lui cambia ritmo. */
export class Riprendi extends Tappa {
  inizia() { const C = this.C = this.X.persona(this.q.chi); this.buono = 0; this.fuoriQ = 0; const g = Math.hypot(C.x - this.X.d.x, C.z - this.X.d.z) < 25 ? lungo(this.via, C.x, C.z, this.da).s : this.da + 12; C.segui(this.via, { s: Math.max(g, this.da + 8), v: () => this.suo(), amp: 5, onda: 62 }); this.X.cose.push({ tipo: 'arrivo', ...this.punto(this.a) }) }
  suo() { const g = this.C.s - this.s; return g > 34 ? 3.4 : g < 4 ? Math.max(9, this.X.d.v + 3) : 8.4 + 2.6 * Math.sin(this.t * 0.62) }
  get serve() { return this.q.serve ?? 20 }
  get dentro() { const g = this.C.s - this.s; return g > 4 && g < 21 * (this.q.stretto ?? 1) && Math.abs(this.C.l - this.l) < 6.4 * (this.q.stretto ?? 1) }
  passo(dt) {
    const via = this.segui(dt); if (via) return via
    if (this.C.s >= this.a + 30) this.C.vuole = 0
    const ok = this.dentro && !this.X.d.caduta && !this.X.d.aria; if (ok) { this.buono += dt; if (!this.gira) { this.gira = true; this.X.suona('nota') } } else this.gira = false
    if (!this.arrivato()) return null
    if (this.buono < this.serve) return { persa: 'Non c’è abbastanza girato' }
    this.X.tecnica('tonde', limita(this.buono / Math.max(1, this.t), 0, 1)); return 'fatta'
  }
  meta() { return { x: this.C.x, z: this.C.z } }
  compito() { const g = this.C.s - this.s, e = this.C.l - this.l; return { figura: 'foto', testo: this.dentro ? `Girato ${Math.floor(this.buono)}″ di ${this.serve}″` : g <= 4 ? 'Troppo vicino!' : g > 21 * (this.q.stretto ?? 1) ? 'Stagli dietro!' : e > 0 ? 'Più a destra' : 'Più a sinistra', k: limita(this.buono / this.serve, 0, 1), tono: this.dentro ? 'bene' : 'occhio' } }
}

Object.assign(TAPPE, { perdi: Perdi, fari: Fari, bufera: Bufera, artva: Artva, riprendi: Riprendi })
