// Le mani a piedi: i colpi in serie (colpi.js), la neve raccolta e pigiata, la palla tirata.
// Chi li prende reagisce col suo corpo (lotta.js, reazione.js). Bambini e scuola di sci: mai, nemmeno per sbaglio (`protetto`).
import * as THREE from 'three'
import { limita } from './corpo.js'
import { protetto } from './armi.js'
import { PallaInMano, RAGGIO } from './palle-neve.js'
import { liscio, misto } from './posa-piedi.js'
import { RACCOLTA, Raccolta, raccoglie } from './raccolta.js'
import { LANCIO, lancia } from './lancio.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { vivo } from './vivo.js'
import { MOSSE, Serie, piedi, tira } from './colpi.js'
import { Lotta } from './lotta.js'
import { Difesa, scelta } from './difesa.js'
import { ZONA } from './punti-corpo.js'
import { polsino } from './pestaggio.js'

/** Dove si mira con ogni colpo, e quanto spesso; di spalle cambia tutto. Il punto preso davvero lo dicono le nocche (arriva). */
const MIRE = { jab: { naso: 5, mandibola: 3, petto: 1 }, diretto: { naso: 4, mandibola: 4, gola: 1, spalla: 1, petto: 1 }, gancio: { mandibola: 5, tempia: 4, spalla: 1 }, corpo: { plesso: 4, fegato: 4, fianco: 3, pancia: 2 } }, DIETRO = { jab: { nuca: 3, spalla: 2 }, diretto: { nuca: 3, schiena: 2, spalla: 1 }, gancio: { nuca: 1, tempia: 3, mandibola: 2 }, corpo: { schiena: 3, fianco: 3 } }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), tra = (a, b) => a + (b - a) * Math.random(), POSTO = new THREE.Matrix4(), DA = { x: 0, y: 0, z: 0 }, FINO = { x: 0, y: 0, z: 0 }, DURA = RACCOLTA.fine

export class Pugni {
  constructor(ped, comandi) { this.P = ped; this.serie = new Serie(); this.C = { che: 'jab', mano: 0, M: MOSSE.jab }; this.fermo = 0; this.lotta = new Lotta(ped, comandi); this.difesa = this.lotta.difesa = new Difesa(this); { const W = ped.passi, era = W.passo.bind(W); W.passo = (dt, o, tocca) => { if (this.lotta.tu.comanda) return; const A = this.affondo; if (!A) return era(dt, o, tocca); if (piedi(W, A, dt * A.ritmo, (i, f) => W.casa(i, f, 0.15, i ? -0.17 : 0.2), tocca)) this.affondo = null } } ped.regia = (...r) => this.lotta.regia(...r); ped.pugni = this; this.mano = 0; this.u = 9; this.coda = 0; this.neve = 9; this.palla = null; this.tira = 9; this.carica = 0; this.presi = new WeakMap(); this.L = []; this.t = 0; this.puo = true; ped.sopra = (F, p, dt) => this.sopra(F, p, dt); ped.dopo = (tu, dt) => this.dopo(tu, dt) }
  get libere() { const A = this.az; return !(A?.armi.arma || A?.granate.ho) }
  get occupate() { return this.u < this.C.M.fine || this.neve < DURA || this.tira < LANCIO.fine }
  azzera() { this.u = this.neve = this.tira = 9; this.coda = 0; this.affondo = null; this.fermo = 0; { const v = this.difesa.vuole; this.difesa.azzera(); this.difesa.vuole = v } this.via(); this.P.guardia = 0; this.P.mira = null }
  via() { this.ho = false; if (this.palla) this.palla.g.visible = false }

  comando({ che, giu }) {
    if (che === 'mira') { this.difesa.comando(giu); return }
    if (!giu || !this.P.attivo || !this.puo || this.P.d.caduta || this.P.porta || this.lotta.tu.occupato) return
    if (che === 'spara' && this.libere) { if (this.ho && this.neve >= DURA * 0.85) this.lancio(); else if (this.neve >= DURA) { if (this.u < this.libera) this.coda = 0.32; else if (!this.raggiungi()) this.colpo() } }
    else if (che === 'usa' && this.libere && !this.ho && !this.occupate && !this.P.volo) this.raccogli()
  }
  /** Da quando si può legare il colpo dopo. */
  get libera() { const M = this.C.M; return M.resta + (M.fine - M.resta) * 0.35 }
  /** Chi è finito a terra due passi più in là: prima ci si arriva, poi il calcio. */
  raggiungi() {
    const P = this.P, d = P.d; if (P.volo || P.porta || (this.vicino(1.9, 1.1)?.l ?? 9) < 1.9) return false; const a0 = P.scena?.libera && d.v < 1 ? P.yaw : d.rotta; let m = null, voto = 3.4
    for (const v of this.lotta.vivi) if (!v.morto && v.basso()) { const q = v.punto('pancia', {}), l = Math.hypot(q.x - d.x, q.z - d.z), a = Math.atan2(q.x - d.x, d.z - q.z); if (l < voto && (Math.abs(giro(a - a0)) < 1.2 || (v === this.lotta.chi && l < 2.4))) { voto = l; m = { l, a, v } } }
    if (!m) return false; const k = Math.max(0, m.l - 0.95); P.porta = { x: d.x + Math.sin(m.a) * k, z: d.z - Math.cos(m.a) * k, rotta: m.a, fine: () => { this.arrivo = null; this.colpo(false, m.a) } }; this.arrivo = { porta: P.porta, v: m.v, t: 0 }; return true
  }
  colpo(finto = false, da) {
    // Se il prossimo pugno parte durante il rientro, conserva la posa visibile delle due braccia.
    const F = this.P.F
    this.raccordo = F && this.u < this.C.M.fine && this.C.mano !== 2 && this.C.che !== 'calcio'
      ? [F.m[0], F.m[1], F.g[0], F.g[1], F.fr, F.su, F.te].map(v => v.slice()) : null
    const P = this.P, d = P.d, m = this.vicino(2.3, 1.1, da) ?? this.stesso(), corsa = d.v > 3.2, v = finto || !m || m.tipo === 'vietato' || m.tipo === 'krampus' ? null : this.lotta.prendi(m.tipo, m.o, this.az), C = this.C = this.serie.prossimo(this.t, { corsa, aggrappato: v?.R.fase === 'aggrappa', lontano: m?.l ?? 0, terra: v?.basso(), voglio: scelta(P.alza, this.difesa.leve.x) }); this.u = 0; this.dato = false; this.coda = 0; this.fermo = 0; this.mano = C.mano; this.chi = m; this.chi && (this.chi.v = v); this.corsa = corsa; this.preso = null; this.finto = finto
    P.mira = m ? Math.atan2(m.x - d.x, d.z - m.z) : P.scena?.libera ? P.yaw : d.rotta; this.ferma = 1.5; P.suoni?.('fendente'); const a = P.mira, l = m ? m.l : 0, lungo = finto ? 0 : m ? limita(l - C.M.gap * C.piccolo, -0.16, 1.5) : 0.22; this.meta = { x: d.x + Math.sin(a) * lungo, z: d.z - Math.cos(a) * lungo }; this.ritmo = 1 / (1 + 0.5 * Math.max(0, lungo - 0.45)); this.affondo = P.volo ? null : { avanti: 0, t: 0, T: C.M.arriva * 0.96, lungo: Math.abs(lungo), fine: { x: this.meta.x, z: this.meta.z, rotta: a }, ritmo: this.ritmo }
    if (v && !v.morto) this.mira(v); if (v) this.lotta.chi = v; if (v) v.R.avvisa(C.che === 'gancio' ? (C.mano ? 1 : -1) : C.mano ? 1 : -1)
  }
  /** Sceglie il punto secondo il colpo, la mano e come sta girato lui. Mai due volte lo stesso di fila. */
  mira(v) {
    const C = this.C, d = this.P.d; if (C.che === 'calcio' && !C.basso) return; const w = v.verso(Math.sin(d.rotta), -Math.cos(d.rotta)), g = v.c.giro, dietro = w[0] * Math.sin(g) + w[1] * Math.cos(g) > 0.35; C.lato = (C.mano === 1 ? 1 : -1) * (dietro ? -1 : 1); C.storto = Math.random() * 0.05 - 0.025
    if (C.che === 'spinta') { C.punto = dietro ? 'schiena' : 'petto'; C.dove = 'petto'; return } let L = C.basso ? { ginocchio: 4, coscia: 3, stinco: 1 } : { ...(dietro ? DIETRO : MIRE)[C.che] }; if (C.quota && !C.basso) { const alta = C.quota === 'testa'; for (const p in L) if ((ZONA[p] === 'testa') !== alta || p === 'spalla') delete L[p]; if (Object.keys(L).length < 2) L = { ...(alta ? (dietro ? { nuca: 1, tempia: 1 } : { naso: 1, mandibola: 1 }) : dietro ? { schiena: 1, fianco: 1 } : { plesso: 2, petto: 1, fianco: 1 }), ...L } } if (Object.keys(L).length > 1) delete L[this.miraPrima]; if (C.lato > 0 && Object.keys(L).length > 1) delete L.fegato; let r = Math.random() * Object.values(L).reduce((a, b) => a + b, 0), p; for (p in L) if ((r -= L[p]) <= 0) break
    this.miraPrima = C.punto = p; C.dove = C.basso ? 'pancia' : ZONA[p]
  }
  /** Il punto cercato, nel mondo: sulla pelle se c'è un corpo in piedi, se no il mezzo di quella parte. */
  cercato(v, o) { return this.C.punto ? v.pelle(this.C.punto, this.C.lato, o) : v.punto(this.C.dove, o) }
  /** La strada delle nocche in questo momento, dal sistema del corpo al mondo, e il primo pezzo di lui che incontrano. */
  toccato(v) {
    const C = this.C, T = this.bersaglio(), d = this.P.d, c = Math.cos(d.rotta), s = Math.sin(d.rotta), l = Math.hypot(T[0], T[2]) || 1, fx = T[0] / l, fz = T[2] / l, q = C.mano === 1 ? 1 : -1, g = C.che === 'gancio', vx = g ? fz * q + fx * 0.35 : fx, vz = g ? -fx * q + fz * 0.35 : fz, n = Math.hypot(vx, vz), su = C.che === 'corpo' ? 0.25 : 0, m = (k, o) => { const x = T[0] + vx / n * k, z = T[2] + vz / n * k; o.x = d.x + x * c - z * s; o.y = T[1] + su * k + this.P.ora.quota; o.z = d.z + x * s + z * c; return o }
    return v.toccato(m(-0.34, DA), m(0.09, FINO), C.che === 'calcio' || C.mano === 2 ? 0.06 : 0.035)
  }
  raccogli() { this.palla ??= new PallaInMano(); this.scavo ??= new Raccolta(this.P); this.scavo.via(); this.neve = 0; this.ho = true; this.palla.g.visible = false; this.nata = false; this.suolo = undefined }
  lancio() { this.tira = 0; this.partita = false; this.ferma = 0.9; const m = this.mirato(); this.verso = m; this.forza = m ? liscio(5, 18, m.l) : 1; this.P.mira = m ? Math.atan2(m.x - this.P.d.x, this.P.d.z - m.z) : this.P.yaw
    const P = this.P, d = P.d, a = P.mira; if (!P.volo && d.v < 1.6) { this.meta = { x: d.x + Math.sin(a) * LANCIO.lungo * 0.72 * (0.5 + 0.5 * this.forza), z: d.z - Math.cos(a) * LANCIO.lungo * 0.72 * (0.5 + 0.5 * this.forza) }; this.affondo = { avanti: 0, t: 0, T: LANCIO.passo, lungo: LANCIO.lungo * (0.5 + 0.5 * this.forza), fine: { ...this.meta, rotta: a }, ritmo: 1 }; this.slancio = true } else this.slancio = false } // da fermi si fa il passo; di corsa si tira al volo

  /** Con chi si sta già litigando: se è a un braccio ci si gira da soli, dovunque sia andato. */
  stesso() { const v = this.lotta.chi, d = this.P.d; if (!v || v.morto || v.R.morto || ['scappa', 'scusa'].includes(v.R.fase)) return null; const q = v.punto('pancia', {}); return Math.hypot(q.x - d.x, q.z - d.z) < 1.9 ? this.vicino(2.3, 0.5, Math.atan2(q.x - d.x, d.z - q.z)) : null }
  /** Chi c'è davanti entro r metri e `largo` radianti. */
  vicino(r, largo, da) {
    const d = this.P.d, S = this.S, a0 = da ?? (this.P.scena?.libera && d.v < 1 ? this.P.yaw : d.rotta); let m = null, voto = 9
    const prova = (tipo, o, x, z, y, alto) => { const l = Math.hypot(x - d.x, z - d.z), a = Math.abs(giro(Math.atan2(x - d.x, d.z - z) - a0)); if (l > r || (a > largo && l > 0.5)) return; const v = l + a * 0.8; if (v < voto) { voto = v; m = { tipo, o, x, z, y, alto, l } } }
    for (const q of this.az?.armi.bersagli(S, this.az.carabinieri?.lista) ?? []) prova(q.vietato ? 'vietato' : q.tipo, q.o, q.x, q.z, q.y, q.alto); for (const v of this.lotta.vivi) if (!v.morto && v.basso()) { const q = v.punto('pancia', {}); if (!m || Math.hypot(q.x - d.x, q.z - d.z) < 1.6) { const era = voto; voto = Math.min(9, voto); prova(v.p ? 'festa' : v.u ? 'carabiniere' : 'gente', v.p?.rif ?? v.u ?? v.n, q.x, q.z, d.y, 0.6); if (era < 9 && voto > era - 0.25) voto = era } } this.L.length = 0; for (const q of this.P.M.persone?.vicine?.(d.x, d.z, r, this.L) ?? []) if (q.stato !== 'giu') prova(protetto(q) ? 'vietato' : 'festa', q, q.x, q.z, q.y, q.alto); const k = this.krampus(d.x, d.z, r); if (k && !this.piccoli(k.x, k.z)) prova('krampus', k.id, k.x, k.z, k.y, k.alto); return m
  }
  /** Il Krampus in piedi più vicino a un punto, se il villaggio c'è: { id, x, y, z, alto, giro }. */
  krampus(x, z, r) { return this.P.M?.krampusVicino?.(x, z, r) ?? null }
  /** Un bambino, un allievo o un maestro vicino a quel punto: lì non si mena. */
  piccoli(x, z, r = 1.5) { for (const q of this.az?.armi.bersagli(this.S, this.az.carabinieri?.lista) ?? []) if (q.vietato && Math.hypot(q.x - x, q.z - z) < r) return true; for (const q of this.P.M.persone?.vicine?.(x, z, r, []) ?? []) if (protetto(q)) return true; return false }
  /** Il pugno su un Krampus: glielo dice il filo del mondo vivo, e lui risponde in e.esito. Se nel mondo non ce n'è, nessuno ascolta. */
  alKrampus(m) {
    const P = this.P, d = P.d, C = this.C, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), l = m ? Math.max(0.4, m.l - 0.2) : 0.9, x = m ? m.x - fx * 0.2 : d.x + fx * l, z = m ? m.z - fz * 0.2 : d.z + fz * l; if (this.piccoli(x, z)) return false
    const y = m ? m.y + this.alKrampusAlto(m) : P.ora.quota + (C.dove === 'testa' ? 1.55 : C.dove === 'petto' ? 1.3 : 1.05), corsa = this.corsa, s = C.mano === 1 ? 1 : -1, g = C.che === 'gancio', vx = g ? fx * 0.42 - s * Math.cos(d.rotta) * 0.9 : fx, vz = g ? fz * 0.42 - s * Math.sin(d.rotta) * 0.9 : fz, n = Math.hypot(vx, vz), ux = vx / n, uz = vz / n, fermo = C.M.tieni * (corsa ? 1.4 : 1)
    const q = this.krampus(x, z, 0.8), dietro = Number.isFinite(q?.giro) && ux * Math.sin(q.giro) + uz * Math.cos(q.giro) > 0.35, lato = dietro ? -s : s // giro: dove guarda lui; alla testa il punto preciso lo sceglie la reazione
    const botta = { che: C.che, dove: C.basso ? 'ginocchio' : C.dove === 'testa' ? 'testa' : dietro ? 'schiena' : C.che === 'corpo' ? (lato < 0 ? 'fegato' : 'plesso') : C.dove, lato, x: ux, z: uz, da: { x: x - ux * 0.34, y, z: z - uz * 0.34 }, a: { x: x + ux * 0.3, y, z: z + uz * 0.3 }, mano: C.mano, corsa, forza: 1, fermo }, e = { x, z, r: m ? 0.6 : 0.75, danno: 13, arma: 'mani', botta }; if (m) e.id = m.o; vivo.manda('krampus:colpisci', e); if (!e.esito) return false; this.difesa.calda = 6
    const para = e.esito === 'para', T = this.lotta, k = C.che === 'jab' ? 0.55 : corsa ? 1 : 0.85; this.fermo = fermo; this.ultimo = { giu: false, chi: m?.o ?? 'krampus', krampus: e.esito, punto: botta.dove }; if (para) T.suoni('muro', k); else { T.suoni(botta.dove, k); T.suoni('stoffa', 0.6) }
    T.trema(C.che === 'jab' ? 0.35 : 0.7, C.che === 'jab' ? 60 : 110); T.scossa({ che: C.che, x: fx, z: fz, latoCam: g ? -s : 0 }); P.vx *= 0.15; P.vz *= 0.15; const sp = P.scena?.fxAp?.sp; if (sp) for (let i = 0; i < 7; i++) sp.lancia(x, y + tra(-0.06, 0.06), z, ux * tra(0.3, 1.8) + tra(-0.5, 0.5), tra(0.1, 1.2), uz * tra(0.3, 1.8) + tra(-0.5, 0.5), i % 4 ? 0.008 : 0.04, i % 4 ? GRANELLO : NUVOLA, y - 1.6); return true
  }
  alKrampusAlto(m) { return this.C.basso ? 0.5 : this.C.dove === 'testa' ? Math.min(1.65, m.alto * 0.88) : this.C.dove === 'petto' ? Math.min(1.35, m.alto * 0.74) : Math.min(1.1, m.alto * 0.6) }
  /** Il bersaglio della palla: il più vicino a dove guardi. */
  mirato() {
    const d = this.P.d, a0 = this.P.yaw; let m = null, voto = 0.17; const prova = (o, x, y, z) => { const l = Math.hypot(x - d.x, z - d.z), a = Math.abs(giro(Math.atan2(x - d.x, d.z - z) - a0)); if (l < 30 && l > 1 && a < voto) { voto = a; m = { o, x, y, z, l, y0: o?.y } } }
    for (const q of this.az?.armi.bersagli(this.S, this.az.carabinieri?.lista) ?? []) if (!q.vietato) prova(q.o, q.x, q.y + q.alto * 0.72, q.z); this.L.length = 0; for (const q of this.P.M.persone?.vicine?.(d.x, d.z, 30, this.L) ?? []) if (!protetto(q)) prova(q, q.x, q.y + (q.alto ?? 1.7) * 0.72, q.z); const k = this.krampus(d.x, d.z, 30); if (k && !this.piccoli(k.x, k.z)) prova(k.id, k.x, k.y + k.alto * 0.72, k.z); return m
  }

  /** Il corpo per terra ti ferma prima del punto esatto: appena è a tiro, basta così. */
  accosta(dt) { const A = this.arrivo, P = this.P; if (!A) return; if (P.porta !== A.porta || P.d.caduta) { this.arrivo = null; return } const q = A.v.punto('pancia', {}), a = Math.atan2(q.x - P.d.x, P.d.z - q.z); P.porta.rotta = a; if ((A.t += dt) > 1.3 || (Math.hypot(q.x - P.d.x, q.z - P.d.z) < 1.3 && Math.abs(giro(a - P.d.rotta)) < 0.5)) { P.porta = this.arrivo = null; this.colpo(false, a) } }
  passo(S, dt, az) {
    this.S = S; this.az = az; this.t += dt; const P = this.P, d = P.d; this.lotta.passo(S, dt); this.difesa.passo(dt); if (!P.attivo) { if (this.ho || this.occupate) this.azzera(); return }
    if (d.caduta) { this.azzera(); return } if (this.lotta.tu.attivo && !this.lotta.tu.finito) { this.u = 9; this.affondo = null; this.coda = 0; this.chi = null; if (this.ho) this.via() } if (P.frena > 0) { P.frena -= dt; P.vx *= 0.8; P.vz *= 0.8 } if (this.ho && !this.libere) this.via()
    this.accosta(dt); const M = this.C.M, era = this.u; if (this.fermo > 0) { this.fermo -= dt; this.u += dt * 0.05 } else this.u += dt * (this.u < M.arriva ? this.ritmo ?? 1 : 1); { const fretta = this.neve < DURA && this.S.R?.extra?.giochi?.cubi?.corpo?.sottoTiro ? 1.35 : 1; this.neve += dt * fretta; this.svelto = fretta } this.tira += dt; if (this.coda > 0) { this.coda -= dt; if (this.u > this.libera) { this.coda = 0; if (!this.raggiungi()) this.colpo() } }
    { const v = this.lotta.chi, q = v && !v.morto && v.R.fase === 'cede' && !(this.u < this.C.M.fine) && P.quiete > 0.05 ? v.punto('pancia', this.qui ??= {}) : null; if (q) { const dx = d.x - q.x, dz = d.z - q.z, l = Math.hypot(dx, dz) || 1, k = limita((1.15 - l) * 3.2, 0, 1.3); if (k > 0.05) { P.legato = Math.max(P.legato ?? 0, 0.05); P.vx += (dx / l * k - P.vx) * Math.min(1, dt * 9); P.vz += (dz / l * k - P.vz) * Math.min(1, dt * 9) } } } // gli si fa spazio: nessuno resta coi piedi sopra chi cade
    if (this.u < this.C.M.fine) this.spingiti(dt)
    if (!this.maniSuCorpo() && era < M.arriva && this.u >= M.arriva && !this.dato && this.C.M === M) { this.dato = true; if (!this.finto) this.arriva() }
    if (this.neve < RACCOLTA.su) { P.legato = Math.max(P.legato ?? 0, 0.05); if (!this.nata && this.neve > RACCOLTA.esce - 0.08) { this.nata = true; this.palla.nasci(true, V(0, -0.2, 0)); this.palla.dura = RACCOLTA.fine - RACCOLTA.esce } }
    if (this.slancio && this.tira < LANCIO.parte + 0.2) { P.legato = Math.max(P.legato ?? 0, 0.05); const x = this.meta.x - d.x, z = this.meta.z - d.z, l = Math.hypot(x, z), k = Math.min(3.4, l / Math.max(dt, (LANCIO.parte - this.tira) * 0.8)) / (l || 1); if (this.tira < LANCIO.parte) { P.vx = x * k; P.vz = z * k } else { P.vx *= 0.6; P.vz *= 0.6 } }
    if (this.tira >= LANCIO.parte && !this.partita && this.ho && this.tira < 1) { this.partita = true; this.parte() }
    const mira = !!az?.armi.miraOra || !!az?.granate.premuto; if (mira) { if (az.armi.svelta) az.armi.dx = az.granate.dx = limita(giro(P.yaw - d.rotta) / 0.98, -1, 1); else P.yaw += (az.armi.dx ?? 0) * 1.5 * dt; P.mira = P.yaw } else if (!this.occupate) { this.ferma = Math.max(0, (this.ferma ?? 0) - dt); if (!this.ferma || d.v > 1.2) P.mira = null }
    P.spalla = (P.spalla ?? 0) + ((this.chi && this.u < 1.6 ? 1 : 0) - (P.spalla ?? 0)) * (1 - Math.exp(-dt * 7)); P.guardia += ((this.u < this.C.M.fine || (this.ferma > 0 && this.dato) || this.lotta.turno || this.difesa.su || this.difesa.via ? 1 : 0) - P.guardia) * (1 - Math.exp(-dt * (this.u < this.C.M.fine ? 26 : 7))); this.palla?.passo(dt * (this.svelto ?? 1))
  }

  /** Il corpo va col colpo: ci si ferma alla distanza giusta, non un passo oltre. */
  spingiti(dt) {
    const P = this.P, d = P.d, M = this.C.M, m = this.chi, v = m?.v; P.legato = Math.max(P.legato ?? 0, 0.05); if (this.finto) return; const resta = (M.arriva - this.u) / (this.ritmo ?? 1); if (resta <= 0) { P.vx *= 0.6; P.vz *= 0.6; return }
    if (v && !v.morto) { const q = v.punto(this.C.dove, this.qui ??= {}); m.x = q.x; m.z = q.z } else if (m?.tipo === 'krampus') { const k = this.krampus(m.x, m.z, 0.8); if (k?.id === m.o) { m.x = k.x; m.y = k.y; m.z = k.z } } if (m) { const dx = m.x - d.x, dz = m.z - d.z, l = Math.hypot(dx, dz) || 1, g = M.gap * (this.C.piccolo ?? 1); P.mira = Math.atan2(dx, -dz); const lungo = limita(l - g, -0.16, 1.5); this.meta.x = d.x + dx / l * lungo; this.meta.z = d.z + dz / l * lungo; const A = this.affondo; if (A) { A.fine.x = this.meta.x; A.fine.z = this.meta.z; A.fine.rotta = P.mira } }
    const x = this.meta.x - d.x, z = this.meta.z - d.z, l = Math.hypot(x, z), k = Math.min(6.5, l / Math.max(dt, resta * 0.8)) * 1.1 / (l || 1); P.vx = x * k; P.vz = z * k
  }

  maniSuCorpo() {
    return this.chi?.v && this.C.che !== 'calcio'
  }

  // Solo dopo la posa conosciamo il limite reale del braccio. Un gomito
  // disteso o una schivata possono lasciare il guanto corto rispetto alla mira.
  verificaGuanto(tu) {
    const C = this.C, M = C.M, v = this.chi.v, P = this.P
    if (this.u > M.resta || v.morto || P.d.caduta || !P.attivo || !this.libere ||
        protetto(this.chi.o) || this.chi.o.classe) {
      this.dato = true
      return
    }
    // Nella spinta ciascun palmo ha una traiettoria propria. Basta il
    // primo contatto libero, senza tracciare un segmento fra le due mani.
    const da = C.guanti ??= []
    const due = C.mano === 2
    for (let i = due ? 0 : C.mano; i <= (due ? 1 : C.mano); i++) {
      const ora = (this.guantoOra ??= V()).copy(tu.punti.manine[i]).applyMatrix4(tu.gruppo.matrixWorld)
      const prima = da[i] ??= ora.clone()
      const k = this.u >= M.arriva * .75 && v.toccato(prima, ora, .055)
      prima.copy(ora)
      if (!k) continue
      const petto = (this.origineColpo ??= V()).set(P.d.x, P.ora.quota + 1.3, P.d.z)
      const punto = (this.contatto ??= V()).set(k.x, k.y, k.z)
      if (this.lotta.vistaLibera(petto, punto) >= petto.distanceTo(punto)) {
        this.dato = true
        this.arriva(k)
        return
      }
    }
  }

  arriva(contatto) {
    const P = this.P, d = P.d, C = this.C, era = this.chi, m = era?.v && !era.v.morto ? era : this.vicino(1.45, 1), a = d.rotta, fx = Math.sin(a), fz = -Math.cos(a), az = this.az; if (!m || m.tipo === 'krampus') { this.alKrampus(m); return } if (m.tipo === 'vietato') { d.scossa = 0; return } if (m.v && Math.hypot(m.x - d.x, m.z - d.z) > 1.55) return
    const sp = P.scena?.fxAp.sp, corsa = this.corsa; if (m.v) { // ha un corpo: il colpo lo sente lì
      const k = this.maniSuCorpo() ? contatto : this.toccato(m.v)
      if (!k && this.maniSuCorpo()) return
      const v = m.v, s = C.mano === 1 ? 1 : -1, g = C.che === 'gancio', x = g ? fx * 0.42 - s * Math.cos(a) * 0.9 : fx, z = g ? fz * 0.42 - s * Math.sin(a) * 0.9 : fz, l = Math.hypot(x, z), w = v.verso(x / l, z / l), c = v.c, lato = -Math.sign(w[0] * Math.cos(c.giro) - w[1] * Math.sin(c.giro)) || 1, punto = k?.punto ?? C.punto ?? C.dove, zona = ZONA[punto] ?? C.dove, arti = zona === 'braccio' || zona === 'gamba', q = k ?? this.cercato(v, {}), T = this.lotta, ferma = C.M.tieni * (corsa ? 1.4 : 1); this.fermo = ferma; const giu = v.R.prende({ che: C.che, dove: punto, parte: k?.lato || (C.punto ? C.lato : 0), x: w[0], z: w[1], lato, corsa, forza: 1, fermo: ferma }); this.ultimo = { giu, chi: m.o, v, tocco: k, mira: C.punto ?? C.dove, punto }; const fine = T.pesta(v, C, w, { x: x / l, z: z / l }, zona); if (C.mano !== 2 && C.che !== 'calcio' && zona === 'testa' && (v.botte?.viso ?? 0) > 1.4) polsino(az, P.scena?.tu, C.mano, this.sporche ??= new Set())
      T.suoni(punto, (C.che === 'jab' ? 0.55 : corsa ? 1 : 0.85) * (arti ? 0.75 : 1), v); T.suoni('stoffa', 0.6, v); if (C.che !== 'jab') T.suoni('verso', giu ? 1 : 0.65, v); T.trema(C.che === 'jab' ? 0.35 : giu ? 0.95 : 0.7, C.che === 'jab' ? 60 : giu ? 170 : 110); T.scossa({ che: C.che, x: fx, z: fz, latoCam: g ? -s : 0 }); P.vx *= 0.15; P.vz *= 0.15
      if (sp) for (let i = 0; i < 7; i++) sp.lancia(q.x - fx * 0.03, q.y + tra(-0.06, 0.06), q.z - fz * 0.03, x * tra(0.3, 1.8) + tra(-0.5, 0.5), tra(0.1, 1.2), z * tra(0.3, 1.8) + tra(-0.5, 0.5), i % 4 ? 0.008 : 0.04, i % 4 ? GRANELLO : NUVOLA, q.y - 1.6)
      const serio = fine ? 3 : m.tipo === 'carabiniere' || v.basso() ? 2 : 1; if (fine) m.sentito = false; vivo.manda('reato', { tipo: fine ? 'ferito' : 'rissa', x: m.x, z: m.z, gravita: serio, chi: m.tipo }); if (!m.sentito) { m.sentito = true; vivo.manda('paura', { x: m.x, z: m.z, r: fine ? 24 : 5, perche: 'rissa' }) } vivo.manda('colpito', { chi: m.tipo === 'festa' ? 'gente' : m.tipo, rif: m.o, x: q.x, y: q.y, z: q.z, vx: x * 2, vy: 0.2, vz: z * 2, come: 'pugno', forza: 0.5, giu }); return
    }
    const y = m.y + Math.min(1.45, m.alto * 0.82), x = m.x - fx * 0.16, z = m.z - fz * 0.16, prima = this.presi.get(m.o), giu = corsa || (prima && this.t - prima < 6) || m.tipo === 'carabiniere'; this.presi.set(m.o, this.t); this.fermo = 0.05
    d.scossa = Math.min(1, (d.scossa ?? 0) + 0.2); P.vx *= 0.2; P.vz *= 0.2; this.lotta.suoni('petto', giu ? 1 : 0.75); this.lotta.trema(giu ? 0.8 : 0.5, giu ? 110 : 70)
    if (sp) for (let i = 0; i < 12; i++) sp.lancia(x, y + tra(-0.1, 0.1), z, fx * tra(0.4, 2.2) + tra(-0.7, 0.7), tra(0.2, 1.6), fz * tra(0.4, 2.2) + tra(-0.7, 0.7), i % 4 ? 0.012 : 0.07, i % 4 ? GRANELLO : NUVOLA, y - 1.6)
    const e = { x, y, z, vx: fx * (giu ? 2.6 : 1.1), vy: giu ? 0.9 : 0.2, vz: fz * (giu ? 2.6 : 1.1), come: 'scontro', forza: giu ? 0.8 : 0.35, k: 0, parte: 'testa' }
    if (giu || m.tipo === 'pupazzo' || m.tipo === 'cubo') { az.travolto(this.S, m.tipo === 'cubo' ? 'pupazzo' : m.tipo, m.o, e); if (m.tipo === 'gente') P.M.urti?.perde?.(m.o, e, 2.6); this.ultimo = { giu: true, chi: m.o }; return }
    this.ultimo = { giu: false, chi: m.o }; if (m.tipo === 'gente') this.barcolla(m.o, fx, fz); else { P.M.persone?.spavento?.(m.x, m.z, 1.2, 'scontro'); vivo.manda('paura', { x: m.x, z: m.z, r: 5, perche: 'rissa' }) } vivo.manda('reato', { tipo: 'rissa', x: m.x, z: m.z, gravita: 1, chi: m.tipo })
  }
  /** Il primo pugno: fa un passo indietro, si piega e si copre. */
  barcolla(n, fx, fz) { const p = this.az.panico; if (n.servizio) return; p.comincia(n, 'accuccia', { scontro: true, dura: 1.6, pianta: true, alto: 1.4, spinto: [fx * 2.4, fz * 2.4], da: this.t }) }
  spinge(n, dt) { const a = n.azione, s = a?.spinto; if (!s) return; const k = Math.exp(-dt * 6); if (Math.hypot(...s) < 0.06) { a.spinto = null; return } const x = n.x + s[0] * dt, z = n.z + s[1] * dt; if (!this.P.M.urto(x, z)) this.S.gente.posa(n, x, z, n.yaw, n.tavola ? 0.065 : 0.035); s[0] *= k; s[1] *= k; n.corpo.rotation.x = -0.24 * Math.min(1, Math.hypot(...s) / 2) }

  /** Dov'è adesso chi si era mirato, e dove sarà quando la palla gli arriva: da quando si è caricato il braccio ha avuto mezzo secondo per spostarsi. */
  segui(m) {
    const o = m?.o; if (!o || !Number.isFinite(o.x) || !Number.isFinite(o.z)) return m; const d = this.P.d, x0 = o.x, z0 = o.z, y = m.y + (Number.isFinite(o.y) && Number.isFinite(m.y0) ? o.y - m.y0 : 0), C = this.S?.R?.extra?.giochi?.cubi, [vx, vz] = C && o.q && o.vivo ? C.corsa(o) : [0, 0], v = 11.5 + 7.5 * (this.forza ?? 1)
    let t = 0, x = x0, z = z0; for (let k = 0; k < 4; k++) { t = Math.hypot(x - d.x, z - d.z) / v; x = x0 + vx * t; z = z0 + vz * t } const M = this.P.M, salita = (vx || vz) && M?.altezza ? M.altezza(x, z) - M.altezza(x0, z0) : 0; return { ...m, x, z, y: y + salita }
  }
  /** La palla parte dalla mano: arco giusto per chi hai davanti, o dritta dove guardi. */
  parte() {
    const P = this.P, d = P.d, m = this.segui(this.verso), o = this.dove?.clone() ?? V(d.x, P.y + 1.8, d.z), a = m ? Math.atan2(m.x - o.x, o.z - m.z) : P.yaw, forte = m ? 11.5 + 7.5 * this.forza : 17; let su = 3.2 + 9 * limita(P.alza, -0.4, 0.5), v = forte
    if (m) { const l = Math.hypot(m.x - o.x, m.z - o.z), T = Math.max(0.05, l / v); su = (m.y - o.y) / T + 4.905 * T } this.via(); this.az.crea(); this.az.granate.palla({ x: o.x, y: o.y, z: o.z, vx: Math.sin(a) * v, vy: su, vz: -Math.cos(a) * v }); this.tirate = (this.tirate ?? 0) + 1; P.suoni?.('fendente'); this.lotta.trema(0.28, 60); vivo.manda('lancio', { x: d.x, z: d.z, che: 'palla' })
  }

  // ───────── Sul corpo
  sopra(F, p, dt) {
    const P = this.P; this.velocita = P.d.v; if (this.neve < DURA) { this.st = this.nata ? this.palla.stretta : 0; const { giu } = raccoglie(F, this.neve, this.st, { suolo: this.suolo ??= this.scavo.suolo(), fondo: this.scavo.fondo, lato: this.scavo.lato }); p.mani = giu > 0.5 ? ['neve', 'neve'] : ['sciolta', 'pallaNeve'] } else if (this.ho || this.tira < LANCIO.fine) { lancia(F, this.tira < LANCIO.fine ? this.tira : -1, this.forza); p.mani = ['sciolta', this.ho ? 'pallaNeve' : this.tira < 0.42 ? 'tesa' : 'sciolta'] }
    if (P.guardia > 0.02 && !this.ho) p.mani = this.u < this.C.M.fine && this.C.mano === 2 ? ['tesa', 'tesa'] : ['pugno', 'pugno']
    this.difesa.sopra(F)
    if (P.guardia > 0.3 && p.mani[0] === 'pugno') p.pugno = [0, 1].map((i) => this.nocche(i))
    if (this.u < this.C.M.fine) {
      const T = this.bersaglio(), C = this.C
      // A vuoto non c'è lo spessore di un bersaglio da sottrarre alla corsa del polso.
      const vuoto = !this.chi && C.mano !== 2 && C.che !== 'calcio'
      tira(F, C, this.u, T, vuoto ? 0 : this.chi?.v ? (C.punto ? 0 : 0.12) : 0.2)
      if (this.raccordo && C.mano !== 2 && C.che !== 'calcio') {
        const peso = 1 - liscio(0, C.M.arriva * 0.4, this.u)
        if (peso > 0) [F.m[0], F.m[1], F.g[0], F.g[1], F.fr, F.su, F.te].forEach((v, i) => misto(v, this.raccordo[i], peso))
        else this.raccordo = null
      }
    }
    this.lotta.tu.quota = P.ora.quota; this.lotta.tu.disegna(F)
  }
  /** Come gira il pugno della mano i: in guardia e nel gancio il pollice sta in su, nel diretto ruota mentre va e arriva col palmo in giù. */
  nocche(i) {
    const C = this.C, M = C.M, s = i ? 1 : -1, ora = this.u < M.fine && C.mano === i, via = ora ? liscio(M.arriva * 0.45, M.arriva * 0.95, this.u) * (1 - liscio(M.resta, M.fine, this.u)) : 0, giu = C.che === 'corpo' ? -0.5 : C.che === 'gancio' ? 0.15 : 1, k = 0.25 + (giu - 0.25) * via
    return [s * k * 1.2, -Math.max(0.08, 1 - Math.abs(k)), 0.12]
  }
  /** Il punto da toccare, nel sistema del corpo; dopo il contatto la mano accompagna un palmo e non entra mai. */
  bersaglio() {
    const m = this.chi; if (!m || m.tipo === 'vietato') return null; const P = this.P, d = P.d, M = this.C.M, w = m.v && !m.v.morto ? this.cercato(m.v, this.w ??= {}) : m.tipo === 'krampus' ? { x: m.x - Math.sin(d.rotta) * 0.12, y: m.y + this.alKrampusAlto(m), z: m.z + Math.cos(d.rotta) * 0.12 } : { x: m.x, y: m.y + (this.C.basso ? 0.5 : Math.min(this.C.quota === 'corpo' ? 1.15 : 1.45, m.alto * 0.8)), z: m.z }, dx = w.x - d.x, dz = w.z - d.z, c = Math.cos(d.rotta), s = Math.sin(d.rotta), T = [dx * c + dz * s + (this.C.storto ?? 0), w.y - P.ora.quota + (this.C.alto ?? 0), -(dx * s - dz * c)]
    if (this.u < M.arriva) { this.preso = null; return T } const q = this.preso ??= [...T], l = Math.hypot(q[0], q[2]) || 1, qui = (T[0] * q[0] + T[2] * q[2]) / l, fino = Math.min(qui, l + 0.1 * liscio(M.arriva, M.resta, this.u)), k = fino / l; return [q[0] * k, q[1] + (T[1] - q[1]) * 0.3, q[2] * k]
  }
  dopo(tu) {
    if (!this.dato && !this.finto && this.maniSuCorpo()) this.verificaGuanto(tu)
    if (this.neve < DURA && this.ho && this.scavo) { const T = (f, ms) => this.lotta.trema(f, ms), m = tu.punti.manine; this.scavo.scava(this.neve, [0, 1].map((i) => tu.gruppo.localToWorld(m[i].clone())), T); if (this.neve > RACCOLTA.su - 0.1) this.scavo.pigia(this.st ?? 0, this.dove, T) } else this.suolo = undefined
    if (!this.palla || !this.ho) return; const g = this.palla.g; g.visible = this.nata; if (g.parent !== tu.gruppo) tu.gruppo.add(g); if (this.neve < DURA - 0.1) { const m = tu.punti.manine; g.position.copy(m[0]).add(m[1]).multiplyScalar(0.5) } else { tu.dita.dove(1, 'pallaNeve', POSTO); g.position.setFromMatrixPosition(POSTO) } this.dove = tu.gruppo.localToWorld(g.position.clone())
  }
}
