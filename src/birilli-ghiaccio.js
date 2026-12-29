// Birilli tirolesi sul lago: due contro due sulla prima corsia, la seconda è libera per provare. Si gioca avanti e indietro: finita una mano i birilli sono già
// dall'altra parte, ci si va a piedi e si tira nel verso opposto. Regole e urti: birilli-conti.js. Suoni: vivo «birilli» { che, x, z, forza }.
import { AZIONI, B } from './movimenti.js'
import { limita } from './corpo.js'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { posaDi } from './tavola-scena.js'
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { CORSIE } from './lago-ghiaccio.js'
import { Pista, TIRO, velocitaPer } from './birilli-conti.js'
import { Voce, radice } from './lago-gente.js'
import { afferra, giro, presaStock, presaVera, pugnoTuo, stockDa, stringe, subito } from './lago-pose.js'

export const MANI = 4, METRI = [13, 18], GESTO = { indietro: 0.62, molla: 1.0, fine: 1.9 } // METRI: da quanti metri parte la barra e quanti ne copre
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, G0 = { x: 408, z: 451 }, LATO = 0.33, unisce = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const PIATTO = { altezza: () => 0, normale: () => PIATTO.n, n: new THREE.Vector3(0, 1, 0) }
const CHI = [['nonno', 61], ['tirolese', 63], ['montanaro', 65], ['sciatrice', 67]]
const CORRIDOIO = 406.15
const DICE = { bello: ['Questo bacia il dado!', 'Fermo così, non toccarlo!', 'Mano da vecchio volpone.'], corto: ['Corto! Gli serviva più braccio.', 'Si è addormentato a metà.'], botta: ['Via tutti! Spazzato!', 'E adesso si ricomincia.'], tocca: ['Tocca a te, vieni alla riga!', 'Allora? Il ghiaccio non aspetta.'], vince: ['Il giro di grappa lo offre chi perde.', 'Rivincita dopo il caffè!'], entra: ['Vieni, ci manca il quarto.', 'Mai provato? Si guarda il dado e si lascia andare.'] }
const una = (k) => DICE[k][Math.random() * DICE[k].length | 0]

/** Dove sono corpo e birillo al secondo u del tiro (u < 0: si prende la mira). x destra, y su, z avanti. Un pendolo: indietro col peso sul piede dietro, giù radente, e si lascia davanti al piede avanti. */
export function gesto(u, O = {}) {
  const s = limita((u - GESTO.indietro) / (GESTO.molla - GESTO.indietro), 0, 1), av = s * s /* accelera fino al rilascio: la mano va già quanto il birillo */, ind = liscio(0, GESTO.indietro - 0.05, u) * (1 - av), su = liscio(GESTO.molla + 0.25, GESTO.fine, u); O.z = 0.4 - 0.52 * ind + 0.32 * av; O.y = 0.22 * liscio(0, GESTO.indietro - 0.05, u) * (1 - liscio(0, 0.8, s)); O.x = LATO; O.pende = -0.5 * ind; const pr = liscio(0, 0.5, s), ie = liscio(0, GESTO.indietro - 0.05, u) * (1 - pr) /* il corpo parte prima del braccio */; O.giu = (0.94 - 0.1 * ie + 0.1 * pr) * (1 - su); O.passo = 0.12 - 0.05 * ie + 0.36 * pr * (1 - su); O.torce = 0.3 * ie - 0.26 * pr * (1 - su); O.lascia = liscio(GESTO.molla, GESTO.molla + 0.3, u); O.su = su; return O
}
/** Il birillo che aspetta chi gioca: di fianco alla riga, dalla parte libera della corsia. */
const ATTESO = 0.46

/** Tu alla riga: la camera è la mira, il salto (o il fuoco) carica e lascia andare. */
export class Tiro {
  constructor(P, B, pista, fatto) {
    const d = P.d; Object.assign(this, { P, B, pista, fatto, t: 0, u: -1, carica: 0, su: 1, S: {}, partito: false }); this.r0 = pista.verso > 0 ? Math.PI : 0; P.modo = this; P.volo = P.vy = P.carico = P.vx = P.vz = 0; P.porta = null; P.fuso = null; P.yaw = this.r0; P.alza = 0; d.v = 0; this.da = [d.x, d.z, d.rotta]; this.corr = [0, 0, 0]; this.mostra(true); vivo.manda('birilli', { che: 'prende', x: d.x, z: d.z, forza: 0.5 })
  }
  posto() { const c = Math.cos(this.r0), l = this.pista.linea(); return [this.pista.x - c * LATO, l + c * 0.72] }
  sfila() { this.mostra(false) }
  lascia() { const { P } = this; P.lasciaModo(); P.vx = P.vz = 0; P.d.v = 0; P.passi.metti(P.stato()) }
  premi() { if (this.u >= 0 || this.t < 1.35) return; if (!this.carica) { this.carica = 0.001; this.su = 1 } else this.tira() }
  tasto(c) { if (c.che !== 'spara') return; if (c.giu) { if (!this.carica) this.premi() } else if (this.carica > 0.05) this.tira() }
  tira() { this.u = 0; this.forza = this.carica; this.scarto = this.mira(); vivo.manda('birilli', { che: 'slancio', x: this.pista.x, z: this.pista.linea(), forza: this.forza }) }
  /** Radianti dalla linea: verso x che cresce. */
  mira() { const a = limita(giro(this.P.yaw - this.r0), -0.14, 0.14); return this.pista.verso > 0 ? -a : a }
  passo(m, dt) {
    const { P } = this, d = P.d, M = P.M; dt = Math.min(dt, 0.05); this.t += dt; P.t += dt; d.immune = Math.max(d.immune ?? 0, 0.6); d.trattieni = false; if (d.caduta) { this.lascia(); return null } const c = m?.passo ?? (m?.leva ? null : P.marcia.leggi(m, dt)), lx = c?.x ?? 0; if (c?.gira) P.yaw += c.gira * 0.4 * dt
    if (this.u < 0) { P.yaw += lx * 0.09 * dt; if (c?.salto) this.premi(); if ((c?.y ?? 0) < -0.6 && !this.carica) { if ((this.via = (this.via ?? 0) + dt) > 0.6) { this.lascia(); return null } } else this.via = 0; if (this.carica) { this.carica += this.su * dt * 0.62; if (this.carica > 1) { this.carica = 1; this.su = -1 } else if (this.carica < 0.02) { this.carica = 0.02; this.su = 1 } } }
    else { const era = this.u; this.u += dt; if (era < GESTO.molla && this.u >= GESTO.molla) { this.partito = true; this.mio = this.fatto(velocitaPer(METRI[0] + METRI[1] * this.forza), this.scarto); if (this.mio) this.mio.giro = -d.rotta } if (this.u > GESTO.fine + 0.3) { this.lascia(); return null } }
    P.yaw = this.r0 + limita(giro(P.yaw - this.r0), -0.14, 0.14); const k = liscio(0, 0.55, this.t), [x0, z] = this.posto(), x = x0 + Math.cos(this.r0) * ATTESO * (1 - liscio(0.85, 1.35, this.t)) /* si prende il birillo dov'è e lo si fa scivolare in mezzo alla riga */; d.x = this.da[0] + (x - this.da[0]) * k; d.z = this.da[1] + (z - this.da[1]) * k; d.rotta = this.da[2] + giro(this.r0 - this.da[2]) * k; d.v = 0; d.y = M.lago.quota(d.x, d.z, M.altezza(d.x, d.z)); d.s = -d.z; P.vx = P.vz = 0; P.corpoY = d.y; P.suolo = P.duro = 'ghiaccio'; M.piste.vicina(d.x, d.z, d.dove); P.ultimo = Object.assign(P.ultimo ?? {}, { x: d.x, z: d.z, y: d.y }); P.guida(dt, null); this.barra(); return null
  }
  disegna(scena, dt) {
    const { P } = this, d = P.d, tu = scena.tu, F = P.F, O = gesto(this.u, this.S), g = O.giu * liscio(0, 0.5, this.t); P.scena = scena; tu.chi = d; tu.gruppo.rotation.order = 'XYZ'; const T = d.attrezzo === 'tavola' ? posaDi(scena).T : null; T?.metti(true); if (T) T.gruppo.visible = false; else scena.posaT?.T.metti(false); P.spoglia(tu, true); P.sottoPiede = null
    const b = 0.98 * g, y = 0.965 - 0.45 * g, tiene = !this.partito, to = O.torce * g, cb = Math.cos(b), sb = Math.sin(b), fiato = 0.004 * Math.sin(this.t * 1.8); F.fusi = null; F.fissi = null; F.a = [0.03 * g, y + fiato, 0.12 * g - O.passo * 0.4]; F.su = [0.07 * g, cb, -sb]; F.fr = [Math.sin(to) - 0.06 * g, -sb * Math.cos(to), -cb * Math.cos(to)]; F.te = [26 * g, 0]
    F.p = [[-0.13, 0.074, 0.055 - O.passo * 1.1], [0.09, 0.074 + 0.03 * g, 0.055 + 0.34 * g]]; F.sc = [[0, 0, -1], [0.1, -0.2 * g, -1]]; F.gi = [[-0.12, 0.15, -1], [0.2, 0.05, -1]]
    // la mano: dal fianco al manico, col birillo fino al rilascio, poi continua nel verso del lancio, sale e torna giù
    const pre = liscio(0.2, 0.75, this.t), q = this.presa = presaStock(O.x, O.y, O.z, O.pende, this.presa), via = [0.3, q.G[1] + 0.34 * O.lascia, q.G[2] + 0.1 * O.lascia], G = unisce(unisce([0.3, 0.82, 0.12], this.u > GESTO.molla ? via : q.G, pre), [0.31, 0.84, 0.1], O.su).map((v, i) => v + this.corr[i] * (tiene ? pre : 1 - O.lascia)); this.T = [{ k: 0 }, stringe(G, q.t, [0.55, -0.15, -0.8], pre * (1 - O.su))]
    F.m = [[-0.2 + 0.03 * g, y - 0.18 + 0.16 * g, -0.12 - 0.34 * g], [G[0], G[1], -G[2]]]; F.g = [[-0.8, -0.2, 0.5], [0.55, -0.3, 0.8]]; F.libere = true; F.k = 1; F.sganci = [1, 1]; F.cadute = [0, 0]; F.nascosta = true
    const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, tempo: scena.t, vento: 0, braccia: BRACCIA, sparisce: [1, 1], mani: ['sciolta', tiene && this.t > 0.6 ? 'bastone' : 'sciolta'], tiene: () => this.T, scalzo: 1 }; d.vesti?.(p); p.sparisce = [1, 1]; p.caduto = F; tu.applica(p); if (T) T.segui(P.sotto ??= { aperti: [1, 1], centro: new THREE.Vector3(0, -9, 0), q: new THREE.Quaternion(), z: [-0.27, 0.27], gira: [0, 0] })
    tu.colloca(d.x, d.z, PIATTO, d.rotta, d.y); tu.gruppo.updateMatrixWorld(true); if (tiene && pre > 0.99 && tu.dita?.dove) { const v = this.vera = pugnoTuo(tu, 1, this.vera); for (let i = 0; i < 3; i++) this.corr[i] = limita(this.corr[i] + (q.G[i] - v[i]) * 0.4, -0.12, 0.12) } P.dopo?.(tu, dt); const fx = scena.fxAp; fx.trAp?.azzera?.(); fx.solchi?.azzera?.(); fx.tr?.azzera?.(); fx.zolle?.aggiorna(dt, 0); fx.sp?.scorre?.(); fx.scrolla?.(dt, d, tu); P.inquadra(scena, dt)
  }
  /** Il birillo che hai in mano, nel mondo. */
  inMano() {
    if (this.partito) return null; const d = this.P.d, O = gesto(this.u, this.S), s = Math.sin(d.rotta), c = Math.cos(d.rotta), r0 = this.r0, preso = liscio(0.7, 0.85, this.t); let q = this.vera && preso ? stockDa(this.vera, O.pende, this.sk ??= {}) : { x: O.x, y: O.y, z: O.z, p: O.pende }
    const w = { x: d.x + c * q.x + s * q.z, z: d.z + s * q.x - c * q.z }; if (preso < 1) { const [x, z] = this.posto(), C = Math.cos(r0), X = x + C * (ATTESO + LATO), Z = z - C * 0.4; w.x = X + (w.x - X) * preso; w.z = Z + (w.z - Z) * preso } return { ...w, y: q.y * preso, r: -(preso < 1 ? r0 : d.rotta), p: q.p }
  }
  mostra(si) {
    if (typeof document === 'undefined' || !document.createElement) return; let e = this.B.el; if (si && !e) { e = this.B.el = document.createElement('div'); e.id = 'forza-birillo'; e.style.cssText = 'position:fixed;left:50%;bottom:max(92px,14vh);transform:translateX(-50%);width:min(340px,70vw);padding:9px 14px 11px;border-radius:12px;background:rgba(12,18,28,.62);color:#fff;font:500 15px/1.35 inherit;font-family:inherit;text-align:center;z-index:6;pointer-events:none'; const m = (11 + TIRO.da - METRI[0]) / METRI[1] * 100; e.innerHTML = `<div>Guarda dove tirare, poi salto: una volta per caricare, una per lasciare</div><div style="position:relative;height:10px;margin-top:8px;border-radius:5px;background:rgba(255,255,255,.2)"><i style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:5px;background:#8fd0ff"></i><b style="position:absolute;left:${m.toFixed(1)}%;top:-4px;bottom:-4px;width:3px;margin-left:-1px;background:#ffd46b;border-radius:2px"></b></div>`; document.body.append?.(e) } if (e) e.style.display = si ? 'block' : 'none'
  }
  barra() { const i = this.B.el?.querySelector?.('i'); if (i) i.style.width = `${((this.u >= 0 ? this.forza : this.carica) * 100).toFixed(1)}%` }
}

export class Birilli {
  constructor(vita) {
    this.vita = vita; this.voce = new Voce(vita); this.pista = new Pista(0); this.prova = new Pista(1); this.tu = false; this.t = 0; this.chi = [0, 1, 2, 3].map((i) => ({ i, squadra: i & 1, bravo: [0.95, 0.7, 0.8, 0.6][i], u: -1, tiene: false })); this.nuova(); const G = this.G = radice(vita, G0.x, G0.z, 'lago: birilli')
    this.gruppo = vita.M.persone.gruppo({ G, nome: 'lago birilli', seme: 433, suolo: () => 0, scene: { nasce: (g) => { g.gente.forEach((p, i) => { p.bir = this.chi[i]; this.chi[i].p = p }) }, muore: () => { for (const c of this.chi) c.p = null }, dopo: () => vita.dopoGente(this.gruppo) }, gente: this.chi.map((c, i) => { const [x, z] = this.attesa(i); return { tipo: CHI[i][0], seme: CHI[i][1], x: x - G0.x, z: z - G0.z, giro: 0, fa: 'sta', gioca: true, recita: (p, dt) => this.recita(p, dt) } }) })
  }
  nuova() { this.punti = [0, 0]; this.mano = 0; this.primo = 0; this.comincia() } // si riparte da dove si è
  comincia() { this.pista.azzera(); this.turno = 0; this.ordine = this.primo ? [1, 0, 3, 2] : [0, 1, 2, 3]; this.fase = 'va'; this.da = 0; for (const c of this.chi) { c.u = -1; c.tirato = false; c.leva = 0; c.pre = 0 } }
  /** Dove aspetta chi non tira: di fianco alla corsia, dalla parte della riga. */
  attesa(i) { const P = this.pista; return [407.05 + 0.25 * (i & 1), P.linea() + P.verso * (0.7 + i * 0.95)] }
  /** Dove sta per terra il birillo di chi aspetta: davanti a destra, dove lo si prende chinandosi. Torna x, z e il giro. */
  posto(i) { const [x, z] = this.attesa(i), a = Math.atan2(0.5, this.pista.verso), s = Math.sin(a), c = Math.cos(a); return [x - c * 0.3 + s * 0.34, z + s * 0.3 + c * 0.34, a + Math.PI] }
  riga() { const P = this.pista; return [P.x - (P.verso > 0 ? -1 : 1) * LATO, P.linea() - P.verso * 0.72] }
  suona(che, x, z, forza) { vivo.manda('birilli', { che, x, z, forza }) }
  di(k, squadra) { const c = this.chi.find((q) => q.p && (squadra == null || q.squadra === squadra) && !(this.tu && q.i === 3)); if (c) this.voce.di(c.p, una(k), 2.8, 1.5) }

  offerta(x, z) {
    const M = this.vita.P.modo; if (M) return null; const P = this.pista, vicino = (a, b, r) => Math.hypot(x - a, z - b) < r
    if (this.tu) { const [a, b] = this.riga(); if (this.fase === 'tira' && this.ora().i === 3 && vicino(a, b, 3)) return { x: a, z: b, r: 3, prima: 1, nome: 'Tira il birillo', figura: 'mira', fai: () => this.tocca() } } else { const z0 = P.linea() + P.verso * 2; if (vicino(407.2, z0, 3.2)) return { x: 407.2, z: z0, r: 3.2, nome: 'Gioca ai birilli', figura: 'gara', fai: () => this.entra() } }
    for (const v of [1, -1]) { const Q = this.prova, l = CORSIE.z - v * TIRO.da; if (vicino(Q.x, l - v * 0.7, 2) && Q.fermi) return { x: Q.x, z: l - v * 0.7, r: 2, nome: 'Prova un tiro', figura: 'mira', fai: () => this.allena(v) } } return null
  }
  entra() { this.tu = true; this.chi[3].u = -1; this.nuova(); this.vita.avviso(`Coi blu, ${MANI} mani. Il più vicino al dado fa 3 punti, ogni altro della squadra 2`, 'info', 4600); this.segna(true); this.suona('entra', 407, this.pista.linea(), 1) }
  esce() { if (!this.tu) return; this.tu = false; if (this.vita.P.modo instanceof Tiro) this.vita.P.modo.lascia(); this.segna(false) }
  ora() { return this.chi[this.ordine[this.turno]] }
  tocca() { const c = this.chi[3]; return new Tiro(this.vita.P, this, this.pista, (v, s) => this.parte(c, v, s)) }
  allena(v) { const Q = this.prova; if (Q.verso !== v || Q.L.length > 4) { Q.verso = v; Q.azzera() } return new Tiro(this.vita.P, this, Q, (f, s) => { Q.lancia(Q.L.length & 1, f, s, 0.8); this.suona('parte', Q.x, Q.linea(), f / 6.4); this.guarda = true }) }
  parte(c, v, scarto) { const D = this.pista.dado; this.prima = { v: this.pista.conta().squadra, x: D.x, z: D.z }; this.ultimo = this.pista.lancia(c.squadra, v, scarto, 0.4 + Math.random(), this.pista.x, c.i); this.ultimo.giro = this.pista.verso > 0 ? Math.PI : 0; c.tirato = true; this.fase = 'scivola'; this.da = 0; this.suona('parte', this.pista.x, this.pista.linea(), v / 6.4); return this.ultimo }

  passo(dt, d) {
    this.t += dt; this.da += dt; this.voce.passo(dt); const suona = (a, x, z, f) => { if (a === 'urto') this.botta = true; this.suona(a, x, z, f) }; this.pista.passo(dt, suona); this.prova.passo(dt, suona)
    if (this.guarda && this.prova.fermi) { this.guarda = false; const D = this.prova.dado, q = this.prova.L.at(-1); this.vita.avviso(`A ${Math.round(Math.hypot(q.x - D.x, q.z - D.z) * 100)} centimetri dal dado`, 'info', 2400) }
    if (!this.gruppo.pronto) return; const lontano = Math.hypot(d.x - 409, d.z - CORSIE.z) > 48; if (this.tu && (lontano ? (this.via = (this.via ?? 0) + dt) : (this.via = 0)) > 8) this.esce()
    if (!this.tu && !lontano && this.fase === 'tira' && Math.hypot(d.x - 407, d.z - this.pista.linea()) < 7 && this.t > (this.poi ?? 0)) { this.poi = this.t + 26; this.di('entra') }
    const F = this.fase; if (F === 'va') { if (this.chi.every((c) => (this.tu && c.i === 3) || !c.p || c.p.rif.stato !== 'festa' || c.arrivato) || this.da > 28) { this.fase = 'tira'; this.da = 0 } }
    else if (F === 'tira') {
      const c = this.ora(); if (this.tu && c.i === 3) { const M = this.vita.P.modo; if (this.da > 0.1 && !this.detto) { this.detto = 1; this.vita.avviso('Tocca a te: vai alla riga', 'info', 2600) } if (!M && this.da > 16 && this.detto < 2) { this.detto = 2; this.di('tocca') } if (M) this.da = Math.min(this.da, 40); else if (this.da > 90) { this.vita.avviso('Hanno finito senza di te', 'info', 2400); this.esce() } return } this.detto = 0
      if (!c.p || c.p.rif.stato !== 'festa') { if (this.da > 6) { this.da = 0; c.tirato = true; this.dopo() } return } if (c.u < 0 && c.arrivato && c.leva >= 1 && c.pre >= 1 && this.da > 1.5) { c.u = 0; c.colpo = this.pista.mira(c.squadra, c.bravo) } else if (c.u >= 0) { const era = c.u; c.u += dt; if (era < GESTO.molla && c.u >= GESTO.molla) { this.parte(c, c.colpo.v, c.colpo.scarto) } }
    } else if (F === 'scivola') { for (const c of this.chi) if (c.u >= 0) { c.u += dt; if (c.u > GESTO.fine) c.u = -1 } if (this.pista.fermi && this.da > 1.6) { const D = this.pista.dado, q = this.ultimo, l = Math.hypot(q.x - D.x, q.z - D.z), z = Math.abs(q.z - this.pista.linea()); if (q.chi === 3 && this.tu) this.vita.avviso(`A ${l < 1 ? Math.round(l * 100) + ' centimetri' : l.toFixed(1).replace('.', ',') + ' metri'} dal dado`, l < 0.8 ? 'bene' : 'info', 2200); if (l < 0.45) this.di('bello'); else if (this.botta) this.di('botta', q.squadra); else if (z < 19) this.di('corto', 1 - q.squadra); this.botta = false; this.dopo() } }
    else if (F === 'conta') { if (this.da > 3.6) { this.mano++; if (this.mano >= MANI && this.punti[0] !== this.punti[1]) { this.fase = 'fine'; this.da = 0; const v = this.punti[0] > this.punti[1] ? 0 : 1; this.vince = v; this.suona('fine', 407, CORSIE.z, 1); this.di('vince', v); if (this.tu) this.vita.avviso(`${v ? 'Vincono i blu' : 'Vincono i rossi'} ${Math.max(...this.punti)} a ${Math.min(...this.punti)}`, v ? 'bene' : 'info', 4600) } else { this.pista.verso *= -1; this.comincia(); if (this.tu) this.vita.avviso('Si cambia parte: ora si tira da qui', 'info', 2600) } } }
    else if (F === 'fine' && this.da > 9) { this.esce(); this.nuova() }
  }
  dopo() { if (++this.turno < 4) { this.fase = 'tira'; this.da = 0; return } const c = this.pista.conta(); if (c.squadra >= 0) { this.punti[c.squadra] += c.punti; this.primo = c.squadra; if (this.tu) this.vita.avviso(`${c.squadra ? 'Blu' : 'Rossi'} ${c.punti} punti · ${this.punti[0]} a ${this.punti[1]}`, c.squadra ? 'bene' : 'info', 3000) } this.suona('conta', this.pista.x, this.pista.casa(), c.punti / 9); this.fase = 'conta'; this.da = 0; this.scrive() }

  recita(p, dt) {
    const c = p.corpo, q = p.bir; if (!q) { AZIONI.sta(c, p.t, p.m); return } const fuori = this.tu && q.i === 3, tocca = (this.fase === 'tira' && this.ora() === q && !fuori) || q.u >= 0, mio = tocca && q.leva >= 1, [tx, tz] = mio ? this.riga() : fuori ? [406.2, CORSIE.z] : this.attesa(q.i), X = tx - G0.x, Z = tz - G0.z, k = c.k
    // di fianco alla corsia si va e si viene; alla riga ci si entra solo quando tocca
    let ax = X, az = Z; if (Math.abs(Z - c.z) > 0.5) { ax = CORRIDOIO - G0.x; if (Math.abs(ax - c.x) > 0.3) az = c.z } /* dietro la fila di chi aspetta, mai in mezzo a loro */ const dx = ax - c.x, dz = az - c.z, l = Math.hypot(dx, dz); q.arrivato = Math.hypot(X - c.x, Z - c.z) < 0.12; const porta = tocca && q.leva >= 1 && !q.tirato; q.tiene = false
    const PORTO = [0.34 * k, 0.76 * k, 0.05], TP = [0, 0.5, 0.87], tieni = (G, t, e = 0.92) => { afferra(c, 1, G, t, [-1, 0, 0.1], e); c.gomito(1, -0.55, -0.15, -0.8) }
    if (l > 0.08 && q.u < 0 && !(this.fase === 'va' && this.da < (3 - q.i) * 1.3) /* si cambia lato in fila, uno dopo l'altro */) {
      const v = Math.min(porta ? 1.15 : 1.45, 0.25 + l * 1.4), h = 1 - Math.exp(-dt * 5); c.vx += (dx / l * v - c.vx) * h; c.vz += (dz / l * v - c.vz) * h; c.x += c.vx * dt; c.z += c.vz * dt; c.giro += giro(Math.atan2(c.vx, c.vz) - c.giro) * Math.min(1, dt * 5); AZIONI.cammina(c, p.t, p.m)
      if (porta) { q.tiene = true; q.pende = 0.2; tieni([PORTO[0], PORTO[1], PORTO[2] + 0.02 * Math.sin(p.t * 5)], TP); c.T[B.sz] += 5; c.T[B.spR] -= 5 } return // quattro chili e mezzo tirano giù la spalla
    }
    c.vx = c.vz = 0; const alza = tocca && q.leva < 1, verso = mio ? (this.pista.verso > 0 ? 0 : Math.PI) : Math.atan2(0.5, this.pista.verso); c.giro += giro(verso - c.giro) * Math.min(1, dt * 4); AZIONI.sta(c, p.t, p.m); const D = this.fase === 'scivola' && this.ultimo ? this.ultimo : this.pista.dado; c.guarda(D.x - G0.x, 0.1, D.z - G0.z, 0.85); const T = c.T
    if (alza) { // ci si china, si prende il manico, ci si rialza col peso
      if (q.arrivato && Math.abs(giro(verso - c.giro)) < 0.15) q.leva = Math.min(1, (q.leva ?? 0) + dt / 1.8); const u = q.leva ?? 0, g = liscio(0, 0.36, u) * (1 - liscio(0.52, 1, u)), s = Math.sin(c.giro), o = Math.cos(c.giro), [bx, bz] = this.posto(q.i), ex = bx - G0.x - c.x, ez = bz - G0.z - c.z, W = presaStock(-(ex * o - ez * s), 0, ex * s + ez * o, 0), su = liscio(0.5, 1, u); T[B.ginocchia] = 0.02 + 0.4 * g; T[B.sx] += 62 * g; T[B.brx] += 24 * g; T[B.bz] -= 0.1 * g; T[B.tx] -= 20 * g
      if (u > 0) { tieni(unisce(unisce([0.28 * k, 0.86 * k, 0.1], W.G, liscio(0, 0.4, u)), PORTO, su), unisce(W.t, TP, su), 0.3 + 0.62 * liscio(0.34, 0.46, u)); if (u > 0.3 && u < 0.6) subito(c, 1) } q.tiene = u >= 0.48; q.pende = 0.2 * su
    } else if (mio) {
      q.pre = Math.min(1, (q.pre ?? 0) + dt / 1.1); const O = q.O = gesto(q.u, q.O), w = liscio(0, 1, q.pre), g = O.giu * w, W = q.W = presaStock(O.x, O.y, O.z, O.pende, q.W); T[B.ginocchia] = 0.02 + 0.42 * g; c.ginocchio = 0.86 * g; T[B.sx] = 60 * g + 4; T[B.brx] = 22 * g; T[B.tx] = -36 * g; T[B.bz] = (0.02 + 0.3 * O.passo) * g; T[B.sy] = -O.torce * 57.3 * g; q.tiene = q.u < GESTO.molla && !q.tirato; q.pende = 0.2 * (1 - w) + O.pende
      const via = [0.3 * k, W.G[1] + 0.36 * O.lascia, W.G[2] + 0.1 * O.lascia]; if (q.u < GESTO.molla) { tieni(unisce(PORTO, W.G, w), unisce(TP, W.t, w)); if (q.u >= 0 || w > 0.97) subito(c, 1) } else if (O.su < 0.96) { const e = unisce(via, [0.27 * k, 0.84 * k, 0.08], O.su); tieni(e, unisce(W.t, [0, 0.2, 0.98], O.su), 0.9 - 0.62 * O.lascia) }
      if (g > 0.05) { const m = [0.17, 0.9 - 0.4 * g, 0.12 + 0.24 * g]; c.mano(0, m[0], m[1], m[2], 1); c.palmo(0, 0.05, -0.45, 0.9, 0, -0.9, -0.42); c.dita(0, 0.25, 0.2); c.gomito(0, 0.9, -0.1, -0.4) }
    } else { q.pre = 0; if (this.fase === 'conta' && this.pista.conta().squadra === q.squadra) T[B.sorriso] = 1 }
  }
  /** I birilli ancora da tirare stanno in fila di fianco alla riga; quello in mano segue la mano. */
  disegna(stock, dadi) {
    const V = this.vita, y = V.y, n = [0, 0], P = this.pista, metti = (s, x, h, z, r, p = 0) => { if (n[s] < 8) V.metti(stock[s], n[s]++, x, y + h, z, r, p) }; for (const Q of [P, this.prova]) for (const b of Q.L) if (!b.dado) metti(b.squadra, b.x, 0, b.z, b.giro)
    const M = V.P.modo, tiro = M instanceof Tiro ? M : null, mano = tiro?.inMano(); if (mano) metti(M.pista === P ? 1 : M.pista.L.length & 1, mano.x, mano.y, mano.z, mano.r, mano.p)
    for (const c of this.chi) { if (c.tirato) continue; if (c.tiene && c.p) { const g = c.p.corpo, a = presaVera(g, 1, c.mano ??= [0, 0, 0]) ?? presaStock(LATO, 0, 0.42, 0).G, O = stockDa(a, c.pende ?? 0, c.sk ??= {}), s = Math.sin(g.giro), k = Math.cos(g.giro); if (c.u < 0 && c.pre >= 1) O.y = 0; metti(c.squadra, g.x + G0.x - k * O.x + s * O.z, O.y, g.z + G0.z + s * O.x + k * O.z, g.giro + Math.PI, O.p) } else if (this.tu && c.i === 3) { if (tiro?.pista !== P) metti(1, P.x - P.verso * ATTESO, 0, P.linea() - P.verso * 0.32, P.verso > 0 ? Math.PI : 0) } else metti(c.squadra, ...(([x, z, r]) => [x, 0, z, r])(this.posto(c.i))) }
    if (tiro?.pista !== this.prova) for (const v of [1, -1]) if (!(this.prova.L.length > 1 && !this.prova.fermi && this.prova.verso === v)) metti(this.prova.L.length & 1, this.prova.x - v * ATTESO, 0, CORSIE.z - v * (TIRO.da + 0.32), v > 0 ? Math.PI : 0)
    let i = 0; for (const Q of [P, this.prova]) { const D = Q.dado; V.metti(dadi, i++, D.x, y, D.z, D.giro); V.metti(dadi, i++, Q.x, y, CORSIE.z - Q.verso * CORSIE.casa, 0.4) } dadi.count = i; dadi.instanceMatrix.needsUpdate = true; for (const s of [0, 1]) { stock[s].count = n[s]; stock[s].instanceMatrix.needsUpdate = true }
  }
  segna(si) { if (typeof document === 'undefined' || !document.createElement) return; if (si && !this.pt) { const e = this.pt = document.createElement('div'); e.id = 'punti-birilli'; e.style.cssText = 'position:fixed;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;padding:7px 16px;border-radius:12px;background:rgba(12,18,28,.62);color:#fff;font:600 19px/1.2 inherit;font-family:inherit;z-index:6;pointer-events:none'; document.body.append?.(e) } if (this.pt) this.pt.style.display = si ? 'flex' : 'none'; if (si) this.scrive() }
  scrive() { if (this.pt) this.pt.innerHTML = `<span style="color:#ff8d86">Rossi ${this.punti[0]}</span><span style="opacity:.8;font-weight:500">mano ${Math.min(MANI, this.mano + 1)} di ${MANI}</span><span style="color:#8fb9ff">${this.punti[1]} Blu</span>` }
}
