import { destinatario, invita } from './invito-pista.js'
// Il copione tiene insieme chi incontri, la storia e i dialoghi: decide chi può parlare adesso, porta i comandi a chi li aspetta, tiene fermo
// chi scia mentre si parla. Solo logica: quello che si vede (palco.js) si aggancia a `scena`, e può anche non esserci.
import { vivo } from './vivo.js'
import { Cenni } from './gesti.js'
import { Dialogo } from './dialogo.js'
import { Storia } from './storia.js'
import { Incontri } from './incontri.js'
import { Comparsa } from './comparse.js'
import { cadi } from './caduta.js'
import { PERSONE, PASSANTI, BOMBA } from './personaggi.js'
import { CHIAMATA } from './trama-valquieta.js'
import { parlata } from './parlata.js'

const chiE = (id) => PERSONE[id] ?? (id === BOMBA.id ? BOMBA : null) ?? PASSANTI.find((p) => p.id === id) ?? PASSANTI[0]

/** Quello che non si attraversa, e quanto è largo. */
const SOLIDE = { sonda: 0.42, bottega: 2.5, panca: 0.7, sbarra: 2.4, insegna: 0.6 }
export class Copione {
  /** vie: { nome: { p, lunga, w } }; quota(x, z); occupato(x, z); rampe; parco; gente: gli sciatori del mondo; vestito(i); fuori: scena (tutta facoltativa). */
  constructor({ io, salva = () => {}, vie, quota, mondo, occupato = () => false, rampe = [], parco = null, rifugi = [], gente = null, vestito = null, caso = Math.random, filo = vivo }) {
    Object.assign(this, { io, salva, vie, quota, mondo, occupato, rampe, parco, rifugi, gente, vestito, caso, filo }); this.cenni = new Cenni(); this.comparse = []; this.cose = []; this.aria = { notte: 0, valanga: null }; this.colpiti = new Set(); this.code = []; this.sparo = 0; this.stelle = 0; this.pausa = 0; this.t = 0
    this.tu = { spigolo: 0, curve: 0, kmh: 0, cadute: 0, daCaduta: 999, metri: 0 }; this.d = { x: 0, z: 0, v: 0, rotta: 0 }
    this.storia = new Storia(this); this.incontri = new Incontri(this)
    this.vie_ = [filo.su('comando', Object.assign((e) => { if (e.giu) this.comando(e.che) }, { soli: ['parla', 'si', 'no'] })), filo.su('sparo', (e) => { if (Math.hypot(e.x - this.d.x, e.z - this.d.z) < 120) this.sparo = 1.5 }), filo.su('ricercato', (e) => { this.stelle = e.stelle ?? 0 }),
      filo.su('colpito', (e) => { if (e.rif instanceof Comparsa) this.colpiti.add(e.rif); else if (e.come === 'palla' || e.come === 'sparo') for (const C of this.tutte()) if (C.fa === 'scia' && Math.hypot(C.x - e.x, C.z - e.z) < 1.6) this.colpiti.add(C) }),
      filo.su('soccorso', (e) => { this.moneta(e.premio ?? 10); this.suona?.('moneta') }), // hai dato una mano a uno a terra: soccorsi-pista.js
      filo.su('sfrattato', ({ nome, da }) => { if (nome === 'incontro' || nome === 'missione') this.interrompi(da) })]
  }
  butta() { for (const f of this.vie_) f(); this.interrompi() }

  // ───────── quello che chiedono storia e incontri
  /** Apre un dialogo. poi(D) quando finisce. */
  apri(copione, persone, x, poi, { giraTi } = {}) {
    this.metti(persone, giraTi); this.dialogo = new Dialogo(copione, { persone, x, tu: this.d }); this.dopo = poi; this.cenni.azzera?.()
    if (this.dialogo.finito) this.chiudi() // un copione vuoto passa subito oltre
  }
  /** Chi parla ti sta davanti, a portata di voce; gli altri ai vostri fianchi, girati verso di voi. */
  metti(persone) {
    const d = this.d, sx = Math.sin(d.rotta), cx = -Math.cos(d.rotta); Object.values(persone).forEach((C, i, tutti) => {
      const soli = tutti.length < 2, avanti = i ? 1.4 : soli ? 1.95 : 2.1, lato = i ? (i % 2 ? 2.5 : -2.5) : soli ? 0.25 : 0; // a ventaglio: più stretti, nei primi piani uno copriva l'altro
      if (C.fa === 'scia') C.fa = 'fermo'
      C.x = d.x + sx * avanti - cx * lato; C.z = d.z + cx * avanti + sx * lato; C.via = null; C.v = 0; C.spigolo = 0; C.rotta = Math.atan2(d.x - C.x, -(d.z - C.z)); C.gira = null; C.guarda = 'tu'; C.gesto = null; C.y = null; if (!this.comparse.includes(C)) this.comparse.push(C)
    })
  }
  chiudi() { const D = this.dialogo, f = this.dopo; this.dialogo = this.dopo = null; f?.(D) }
  persona(id) { let C = this.comparse.find((q) => q.chi.id === id) ?? this.storia?.datori.find((g) => g.C.chi.id === id && Math.hypot(g.x - this.d.x, g.z - this.d.z) < 60)?.C; if (!C) C = new Comparsa(chiE(id), { abito: this.storia?.ora?.M.abiti?.[id] }); if (!this.comparse.includes(C)) this.comparse.push(C); C.visibile = true; C.sci = undefined; C.senti(); return C }
  contesto(O) {
    const H = this; return { d: this.d, get m() { return H.m }, mondo: this.mondo, quota: this.quota, caso: this.caso, rampe: this.rampe, comparse: this.comparse, cose: this.cose, aria: this.aria, colpiti: this.colpiti, get sparo() { return H.sparo }, cadute: 0,
      persona: (id) => this.persona(id), sposta: (P) => this.sposta(P), radio: (id, t, forza) => this.radio(id, t, forza), suona: (n) => this.suona(n), fx: (n, q) => this.scena?.fx?.(n, q), manda: (t, q) => this.filo.manda(t, q), scegli: (l) => l[this.caso() * l.length | 0],
      tecnica: (k, v) => { v = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0; O.voti.push(v); const T = this.storia.T.tecnica; T[k] = Math.max(T[k] ?? 0, +v.toFixed(2)) } }
  }
  /** Il corpo di una persona nuova (vestiti da cucire, programmi della scheda grafica) ci mette dei secondi, e finché non è pronto quella persona non si vede. Il palco lo chiedeva solo a cento metri:
   *  la prima guardia faceva la ronda invisibile. Qui si chiede appena si sa chi serve, uno per volta, nell'ordine in cui lo si incontra. */
  convoca(nomi) {
    const A = this.scena?.compagnia, F = this.attesi ??= []; if (!A?.di) return; for (const id of nomi) if (id && id !== 'bomba' && !F.includes(id) && !A.attori?.has(chiE(id)?.id)) F.push(id)
    if (this.chiamando || !F.length) return; this.chiamando = true; Promise.race([A.di(chiE(F.shift())).fatto, new Promise((f) => setTimeout(f, 20000))]).catch(() => {}).then(() => { this.chiamando = false; this.convoca([]) })
  }
  radio(id, testo, forza = true) { this.detto = { id, testo }; this.scena?.radio?.(chiE(id), testo, forza) }
  suona(n) { this.scena?.suona?.(n) }
  avviso(...q) { this.scena?.avviso?.(...q) }
  fatta(q) { this.ultima = q; this.pausa = Math.max(this.pausa, 45); this.scena?.fatta?.(q) }
  moneta(n) { if (this.A?.moneta) this.A.moneta(n); else this.io.monete = (this.io.monete ?? 0) + n }
  capo(fila, id) { const p = this.io.pro; if (!p || !Array.isArray(p.miei) || p.miei.includes(id)) return false; p.miei.push(id); return true }
  occupa() { return this.filo.occupa('missione', 2) }
  libera() { this.filo.lascia('missione') }
  manda(t, q) { this.filo.manda(t, q) }
  sgombra() { this.comparse.length = 0; this.cose.length = 0; this.aria.notte = 0; this.aria.valanga = null; this.aria.bufera = null; if (this.d) this.d.porta = null; this.passanti = [] }
  /** Il tempo che fa mentre si racconta: si chiede al cielo, se c'è, e alla fine torna quello di prima. */
  tempo(nome) {
    const C = this.mondo?.cielo; if (typeof C?.meteo !== 'function' || nome === (this.tempoMio?.nome ?? null)) return
    if (nome) { this.tempoMio = { nome, prima: this.tempoMio?.prima ?? C.meteo(), auto: this.tempoMio?.auto ?? C.auto }; C.auto = false; C.meteo(nome, 5) } else { const P = this.tempoMio; this.tempoMio = null; C.meteo(P.prima === 'bufera' ? 'nevicata' : P.prima, 14); C.auto = P.auto }
  }
  sposta({ x, z, tx, tz }) { this.S?.giro?.vai(x, z, Math.atan2(tx, -tz)); if (this.S) this.S.d.trattieni = true; this.scena?.taglio?.(x, z); this.cambiata = true }
  /** Chi va disegnato: chi è in scena e chi ti aspetta per strada. */
  tutte() { const L = this.lista ??= []; L.length = 0; L.push(...this.comparse); if (this.incontri?.C && !L.includes(this.incontri.C)) L.push(this.incontri.C); if (this.sfide?.C) L.push(this.sfide.C); for (const C of this.passanti ?? []) { const r = Math.hypot(C.x - this.d.x, C.z - this.d.z); if (!L.includes(C) && r < 130 && !(this.dialogo && r < 7)) L.push(C) } /* chi hai già salutato non si mette davanti a chi parla */; for (const p of this.storia?.presenze?.() ?? []) if (Math.hypot(p.x - this.d.x, p.z - this.d.z) < 160 && !L.some((C) => C.chi === p.C.chi)) L.push(p.C); if (!this.storia.ora) for (const g of this.storia.datori) if (!L.includes(g.C) && Math.hypot(g.x - this.d.x, g.z - this.d.z) < 160) L.push(g.C); return L }
  meta() { return this.sfide?.meta() ?? this.storia.meta() }
  /** Con gli sci piatti, in missione si segue la sua via e non quella che la incrocia. */
  mira(x, z, rotta) { const t = this.attivo && this.storia.ora?.t; if (!t?.via || Math.abs(t.l) > t.via.w / 2 + 6) return null; const [a, b] = t.via.p(t.s + 18), r = Math.atan2(a - x, z - b); return Math.cos(r - rotta) > 0 ? rotta + Math.atan2(Math.sin(r - rotta), Math.cos(r - rotta)) * 0.4 : null }
  interrompi(da) { this.dialogo = this.dopo = null; if (!this.storia.ora) { this.aria.notte = 0; for (const C of this.comparse) { const g = this.storia.datori.find((q) => q.C === C); if (g) this.torna(g); else this.incontri.saluta(C, null) } this.comparse = [] } if (this.storia.ora) this.storia.lascia(da === 'arresto' ? 'Missione rimandata' : 'Missione lasciata'); this.incontri.smetti(); this.filo.lascia('incontro'); this.filo.lascia('missione') }

  /** Chi le tue scelte hanno lasciato sulla montagna, entro r metri: il più vicino. */
  presente(r) { let m = null; for (const p of this.storia?.presenze?.() ?? []) { const l = Math.hypot(p.x - this.d.x, p.z - this.d.z); if (l < r) { r = l; m = p } } return m }
  /** Le loro cose restano lì anche in missione: la valanga e la caccia passano proprio da quelle parti. */
  arreda() { const P = this.storia.presenze(); for (const p of P) if (!this.cose.includes(p.cose[0])) this.cose.push(...p.cose); if (this.cose.some((c) => c.resta && !P.some((p) => p.cose.includes(c)))) this.cose = this.cose.filter((c) => !c.resta || P.some((p) => p.cose.includes(c))) }
  salutaPresenza() { const p = this.presente(9); if (!p || !this.filo.occupa('incontro', 1)) return false; this.incontri.smetti(); const via = () => this.filo.lascia('incontro'); if (!this.storia.parlaPresenza(p, () => { this.comparse = this.comparse.filter((C) => C !== p.C); via() })) { via(); return false } return true }
  /** La Brandner chiama una volta sola, dopo Toni e mai sopra qualcun altro. */
  chiamata(dt) { const T = this.storia.T; if (T.turno || T.fatte.timbro || T.ora || !T.invito) return; if ((this.squillo = (this.squillo ?? 12) - dt) > 0) return; T.turno = 1; this.salva(); this.radio(...CHIAMATA) }

  // ───────── comandi
  get fermo() { return this.d.v < 1.5 && !this.d.aria && !this.d.caduta }
  comando(che) {
    if (!this.attivo) return
    if (this.dialogo) { if (this.dialogo.comando(che)) this.suona('scelta'); return }
    if (che === 'parla' && !this.storia.ora) { const C = destinatario(this); if (C) return invita(this, C) }
    if (this.sfide?.comando(che)) return // sfide.js: chi ti si è affiancato viene prima di chi è fermo a bordo pista
    if (che === 'parla' && this.storia.ora) { if (this.fermo) this.storia.chiede(); return } // a mano: da lontano non si tocca lo schermo
    if (che === 'parla' && !this.d.aria && !this.d.caduta && !this.incontri.q && !this.incontri.urto && !this.S?.fermati) this.incontri.chiama()
  }
  vicino(r) { let m = null; for (const g of this.storia.datori) { const l = Math.hypot(g.x - this.d.x, g.z - this.d.z); if (l < r) { r = l; m = g } } return m }
  proponi(g) { if (!this.filo.occupa('incontro', 1)) return false; this.incontri.smetti(); this.storia.propone(g); const f = this.dopo; this.dopo = (D) => { this.filo.lascia('incontro'); this.torna(g); f(D) }; return true }
  /** Finito di parlare ognuno torna al suo posto a bordo pista. */
  torna(g) { Object.assign(g.C, { x: g.x, z: g.z, fa: 'fermo', rotta: Math.atan2(-g.tx, g.tz), via: null, y: null, gira: null, gesto: null, detto: null, sci: undefined, bastoni: 'neve', scruta: false }); g.C.senti(); this.comparse = this.comparse.filter((c) => c !== g.C) }

  // ───────── ogni passo di gioco
  /** Si può? Mai a scuola, senza fotocamera, nei primi passi, in gara o in seggiovia. */
  puo(S) { const X = S?.R?.extra; return !!S?.giro && !S.demo && !S.passi && !S.giro.salita && S.fase !== 'pausa' && !(X?.gare?.attiva || X?.gare?.griglia) }
  /** Le cose dritte della storia si toccano: il palo della Valquieta non si sposta, il paletto del cavo si corica. Il cavo sta steso sulla neve e gli sci ci passano sopra. */
  tocca(d) {
    const p = this.primaQui, x0 = p?.x ?? d.x, z0 = p?.z ?? d.z; this.primaQui = { x: d.x, z: d.z }; const mx = d.x - x0, mz = d.z - z0, L = mx * mx + mz * mz; if (d.aria || L > 16) return
    const vicino = (x, z) => { const k = L > 1e-9 ? Math.min(1, Math.max(0, ((x - x0) * mx + (z - z0) * mz) / L)) : 1, qx = x0 + mx * k, qz = z0 + mz * k; return { qx, qz, r: Math.hypot(qx - x, qz - z) } }
    for (const c of this.cose) {
      const R = SOLIDE[c.tipo]; if (R) {
        const q = vicino(c.x, c.z); if (q.r >= R) continue
        const v = Math.sqrt(L) || 1, ux = L > 1e-9 ? mx / v : -Math.sin(d.rotta), uz = L > 1e-9 ? mz / v : Math.cos(d.rotta); let nx = q.qx - c.x, nz = q.qz - c.z; const n = Math.hypot(nx, nz); if (n < 0.02) { nx = -ux; nz = -uz } else { nx /= n; nz /= n }
        const pieno = Math.max(0, -(ux * nx + uz * nz)), botta = d.v * pieno; d.x = c.x + nx * R; d.z = c.z + nz * R; this.primaQui = { x: d.x, z: d.z }; d.v *= 1 - 0.85 * pieno; if (botta > 1) this.suona('tonfo'); if (botta > 6) cadi(d, 'urto')
      } else if (c.tipo === 'paletto') for (let k = 0; k < 2; k++) {
        if (c.giu?.[k]) continue; const l = (k ? 1 : -1) * c.largo / 2; if (vicino(c.x - c.tz * l, c.z + c.tx * l).r >= 0.34) continue
        const v = Math.sqrt(L); (c.giu ??= [])[k] = { k: 0, x: v > 1e-4 ? mx / v : c.tx, z: v > 1e-4 ? mz / v : c.tz }; d.v *= 0.93; this.suona('tonfo')
      }
    }
  }
  passo(S, dt, A) {
    // i Krampus del villaggio nascosto si accendono solo quando ci si va vicino (krampus-scena.js); da lì in poi li muove il mondo aperto, anche a piedi
    if (!this.krampusVia && S.d && this.scena?.scenografia && Math.hypot(S.d.x - 212, S.d.z - 1306) < 1100) { this.krampusVia = true; this.S = S; import('./krampus-scena.js').then((m) => { this.scena.scenografia.krampus = new m.KrampusScena(this) }).catch((e) => console.error('krampus', e)) }
    if (S.d) S.d.percorsoMissione = !!this.storia.ora?.t && this.puo(S)
    this.attivo = this.puo(S) && !S.d?.scena; // al banco, con lo zaino aperto o nel finale nessuno attacca discorso
    if (!this.attivo) { if (this.dialogo || this.storia.ora) this.interrompi(); return }
    if (S !== this.S) { this.interrompi(); this.S = S; this.incontri.nuovoGiro() } this.A = A; const d = this.d = S.d; this.m = S.fluida ?? S.m; this.t += dt; this.sparo = Math.max(0, this.sparo - dt)
    const X = S.R?.extra; if (X?.giochi?.percorsi?.attiva) { if (this.storia.ora) X.giochi.percorsi.lascia?.(); else { this.misura(dt); return } }
    if (S.m && S.m !== this.letta) { this.letta = S.m; const D = this.dialogo; for (const e of this.cenni.leggi(S.m, { scelta: !!D?.scelta, vicino: !!D || (this.storia.ora ? this.fermo : !!this.vicino(15) || this.incontri.sentito || !!this.sfide?.ascolta) })) this.filo.manda('comando', e) }
    this.misura(dt); this.arreda(); this.tocca(d)
    if (this.dialogo) {
      parlata.zitti = 1.5 // mentre parli con qualcuno gli altri intorno tacciono
      d.trattieni = true; d.spinta = 0; d.immune = Math.max(d.immune ?? 0, 1.5); S.giro.riposo = Math.max(S.giro.riposo ?? 0, 1.5); if (X?.gare) X.gare.tregua = 3
      this.dialogo.passo(dt, this.scena?.vociando?.() ?? false); if (this.dialogo?.finito) this.chiudi()
    } else {
      if (this.storia.ora) { S.giro.riposo = Math.max(S.giro.riposo ?? 0, 1); if (X?.gare) X.gare.tregua = 3; if (X?.giochi?.percorsi) X.giochi.percorsi.tregua = 3 }
      this.storia.passo(dt)
      if (!this.storia.ora && !this.dialogo) { this.chiamata(dt); this.cerca(dt); if (!this.dialogo) this.incontri.passo(dt) }
    }
    for (const C of this.tutte()) { C.passo(dt); if (C.fa === 'scia' && C.via && C.s >= C.via.lunga - 2) { C.fa = 'fermo'; C.v = 0 } } this.colpiti.clear()
  }
  /** Chi ha una missione ti vede arrivare, ti saluta e aspetta il comando Parla. Chi tira dritto non viene disturbato. */
  cerca() {
    const d = this.d, no = this.storia.no; for (const [k, q] of no) { const g = this.storia.datori.find((x) => x.chiave === k); if (!g || Math.hypot(g.x - d.x, g.z - d.z) > 45) no.delete(k) }
    const g = this.vicino(34); if (!g) return; const r = Math.hypot(g.x - d.x, g.z - d.z), C = g.C; C.guarda = 'tu'; if (r < 30 && !C.gesto && !no.has(g.chiave) && this.t > (g.saluto ?? 0)) { g.saluto = this.t + 7; C.fai(g.storia ? 'saluta' : 'aiuto', 2.2); C.siGira(d.x, d.z) }
  }
  /** Come scii davvero: serve a chi ti prende in giro (o ti fa i complimenti) e a chi ti insegna. */
  misura(dt) {
    const d = this.d, q = this.tu; q.metri += d.v * dt; q.daCaduta += dt; if (d.caduta && !this.eraGiu) { q.cadute++; q.daCaduta = 0 } this.eraGiu = !!d.caduta
    if (d.v > 4 && !d.aria && !d.caduta) { const a = Math.abs(d.spigolo); q.kmh += (d.v * 3.6 - q.kmh) * Math.min(1, dt / 12); this.picco = Math.max(this.picco ?? 0, a); const l = Math.sign(d.spigolo); if (a > 7 && l !== this.latoC) { this.latoC = l; q.curve++; q.spigolo += (this.picco - q.spigolo) * (q.curve < 4 ? 0.5 : 0.2); this.picco = 0 } }
  }
  /** Ti sei scontrato con qualcuno: se ti fermi, ne parlate. */
  urtato(n) { if (this.attivo && !this.storia.ora && !this.dialogo) this.incontri.urtato(n) }
}
