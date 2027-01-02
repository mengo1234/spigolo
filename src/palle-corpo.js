// La palla di neve contro una persona: dove tocca davvero, che cosa le fa, la neve che resta, la voce, e chi te ne rende una. Per la gente in pista, per quella dei rifugi e per te.
// I conti stanno in impatto-neve.js, la neve addosso in neve-attaccata.js. Le cadute sono quelle di sempre: caduta.js per te, panico.js con cedimento.js per gli altri.
import { disegnabile } from './guardia.js'
import * as THREE from 'three'
import { INDICE } from './persone-corpo.js'
import { protetto } from './armi.js'
import { cadi, PERCHE } from './caduta.js'
import { Colpo, corpoSemplice, giudica, mira, nelMondo, posaRiparo, posaTiro, sulCorpo, sulFotogramma, sullaPosa, TIRO, tocca } from './impatto-neve.js'
import { NeveAttaccata, schizza } from './neve-attaccata.js'
import { materiaNeve, pallaPigiata } from './palle-neve.js'
import { dice } from './gente-pista.js'
import { sue } from './voci-gente.js'
import { parlata } from './parlata.js'
import { traballa } from './scontro-festa.js'
import { vivo } from './vivo.js'
import { dalMuro } from './appoggio.js'

PERCHE.palla ??= 'Palla in pieno!'
const NIENTE = { get: () => undefined }
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b) => a + Math.random() * (b - a), verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), PI2 = Math.PI * 2
const V = new THREE.Vector3(), W = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), AVANTI = new THREE.Vector3(0, 0, 1), QB = new THREE.Quaternion()
/** Quello che dicono: mai la stessa due volte di fila (ci pensa parlata.js). */
export const VOCI = {
  ride: ['Bella mira!', 'Ah ah, presa in pieno!', 'Ok, questa era bella.', 'Va bene, uno a zero per te.', 'Mi hai fregato!'],
  bimbo: ['Ancora, ancora!', 'Adesso tocca a me!', 'Preso! Ne faccio una anch’io!', 'È fredda!'],
  protesta: ['Ehi. Ma sei serio?', 'Mi è finita nel collo.', 'Non fa ridere.', 'La smetti?', 'Ma quanti anni hai?', 'Ho la neve nel cappuccio.', 'Molto maturo.', 'E basta, dai.'],
  viso: ['Negli occhi, no!', 'Pff… in faccia, davvero?', 'Non vedo niente!', 'Ho la mascherina piena.'],
  caduta: ['Mi hai buttato giù!', 'Ma sei fuori? In velocità, poi.', 'Potevi avvisare, almeno.', 'Ho la neve anche negli scarponi.', 'Questa me la segno.'],
  vendetta: ['Adesso te ne tiro una io.', 'Guarda che te la rendo.', 'Aspetta che la pigio bene…', 'Tocca a me.', 'Prendi questa!'],
  insegue: ['Torna qui!', 'Scappa, scappa…', 'Tanto ti prendo!', 'In fondo ci arrivi anche tu!'],
  ancora: ['Un’altra e vengo lì.', 'Di nuovo?', 'Ancora tu.', 'Ce l’hai proprio con me.'],
  mancato: ['Accidenti.', 'La prossima non sbaglio.'],
  schivata: ['Mancato!', 'Troppo lento!', 'Ah ah, niente da fare.', 'Ci vuole altro!'],
  amico: ['Chi è stato?', 'Adesso siamo in due!', 'Ci sto anch’io!'],
}
/** Come la prende: quanto pesa ogni reazione. Il carattere è suo e non cambia. */
const INDOLI = [{ ride: 5, protesta: 1, vendetta: 3, insegue: 1 }, { ride: 0.6, protesta: 5, vendetta: 1.6, insegue: 0.6 }, { ride: 1.4, protesta: 1, vendetta: 5, insegue: 3 }, { ride: 2, protesta: 1.4, vendetta: 1, insegue: 0.5, niente: 2.4 }]
export const indoleDi = (n) => INDOLI[Math.floor(((n.i ?? 0) * 0.6180339 + 0.13) % 1 * INDOLI.length)]
/** Che cosa fa adesso: carattere, quante gliene hai già tirate, quello che ha fatto l'ultima volta (e l'ultimo prima di lui). */
export function scegliReazione(n, { volte = 1, fatte = [], ultima = null, puoTirare = true, scia = false, caduto = false, dado = Math.random }) {
  if (protetto(n)) return puoTirare && volte > 1 && dado() < 0.6 ? 'vendetta' : 'ride'
  const P = Object.entries(indoleDi(n)).map(([k, p]) => [k, p * (k === 'ride' ? 1 / volte * (caduto ? 0.6 : 1) : k === 'vendetta' ? (puoTirare ? 1 + 0.45 * (volte - 1) : 0) : k === 'insegue' ? (scia || caduto ? 1 + 0.4 * (volte - 1) : 0) : k === 'niente' && volte > 2 ? 0.3 : 1) * (fatte.at(-1) === k ? 0.12 : 1) * (ultima === k ? 0.55 : 1)])
  let r = dado() * P.reduce((s, q) => s + q[1], 0); for (const [k, p] of P) if ((r -= p) <= 0) return k; return 'protesta'
}

// ───────── Le ossa: il corpo vero a capsule, e la matrice di un osso
const OSSI = [['testa', 'Head', [0, 0.02, 0.02], 'Head', [0, 0.11, 0.02], 0.128], ['busto', 'Pelvis', null, 'Spine2', null, 0.155], ['spalle', 'L_UpperArm', null, 'R_UpperArm', null, 0.085, 'Spine2'], ...['L', 'R'].flatMap((l) => [['braccio', `${l}_UpperArm`, null, `${l}_Forearm`, null, 0.06], ['braccio', `${l}_Forearm`, null, `${l}_Hand`, null, 0.052], ['gambe', `${l}_Thigh`, null, `${l}_Calf`, null, 0.088], ['gambe', `${l}_Calf`, null, `${l}_Foot`, null, 0.068]])]
const ossa = (n) => { const o = n.ossuto ?? n.corpoVero; return o?.P && o.g?.parent && o.mix > 0.5 ? o : null }
function capsuleVere(o) {
  o.g.updateWorldMatrix(true, false); const w = o.g.matrixWorld, q = (nome, d) => { o.P.punto(V, INDICE[nome], ...(d ?? [0, 0, 0])); return V.applyMatrix4(w) }, L = []
  for (const [parte, a, da, b, db, r, osso] of OSSI) { const p = q(a, da), c = [parte, p.x, p.y, p.z]; const e = q(b, db); c.push(e.x, e.y, e.z, r, osso ?? a); L.push(c) } return L
}
const base = (m, o, x, y, z) => m.makeBasis(X.subVectors(x, o), Y.subVectors(y, o), Z.subVectors(z, o)).setPosition(o)
const E0 = new THREE.Vector3(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3(), E3 = new THREE.Vector3()
function telaioOsso(n, o, nome) { const i = INDICE[nome]; return (m) => { if (ossa(n) !== o || !o.g.visible || !n.vivo) return false; o.g.updateWorldMatrix(true, false); const w = o.g.matrixWorld; o.P.punto(E0, i, 0, 0, 0); o.P.punto(E1, i, 1, 0, 0); o.P.punto(E2, i, 0, 1, 0); o.P.punto(E3, i, 0, 0, 1); base(m, E0, E1, E2, E3); m.premultiply(w); return true } }

// ───────── Quello che una persona si porta dietro finché reagisce: le molle del colpo e il lancio. Lo leggono corpi-pista.js e corpo-vero.js.
class Addosso {
  constructor(n) { this.n = n; this.C = new Colpo(); this.tiro = null; this.mano = [0, 1, 0.3, 0]; this.fino = 0; this.rk = 0; this.rv = 0; this.lato = 1 }
  get vivo() { return this.C.vivo || !!this.tiro || this.fino > 0 || this.rk > 0.002 }
  /** Il riparo sale in fretta e scende con calma: una molla, mai uno scatto. */
  ripara(dt) { this.fino = Math.max(0, this.fino - dt); const m = this.fino > 0 && !this.n.azione?.terra ? 1 : 0, w = m ? 17 : 7, n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.rv += (w * w * (m - this.rk) - 2 * w * this.rv) * h; this.rk += this.rv * h } }
  scrivi(P, k = 1) { if (this.n.azione?.terra) return; posaRiparo(P, this.rk, this.lato, k); if (this.tiro) posaTiro(P, this.tiro.t, this.tiro.ferma, k, this.mano); if (this.palla) { const m = this.mano; this.palla.position.set(m[0], m[1], m[2]); this.palla.scale.setScalar(Math.max(0.001, 0.066 * m[3])) } if (this.C.vivo) sulCorpo(P, this.C, k) }
  viso(F) { const C = this.C; if (C.t < 0.5 && C.esito !== 'ride') { const q = 1 - C.t / 0.5; F.stupore = Math.max(F.stupore ?? 0, 0.8 * q); F.bocca = Math.max(F.bocca ?? 0, 0.5 * q); if (C.gesto === 'occhi') F.occhi = 1 } else if (C.gesto === 'occhi') F.occhi = 1; if (C.ri > 0.02) { F.sorriso = Math.max(F.sorriso ?? 0, C.ri); F.broncio = 0; F.bocca = Math.max(F.bocca ?? 0, C.ri * (0.35 + 0.25 * Math.sin(C.T * 21))) } }
}

export class PalleCorpo {
  constructor(cubi) { this.cubi = cubi; this.t = 0; this.mem = new WeakMap(); this.viste = new WeakMap(); this.attivi = new Set(); this.dopo = []; this.fila = []; this.lite = new Map(); this.decisi = new WeakMap(); this.schivano = new Set(); this.turno = 0; this.passa = this.vPassa = 0; this.ultimoTiro = -99; this.io = new Colpo(); this.colpo = [0, 0, 0, 0, 0, 0]; this.ultima = null; this.neve = new NeveAttaccata(cubi.scena, () => cubi.mondo?.fx) }
  get panico() { return this.S?.R?.extra?.azione?.panico ?? this.panicoProva }
  get tu() { return this.S?.R?.extra?.azione?.scena?.tu ?? this.tuProva }
  ricordo(n) { let r = this.mem.get(n); if (!r) this.mem.set(n, (r = { volte: 0, t: -99, fatte: [] })); return r }

  /** A ogni quadro, prima delle palle. */
  passo(dt, S, A, G) {
    this.t += dt; Object.assign(this, { S, A, G }); const d = S.d; this.aggancia(d); this.io.passo(dt)
    for (const n of this.attivi) { const a = n.addosso; a.C.passo(dt); a.ripara(dt); if (a.tiro) this.tira(n, a, dt); if (a.C.gesto && a.C.g > 0.85 && !a.pulita) { a.pulita = true; this.neve.scuoti(n, 0.6) } if (n.azione?.terra && !a.rotola) { a.rotola = true; this.dopo.push({ t: this.t + 0.35, fa: () => this.neve.scuoti(n, 0.8) }) } if (!a.vivo || !n.vivo) { this.attivi.delete(n); n.addosso = null } }
    for (let i = this.dopo.length - 1; i >= 0; i--) if (this.dopo[i].t <= this.t) this.dopo.splice(i, 1)[0].fa()
    if (this.io.gesto && this.io.g > 0.85 && !this.ioPulita) { this.ioPulita = true; this.neve.scuoti(this, 0.6) }
    if (d.caduta && !this.ioGiu) this.dopo.push({ t: this.t + 0.35, fa: () => this.neve.scuoti(this, 0.8) }); this.ioGiu = !!d.caduta
    this.schivate(); this.cerca = this.cerca > this.t ? this.cerca : 0; this.nevePistola(dt); this.neve.passo(dt); this.scossa(dt); this.inseguono(dt); this.scalda(dt); this.passano(dt); this.fermano(dt); { const o = S.R?.extra?.inGiro?.pugni?.verso?.o; if (d.piedi && o?.vivo && o.q) this.cubi.corsa(o) } /* chi hai nel mirino a piedi: la sua velocità si misura da quando carichi il braccio */ this.siGuardano(); this.turni()
  }

  // ───────── Dove tocca
  /** Le capsule del corpo di n in questo momento. */
  corpo(n) {
    const o = ossa(n); if (o) return capsuleVere(o); const y = n.y ?? this.cubi.altezza(n.x, n.z), alto = 1.76 * (n.bimbo ? 0.73 : 1), seduto = n.fai === 'seduto' || n.azione?.terra
    return nelMondo(corpoSemplice(seduto ? alto * 0.62 : alto, limita((n.basso ?? 0) * 0.8 + 0.15, 0, 1), !n.fermo), n.x, y, n.z, n.yaw ?? 0)
  }
  /** Un tratto di volo contro la gente: chi è stato preso e dove, o null. */
  trova(a, b, r, salta, arma = false) { // arma: la palla viene dallo sparaneve, e chi è protetto non lo tocca
    let meglio = null; for (const n of this.cubi.gente()) {
      if (!n.vivo || n === salta || (arma && protetto(n)) || n.g?.visible === false || Math.hypot(n.x - b[0], n.z - b[2]) > 1.9 + Math.hypot(b[0] - a[0], b[2] - a[2])) continue
      const h = tocca(this.corpo(n), a, b, r); if (h && (!meglio || h.u < meglio.h.u)) meglio = { n, h }
    } return meglio
  }
  /** Il punto del corpo verso cui va una palla ben tirata: quasi sempre il busto, a volte la testa. Lo sceglie quando parte. */
  mirino(n, q) { const L = this.corpo(n), c = L.filter((x) => x[0] === (q < 0.24 && !protetto(n) ? 'testa' : q < 0.42 ? 'spalle' : q < 0.86 ? 'busto' : 'gambe'))[0], k = q < 0.42 ? q % 0.2 * 5 : 0.75; return [c[1] + (c[4] - c[1]) * k, c[2] + (c[5] - c[2]) * k, c[3] + (c[6] - c[3]) * k] }

  // ───────── La palla è arrivata addosso a qualcuno
  /** Torna 'cade', 'sporco' o 'ride'. */
  prendi(n, h, v, { massa = 0.16, da = 'tu' } = {}) {
    const c = this.cubi, [wx, wz] = n.azione?.terra ? [n.azione.vx ?? 0, n.azione.vz ?? 0] : c.corsa(n), w = [wx, 0, wz], prot = protetto(n), yaw = n.yaw ?? 0, o = ossa(n), fx = c.mondo?.fx
    const E = giudica({ v, w, yaw, massa, parte: h.parte, pieno: h.pieno, curva: limita(n.curva ?? 0, -1, 1), aria: (n.alto ?? 0) > 0.15, protetto: prot }); E.punto = limita((h.x - n.x) * Math.cos(yaw) - (h.z - n.z) * Math.sin(yaw), -0.3, 0.3)
    schizza(fx, h, { x: h.nx, y: h.ny, z: h.nz }, v, w, E.forza); this.suono(E, Math.hypot(h.x - this.S.d.x, h.z - this.S.d.z), false)
    if (!prot) this.neve.attacca(n, o ? telaioOsso(n, o, this.osso(o, h)) : (m) => { if (!n.vivo || ossa(n)) return false; m.copy(n.g.matrixWorld); return true }, h, { x: h.nx, y: h.ny, z: h.nz }, v, E.forza)
    if (n.sta) { c.dico(n, null); return 'sporco' } // il rivale di una sfida: conta i punti lui
    const r = this.ricordo(n); r.da = da; if (da === 'tu') { r.volte = this.t - r.t > 150 ? 1 : r.volte + 1; if (!prot) this.chiama(n) } r.t = this.t; r.viso = E.viso; const giaGiu = n.azione?.terra || n.giu > 0
    if (!giaGiu) { const a = (n.addosso ??= new Addosso(n)); this.attivi.add(n); a.pulita = a.rotola = false; a.C.prendi(E); if (E.esito === 'caduta' && a.tiro) { a.tiro.via?.(); a.tiro = null } }
    let come = 'sporco'; if (!giaGiu && E.esito === 'caduta' && this.butta(n, E)) come = 'cade'; else if (!giaGiu) { if (E.esito === 'sbilancio') { if (n.vc) n.vc *= 1 - 0.1 * Math.min(1, E.k); n.sbilancia = Math.max(n.sbilancia ?? 0, 0.6) } this.dopo.push({ t: this.t + tra(0.5, 1) + (E.viso ? 0.5 : 0), fa: () => this.reagisci(n, { caduto: false }) }) }
    vivo.manda('colpito', { chi: 'gente', rif: n, x: h.x, y: h.y, z: h.z, vx: v[0] * 0.2, vy: 0, vz: v[2] * 0.2, come: 'palla', forza: E.forza, giu: come === 'cade', da }); return prot ? 'ride' : come
  }
  osso(o, h) { let m = null, d = 1e9; for (const c of capsuleVere(o)) { const t = limita(((h.x - c[1]) * (c[4] - c[1]) + (h.y - c[2]) * (c[5] - c[2]) + (h.z - c[3]) * (c[6] - c[3])) / ((c[4] - c[1]) ** 2 + (c[5] - c[2]) ** 2 + (c[6] - c[3]) ** 2 || 1), 0, 1), l = Math.abs(Math.hypot(h.x - c[1] - (c[4] - c[1]) * t, h.y - c[2] - (c[5] - c[2]) * t, h.z - c[3] - (c[6] - c[3]) * t) - c[7]); if (l < d) { d = l; m = c[8] } } return m }
  /** La figura con cui si cade è un'altra: finché la scheda grafica non l'ha pronta la guardia la tiene nascosta, e chi è colpito spariva. Falso: non ancora, e intanto è in fila. Col corpo vero addosso non serve. */
  siVede(n) {
    if (n.corpoVero?.mix > 0.5 || n.ossuto?.mix > 0.5) return true; const G = this.S.gente, paura = G?.forme?.paura; if (!paura || !G.F?.figura || this.viste.get(n) === paura) return true
    const si = disegnabile({ userData: {}, traverse: (f) => n.maglie.forEach((o, k) => f(Object.create(o, { geometry: { value: G.F.figura(n.i, k, n.taglia, paura)[0] } }))) }); if (si) this.viste.set(n, paura); return si
  }
  /** Chi ti sta attorno si prepara prima, uno ogni tanto: il più vicino che manca. */
  scalda(dt) {
    if ((this.poi = (this.poi ?? 0) - dt) > 0) return; this.poi = 0.2; const d = this.S.d, P = this.panico, paura = this.S.gente?.forme?.paura; if (!P || !paura) return; let n = null, m = 45
    for (const q of this.S.gente.lista) if (q.vivo && !q.servizio && this.viste.get(q) !== paura) { const l = Math.hypot(q.x - d.x, q.z - d.z); if (l < m && !protetto(q) && P.haForma(q)) { m = l; n = q } } if (n) this.siVede(n)
  }
  /** Giù in avanti, nel verso della corsa: la spinta va in alto sul busto e la velocità che aveva resta. */
  butta(n, E) {
    const y = n.yaw ?? 0, fs = Math.sin(y), fc = Math.cos(y), fianco = E.verso === 'fianco', av = fianco ? 0.5 : 1.7 + 0.5 * E.forza, la = fianco ? E.lato * 2.4 : E.sx * 0.7, vx = fs * av + fc * la, vz = fc * av - fs * la, P = this.panico
    if (P?.haForma(n) && !n.servizio && this.siVede(n)) {
      const U = { grado: 'cade', zona: E.parte === 'testa' ? 'testa' : E.parte === 'gambe' ? 'bacino' : 'busto', come: fianco ? 'fianco' : 'avanti', male: 0, danno: 0.3, lato: 'fianco', lui: E.lato, giro: E.sx * 0.8, rotoli: E.corre > 11 ? 1 : 0, ribalta: 0, parte: null, spinta: [vx, vz], palla: true }
      if (P.colpito(n, { vx, vy: 0.5, vz, come: 'scontro', forza: E.forza, k: 0.4, urto: U, corre: E.corre }, this.S)) { n.alto = 0; n.salto = null; /* preso a mezz'aria: la caduta sa già da che altezza parte, contarla due volte lo faceva scattare in su */ this.prestaSgrida(P); return true }
    }
    const A = this.S.gente; if (!A?.butta) return false; A.butta(n, E.lato, n.x - vx * 1.3, n.z - vz * 1.3); this.dopo.push({ t: this.t + 3.4, fa: () => this.reagisci(n, { caduto: true }) }); return true
  }
  /** Quando si rialza chi è stato buttato giù da una palla non fa la solita scenata: si tira su da com'era finito, lì dov'è, e poi reagisce a modo suo. */
  prestaSgrida(P) {
    if (P.palla) return; P.palla = true; const { sgrida, calmato } = P
    const alza = (n, a) => { const G = P.gente; for (let k = 0; k < 3; k++) { const q = G.dove(n, n.s); n.s = limita(n.s + (n.x - q[0]) * q[2] + (n.z - q[1]) * q[3], 1, n.q.lunga - 8) } const b = P.comincia(n, 'sgrida', { urto: a.urto, v: 0, senza: a.senza, cede: a.cede, perso: a.perso, dura: 1.7, pianta: a.pianta, muto: true }); if (b) { b.linea = undefined; if (a.perso?.via?.[0] && a.perso.via[1]) n.corpo.position.y = -0.055 } /* senza gli sci sotto, gli scarponi toccano la neve */ this.dopo.push({ t: this.t + tra(1.9, 2.3), fa: () => this.reagisci(n, { caduto: true }) }) }
    P.sgrida = (n, a) => (a.urto?.palla ? alza(n, a) : sgrida.call(P, n, a)); P.calmato = (n, a) => (a.terra && a.urto?.palla ? alza(n, a) : calmato.call(P, n, a)) // chi è lontano da te passa dritto di qui
  }

  // ───────── Come la prende
  reagisci(n, { caduto }) {
    if (!n.vivo || n.azione?.terra || n.giu > 0) return; const d = this.S.d, r = this.ricordo(n), dist = Math.hypot(d.x - n.x, d.z - n.z), ang = Math.abs(verso(n.yaw ?? 0, Math.atan2(d.x - n.x, d.z - n.z))), fermo = n.stato === 'fermo', seduto = n.fai === 'seduto', prot = protetto(n)
    const mio = (r.da ?? 'tu') === 'tu', puoTirare = mio && !seduto && dist < 26 && this.puo(n)
    let che = scegliReazione(n, { volte: r.volte, fatte: r.fatte, ultima: this.ultima, puoTirare, scia: mio && n.stato === 'scia', caduto: mio && caduto }); if (puoTirare && this.lite.size && !protetto(n) && (che === 'niente' || che === 'protesta') && Math.random() < 0.5) che = 'vendetta' /* quando si gioca in più d'uno si risponde più volentieri */; r.fatte.push(che); if (r.fatte.length > 3) r.fatte.shift(); this.ultima = che
    const parla = (k, s = 2.8) => { const L = sue(n, VOCI[k]).filter((t) => !parlata.detta(t, true)); return dice(n, L[Math.random() * L.length | 0], s, 2.35, 3, 'una palla di neve addosso') }, a = (n.addosso ??= new Addosso(n)); this.attivi.add(n)
    if (che === 'ride') { a.C.ride = tra(1.3, 2.2); if (!n.bimbo || Math.random() < 0.7) parla(prot && n.bimbo ? 'bimbo' : 'ride') }
    else if (che === 'protesta') { parla(caduto ? 'caduta' : r.viso ? 'viso' : r.volte > 1 && Math.random() < 0.6 ? 'ancora' : 'protesta'); if (fermo && !prot && !seduto && this.puoGirare(n) && Math.random() < 0.6) this.gira(n, tra(2.2, 3.4)) }
    else if (che === 'vendetta') { if (Math.random() < 0.7) parla(prot && n.bimbo ? 'bimbo' : 'vendetta', 2.2); this.inFila(n, 0); if (!prot) this.lite.set(n, 1 + (Math.random() * 2 | 0)) }
    else if (che === 'insegue') { if (Math.random() < 0.8) parla('insegue'); r.insegue = this.t + 16; (this.caccia ??= new Set()).add(n) }
  }
  /** Può tirartene una adesso? In piedi, col suo corpo, alla distanza giusta, e girato verso di te o capace di girarsi. */
  puo(n) { const d = this.S.d, l = Math.hypot(d.x - n.x, d.z - n.z); return n.vivo && !n.giu && !n.azione?.terra && !n.sta && n.fai !== 'seduto' && !!ossa(n) && l > 3 && l < 28 && !d.caduta && !this.S.giro?.salita && (this.angolo(n) < 1.2 || (n.stato === 'fermo' && this.puoGirare(n))) }
  /** Qualcuno ce l'ha con te adesso: chi raccoglie la neve lo fa in fretta. */
  get sottoTiro() { return this.fila.length > 0 || [...this.attivi].some((n) => n.addosso?.tiro) }
  angolo(n) { const d = this.S.d; return Math.abs(verso(n.yaw ?? 0, Math.atan2(d.x - n.x, d.z - n.z))) }
  // ───────── La battaglia: uno alla volta, chi aspetta ti tiene d'occhio, e chi è lì vicino può mettersi in mezzo
  inFila(n, fra) { if (!this.fila.some((q) => q.n === n)) this.fila.push({ n, da: this.t + fra, fino: this.t + fra + 7 }) }
  turni() {
    for (const n of this.lite.keys()) if (!n.vivo || Math.hypot(n.x - this.S.d.x, n.z - this.S.d.z) > 40) this.lite.delete(n)
    if (this.t - this.ultimoTiro < 12) for (const n of this.lite.keys()) if (n.stato === 'fermo' && n.quanto < (n.t ?? 0) + 3) n.quanto = (n.t ?? 0) + 3 // finché tu tiri, chi gioca non se ne riparte per la pista
    if (!this.fila.length) return; this.fila = this.fila.filter((q) => q.n.vivo && this.t < q.fino); for (const q of this.fila) q.n.guardaTe = Math.max(q.n.guardaTe ?? 0, 0.5)
    if (this.t < this.turno || [...this.attivi].some((n) => n.addosso?.tiro && n.addosso.tiro.t < TIRO.parte + 0.15)) return
    const i = this.fila.findIndex((q) => this.t >= q.da && !q.n.azione && !(q.n.addosso?.fino > 0) && this.puo(q.n) && this.sgombra(q.n)); if (i < 0) return
    const { n } = this.fila.splice(i, 1)[0], fermo = n.stato === 'fermo', volta = fermo && this.angolo(n) >= 1.2, a = (n.addosso ??= new Addosso(n)); this.attivi.add(n); if (volta) this.gira(n, TIRO.fine + 1.1); a.tiro = { t: volta ? -0.7 : 0, ferma: fermo, dolce: protetto(n) }; this.turno = this.t + tra(0.9, 2.2)
  }
  /** Chi sta fermo accanto a chi hai colpito: qualcuno ci sta, in tutto mai più di tre. Mai bambini, scuola e maestri. */
  chiama(n) { for (const q of this.cubi.gente()) if (q !== n && this.lite.size < 3 && q.vivo && q.stato === 'fermo' && !q.servizio && !protetto(q) && !this.lite.has(q) && !(this.ricordo(q).chiesto > this.t) && Math.hypot(q.x - n.x, q.z - n.z) < 9) { this.ricordo(q).chiesto = this.t + 20; if (Math.random() < 0.4 && this.puo(q)) { this.lite.set(q, 1 + (Math.random() * 2 | 0)); this.inFila(q, tra(1.2, 3)); this.parla(q, 'amico', 2) } } }
  parla(n, k, s = 2.2) { const L = sue(n, VOCI[k]).filter((t) => !parlata.detta(t, true)); return dice(n, L[Math.random() * L.length | 0], s, 2.35, 2, 'una battaglia a palle di neve') }
  /** Fra lui e te non c'è né un tronco, né un muro, né un'altra persona: un bambino vicino alla linea basta a fermarlo. */
  sgombra(n) {
    const d = this.S.d, y = (n.y ?? this.cubi.altezza(n.x, n.z)) + 1.6, a = [n.x, y, n.z], b = [d.x, (d.y ?? this.cubi.altezza(d.x, d.z)) + 1.2, d.z], X = b[0] - a[0], Z = b[2] - a[2], L = X * X + Z * Z || 1
    const vicina = (x, z, r) => { const t = ((x - a[0]) * X + (z - a[2]) * Z) / L; return t > 0.02 && t < 1.15 && Math.hypot(a[0] + X * t - x, a[2] + Z * t - z) < r }
    for (const q of this.cubi.gente()) if (q !== n && q.vivo && vicina(q.x, q.z, protetto(q) ? 1.6 : 0.6)) return false
    if (this.piccoli((p) => vicina(p.x, p.z, 1.6))) return false
    for (const q of this.cubi.mondo?.persone?.vicine?.((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.sqrt(L) / 2 + 2, []) ?? []) if (vicina(q.x, q.z, protetto(q) ? 1.6 : 0.6)) return false
    return !this.ostacolo(a, b, 0.7)
  }

  /** I bambini ai rifugi (persone.vicine li salta apposta): il primo che va bene, o undefined. */
  piccoli(prova) { for (const g of this.cubi.mondo?.persone?.gruppi ?? []) if (g.pronto) for (const { rif: p } of g.gente) if (protetto(p) && p.stato !== 'via' && prova(p)) return p }
  // ───────── Quello che ferma la palla prima di una persona
  /** Il primo tronco o muro fra a e b: { x, y, z, nx, ny, nz } o null. */
  ostacolo(a, b, ogni = 0.15) {
    const M = this.cubi.mondo, armi = this.S?.R?.extra?.azione?.armi, X = b[0] - a[0], Y_ = b[1] - a[1], Z_ = b[2] - a[2], l = Math.hypot(X, Y_, Z_); if (!(l > 1e-5 && l < 200)) return null /* anche se non è un numero: se no il giro qui sotto non finisce mai e il gioco si blocca */; const u = [X / l, Y_ / l, Z_ / l]
    const T = M?.foreste && M.min ? armi?.tronco?.({ x: a[0] - u[0] * 0.7, y: a[1] - u[1] * 0.7, z: a[2] - u[2] * 0.7 }, { x: u[0], y: u[1], z: u[2] }, l + 0.9) : null /* si parte da 70 cm più indietro: tronco() non vede niente nel primo mezzo metro */, n = { nx: -u[0], ny: 0.1, nz: -u[2] }
    if (T && T.t > 0.6 && T.t - 0.9 <= l) { const t = Math.max(0, T.t - 0.9); /* sulla corteccia, 20 cm prima del mezzo */ return { x: a[0] + X / l * t, y: a[1] + Y_ / l * t, z: a[2] + Z_ / l * t, ...n } }
    if (!M?.urto) return null; const F = M.foreste; M.foreste = NIENTE
    try { const duro = (x, y, z) => { const su = y - this.cubi.altezza(x, z); return su < 7 && (this.muro(x, z) || su < 2.2 && this.cosa(x, z)) }; if (duro(...a)) return null /* partita da dentro: accanto a un muro si tira lo stesso */; for (let s = Math.min(ogni, l); ; s = Math.min(l, s + ogni)) { const x = a[0] + u[0] * s, y = a[1] + u[1] * s, z = a[2] + u[2] * s; if (duro(x, y, z)) return { x: x - u[0] * ogni / 2, y, z: z - u[2] * ogni / 2, ...n }; if (s >= l) return null } } finally { M.foreste = F }
  }
  /** Una parete vera, senza il margine che il gioco tiene per le spalle di chi passa: se no la palla si rompeva mezzo metro prima. */
  muro(x, z) {
    const M = this.cubi.mondo; if (M.brecce?.rotti?.size && M.brecce.aperto(x, z)) return false
    for (const e of M.paese?.muri?.get(Math.floor(x / 32) * 8192 + Math.floor(z / 32)) ?? []) { const a = x - e.x, b = z - e.z; if (Math.abs(a * e.c - b * e.s) < e.w + 0.04 && Math.abs(a * e.s + b * e.c) < e.d + 0.04) return true }
    for (const c of M.case ?? []) { const a = x - c.p[0], b = z - c.p[1]; if (Math.abs(a) > 55 || Math.abs(b) > 55 || !c.terra) continue; const k = Math.cos(c.rot), s = Math.sin(c.rot), u = a * k - b * s, v = a * s + b * k; for (const r of c.terra.muri) if (!r.terrazza && dalMuro(r, u, v) < 0.04) return true }
    for (const i of M.impianti ?? []) { for (const p of i.piloni ?? []) if (Math.hypot(p.x - x, p.z - z) < 0.4) return true; for (const q of i.annessi ?? []) if (Math.hypot(q.x - x, q.z - z) < Math.min(q.D.w, q.D.d) / 2) return true }
    return false
  }
  /** Auto, cartelli, massi: di questi il gioco dà solo l'ingombro. Un mondo che non ha case sue (le prove) risponde con urto(). */
  cosa(x, z) { const M = this.cubi.mondo; return !!(M.paese ? M.paese.macchine?.urto(x, z) ?? M.paese.traffico?.urto(x, z) ?? M.segni?.urto?.(x, z) : M.urto(x, z)) }
  /** Il tratto di questo quadro delle palle tirate a mano, prima che cubi.js le muova: tronchi, muri, la gente dei rifugi, e chi si trova in mezzo a una palla che non era per lui. */
  fermano(dt) {
    const P = this.cubi.palle; for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; if (q.rotola) continue; q.r = 0.068 + 0.05 * Math.min(1, q.t) /* grande come quella in mano; lontano un filo di più, che si veda */; const a = [q.x, q.y, q.z], b = [q.x + q.vx * dt, q.y + (q.vy - 7.2 * dt) * dt, q.z + q.vz * dt], v = [q.vx, q.vy, q.vz], via = () => P.splice(i, 1); if (!Number.isFinite(b[0] + b[1] + b[2])) { via(); continue }
      const m = this.trova(a, b, 0.05, q.da)
      if (m) { if (!q.da) continue; if (protetto(m.n)) this.spacca(m.h, v); else this.prendi(m.n, m.h, v, { da: 'gente' }); via(); continue } // le tue le conta cubi.js, coi punti
      const o = this.ostacolo(a, b); if (o) { this.spacca(o, v, true); via(); if (q.da) this.mancata(q.da); continue }
      const piccolo = this.piccoli((p) => Math.hypot(p.x - b[0], p.z - b[2]) < 0.45 && b[1] > p.y && b[1] < p.y + (p.alto ?? 1.3)); if (piccolo) { this.spacca({ x: a[0], y: a[1], z: a[2], nx: 0, ny: 1, nz: 0 }, v); via(); continue } // gli scoppia davanti e basta
      if (this.festa(a, b, v)) via()
    }
  }
  /** Si rompe su una cosa dura: schizza di lato secondo quanto andava forte, e sul muro o sulla corteccia resta la neve. */
  spacca(o, v, resta = false) { const f = limita(Math.hypot(...v) / 17, 0.3, 1.4), n = { x: o.nx, y: o.ny, z: o.nz }; schizza(this.cubi.mondo?.fx, o, n, v, [0, 0, 0], f); if (resta) this.neve.attacca(o, (m) => { m.identity(); return true }, o, n, v, f); this.suono({ parte: 'busto', forza: f }, Math.hypot(o.x - this.S.d.x, o.z - this.S.d.z), false) }

  // ───────── La vede arrivare: si sposta se fa in tempo, se no si ripara. Di spalle non se ne accorge nessuno.
  siGuardano() {
    const G = this.S.R?.extra?.azione?.granate?.palle ?? []; for (const [L, g] of [[this.cubi.palle, 7.2], [G, 9.81]]) for (const b of L) if (!b.da && !b.rotola) {
      let D = this.decisi.get(b); if (!D) { this.decisi.set(b, (D = new Set())); this.ultimoTiro = this.t }
      for (const n of this.cubi.gente()) {
        if (D.has(n) || !n.vivo || n.giu || n.azione || n.sta || n.servizio || protetto(n)) continue; const x = n.x - b.x, z = n.z - b.z; if (x * x + z * z > 400) continue
        const w = this.cubi.corsa(n), vx = b.vx - w[0], vz = b.vz - w[1], V2 = vx * vx + vz * vz || 1, t = (x * vx + z * vz) / V2, V_ = Math.sqrt(V2), l = (x * vz - z * vx) / V_; if (t < 0.12 || t > 1.1 || Math.abs(l) > 0.7) continue
        const y = b.y + b.vy * t - g * t * t / 2 - (n.y ?? 0); if (y < 0 || y > 2.1) continue; D.add(n)
        const ang = Math.abs(verso(n.yaw ?? 0, Math.atan2(-x, -z))), lite = this.lite.has(n), a0 = n.addosso; if (ang > 1.5 || (a0?.tiro && a0.tiro.t > TIRO.presa - 0.3)) continue
        const pronto = tra(0.16, 0.34) * (lite ? 0.8 : 1.15), p = (n.fai === 'seduto' ? 0.15 : lite ? 0.72 : 0.34 + 0.1 * Math.min(3, this.ricordo(n).volte)); if (t < pronto + 0.1 || Math.random() > p) continue
        this.dopo.push({ t: this.t + pronto, fa: () => this.evita(n, b, [vx / V_, vz / V_], l, t - pronto) })
      }
    }
  }
  /** u: dove va la palla; l: da che parte gli passa; resta: secondi prima che arrivi. */
  evita(n, b, u, l, resta) {
    if (!n.vivo || n.giu || n.azione) return; const P = this.panico, s = Math.sign(l) || (Math.random() < 0.5 ? 1 : -1), manca = 0.95 - Math.abs(l), x = -u[1] * s, z = u[0] * s, px = n.x + x * (manca + 0.3), pz = n.z + z * (manca + 0.3)
    const spazio = () => !this.cubi.mondo?.urto?.(px, pz) && ![...this.cubi.gente()].some((q) => q !== n && q.vivo && Math.hypot(q.x - px, q.z - pz) < 0.85) && Math.hypot(this.S.d.x - px, this.S.d.z - pz) > 1
    this.radica(n); if (n.stato === 'fermo' && n.fai !== 'seduto' && !n.addosso?.tiro && resta > 0.24 && Math.random() < 0.75 && P?.schiva && spazio() && P.schiva(n, { x, z, manca, passo: limita(manca / Math.max(0.15, resta - 0.05), 1.8, 4), forte: 0 })) {
      const A = n.azione; A.palla = true; A.dura = Math.min(A.dura, 1.5); if (b.b?.o === n) b.b = null // chi si è spostato in tempo non attira più la palla
      this.schivano.add(n); return
    }
    const a = (n.addosso ??= new Addosso(n)); this.attivi.add(n); a.fino = resta + tra(0.3, 0.6); a.lato = s
  }
  /** Finita la schivata torna com'era, senza la scenata di chi ha rischiato con un'auto. Qualcuno ci ride su, qualcuno risponde. */
  schivate() { const P = this.panico; for (const n of this.schivano) { const A = n.azione; if (!n.vivo || !A?.palla || A.fa !== 'schiva') { this.schivano.delete(n); continue } if (A.t < A.dura - 0.06) continue; this.schivano.delete(n); P.calmato(n, A); if (Math.random() < 0.5) this.parla(n, 'schivata'); if (this.puo(n) && Math.random() < 0.45) { this.lite.set(n, 1); this.inFila(n, tra(0.3, 1.2)) } } }
  puoGirare(n) { return !!this.panico?.haForma(n) && !n.servizio && !protetto(n) }
  /** Prima di dargli una mossa: dev'avere un posto suo a cui tornare. Senza, panico.js lo faceva ripartire da un numero che non c'è, e spariva. */
  radica(n) { if (!Number.isFinite(n.scarto)) n.scarto = 0; if (n.stato === 'fermo' && !n.posto && n.q) this.S.gente?.postoQui?.(n) }
  gira(n, dura) { this.radica(n); const P = this.panico; P.comincia(n, 'sgrida', { urto: { palla: true, parte: null, male: 0 }, dura, pianta: true, muto: true, v: 0 }) }
  /** Chi ti corre dietro spinge un po' di più, e quando ti è vicino te la tira. */
  inseguono(dt) {
    const d = this.S.d; for (const n of this.caccia ?? []) {
      const r = this.ricordo(n); if (!n.vivo || this.t > r.insegue || n.azione || n.giu || this.S.giro?.salita) { this.caccia.delete(n); continue } if (n.stato !== 'scia') continue
      const dx = d.x - n.x, dz = d.z - n.z, l = Math.hypot(dx, dz), davanti = dx * Math.sin(n.yaw) + dz * Math.cos(n.yaw); if (davanti > 0 && l > 7) n.vc = Math.min(17, Math.max(n.vc ?? 0, (n.vc ?? 0) + dt * (l > 14 ? 2.2 : 1)))
      if (l < 17 && l > 3 && ossa(n) && davanti > l * 0.35 && !d.caduta && !n.addosso?.tiro) { this.caccia.delete(n); const a = (n.addosso ??= new Addosso(n)); this.attivi.add(n); a.tiro = { t: 0, ferma: false } }
    }
  }
  /** Il lancio di chi si vendica: la palla nasce fra le sue mani e parte da lì. */
  tira(n, a, dt) {
    const T = a.tiro, d = this.S.d, prima = T.t; T.t += dt; if (n.azione?.terra || n.giu > 0 || !n.vivo) { T.via?.(); a.tiro = null; return } const o = ossa(n), m = a.mano
    if (o) { o.g.updateWorldMatrix(true, false); W.set(m[0], m[1], m[2]).applyMatrix4(o.g.matrixWorld) } else W.set(n.x, (n.y ?? 0) + 1.5, n.z)
    if (o && T.t > TIRO.presa - 0.25 && !T.b && T.t < TIRO.parte) { const g = this.sfera ??= Object.assign(new THREE.Mesh(pallaPigiata(0.7), materiaNeve()), { castShadow: true }); g.scale.setScalar(0.001); o.g.add(g); a.palla = g; T.b = { x: W.x, y: W.y, z: W.z, r: 0.09, t: 0, a: 0, da: n }; T.via = () => { g.removeFromParent(); a.palla = null } } // in mano sta appesa al corpo, e quindi non trema mai
    if (a.palla) { const b = T.b; b.x = W.x; b.y = W.y; b.z = W.z; const fx = this.cubi.mondo?.fx; if (fx && m[3] > 0.15 && T.t < TIRO.pigia && Math.random() < dt * 40) fx.sp.lancia(b.x, b.y - 0.04, b.z, tra(-0.4, 0.4), 0.1, tra(-0.4, 0.4), tra(0.006, 0.014), 0, b.y - 3)
      if (prima < TIRO.parte && T.t >= TIRO.parte) { const l = Math.hypot(d.x - b.x, d.z - b.z), q = (T.dolce ? 0.5 : 0.22) + 0.016 * l, w = this.miaCorsa(d), y = (d.y ?? this.cubi.altezza(d.x, d.z)) + (T.dolce ? 0.95 : tra(1, 1.4)), M = mira([b.x, b.y, b.z], [d.x + tra(-q, q), y + tra(-q, q) * 0.5, d.z + tra(-q, q)], w, T.dolce ? 10 : 15 + 0.5 * Math.hypot(w[0], w[2])); b.vx = M[0]; b.vy = M[1]; b.vz = M[2]; b.massa = T.dolce ? 0.08 : 0.16; b.dolce = T.dolce; T.via(); T.via = null; this.cubi.palle.push(b); this.G?.lancio && Math.hypot(d.x - b.x, d.z - b.z) < 14 && this.G.soffio?.(700, 2000, 0.2, 0.12, { q: 1.4, attacco: 0.05 }) } }
    if (T.t > TIRO.fine) { a.tiro = null; const k = this.lite.get(n), gioca = this.t - this.ultimoTiro < 12; if (gioca || k > 0) { if (!gioca) this.lite.set(n, k - 1); this.inFila(n, tra(1, 3.4)) } else this.lite.delete(n) } // finché tu continui continua anche lui; se smetti, ne tira ancora una o due e basta
  }
  /** L'ha tirata e non ti ha preso. */
  mancata(n) { if (n.vivo && !n.azione?.terra && Math.random() < 0.4) dice(n, VOCI.mancato[Math.random() * VOCI.mancato.length | 0], 2, 2.35, 2, 'ti ha mancato con una palla di neve') }

  // ───────── Addosso a te
  miaCorsa(d) { const P = d.piedi; if (P) return [P.vx ?? 0, 0, P.vz ?? 0]; const r = d.corsa ?? d.rotta; return [Math.sin(r) * d.v, 0, -Math.cos(r) * d.v] }
  mie(d) {
    const T = this.tu, U = T?.punti; if (!U?.anche || !U.petto?.isVector3 || !U.testa || !T.gruppo.visible) return nelMondo(corpoSemplice(1.78, 0.3, !d.piedi), d.x, d.y ?? this.cubi.altezza(d.x, d.z), d.z, Math.PI - d.rotta)
    T.gruppo.updateWorldMatrix(true, false); const g = (p) => { V.copy(p).applyMatrix4(T.gruppo.matrixWorld); return [V.x, V.y, V.z] }, an = U.anche.isVector3 ? U.anche : null, a = an ? g(an) : g(E0.copy(U.anche[0]).add(U.anche[1]).multiplyScalar(0.5)), p = g(U.petto), L = [['testa', ...g(U.testa), ...g(E0.copy(U.testa).setY(U.testa.y + 0.05)), 0.14], ['busto', ...a, ...p, 0.165], ['spalle', ...g(E0.copy(U.petto).setX(U.petto.x - 0.13)), ...g(E0.copy(U.petto).setX(U.petto.x + 0.13)), 0.115]]
    for (const i of [0, 1]) { if (U.ginocchia?.[i]?.isVector3) { const k = g(U.ginocchia[i]); L.push(['gambe', ...a, ...k, 0.09]); if (U.cav?.[i]?.isVector3) L.push(['gambe', ...k, ...g(U.cav[i]), 0.07]) } if (U.gomiti?.[i]?.isVector3 && U.manine?.[i]?.isVector3) L.push(['braccio', ...g(U.gomiti[i]), ...g(U.manine[i]), 0.055]) } return L
  }
  /** Un tratto di volo contro di te. Vero se ti ha preso. */
  provaTe(b, a, c) {
    const d = this.S.d; if (this.S.giro?.salita || Math.hypot(d.x - c[0], d.z - c[2]) > 1.9 + Math.hypot(c[0] - a[0], c[2] - a[2])) return false
    const h = tocca(this.mie(d), a, c, 0.05); if (!h) return false; this.ricevi(h, [b.vx, b.vy, b.vz], b); return true
  }
  /** Una palla d'altri (sfide.js) che ti è arrivata vicino: la si porta sul corpo. */
  presa(b) { if (!this.S) return false; const d = this.S.d, L = Math.hypot(b.vx, b.vy, b.vz) || 1, C = [d.x, (d.y ?? b.y) + limita(b.y - (d.y ?? b.y), 0.5, 1.55), d.z], k = 1.2 / L, h = tocca(this.mie(d), [C[0] - b.vx * k, C[1] - b.vy * k, C[2] - b.vz * k], [C[0] + b.vx * k, C[1] + b.vy * k, C[2] + b.vz * k]); if (!h) return false; this.ricevi(h, [b.vx, b.vy, b.vz], { massa: 0.13 }); return true }
  ricevi(h, v, b = {}) {
    const d = this.S.d, w = this.miaCorsa(d), yaw = Math.PI - d.rotta, C = this.io, piedi = !!d.piedi, E = giudica({ v, w, yaw, massa: b.massa ?? 0.16, parte: h.parte, pieno: h.pieno, curva: limita(-(d.spigolo ?? 0) / 45, -1, 1), aria: !!d.aria && !piedi, protetto: !!b.dolce }), c = Math.cos(yaw), s = Math.sin(yaw); E.punto = limita((h.x - d.x) * c - (h.z - d.z) * s, -0.3, 0.3)
    if (E.esito === 'ride') { E.esito = E.corre > 1.6 ? 'sbilancio' : 'fermo'; E.k = 0.2 } if (E.esito === 'caduta' && (d.immune > 0 || piedi)) { E.esito = piedi ? 'fermo' : 'sbilancio'; E.k = 0.95; E.passo = piedi ? 0.4 : 0 }
    const n = { x: h.nx, y: h.ny, z: h.nz }; schizza(this.cubi.mondo?.fx, h, n, v, w, E.forza); this.suono(E, 0, true); this.neve.attacca(this, this.mioTelaio(h), h, n, v, E.forza); this.ioPulita = false; C.prendi(E)
    let giu = false; if (E.esito === 'caduta' && !d.caduta) { giu = cadi(d, E.verso === 'fianco' ? 'interno' : 'avanti', -E.lato); if (giu) { d.caduta.secco = 0.85; const e = d.eventi?.at(-1); if (e?.tipo === 'caduta') e.causa = 'palla' } }
    else if (E.esito === 'sbilancio' && !d.caduta) { d.torce = limita((d.torce ?? 0) - E.lato * 0.3 * E.k, -1.7, 1.7); d.rischio = Math.min(0.7, (d.rischio ?? 0) + 0.28 * E.k); d.v *= 1 - 0.05 * E.k }
    { const l = Math.hypot(v[0], v[1], v[2]) || 1, k = 1.5 * limita(E.forza, 0.4, 1.4) * (h.parte === 'testa' ? 1.25 : 1); this.colpo[1] += v[0] / l * k; this.colpo[3] += (v[1] / l - 0.25) * k * 0.7; this.colpo[5] += v[2] / l * k; for (const i of [1, 3, 5]) this.colpo[i] = limita(this.colpo[i], -2.4, 2.4) }
    if (this.tu && E.av < 0.25 && (h.parte === 'testa' || h.parte === 'spalle')) this.tu.schizzo = Math.max(this.tu.schizzo ?? 0, h.parte === 'testa' ? 1 : 0.45) // la lente sbianca e poi si pulisce da sola: sciatore.js
    vivo.manda('colpito', { chi: 'tu', rif: d, x: h.x, y: h.y, z: h.z, vx: v[0] * 0.1, vz: v[2] * 0.1, come: 'palla', giu }); this.esito = { E, giu }; return E
  }
  mioTelaio(h) {
    const T = this.tu; if (!T?.gruppo) return () => false; if (h.parte === 'testa' && T.testa) return (m) => { if (!T.gruppo.visible) return false; T.testa.updateWorldMatrix(true, false); m.copy(T.testa.matrixWorld); return true }
    const U = () => T.punti, i = this.ioLato(h), gamba = h.parte === 'gambe' && U()?.cav?.[i]?.isVector3, braccio = h.parte === 'braccio' && U()?.gomiti?.[i]?.isVector3 && U().manine?.[i]?.isVector3
    return (m) => { if (!T.gruppo.visible || !U()?.petto?.isVector3) return false; const u = U(), an = u.anche.isVector3 ? u.anche : E3.copy(u.anche[0]).add(u.anche[1]).multiplyScalar(0.5), o = gamba ? u.ginocchia[i] : braccio ? u.gomiti[i] : u.petto, giu = gamba ? u.cav[i] : braccio ? u.manine[i] : an; Y.subVectors(o, giu).normalize(); X.crossVectors(Y, AVANTI).normalize(); Z.crossVectors(X, Y); T.gruppo.updateWorldMatrix(true, false); m.makeBasis(X, Y, Z).setPosition(o).premultiply(T.gruppo.matrixWorld); return true }
  }
  ioLato(h) { const d = this.S.d; return (h.x - d.x) * Math.cos(d.rotta) + (h.z - d.z) * Math.sin(d.rotta) > 0 ? 1 : 0 }

  /** Il corpo di chi gioca: sugli sci passa da cubi.vesti, a piedi da qui. La camera dalla regia. */
  unaVolta(che) { this.fatte ??= {}; if (this.fatte[che] === this.t) return false; this.fatte[che] = this.t; return true } // se un altro si avvolge attorno, il colpo non si conta due volte
  aggancia(d) {
    const P = d.piedi; if (P && P.sopra && !P.sopra.palla) { const prima = P.sopra; P.sopra = Object.assign((F, p, dt) => { prima.call(P, F, p, dt); if (this.io.vivo && !d.caduta && this.unaVolta('passo')) sulFotogramma(F, this.io) }, prima, { palla: true }) }
    if (d.regia && !d.regia.palla) { const prima = d.regia; d.regia = Object.assign((p, m) => { prima(p, m); if (!this.unaVolta('camera')) return; const q = this.colpo; p.x += q[0]; p.y += q[2]; p.z += q[4]; m.x += q[0] * 1.9; m.y += q[2] * 1.9; m.z += q[4] * 1.9 }, prima, { palla: true }) }
  }
  vesti(p) {
    if (this.io.vivo && !p.scalzo) sullaPosa(p, this.io); const d = this.S?.d, prima = d?.dopoPosa; if (this.passa > 0.002 && prima && !prima.palla) d.dopoPosa = Object.assign((T) => { prima(T); this.bastone(T) }, { palla: true })
  }
  /** Con la palla nella destra tutti e due i bastoni stanno nella sinistra: appeso sotto la mano che tira sembrava impugnato insieme alla palla. */
  bastone(T) {
    const [a, b] = T.bastoni ?? [], k = this.passa; if (!a?.visible || !b?.visible || a.parent !== b.parent || T.caduto) return
    V.set(0.03, 0, 0.012).applyQuaternion(a.quaternion).add(a.position); b.position.lerp(V, k); QB.setFromAxisAngle(AVANTI, 0.05).premultiply(a.quaternion); b.quaternion.slerp(QB, k)
  }
  passano(dt) { const c = this.cubi, d = this.S.d, m = !d.caduta && !d.piedi && ((c.ho?.id === 'palla' || c.ho?.id === 'pallone') || c.tira != null) ? 1 : 0, G = [this.passa, this.vPassa]; const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { G[1] += (121 * (m - G[0]) - 22 * G[1]) * h; G[0] += G[1] * h } this.passa = limita(d.caduta ? 0 : G[0], 0, 1); this.vPassa = d.caduta ? 0 : G[1] }
  /** Un colpo solo, nel verso della palla, e la camera torna: niente tremolio. */
  scossa(dt) { const q = this.colpo; if (Math.abs(q[0]) + Math.abs(q[1]) + Math.abs(q[2]) + Math.abs(q[3]) + Math.abs(q[4]) + Math.abs(q[5]) < 1e-4) return q.fill(0); const k = Math.max(1, Math.ceil(dt * 120)), h = dt / k; for (let j = 0; j < k; j++) for (const i of [0, 2, 4]) { q[i + 1] += (-196 * q[i] - 24 * q[i + 1]) * h; q[i] += q[i + 1] * h } }

  // ───────── Il suono: giacca, casco, viso; vicino e lontano. Se suoni-gioco.js ha il suo (pallaAddosso), comanda lui.
  suono(E, dist, mio) {
    const G = this.G; if (!G) return; const k = limita(1 / (1 + dist / 9), 0, 1), dove = E.viso ? 'viso' : E.parte === 'testa' ? 'casco' : 'giacca', f = limita(E.forza, 0.35, 1.3); if (G.pallaAddosso) return G.pallaAddosso(dove, k, f, mio)
    if (!G.soffio) return G.splat?.(); const v = k * f, alto = 0.35 + 0.65 * k // lontano arriva solo la parte bassa
    if (dove === 'giacca') { G.soffio(950 * alto, 170, 0.17, 0.62 * v, { tipo: 'lowpass', q: 0.6, attacco: 0.003 }); G.scivola?.(120, 62, 0.1, 0.3 * v, 'sine') }
    else if (dove === 'casco') { G.soffio(2600 * alto, 700, 0.07, 0.4 * v, { q: 1.6, attacco: 0.002 }); G.scivola?.(430, 260, 0.06, 0.22 * v, 'triangle'); G.soffio(1300 * alto, 240, 0.2, 0.4 * v, { tipo: 'lowpass', attacco: 0.006 }) }
    else { G.soffio(2300 * alto, 320, 0.13, 0.62 * v, { tipo: 'lowpass', q: 0.9, attacco: 0.002 }); G.soffio(3800 * alto, 1500, 0.2, 0.12 * v, { q: 0.9, quando: 0.03 }) }
    if (mio) G.soffio(5200, 2400, 0.45, 0.07, { q: 0.8, quando: 0.12, attacco: 0.05 }) // la farina che ti ricade addosso
  }

  // ───────── Le palle tirate a piedi e quelle dello sparaneve (granate.js): stesso corpo, stesse regole
  nevePistola(dt) {
    const az = this.S?.R?.extra?.azione, G = az?.granate; if (G) G.corpoVero = true; if (!G?.palle?.length || !G.pronto) return
    for (let i = G.palle.length - 1; i >= 0; i--) {
      const q = G.palle[i]; let a = [q.x, q.y, q.z], vy = q.vy, preso = null; for (let k = 0; k < 4 && !preso; k++) { const h = dt / 4; vy -= 9.81 * h; const b = [a[0] + q.vx * h, a[1] + vy * h, a[2] + q.vz * h], v = [q.vx, vy, q.vz], m = this.trova(a, b, 0.045, null, true); if (m) { preso = true; this.prendi(m.n, m.h, v) } else preso = this.festa(a, b, v); a = b }
      if (preso) G.palle.splice(i, 1)
    }
  }
  /** La gente ai rifugi: è ferma, quindi non cade. Chi è in piedi traballa, tutti si ritrovano la neve addosso. */
  festa(a, b, v) {
    const P = this.cubi.mondo?.persone, l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (!P?.mira || l < 1e-5) return null; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l], m = P.mira(a[0], a[1], a[2], u[0], u[1], u[2], l + 0.05); if (!m || m.t > l + 0.05 || protetto(m.rif)) return null
    const n = { x: -u[0], y: 0.1, z: -u[2] }, h = { x: a[0] + u[0] * m.t, y: a[1] + u[1] * m.t, z: a[2] + u[2] * m.t, nx: n.x, ny: n.y, nz: n.z }; schizza(this.cubi.mondo.fx, h, n, v, [0, 0, 0], 1); this.suono({ parte: 'busto', forza: 1 }, Math.hypot(h.x - this.S.d.x, h.z - this.S.d.z), false)
    for (const g of P.gruppi ?? []) if (g.pronto) for (const p of g.gente) if (p.rif === m.rif && !p.fis && !p.regge && !p.corpo.siede) { const k = Math.cos(-g.angolo), s = Math.sin(-g.angolo), x = u[0] * 1.3, z = u[2] * 1.3; traballa(P, p, x * k + z * s, -x * s + z * k) } vivo.manda('ricordo', { rif: m.rif, fatto: 'spavento' }); return true
  }
  via() { this.neve.lista.length = 0; this.attivi.forEach((n) => { n.addosso?.tiro?.via?.(); n.addosso = null }); this.attivi.clear(); this.dopo.length = 0; this.fila.length = 0; this.lite.clear(); this.schivano.clear(); this.caccia?.clear(); this.colpo.fill(0) }
}
