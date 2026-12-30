import {prossima} from './zaino-armi.js'
// L'azione nel mondo aperto, tutta da qui: armi, cose da lanciare, sangue, paura, carabinieri. Gli altri file hanno solo agganci di una riga.
// Nella Scuola, nel giro senza fotocamera, nei primi passi e in gara non succede niente di tutto questo.
import * as THREE from 'three'
import { Armi, ARMI, protetto } from './armi.js'
import { Granate, LANCI } from './granate.js'
import { Sangue } from './sangue.js'
import { SangueMio } from './male-scena.js'
import { SuoniAzione } from './armi-suoni.js'
import { Panico } from './panico.js'
import { CorpiVeri } from './corpo-vero.js'
import { Fermo } from './fermo-scena.js'
import { FestaColpita } from './festa-colpita.js'
import { Mozzati } from './mozzato.js'
import { VerniceInGioco } from './vernice-gioco.js'
import { dice } from './gente-pista.js'
import { Carabinieri } from './carabinieri.js'
import { segnala } from './bambini-salvi.js' // UNITO: prossimità
import { Fucile } from './gesti.js'
import { cadi } from './caduta.js'
import { limita } from './corpo.js'
import { vivo } from './vivo.js'
import { Riquadro } from './azione-riquadri.js'

const sordo = () => ({ c: null, g: null })
export class Azione {
  constructor({ mondo, gente, festa, sorprese, giochi, gare }) {
    Object.assign(this, { M: mondo, gente, festa, sorprese, giochi, gare, t: 0, ferite: 0, dolore: 0, fucile: new Fucile(), gestiAccesi: true, io: { sangue: true } })
    this.suoni = new SuoniAzione(sordo()); this.sangue = new Sangue(mondo.scena, (x, z) => this.quota(x, z))
    this.armi = new Armi({ mondo, suoni: this.suoni }); this.granate = new Granate({ mondo, suoni: this.suoni }); this.granate.quota = (x, z) => this.quota(x, z); this.sangue.muri.mondo = mondo; this.sangue.muri.tronco = (o, v, max) => this.armi.tronco(o, v, max)
    this.veri = new CorpiVeri(mondo, this.sangue)
    this.panico = new Panico({ azione: this, gente, mondo, sangue: this.sangue, suoni: this.suoni }); this.carabinieri = new Carabinieri({ azione: this, mondo, gente, suoni: this.suoni }); this.fermo = new Fermo(this.carabinieri)
    this.festaColpita = new FestaColpita({ mondo, sangue: this.sangue, segna: (...a) => this.panico.segnaColpo(...a) })
    this.mozzati = new Mozzati({ mondo, sangue: this.sangue, quota: (x, z) => this.quota(x, z), righe: () => mondo.persone?.righe }); this.mozzati.via = (p) => (this.S?.d ? Math.hypot(p.x - this.S.d.x, p.z - this.S.d.z) : 0); this.mozzati.tonfo = (p) => this.suoni.neve?.(1 / (1 + this.mozzati.via(p) / 12))
    this.vernice = new VerniceInGioco({ mondo, gente, quota: (x, z) => this.quota(x, z), dice, tronco: this.sangue.muri.tronco, tuta: () => (this.tuta ??= this.cerca()), suoni: this.suoni }); this.armi.getto = (q) => this.vernice.getto(q); this.granate.vernice = (q) => this.vernice.scoppia(q) // finché nessuno spara vernice non costruisce niente
    this.festaColpita.mozzati = this.mozzati; this.riquadro = new Riquadro(this); this.armi.mostra = this.granate.mostra = () => this.riquadro.arma()
    this.armi.preso = (...a) => this.preso(...a); this.armi.rompi = (...a) => this.rompi(...a); this.armi.palla = (q) => this.granate.palla(q)
    vivo.su('comando', (c) => this.comando(c)); vivo.su('sparo', (e) => this.panico.sparo(e)); vivo.su('botto', (e) => this.panico.sparo({ ...e, botto: true }))
    giochi.cubi.armi = { trova: (S) => (this.puo(S) ? this.armi.trova(Object.entries(LANCI)) : null) }
    const cubo = giochi.cubo.bind(giochi); giochi.cubo = (e, S, A, G) => (e.tipo === 'arma' ? this.raccogli(e.id, S, A) : cubo(e, S, A, G))
  }
  /** Quello che sa la pagina: la memoria (`io`), la scena, come si salva. */
  collega({ io, scena, salva, vestiti }) { this.io = io; this.scena = scena; this.salva = salva; this.vestiti = vestiti; io.sangue ??= true; this.sangue.accendi(io.sangue); this.riquadro.prepara() }
  sanguina(si) { this.io.sangue = si; this.sangue.accendi(si); if (!si) this.mozzati.azzera() }
  /** Qui dentro si può fare sul serio? */
  puo(S) { return !!(S?.giro && !S.demo && !S.passi && !S.giro.salita && !this.gare.attiva && !this.gare.griglia) }
  quota(x, z) { return this.festaColpita.quota(x, z, this.scena?.trAp?.quota?.(x, z) ?? this.M.altezza(x, z)) }
  get occupato() { return !!(this.carabinieri.occupato || this.armi.miraOra || this.granate.premuto) }
  get tempo() { return this.vale ? Math.min(this.armi.lento, this.carabinieri.lento ?? 1) : 1 }

  raccogli(id, S, A) {
    const L = LANCI[id], O = ARMI[id] ?? L; this.crea(); if (L) this.granate.trova(id); else this.armi.dai(id); this.armi.uso = L && !(this.armi.arma && L) ? 'lancio' : 'arma'
    if (L) this.armi.uso = 'lancio'
    A.fatto?.('cubo'); A.avviso(`${O.nome}!`, 'info', 1500); this.riquadro.arma(true); if (!(this.spiegati ??= new Set()).has(L ? 'lancio' : 'arma')) { this.spiegati.add(L ? 'lancio' : 'arma'); A.voce.di(L ? `${O.nome}. Carica il braccio e tira` : `${O.nome}. Braccia avanti per mirare, tira indietro una mano per sparare`, { forza: false }) }
  }
  /** Dall'arma alle granate e ritorno. */
  scambia() {
    const A=this.armi,l=this.granate.ho
    if(!A.arma || (!l && A.zaino.length<2) || this.carabinieri.occupato || this.S?.fermati)return
    const q=prossima(A,l)
    this.posaArmi()
    if(q===l)A.uso='lancio'
    else A.equipaggia(q)
    this.riquadro.arma()
  }
  /** Dov'è la mano i (0 sinistra, 1 destra) adesso, nel mondo. */
  mano(i) { return this.A?.mano?.(i) }
  maniSu(S) { return !!this.vale && this.carabinieri.maniSu(S) }
  crea() { this.carabinieri.prepara(); if (this.fatto) return; this.fatto = true; this.armi.crea(this.M.scena); this.granate.crea(this.M.scena); this.sangue.sole = this.M.sole; this.armi.spari = this.sangue.spari; this.armi.sangue = this.sangue; this.sangue.spari.scalda() }
  comando(c) {
    if (!this.vale) return; if (c.che === 'usa' && c.giu && this.armi.arma && this.granate.ho && !this.giochi.cubi.ho) { this.scambia(); return }
    if (c.che === 'cambia') { if (c.giu) this.scambia(); return }
    if (c.che === 'resa') { this.carabinieri.resa(!!c.giu); return }
    const lancio = !!this.granate.ho && (this.armi.uso === 'lancio' || !this.armi.arma); this.granate.comando(c, lancio); if (!lancio) this.armi.comando(c)
  }

  /** Un colpo arrivato a qualcuno. c: { x, y, z, dir, forza, parte, quota } */
  preso(tipo, chi, c) { const v = 2.2 * c.forza; this.suoni.colpito(1 / (1 + c.dist / 40)); this.travolto(this.S, tipo, chi, { x: c.x, y: c.y, z: c.z, vx: c.dir.x * v, vy: 0.6 * c.forza, vz: c.dir.z * v, come: 'sparo', rosa: c.rosa, forza: c.forza, parte: c.parte, quota: c.quota, dir: c.dir, dist: c.dist }) }
  /** Qualcuno è stato preso da un colpo, da una palla, da uno scoppio. Bambini e scuola di sci: mai. */
  travolto(S, tipo, chi, e) {
    if (protetto(chi)) return false
    if (chi.tipo === 'eli') { this.carabinieri.colpito(chi, e, S); vivo.manda('reato', { tipo: 'sparo', x: S.d.x, z: S.d.z, gravita: 3 }); return true } // lamiera: scintille, niente sangue
    const sangue = e.come === 'sparo' || (e.come === 'botto' && e.k > 0.45), l = Math.hypot(e.vx, e.vz) || 1
    if (tipo === 'pupazzo') { this.rompi('pupazzo', chi, { x: e.vx / l, z: e.vz / l }); return true }
    let giu = tipo === 'animale' ? undefined : true // quanto è grave, un animale lo decide da sé
    if (e.come === 'botto' && this.M.mezzi?.investe.scoppio(S, tipo, chi, e)) { this.mozzati.dopoScoppio(this, tipo, chi, e); vivo.manda('reato', { tipo: 'ferito', x: e.x, z: e.z, gravita: 2, chi: tipo }); return true }
    if (tipo === 'gente') giu = this.panico.colpito(chi, e, S)
    else if (tipo === 'carabiniere') giu = this.carabinieri.colpito(chi, e, S)
    else if (tipo === 'festa') e.presa = this.festaColpita.colpita(chi, e)
    if (sangue && tipo === 'animale' && this.M.animali?.ferisce?.(chi, e, this.sangue)) { /* il punto vero sul pelo, schizzi e carne: animali-ferite.js */ } else if (sangue) { const D = { ...(e.dir ?? { x: e.vx / l, y: 0.1, z: e.vz / l }) }, f = e.presa?.f, fa = () => { const P = f && e.come === 'sparo' ? this.sangue.punti(f, D) : null, vero = P && Math.hypot(P.entra.x - e.x, P.entra.y - e.y, P.entra.z - e.z) < 1.3 ? P : null; this.sangue.schizzo(e.x, e.y, e.z, D.x, D.y, D.z, limita(e.forza, 0.5, 1.5), e.presa?.parte, vero); if (vero && e.forza > 0.7 && e.presa.parte !== 'braccio') this.sangue.zampilla(f, { x: -D.x * 0.7, y: 0.45, z: -D.z * 0.7 }, 1.1) }; if (f && e.come === 'sparo') this.sangue.poi(fa); else fa() } // il corpo colpito cambia posa subito: gli schizzi partono dalla ferita dov'è al fotogramma dopo
    vivo.manda('colpito', { chi: tipo === 'festa' ? 'gente' : tipo, rif: chi, x: e.x, y: e.y, z: e.z, vx: e.vx, vy: e.vy, vz: e.vz, come: e.come === 'botto' && tipo !== 'festa' ? 'sparo' : e.come, forza: e.forza, giu })
    if (e.come !== 'palla') vivo.manda('reato', { tipo: tipo === 'animale' ? 'animale' : 'ferito', x: e.x, z: e.z, gravita: tipo === 'carabiniere' ? 3 : tipo === 'animale' ? 1 : 2, chi: tipo })
    return true
  }
  rompi(tipo, chi, v) {
    const C = this.giochi.cubi, S = this.S, G = this.A?.gioco; if (chi.rotto) return
    if (tipo === 'pupazzo') { chi.rotto = 0.001; chi.spinta = [v.x * 12, v.z * 12]; C.sbuffo(chi.x, this.M.altezza(chi.x, chi.z) + 1, chi.z, 1.4, v.x * 6, v.z * 6); G?.splat() }
    else if (tipo === 'cubo') { chi.rotto = C.t; C.rompi(chi, { ...S.d, rotta: Math.atan2(v.x, -v.z), v: 5 }); G?.cubo(); this.A?.moneta(2) }
  }
  /** Sei stato colpito: rallenti, il bordo della vista si sporca, passa da solo. */
  ferito(S, quanto, x, z, come = 'sparo') {
    const d = S.d, dx = d.x - x, dz = d.z - z, l = Math.hypot(dx, dz) || 1; this.ferite = limita(this.ferite + quanto, 0, 1); this.dolore = 1; this.daDove = Math.atan2(-dx, dz) - d.rotta; d.scossa = Math.min(1.3, (d.scossa ?? 0) + 0.6); if (!d.caduta) d.v *= 0.72
    this.sangue.schizzo(d.x, (d.y ?? this.M.altezza(d.x, d.z)) + 1.1, d.z, dx / l, 0.1, dz / l, 0.6); this.tuaFerita(this.daDove); this.suoni.colpito(1); const steso = this.M.pedone?.postura, giaGiu = d.piedi && steso?.q > 1.3; steso?.colpito(); const giu = this.ferite > 0.72 && !d.caduta && !giaGiu && cadi(d, 'colpo', Math.random() < 0.5 ? -1 : 1); if (giu) this.ferite = 0.5
    vivo.manda('colpito', { chi: 'tu', rif: d, x: d.x, y: (d.y ?? 0) + 1.1, z: d.z, vx: dx / l * 2, vz: dz / l * 2, come, giu: !!giu })
  }

  /** Anche la tua tuta si macchia, dalla parte da cui è arrivato il colpo. `da` = angolo di chi spara rispetto a dove guardi (0 davanti, + a destra). */
  tuaFerita(da) {
    const m = this.tuta ??= this.cerca(); if (!m || !this.sangue.acceso) return; const g = m.geometry, D = g.attributes.disegno, N = g.attributes.normal, x = -Math.sin(da), z = Math.cos(da), gamba = Math.random() < 0.3, h = gamba ? 0.62 : 1.18 + 0.14 * Math.random(), lato = (Math.random() - 0.5) * 0.24; let meglio = -1, voto = -1e9
    for (let i = 0; i < D.count; i += 3) { const w = D.getW(i); if (gamba ? w > 0.5 : w < 0.5 || w > 1.5) continue; const v = N.getX(i) * x + N.getZ(i) * z - Math.abs(D.getY(i) - h) * 5 - Math.abs(D.getX(i) * z - D.getZ(i) * x - lato) * 2; if (v > voto) { voto = v; meglio = i } }
    if (meglio >= 0) this.sangue.segna(m, { x: D.getX(meglio), y: D.getY(meglio), z: D.getZ(meglio) }, gamba ? 0.075 : 0.095, 0, 0.3)
  }
  cerca() { let m = null; this.scena?.tu?.gruppo.traverse((o) => { if (o.isMesh && o.material?.userData?.tuta && o.material.userData.sangue) m ??= o }); return m }

  /** A ogni quadro nel mondo aperto, dopo il resto degli incontri. */
  passo(S, dt, A) {
    const d = S.d, vale = this.puo(S); this.S = S; this.A = A; this.t += dt; if (A.suono?.c && this.suoni.s !== A.suono) this.suoni.s = A.suono
    if (vale !== this.vale) { this.vale = vale; if (!vale) this.sospendi(S) }
    if (this.scena?.tu && d) (this.mio ??= new SangueMio(this.sangue)).passo(d, this.scena.tu, (x, z) => this.M.altezza(x, z), dt) // il male delle cadute e di ferisci(): male.js, male-scena.js
    if (!this.vernice.fatto && this.armi.arma?.id === 'vernice') this.vernice.crea() // appena la prendi: la scheda la prepara prima del primo spruzzo
    this.vernice.passo(dt, vale ? d : null); if (this.M.nevicata?.cade > 0.02) this.vernice.nevica(this.M.nevicata.scesa)
    this.sangue.passo(dt); this.granate.sfuma(dt); this.mozzati.passo(dt); if (!vale || !this.scena) { this.panico.passo(S, dt, 0); if (this.gare.attiva || this.gare.griglia) this.carabinieri.fermo(); return }
    // i gesti del corpo diventano gli stessi comandi del joystick
    if (this.gestiAccesi && S.m?.braccia && this.armi.arma && !this.giochi.cubi.ho?.gesto) for (const c of this.fucile.leggi(S.m)) { if (c.che === 'mira') { if (c.giu !== this.miraCorpo || c.giu) vivo.manda('comando', c); this.miraCorpo = c.giu } else vivo.manda('comando', c) }
    d.vesti ??= (p) => { this.armi.vesti(p); this.granate.vesti(p); this.carabinieri.vesti?.(p) }
    if (d.regia && !d.regia.azione) { const prima = d.regia; d.regia = (p, m) => { prima(p, m); this.armi.regia(d, p, m); this.carabinieri.regia?.(d, p, m) }; d.regia.azione = true; d.regia.palco = prima.palco }
    if (this.armi.arma) segnala({ x: S.d.x, z: S.d.z, r: 18, dura: 1, tipo: 'arma', daTe: true }) // UNITO: con un'arma in mano i bambini vengono messi al sicuro, diario claude-prossimita
    this.armi.scalda(dt, this.scena)
    if (this.fatto) { this.mozzati.scalda(); this.armi.bloccate = this.carabinieri.occupato; this.armi.passo(S, dt, this.scena, this.carabinieri.lista); this.granate.passo(S, dt, this.scena, this, (!this.armi.arma || this.armi.uso === 'lancio' || this.armi.kk < 0.05) && !this.giochi.cubi.ho); if (this.armi.mirino && this.granate.k > 0.3) this.armi.mirino.visible = false }
    if (this.armi.troppo && !((this.fermati = (this.fermati ?? 0) - dt) > 0)) { this.fermati = 25; A.avviso?.('Fermati per usare l’ottica', 'info', 2000) }
    { const q = this.M.pedone?.postura; if (q?.avviso) { A.avviso?.(q.avviso, 'info', 1800); q.avviso = null } else if (d.piedi && this.armi.fuoco?.ottica && !this.insegnato) { this.insegnato = true; A.avviso?.(`${this.G?.comandi?.segno?.('china') ?? ''} Un tocco: in ginocchio. Tieni premuto: sdraiato`, 'info', 4200) } }
    d.zoom = this.armi.zoom + (this.carabinieri.zoom ?? 0)
    // le tue ferite: gocce mentre scii, poi il fiato torna
    if (this.ferite > 0) { this.ferite = Math.max(0, this.ferite - dt * (this.ferite > 0.5 ? 0.03 : 0.05)); if (!d.caduta && d.v > 4) d.v -= d.v * this.ferite * 0.12 * dt; if (this.ferite > 0.15) { if (Math.random() < dt * 5 * this.ferite) this.sangue.gocciola({ x: d.x, y: (d.y ?? this.M.altezza(d.x, d.z)) + 0.8, z: d.z }, Math.sin(d.rotta) * d.v * 0.8, -Math.cos(d.rotta) * d.v * 0.8) } if (!this.ferite && this.tuta) this.sangue.pulisci(this.tuta) } this.dolore = Math.max(0, this.dolore - dt * 1.4)
    this.panico.passo(S, dt, 1); this.festaColpita.passo(dt); this.carabinieri.passo(S, dt, A); this.riquadro.passo(dt)
  }
  /** Sulla seggiovia: niente armi, i carabinieri ti perdono di vista. */
  salita(S, dt, A) { this.S = S; this.A = A; if (S.demo || S.passi) return; this.posaArmi(); this.vale = false; this.sangue.passo(dt); this.panico.passo(S, dt, 1); this.carabinieri.salita(S, dt, A); this.riquadro.passo(dt) }
  posaArmi() { this.armi.premuto = this.granate.premuto = this.miraCorpo = false; this.armi.voglia = this.armi.trattieni = 0; if (this.armi.mirino) this.armi.mirino.visible = false; if (this.granate.inMano) this.granate.inMano.visible = false; if (this.granate.punti) { this.granate.punti.count = 0; this.granate.cerchio.visible = false } this.fucile.azzera() }
  sospendi(S) { this.posaArmi(); this.armi.k = this.armi.kk = 0; if (S?.d) S.d.zoom = 0 }
  /** Quando si chiude il giro o si ricomincia: tutto come se niente fosse. */
  azzera() { this.sospendi(); this.armi.via(); this.granate.via(); this.vernice.via(); this.ferite = 0; this.mozzati.azzera(); this.panico.calma(); this.festaColpita.via(); this.carabinieri.azzera(); this.riquadro.arma(); this.riquadro.passo(0) }
  mappa(tela, mappa, x, z) { this.carabinieri.mappa(tela, mappa, x, z) }
}
