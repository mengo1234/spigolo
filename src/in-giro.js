// In giro a piedi, tutto insieme: quando si scende dagli sci, dove restano, come si ritrovano, chi glieli può rubare e chi ti corre dietro.
// Il resto del gioco vede solo `mondo.pedone` (a-piedi.js) e queste poche righe di aggancio in main.js.
import { diFretta, VICINI } from './fretta.js'
import * as THREE from 'three'
import { ScorteMonte } from './scorte-monte.js'
import { limita } from './corpo.js'
import { protetto } from './armi.js'
import { cadi } from './caduta.js'
import { carattere } from './carattere.js'
import { dice } from './gente-pista.js'
import { sceltaGente } from './attrezzi-gente.js'
import { P as POSE } from './figure-azione.js'
import { vestito } from './folla.js'
import { Gesti } from './gesti.js'
import { Pedone } from './a-piedi.js'
import { ascoltaAPiedi } from './ascolta-a-piedi.js'
import { Pugni } from './pugni.js'
import { SciLasciati, disteso } from './sci-lasciati.js'
import { calpesta } from './sci-fisica.js'
import { misto } from './posa-piedi.js'
import { Raccolta } from './carne-raccolta.js'
import { Sgancio } from './sgancio.js'
import { fotografa, INDIETRO } from './attacco.js'
import { dentro } from './sopravvivi.js'
import { Refurtiva } from './refurtiva.js'
import { vivo } from './vivo.js'

const VA = new THREE.Vector3(), VB = new THREE.Vector3(), VC = new THREE.Vector3(), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), uno = (l) => l[Math.random() * l.length | 0], tra = (a, b) => a + (b - a) * Math.random(), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const GRIDA = { sci: ['Ehi! I miei sci!', 'Al ladro!', 'Ridammi gli sci!', 'Fermo! Sono miei!'], tavola: ['Ehi! La mia tavola!', 'Al ladro!', 'Ridammi la tavola!', 'Fermo! È mia!'] }, ROBA = ['Al ladro!', 'Ehi! È mio!', 'Ridammelo!'], PRESO = ['Dammi qua!', 'Questi sono miei!', 'Vergognati!'], ARRESO = ['Ti trovo, sai!', 'Io ti denuncio!', 'Che gente…']
export const SCENDI = 7.5 // m/s: più forte di così non ci si stacca

export class InGiro {
  constructor({ mondo, giro: G, scena, comandi, extra, veste, segno, avviso, voce }) {
    Object.assign(this, { M: mondo, G, scena, comandi, X: extra, veste, segno, avviso, voce, gesti: new Gesti(), chino: 0, fase: null, t: 0, derubati: new Map() })
    this.P = new Pedone(mondo, G); this.pugni = new Pugni(this.P, this.comandi); mondo.lotta = this.pugni.lotta; this.lasciati = new SciLasciati(mondo.scena, mondo); this.lasciati.semina(extra.pista?.posti?.rastrelliera); this.lasciati.tonfo = (x, z, k) => { this.sbuffo(x, z, 4 + 10 * k); if (this.vicinoA(x, z)) this.suona('legno', k) }; this.lasciati.striscia = (p) => { if (Math.random() < 0.35) this.sbuffo(p.x, p.z, 1) }
    this.P.rialzo = (x, z) => { let h = 0; for (const p of this.presso) if (!p.dritto && !p.mano && p.alto <= 0 && p.sopra(x, z, 0.02)) h = Math.max(h, p.T.dorso); return h }; this.presso = []; this.eraP = [{}, {}]
    const mani = this.P.sopra, dopo = this.P.dopo; this.P.sopra = (F, p, dt) => { mani(F, p, dt); this.sopra(F, p, dt) }; this.P.dopo = (tu, dt) => { dopo(tu, dt); this.inSpalla(tu); this.carne.dopo(tu) }
    this.P.svelto = () => this.svelto(); this.P.suoni = (che, k, d) => this.suona(che, k, d); this.P.tornano = () => this.richiama(); this.P.semplice = () => !!(extra.azione?.carabinieri.arresto || extra.vivi?.mio && this.P.d.scena || dentro()?.zaino.ora)
    this.P.offri((x, z) => this.attrezzi(x, z)); this.roba = new Refurtiva(this); this.scorte = new ScorteMonte(this); this.carne = new Raccolta(this); vivo.su('comando', (c) => { if (this.mano && c.giu && c.che === 'spara' && !this.fase && this.P.attivo) this.posa(4); else if (!this.P.modo) this.pugni.comando(c); else this.P.modo.tasto?.(c) }); const era = extra.gente?.azione; if (era) extra.gente.azione = (n, dt, d, l) => (n.azione && (this.derubati.has(n) && this.siAlza(n), n.azione?.furto) && this.insegue(n, n.azione, dt, d, l) ? undefined : (era(n, dt, d, l), n.azione && this.pugni.spinge(n, dt)))
    this.E = Object.assign(document.createElement('div'), { id: 'attacca', className: 'blocco' }); this.E.innerHTML = '<span class="s"></span><svg class="ico" aria-hidden="true"><use href="#i-scarpone"/></svg><span class="z"><span class="s"></span><svg class="ico" aria-hidden="true"><use href="#i-zaino"/></svg></span><i></i>'; this.E.hidden = true; document.getElementById('sci')?.append(this.E)
  }
  get attivo() { return this.P.attivo }
  /** Ricercato, inseguito o con gente vicino: togliersi e rimettersi le cose si fa di corsa. Con calma solo da soli. */
  svelto() {
    const d = this.S?.d; if (!d) return false; if (this.t < (this.guardaT ?? 0)) return this.eraSvelto; this.guardaT = this.t + 0.25; const C = this.X.azione?.carabinieri, g = (this.X.gente?.lista ?? []).filter((n) => n.vivo && n.g?.visible)
    return this.eraSvelto = diFretta(d, { stelle: C?.caccia?.stelle ?? 0, pericolo: [...this.derubati.keys()].some((n) => n.azione?.furto), gente: [...g, ...(this.M.persone?.vicine?.(d.x, d.z, VICINI, []) ?? [])] })
  }
  /** Si può? Solo nel mondo aperto, mai a scuola, in gara o nei primi passi. */
  puo(S) { return !!(S?.giro && !S.demo && !S.passi && !S.giro.salita && !S.giro.mezzo && !S.fermati && !this.X.gare.attiva && !this.X.gare.griglia && !this.X.giochi.percorsi.attiva && !this.X.azione?.carabinieri.arresto) }

  // ───────── Lasciare e riprendere
  scendi() {
    const S = this.S, d = S?.d, G = this.G; if (!this.puo(S) || this.P.attivo || G.stacco || d.caduta || d.aria || d.v > SCENDI) return false
    d.trick = null; d.uovo = 0; const K = (G.stacco = new Sgancio(1, d, () => this.lascia(K))); K.fretta = () => this.svelto(); return true
  }
  lascia(K) {
    const d = this.S.d, q = { x: d.x, z: d.z, rotta: d.rotta, tipo: K.tipo, lato: K.lato }; const W = fotografa(this.scena.tu); Object.assign(q, { id: this.addosso?.id ?? this.miei(q.tipo), mio: !this.addosso, furto: !!this.addosso, segnato: true, g: K.copia(this.scena), roba: this.addosso?.roba }); if (q.roba) q.roba.dove = 'fuori'; else if (this.roba.v) this.roba.v.mio = 'fuori'; this.lasciati.lascia(q)
    const a = Sgancio.accanto(q); d.x = a.x; d.z = a.z; this.P.scendi(a.rotta); this.P.eredita(W); this.P.yaw = q.rotta; this.P.scena = this.scena; if (this.scena.libera) this.scena.libera.azzera(); this.G.riposo = 2; vivo.manda('piedi', { giu: true, x: d.x, z: d.z }); return null
  }
  miei(tipo) { const t = this.scena.tu; return tipo === 'tavola' ? t.capoTavola : t.attrezzi.id }
  /** Va da quegli sci, li mette uno accanto all'altro e li rimette. */
  monta(q) {
    if (this.fase || this.P.porta) return; if (this.mano && this.mano.q !== q) this.posa(); this.pugni.azzera(); const C = this.C = q.paio.centro(); C.mezzo = q.paio.mezzo; const a = Sgancio.accanto({ ...q, ...C }); for (const p of q.paio.tutti) if (!p.mano) { p.vx = p.vz = p.w = 0 }
    this.P.porta = { ...a, fine: () => { if (!this.esiste(q)) return; if (q.paio.storti || this.mano) this.raddrizza(q, C); else this.rimette(q, C) } }
  }
  esiste(q) { return q === this.lasciati.miei || this.lasciati.altri.includes(q) }
  /** Chinati, si girano gli sci dalla parte giusta e si accostano. */
  raddrizza(q, C) {
    const L = q.paio.pezzi, d = this.P.d; if (this.mano) { const p = this.mano.p; p.mano = false; p.x = d.x + Math.sin(d.rotta) * 0.35; p.z = d.z - Math.cos(d.rotta) * 0.35; p.rotta = d.rotta; p.alto = 0.85; this.mano = null }
    // ognuno al posto dalla sua parte: niente sci che si incrociano a mezz'aria
    if (L.length > 1) { const s = (p) => (p.x - C.x) * Math.cos(C.rotta) + (p.z - C.z) * Math.sin(C.rotta); if (s(L[0]) > s(L[1])) L.reverse() } this.fase = { che: 'raddrizza', t: 0, q, C, da: L.map((p) => { p.sveglio = false; p.vx = p.vz = p.w = 0; return [p.x, p.z, p.rotta, p.alto, p.rolla] }) }
  }
  /** Uno sci solo: ci si china e lo si prende in spalla. */
  raccogli(q, p) { if (this.fase || this.P.porta) return; if (this.mano) this.posa(); this.pugni.azzera(); p.vx = p.vz = p.w = 0; const d = this.P.d, a = Math.atan2(p.x - d.x, d.z - p.z), l = Math.max(0, Math.hypot(p.x - d.x, p.z - d.z) - 0.42); this.P.porta = { x: d.x + Math.sin(a) * l, z: d.z - Math.cos(a) * l, rotta: a, fine: () => { if (this.esiste(q) && !p.mano) this.fase = { che: 'china', t: 0, q, p } } } }
  /** Giù dalla spalla: davanti ai piedi, o lanciato. */
  posa(forza = 0) { const m = this.mano; if (!m) return; this.mano = null; const d = this.P.d, p = m.p, s = Math.sin(d.rotta), c = -Math.cos(d.rotta); p.mano = false; p.rotta = d.rotta; p.x = d.x + s * 0.8 - c * 0.3; p.z = d.z + c * 0.8 + s * 0.3; p.alto = 1.1; p.vy = 0; p.vx = p.vz = 0; p.w = 0; p.colpo(this.P.vx + s * (0.4 + forza), this.P.vz + c * (0.4 + forza), p.x, p.z, 0.2 + forza * 0.45); p.w = forza ? tra(-2, 2) : 0; p.disegna(); this.lasciati.segna() }
  rimette(q, C) {
    const d = this.S.d; if (!this.esiste(q)) return; this.mano = null; if (q.furto) this.indossa(q); else this.proprio(q); this.lasciati.togli(q); const h = q.tipo === 'tavola' ? 0 : INDIETRO, aste = q.paio.aste.filter((a) => a.dritto && a.o.visible).map((a) => a.o); d.x = C.x - Math.sin(C.rotta) * h; d.z = C.z + Math.cos(C.rotta) * h; d.rotta = C.rotta; d.y = null; if (q.tipo === 'tavola') d.guardia = q.lato < 0 ? 'goofy' : 'regular'
    this.P.nudo = null; this.P.spoglia(this.scena.tu, false); d.piedi = null; this.G.stacco = new Sgancio(-1, d, () => { this.P.monta(); vivo.manda('piedi', { giu: false, x: d.x, z: d.z }); return null }, { mezzo: C.mezzo, aste }); this.G.stacco.fretta = () => this.svelto(); this.P.attivo = false
  }
  /** I tuoi: si torna a quelli dell'armadio. */
  proprio(q) { if (this.addosso?.roba?.dove === 'addosso') this.addosso.roba.dove = 'zaino'; this.addosso = null; if (this.roba.v) { this.roba.v.mio = 'addosso'; this.roba.salva() } this.S.d.attrezzo = q.tipo; this.veste(q.tipo); this.roba.sopra(this.scena.tu) }
  /** Quelli presi: cambiano disegno, forma e come vanno sulla neve. */
  indossa(q) { const d = this.S.d, t = this.scena.tu; const R = this.roba, r = q.roba ?? (R.v ? R.entra({ t: q.tipo, id: q.id }, 'addosso', q.di) : null); if (r) { r.dove = 'addosso'; R.v.mio = this.lasciati.miei ? 'fuori' : 'zaino'; R.salva() } this.addosso = { id: q.id, tipo: q.tipo, roba: r }; d.attrezzo = q.tipo; if (q.tipo === 'tavola') t.capoTavola = q.id; else t.attrezzi.veste({ sci: q.id }); d.carattere = carattere(q.id) }
  /** Portato altrove dalla cartina o dall'impianto: i tuoi sci arrivano con te. */
  richiama() { const q = this.lasciati.miei, u = this.lasciati.ultimo?.roba ? this.lasciati.ultimo : null; if (u) { this.lasciati.togli(u); if (q) u.roba.dove = 'zaino'; else this.S.d.attrezzo = u.tipo, this.indossa(u) } else if (!q && this.roba.v && this.roba.v.mio !== 'addosso' && !this.addosso) this.proprio({ tipo: dentro()?.io.attrezzo ?? 'sci' }); this.fase = this.mano = null; this.pugni.azzera(); this.G.stacco = null; if (q) { const t = q.tipo; this.lasciati.togli(q); this.proprio({ tipo: t }) } this.P.spoglia(this.scena.tu, false); vivo.manda('piedi', { giu: false, x: this.P.d.x, z: this.P.d.z }) }
  azzera() { this.ascolto = null; this.scorte.azzera(); this.roba.fine(); this.dopo = null; this.fase = this.mano = null; this.P.dentro = false; this.P.via(); this.lasciati.azzera(); this.pugni.azzera(); this.addosso = null; this.derubati.clear(); this.E.hidden = true; this.comandi.piedi = null; this.comandi.offerta = null; for (const n of this.X.gente?.lista ?? []) if (n.azione?.furto) this.calma(n) }

  /** Una direzione di traverso al pendio: gli sci posati non scappano. */
  lungo(x, z, r) { const M = this.M, gx = M.altezza(x + 1, z) - M.altezza(x - 1, z), gz = M.altezza(x, z + 1) - M.altezza(x, z - 1); if (Math.hypot(gx, gz) < 0.12) return r; const a = Math.atan2(-gx, gz) + Math.PI / 2; return Math.cos(a - r) >= 0 ? a : a + Math.PI }
  /** Da che parte si parte senza finire contro la rastrelliera: tra le direzioni che lo sci accetta, quella con più strada libera davanti, meglio se in discesa. */
  uscita(x, z, r) {
    const M = this.M, vicini = this.lasciati.altri.filter((q) => q.dritto && Math.hypot(q.x - x, q.z - z) < 10); let a = this.lungo(x, z, r), meglio = -1e9
    for (let k = 0; k < 16; k++) { const b = this.lungo(x, z, r + k * Math.PI / 8), s = Math.sin(b), c = -Math.cos(b); let l = 0.8; for (; l < 9; l += 0.4) { const u = x + s * l, w = z + c * l; if (M.urto(u, w) || vicini.some((q) => Math.hypot(q.x - u, q.z - w) < 0.75)) break } const v = l + limita((M.altezza(x, z) - M.altezza(x + s * 6, z + c * 6)) * 1.5, -4, 4) - k * 0.01; if (v > meglio) { meglio = v; a = b } }
    return a
  }
  vicinoA(x, z) { return Math.hypot(x - this.P.d.x, z - this.P.d.z) < 25 }

  // ───────── Quello che c'è da prendere qui intorno
  attrezzi(x, z) {
    if (this.fase || this.P.porta) return null; const V = this.lasciati.vicino(x, z, 2.4); if (V) {
      const { q, p } = V, tavola = q.tipo === 'tavola', solo = q.paio && (q.paio.divisi && !(this.mano?.q === q)), o = { x: p.x, z: p.z, r: 3.4, prima: q.mio ? 2 : 0.4 }; if (solo) return { ...o, nome: 'Raccogli', figura: 'sciuno', fai: () => this.raccogli(q, p) }
      return { ...o, nome: q.dritto ? 'Rubali' : 'Rimettili', figura: tavola ? 'tavola' : 'attacchi', ladro: !!q.dritto, fai: () => (q.dritto ? this.ruba(q) : this.monta(q)), zaino: this.roba.v && !this.mano && (q.mio || this.roba.posto('piedi')) && (() => (q.dritto ? this.ruba(q, true) : this.infila(q))) }
    }
    const n = this.fermo(x, z); return n ? { x: n.x, z: n.z, r: 2, nome: 'Rubali', figura: 'attacchi', ladro: true, fai: () => this.scippa(n), zaino: this.roba.posto('piedi') && (() => this.scippa(n, true)) } : null
  }
  /** Chi è fermo in piedi con gli sci ai piedi. Mai bambini, mai la scuola di sci. */
  fermo(x, z) { for (const n of this.X.gente?.lista ?? []) if (n.vivo && n.stato === 'fermo' && !n.azione && !n.tavola && !n.servizio && !n.bimbo && n.fai !== 'seduto' && !protetto(n) && Math.hypot(n.x - x, n.z - z) < 1.8) return n; return null }
  /** Piantati nella neve: si tirano su, si posano, e via. */
  ruba(q, sacca = false) {
    const d = this.P.d; this.posa(); this.pugni.azzera(); this.P.porta = { x: q.x + (d.x - q.x) * 0.55, z: q.z + (d.z - q.z) * 0.55, rotta: Math.atan2(q.x - d.x, d.z - q.z), fine: () => { if (!this.lasciati.altri.includes(q)) return; if (!q.g) this.lasciati.corpo(q); this.fase = { che: 'tira', t: 0, q, sacca }; this.suona('neve', 0.7) } }
  }
  /** Una spallata a chi sta lì fermo, e gli sci restano a terra. */
  scippa(n, sacca = false) {
    const d = this.P.d, az = this.X.azione, a = Math.atan2(n.x - d.x, d.z - n.z), fx = Math.sin(a), fz = -Math.cos(a); if (!az || protetto(n)) return; this.posa(); d.rotta = a; this.pugni.az = az; this.pugni.S = this.S; this.pugni.colpo(true); this.fase = { che: 'spalla', t: 0, n, fx, fz, sacca }
  }
  /** Il tasto dello zaino, a piedi, vicino a qualcosa che si può prendere: va dentro. Torna vero se ci ha pensato lui (sopravvivi.js). */
  riponi() { const S = this.S; if (!S || !this.P.attivo || this.fase || this.P.porta || S.d.caduta || !this.puo(S)) return false; const q = this.P.vicino(); if (!q?.zaino) return false; q.zaino(); return true }
  /** Da terra allo zaino: ci si china, si raccolgono, spariscono sulle spalle. */
  infila(q) {
    const d = this.P.d, C = q.paio.centro(), a = Math.atan2(C.x - d.x, d.z - C.z), l = Math.max(0, Math.hypot(C.x - d.x, C.z - d.z) - 0.5); this.pugni.azzera()
    this.P.porta = { x: d.x + Math.sin(a) * l, z: d.z - Math.cos(a) * l, rotta: a, fine: () => { if (this.esiste(q)) this.fase = { che: 'china', t: 0, prende: () => { if (this.esiste(q)) this.dentroZaino(q) } } } }
  }
  dentroZaino(q) { const R = this.roba; this.lasciati.togli(q); if (q.mio) R.v.mio = 'zaino'; else if (q.roba) q.roba.dove = 'zaino'; else R.entra({ t: q.tipo, id: q.id }, 'zaino', q.di); R.salva(); R.schiena(); this.suona('legno', 0.5); this.suona('attacco', 0.4) }
  /** Un altro paio dallo zaino. Con gli sci ai piedi prima si scende; quelli di prima vanno al loro posto. */
  cambia(o) {
    const d = this.S.d, G = this.G, posa = (q) => { this.fase = { che: 'cambio', t: 0, q, o } }; if (this.P.attivo) { if (this.mano) this.posa(); this.pugni.azzera(); return posa(null) }
    if (G.stacco || d.v > SCENDI) return; d.trick = null; d.uovo = 0; const K = (G.stacco = new Sgancio(1, d, () => { this.lascia(K); posa(this.lasciati.miei && !this.lasciati.altri.some((q) => q.roba && q === this.lasciati.ultimo) ? this.lasciati.miei : this.lasciati.ultimo); return null })); K.dura *= 0.78; K.fretta = () => this.svelto()
  }
  /** Il paio nuovo esce dallo zaino e si posa: dov'era quello di prima, o qui di fianco. */
  scambia({ q, o }) {
    const d = this.S.d, R = this.roba, t = o.t, id = o.modello ?? o.id, lato = d.guardia === 'goofy' ? -1 : 1; let C; if (q && this.esiste(q)) { C = q.paio.centro(); this.dentroZaino(q) } else { const r = this.uscita(d.x, d.z, d.rotta), a = Sgancio.accanto({ x: 0, z: 0, rotta: r, tipo: t, lato }); C = { x: d.x - a.x, z: d.z - a.z, rotta: r } }
    if (o.mio) R.v.mio = 'fuori'; else o.dove = 'fuori'; const n = this.lasciati.lascia({ x: C.x, z: C.z, rotta: C.rotta, tipo: t, id, lato, mio: !!o.mio, furto: !o.mio, segnato: true, roba: o.mio ? null : o, g: disteso(id, C.x, C.z, C.rotta, this.M) }); this.sbuffo(C.x, C.z, 12); this.suona('posa', 0.8); R.salva(); R.schiena(); return n
  }
  reato(x, z, g = 1) { vivo.manda('reato', { tipo: 'furto', x, z, gravita: g }) }

  /** Il padrone: chi è più vicino, o qualcuno che esce di corsa. */
  padrone(q, ritardo = 0.7) {
    const G = this.X.gente; if (!G) return null; let m = null, l = 45; for (const n of G.lista) if (n.vivo && !n.azione && !n.servizio && !n.bimbo && !protetto(n)) { const k = Math.hypot(n.x - q.x, n.z - q.z); if (k < l && k > 2) { l = k; m = n } } return m && this.parteDietro(m, q.tipo, ritardo) ? m : null
  }
  parteDietro(n, tipo, ritardo = 0) { const p = this.X.azione?.panico; if (!p?.haForma(n)) { dice(n, uno(GRIDA[tipo]), 3); return false } const perso = n.azione?.perso, a = p.comincia(n, 'urla', { scontro: true, perso, senza: true }); if (!a) return false; Object.assign(a, { furto: tipo, fa: 'insegue', attesa: ritardo, dura: 24, vf: 0 }); dice(n, uno(GRIDA[tipo]), 3); return true }
  /** Buttato giù e derubato: appena è in piedi ti corre dietro invece di scappare. */
  siAlza(n) { const a = n.azione; if (a.terra) return; const t = this.derubati.get(n); this.derubati.delete(n); a.perso = { sci: true, asta: true }; this.parteDietro(n, t, 3.4) } // il tempo di riaversi: chi si sbriga con gli attacchi scappa, chi indugia viene preso
  /** Finita la corsa resta dov'è, a riprendere fiato; poi riparte dal punto della pista che ha più vicino. */
  calma(n) {
    const G = this.X.gente; if (!n.azione) return; let m = 1e9, s0 = n.s; for (let s = 0; s < n.q.lunga - 8; s += 4) { const [x, z] = n.q.p(s), l = (x - n.x) ** 2 + (z - n.z) ** 2; if (l < m) { m = l; s0 = s } }
    n.azione = null; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0); G.libera(n); n.s = s0; G.fermati(n, n.x, n.z, n.yaw, 'guarda'); n.quanto = tra(5, 10)
  }
  /** Un passo di chi ti corre dietro. Torna vero se ci ha pensato lui. */
  insegue(n, a, dt, d, dist) {
    if (a.fa !== 'insegue') return false; a.t += dt; const G = this.X.gente, W = this.w ??= new Float32Array(a.w.length), v = Math.atan2(d.x - n.x, d.z - n.z); W.fill(0); if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false
    const via = a.t > a.attesa, tetto = via && !a.fine ? 4.3 : 0; a.vf += (tetto - a.vf) * Math.min(1, dt * 1.6); const passo = Math.min(a.vf * dt, Math.max(0, dist - 0.75)), x = n.x + Math.sin(n.yaw) * passo, z = n.z + Math.cos(n.yaw) * passo, y = n.yaw + giro(v - n.yaw) * Math.min(1, dt * 5); if (this.M.urto(x, z)) { const s = Math.random() < 0.5 ? 1 : -1; G.posa(n, n.x + Math.cos(n.yaw) * s * dt * 2, n.z - Math.sin(n.yaw) * s * dt * 2, y) } else G.posa(n, x, z, y)
    const k = Math.min(1, a.vf / 2.5), b = 0.5 + 0.5 * Math.sin(a.t * 11); W[POSE.fugaA] = k * b; W[POSE.fugaB] = k * (1 - b); W[POSE.urla] = (1 - k) * (0.8 + 0.2 * Math.sin(a.t * 9)); if ((a.grida = (a.grida ?? 3) - dt) < 0 && !a.fine) { a.grida = tra(3, 5); dice(n, uno(GRIDA[a.furto]), 2.4) }
    const f = Math.min(1, dt * 8), w = a.w, m = n.maglie[0].morphTargetInfluences; for (let i = 0; i < w.length; i++) { w[i] += (W[i] - w[i]) * f; if (i && m) m[i - 1] = w[i] } if (m) G.pesi(n, m); const p = this.X.azione.panico, c = this.scena.c.position; if (p.az.veri && !n.tavola) { n.P ??= vestito(n.i * 5 + 2); p.az.veri.sciatore(n, n.P, G.F.corporatura(n.i, n.taglia), w, Math.hypot(n.x - c.x, n.z - c.z), dt) }
    if (via && dist < 1.15 && d.v < 5.5 && !d.caduta && !a.fine) this.acchiappa(n, a, d); if (!a.fine && (a.t > a.dura || dist > 55)) { a.fine = a.t; dice(n, uno(ARRESO), 3); this.lasciato = true } if (a.fine && a.t - a.fine > 2.2) { a.fine = 0; this.calma(n) } return true
  }
  /** Ti ha preso: uno spintone, e se li riprende. I tuoi restano dove li avevi lasciati, col segno. */
  acchiappa(n, a, d) {
    a.fine = a.t; dice(n, uno(PRESO), 2.6); const suoi = [...this.roba.di.values()].includes(n), piedi = this.roba.restituisce(n); const l = Math.sign(Math.sin(n.yaw - d.rotta)) || 1; this.fase = null; this.G.stacco = null; const t = this.scena.tu, r = d.rotta
    if (this.addosso && !this.P.attivo && (piedi || !suoi)) { if (this.addosso.roba && !piedi) this.roba.via(this.addosso.roba); this.addosso = null; const q = this.lasciati.miei; d.attrezzo = q?.tipo ?? dentro()?.io.attrezzo ?? 'sci'; this.veste(d.attrezzo); this.P.spoglia(t, false); this.P.scendi(r); this.scena.salta = false } d.immune = 0; d.v = Math.max(d.v, 2.4); if (cadi(d, 'urto', l)) d.immune = 3; this.suona('botta', 0.9); this.presi = (this.presi ?? 0) + 1
  }

  // ───────── Un passo
  /** Il tasto. */
  tasto(tenuto) {
    const S = this.S; if (!S || !this.puo(S) && !this.P.attivo) return; if (tenuto) return; if (this.P.attivo) { const q = this.P.vicino(); if (this.fase || S.d.caduta || this.P.porta) return; if (q) q.fai(); else this.posa() } else if (!this.scorte.usa()) this.scendi()
  }
  passo(S, dt) {
    if (this.roba.v !== dentro()?.fiato.v.roba || !this.roba.v) { this.S = S; if (!S.demo && !S.passi) this.roba.inizio() } this.roba.passo(dt);
    this.S = S; const P = this.P, d = S.d, C = this.comandi, az = this.X.azione, leva = !!S.leva; this.t += dt; P.gente = this.X.gente; P.scena = this.scena; P.fiacco = dentro()?.fiato.stanco ?? 0; if (P.dentro && !document.body.classList.contains('inLocanda') && !dentro()?.locanda.attiva && !this.G?.mezzo && this.passato > 1.5) { P.dentro = false; if (!P.attivo && this.lasciati.miei && !d.piedi) this.richiama() } this.passato = P.dentro && !this.G?.mezzo && !document.body.classList.contains('inLocanda') ? (this.passato ?? 0) + dt : 0
    this.pugni.puo = !S.fermati && !vivo.padrone && !az?.carabinieri.arresto && !this.X.giochi.cubi.ho && !this.mano && !this.fase; this.pugni.passo(S, dt, az?.vale ? az : null); if (this.X.gente) this.X.gente.perTerra = this.lasciati.ingombri(); this.lasciati.passo(dt, this.scena.c.position, !!S.fermati, this.X.gente?.lista, d); if (this.fase) this.avanti(dt, d); this.piedi(dt, d); if (this.mano && d.caduta) this.posa(1.5)
    if (!P.attivo && !this.G.stacco) for (const q of this.lasciati.altri) if (q.scade && this.t > q.scade && !q.segnato && q.paio?.fermi && !q.paio.pezzi.some((p) => p.mano)) { this.lasciati.togli(q); break }
    this.scorte.passo(S, dt); this.carne.passo()
    const si = this.puo(S), q = P.attivo ? (si && !P.porta && !this.fase ? P.vicino() : null) : this.scorte.offerta(), ferma = !P.attivo && si && !this.G.stacco && d.v < 2.4 && !d.caduta && !d.aria; C.piedi = P.attivo && si ? P : null; this.fermaT = ferma ? (this.fermaT ?? 0) + dt : 0
    const offerta = q ? { figura: q.figura, che: q.nome, ladro: q.ladro, z: !!q.zaino } : ferma ? { figura: 'scarpone', che: d.attrezzo === 'tavola' ? 'Togli la tavola' : 'Togli gli sci' } : null; C.offerta = offerta; if (!leva) this.corpo(S, dt, q, ferma)
    const mostra = offerta && (q || this.fermaT > 0.5) && !(leva && C.tipo === 'tocco') ? `${offerta.figura}${offerta.ladro ? '!' : ''}${leva ? C.tipo : 'corpo'}${offerta.z ? 'z' : ''}` : ''; if (mostra !== this.mostrato) { this.mostrato = mostra; this.E.hidden = !mostra; if (mostra) { this.E.classList.toggle('ladro', !!offerta.ladro); this.E.querySelector('.s').innerHTML = leva ? C.segno('attacchi') : ''; { const z = this.E.querySelector('.z'); z.hidden = !(leva && offerta.z); if (leva) z.firstElementChild.innerHTML = C.segno('zaino') } this.E.querySelector('use').setAttribute('href', `#i-${offerta.figura}`); this.E.ariaLabel = offerta.che } } this.E.style.setProperty('--k', this.chino.toFixed(2))
  }
  avanti(dt, d) {
    const F = this.fase; F.t += dt * (F.che !== 'taglia' && this.svelto() ? 1.6 : 1); this.P.legato = 0.1; if (F.che === 'taglia') return this.carne.avanti(F, dt)
    if (F.che === 'spalla') { if (F.t > 0.15 && !F.dato) { F.dato = true; const n = F.n, az = this.X.azione, e = { x: n.x, y: this.M.altezza(n.x, n.z) + 1.2, z: n.z, vx: F.fx * 2.4, vy: 0.6, vz: F.fz * 2.4, come: 'scontro', forza: 0.6, k: 0 }; this.preda = sceltaGente(n.i * 5 + 2).sci; this.dove = [n.x, n.z]; this.pugni.dato = true; az.panico.colpito(n, e, this.S); if (n.azione) { n.azione.male = 0; n.azione.perso = { sci: true, asta: true }; this.derubati.set(n, 'sci'); F.n0 = n } this.suona('botta', 0.8); this.reato(n.x, n.z, 2) }
      if (F.t > 0.75) { const q = this.stendi(this.preda, 'sci', this.dove[0], this.dove[1], d.rotta); q.di = F.n0; this.fase = null; if (F.sacca && this.roba.posto('piedi')) this.infila(q); else this.monta(q) } return }
    if (F.che === 'china') { if (F.t > 0.4) { if (F.prende) { this.fase = { che: 'su', t: 0 }; F.prende(); return } F.p.mano = true; F.p.sveglio = false; this.mano = { q: F.q, p: F.p }; this.lasciati.segna(); this.fase = { che: 'su', t: 0 }; this.suona('legno', 0.4) } return } if (F.che === 'su') { if (F.t > 0.35) { this.fase = this.dopo ?? null; this.dopo = null } return }
    if (F.che === 'strappa') { if (F.t > 0.28 && !F.fatto) { F.fatto = true; F.prende() } if (F.t > 0.55) { this.fase = this.dopo ?? null; this.dopo = null } return }
    if (F.che === 'calza') { if (F.t > 0.42 && !F.fatto) { F.fatto = true; F.fa(); this.suona('legno', 0.2) } if (F.t > 0.95) this.fase = null; return }
    if (F.che === 'cambio') { if (F.t > 0.42 && !F.n) F.n = this.scambia(F); if (F.t > 0.8) { this.fase = null; if (this.esiste(F.n)) this.monta(F.n) } return }
    if (F.che === 'raddrizza') {
      const P = F.q.paio; P.pezzi.forEach((p, i) => { const [x, z, r, h, l] = F.da[i], T = P.posto(i, F.C), k = liscio(0.18 + 0.1 * i, 0.62 + 0.1 * i, F.t); p.x = x + (T.x - x) * k; p.z = z + (T.z - z) * k; p.rotta = r + giro(T.rotta - r) * k; p.rolla = l * (1 - k); p.alto = h * (1 - k) + 0.13 * Math.sin(Math.PI * k) * (Math.hypot(T.x - x, T.z - z) > 0.06 || Math.abs(giro(T.rotta - r)) > 0.15 ? 1 : 0); p.disegna() })
      if (F.t > 0.5) for (const a of P.aste) if (!a.dritto) a.o.visible = false; if (F.t > 0.72 && !F.giu) { F.giu = true; this.suona('legno', 0.5); this.sbuffo(F.C.x, F.C.z, 8) } if (F.t > 0.95) { this.fase = null; this.rimette(F.q, F.C) } return
    }
    const q = F.q; if (F.che === 'tira') { const k = liscio(0.18, 0.8, F.t); if (!F.da) { F.da = q.g.position.clone(); F.fx = Math.sin(d.rotta); F.fz = -Math.cos(d.rotta) } q.g.position.y = F.da.y + 0.42 * k; q.g.position.x = F.da.x - F.fx * 0.2 * k; q.g.position.z = F.da.z - F.fz * 0.2 * k; q.g.rotation.x = 0.16 * Math.sin(F.t * 12) * (1 - k); if (F.t > 0.2 && !F.neve) { F.neve = true; this.sbuffo(q.x, q.z, 18) } if (F.t > 0.95) { if (F.sacca) { this.reato(q.x, q.z, 1); q.di = this.padrone(q); this.fase = { che: 'su', t: 0.2 }; this.dentroZaino(q); return } this.lasciati.togli(q); const x = q.x - F.fx * 1.25, z = q.z - F.fz * 1.25, n = this.stendi(q.id, q.tipo, x, z, this.uscita(x, z, d.rotta + Math.PI / 2)); this.reato(q.x, q.z, 1); n.di = this.padrone(q); this.suona('posa', 0.8); this.fase = null; this.monta(n) } }
  }
  stendi(id, tipo, x, z, r) { const a = this.lungo(x, z, r); this.sbuffo(x, z, 14); return this.lasciati.lascia({ x, z, rotta: a, tipo, id, lato: this.S.d.guardia === 'goofy' ? -1 : 1, furto: true, scade: this.t + 240, g: disteso(id, x, z, a, this.M) }) }

  /** Gli scarponi e gli attrezzi a terra: ci si sale, scappano, si calciano. */
  piedi(dt, d) {
    const P = this.P, N = this.presso; N.length = 0; if (!P.attivo || dt <= 0) return; for (const p of this.lasciati.pezzi) if (!p.mano && Math.abs(p.x - d.x) < 2.2 && Math.abs(p.z - d.z) < 2.2) N.push(p); const E = this.eraP, Q = this.lasciati.miei; if (Q?.paio && !Q.lasciati) { const c = Q.paio.centro(); if (Math.hypot(c.x - d.x, c.z - d.z) > 1.7) Q.lasciati = true; else for (let i = N.length; i--;) if (Q.paio.pezzi.includes(N[i])) N.splice(i, 1) } // appena scesi si scavalcano i propri attrezzi senza calciarli via
    if (!P.porta && !this.fase && !d.caduta && d.v > 1.8) for (const q of this.lasciati.altri) if (q.dritto && q.g && !q.cade && Math.hypot(q.x - d.x, q.z - d.z) < 0.42) { this.lasciati.abbatti(q, P.vx, P.vz); this.suona('legno', 1) }
    for (const i of [0, 1]) { const f = P.passi.p[i], e = E[i], colpo = !!this.pugni.affondo, m = colpo ? 0.3 : 9, vx = e.x == null ? 0 : limita((f.x - e.x) / dt, -m, m), vz = e.x == null ? 0 : limita((f.z - e.z) / dt, -m, m); e.x = f.x; e.z = f.z; if (!N.length || P.porta || this.fase || d.caduta || P.volo) continue; for (const p of N) { const k = calpesta(p, { x: f.x, z: f.z, su: f.su, giu: f.giu, vx, vz, px: colpo ? 0 : P.vx, pz: colpo ? 0 : P.vz }, i + 1, dt, liscio(3, 5, d.v)); if (k > 0 && d.v < 3 && Q?.paio?.pezzi.includes(p)) { const v = Math.hypot(p.vx, p.vz); if (v > 0.8) { p.vx *= 0.8 / v; p.vz *= 0.8 / v } } /* camminando i propri si spostano di un palmo, non si perdono: di corsa volano via */ if (k > 0.04 && !colpo) this.scivola(k, p, d) } }
  }
  /** Lo sci che scappa da sotto: un passo falso; di corsa, qualche volta, si vola. */
  scivola(k, p, d) { const P = this.P; this.suona('legno', 0.35 + k * 0.6); P.vx *= 1 - 0.45 * k; P.vz *= 1 - 0.45 * k; P.botta = Math.max(P.botta, 0.35 + 0.5 * k); if (d.v > 4.1 && p.che !== 'asta' && this.t > (this.dopoVolo ?? 0) && Math.random() < 0.4) { this.dopoVolo = this.t + 6; d.immune = 0; cadi(d, 'urto', Math.random() < 0.5 ? -1 : 1) } }

  /** Sul corpo: chinarsi a prendere o a raddrizzare, e lo sci in spalla con la mano davanti. */
  sopra(F, p, dt) {
    ascoltaAPiedi(this,F,p,dt); if (this.fase?.che === 'taglia') { this.pesoSpalla = 0; return this.carne.posa(this.fase, F, p) }
    const f = this.fase, k0 = f?.che === 'calza' ? liscio(0, 0.32, f.t) * (1 - liscio(0.6, 0.95, f.t)) : 0, c = f?.che === 'cambio' ? liscio(0, 0.34, f.t) * (1 - liscio(0.5, 0.8, f.t)) : f?.che === 'china' ? liscio(0, 0.34, f.t) : f?.che === 'su' ? 1 - liscio(0, 0.32, f.t) : f?.che === 'raddrizza' ? liscio(0, 0.22, f.t) * (1 - liscio(0.7, 0.95, f.t)) : f?.che === 'tira' ? 0.35 * liscio(0, 0.2, f.t) * (1 - liscio(0.6, 0.95, f.t)) : 0, w = this.mano ? liscio(0, 0.3, f?.che === 'su' ? f.t : 1) : 0
    const ks = f?.che === 'strappa' ? liscio(0, 0.24, f.t) * (1 - liscio(0.32, 0.55, f.t)) : 0; if (ks > 0) for (const s of [-1, 1]) { const i = s < 0 ? 0 : 1; misto(F.m[i], [0.13 * s + F.a[0], F.a[1] + 0.68, F.a[2] - 0.52], ks * 2.6); misto(F.g[i], [0.8 * s, -0.5, 0.1], ks) }
    if (k0 > 0) { F.te[0] += 9 * k0; for (const s of [-1, 1]) { const i = s < 0 ? 0 : 1; misto(F.m[i], [0.15 * s + F.a[0], F.a[1] + 0.74, F.a[2] - 0.05], k0 * 2.6); misto(F.g[i], [0.95 * s, -0.1, -0.3], k0) } }
    if (c > 0) { F.a[1] -= 0.36 * c; F.a[2] += 0.12 * c; misto(F.su, [f.che === 'raddrizza' ? -0.4 : 0, 0.66, -0.7], c); misto(F.fr, [0, -0.72, -0.68], c); F.te[0] += 22 * c; const l = f.che === 'raddrizza' ? -0.26 : 0, o = f.che === 'raddrizza' ? 0.1 * Math.sin(f.t * 9) : 0; if (f.che === 'tira') { misto(F.m[0], [-0.09, 1.05, -0.42], c * 2.6); misto(F.m[1], [0.09, 1.22, -0.42], c * 2.6) } else { misto(F.m[0], [l - 0.16, 0.13, -0.42 + o], c); misto(F.m[1], [l + 0.16, 0.13, -0.42 - o], c) } }
    if (w > 0) { const a = F.a, k = w * (1 - c); misto(F.m[1], [0.17 + a[0], a[1] + 0.42, -0.43], k); misto(F.g[1], [0.75, -0.75, 0.15], k); this.F = F; (p.mani ??= ['sciolta', 'sciolta'])[1] = 'bastone' } this.pesoSpalla = w
  }
  inSpalla(tu) {
    const m = this.mano, F = this.F; if (!m || !F) return; const su = VA.set(...F.su).normalize(), s = VB.set(...F.a).addScaledVector(su, 0.6), d = VC.set(0.03, -0.2, -1).normalize(), k = this.pesoSpalla, B = m.p.B; s.x += 0.185; s.y += 0.02; s.addScaledVector(d, -0.12); s.y -= 0.5 * (1 - k); s.z -= 0.4 * (1 - k); const r = new THREE.Vector3(1, 0, 0), n = new THREE.Vector3().crossVectors(r, d).normalize(); r.crossVectors(d, n)
    m.p.o.matrix.makeBasis(r, n, d.clone().negate()).setPosition(s.x, s.y, s.z).multiply(B).premultiply(tu.gruppo.matrixWorld).decompose(m.p.o.position, m.p.o.quaternion, m.p.o.scale); m.p.x = this.P.d.x; m.p.z = this.P.d.z
  }

  /** Con la fotocamera: chinarsi con le due mani agli scarponi e restarci, da fermi. Un secondo e mezzo, e l'anello si riempie: per sbaglio non succede. */
  corpo(S, dt, q, ferma) {
    const m = S.m, P = this.P; if (!m?.manoS || !m.manoD) { this.chino = 0; return } const giu = ((m.piegaS ?? 0) + (m.piegaD ?? 0)) / 2 > 62 && m.manoS.basso < 0.12 && m.manoD.basso < 0.12 && (m.manoS.v ?? 1) > 0.4 && (m.manoD.v ?? 1) > 0.4, vale = (q || ferma && S.d.v < 0.9) && giu && !this.usato; if (!giu) this.usato = false
    this.chino = limita(this.chino + (vale ? dt / 1.6 : -dt * 2), 0, 1); if (this.chino >= 1) { this.chino = 0; this.usato = true; if (q) q.fai(); else this.scendi() }
    if (P.attivo && this.pugni.puo) { const e = this.gesti.leggi(m, 'lancio'); if (e) this.pugni.comando({ che: 'spara', giu: true }); if (giu && !q && !this.pugni.ho && this.pugni.libere && (this.neveT = (this.neveT ?? 0) + dt) > 0.5) { this.neveT = -2; this.pugni.comando({ che: 'usa', giu: true }) } else if (!giu) this.neveT = 0 }
  }

  sbuffo(x, z, n) { const sp = this.scena.fxAp?.sp, y = this.M.altezza(x, z); if (sp) for (let i = 0; i < n; i++) sp.lancia(x + tra(-0.4, 0.4), y + 0.05, z + tra(-0.4, 0.4), tra(-1, 1), tra(0.4, 1.8), tra(-1, 1), i % 4 ? 0.02 : 0.13, i % 4 ? 0 : 1, y - 0.05) }
  suona(che, k = 0.5, d) {
    const s = this.S?.suono ?? this.suono; if (!s?.c) return; const r = 0.9 + 0.2 * Math.random()
    if (che === 'passo' && d?.piedi?.suolo) { const S = d.piedi.suolo; if (S === 'metallo') { s.nota(310 * r, 0.05, 0.05 * k); s.nota(740 * r, 0.03, 0.025 * k) } else s.nota((S === 'legno' ? 118 : 86) * r, 0.05, 0.11 * k); s.soffio(s.buf, 'bandpass', (S === 'legno' ? 620 : S === 'metallo' ? 2100 : 1500) * r, 0.1 + 0.12 * k, 0.045) } /* scarponi sul duro */
    else if (che === 'passo') { const f = d?.fresca ?? 0, g = d?.gelo ?? 0; s.soffio(s.grani, 'bandpass', (g > 0.5 ? 3100 : 1500 - 700 * f) * r, 0.1 + 0.16 * k, 0.09 + 0.1 * f); s.soffio(s.grani, 'highpass', 3600 * r, 0.05 * k * (1 - f), 0.06); if (k > 0.5) s.nota(74 * r, 0.06, 0.05 * k) }
    else if (che === 'neve') { s.soffio(s.grani, 'lowpass', 1300 * r, 0.3 * k, 0.32) } else if (che === 'fendente') s.soffio(s.buf, 'bandpass', 900 * r, 0.2, 0.14)
    else if (che === 'botta') {
      const colpo = s.effetti?.pugno(k)
      s.nota(96 * r, 0.12, (colpo ? .16 : .34) * k)
      s.nota(58, 0.16, 0.24 * k)
      if (!colpo) s.soffio(s.grani, 'lowpass', 900 * r, 0.42 * k, 0.09)
    } else if (che === 'legno') { s.nota(310 * r, 0.05, 0.12 * k); s.nota(170 * r, 0.09, 0.14 * k); s.soffio(s.grani, 'bandpass', 1500 * r, 0.22 * k, 0.12) } else if (che === 'posa') { s.nota(190 * r, 0.09, 0.14 * k); s.soffio(s.grani, 'lowpass', 1100, 0.3 * k, 0.24) } else if (che === 'salto') s.soffio(s.grani, 'bandpass', 1200, 0.16, 0.12)
  }
  mappa(tela, mappa, x, z) { this.lasciati.piccola(tela, mappa, x, z) }
  cartina(tela, mappa, x, z) { this.lasciati.grande(tela, mappa, x, z) }
}
