// Chi sta dietro al banco e chi ci si appoggia: le persone vere di src/persone.js con un copione, e le mani vere di src/mani-oste.js. Chi serve pulisce,
// asciuga i bicchieri, sistema la mensola, ti guarda; poi prende il bicchiere da sotto, stappa, versa, te lo spinge davanti e ritira i gettoni.
// Il copione dice dove deve stare ogni cosa; la mano ci va con la sua presa, e appena la stringe è la cosa che segue la mano.
// Tutto nel sistema del banco: +z verso chi ordina, il piano a 1,052.
import * as THREE from 'three'
import { labbra } from './labbra-voce.js'
import { AZIONI, B, liscio, vaga, canta, ridi } from './movimenti.js'
import { modello, riempi } from './cibi.js'
import { disegnabile } from './guardia.js'
import { materia, tornio, filo, fondiMaterie, ricco, velo, pezzo, poni, nuvole } from './scultura.js'
import { ManiOste, carica } from './mani-oste.js'
import { Abito, ABITI } from './abito-oste.js'
import { vesti } from './persone-guardaroba.js'
import * as CORPI from './persone-corpo.js'
import { calma } from './qualita.js'

export const PIANO = 1.052
/** Dove finisce quello che ordini, a portata della tua mano. */
export const DAVANTI = [0.12, 0.07]
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI
const QUI = { x: 0.08, y: 0.02, z: -0.47 }, VUOTO = {}
/** Chi serve: uno per gazebo (lana: i polsini di maglia), nell'ordine degli arredi (src/gazebi.js), col suo abito in ABITI. Nessuno rasato: i capelli sono scelti qui, non a caso. */
export const CHI = [
  { tipo: 'cameriere', seme: 2, chioma: 'corti', energia: 0.45, abito: true }, // Flecknerhütte: il norcino, barba piena rossiccia
  { tipo: 'cameriera', seme: 3, chioma: 'trecce', lana: 0xb7bfae, energia: 0.75, abito: true }, // Kalcheralm: la fornaia
  { tipo: 'tirolese', seme: 14, chioma: 'corti', barba: 'barbapiena', energia: 0.35, abito: true }, // Enzianhütte: il distillatore, col cappello
  { tipo: 'cameriera', seme: 10, chioma: 'ricci', lana: 0xe9dcc4, energia: 0.9, abito: true }, // Wasserfalleralm: la pasticcera
  { tipo: 'cameriere', seme: 10, chioma: 'corti', barba: 'pizzetto', energia: 0.7, abito: true }, // Ratschingser Stub'n
  { tipo: 'cameriera', seme: 28, chioma: 'lunghi', lana: 0x8c3a34, energia: 0.6, abito: true }, // Jaufenalm
  { tipo: 'cameriera', seme: 14, chioma: 'caschetto', lana: 0xe6ebf0, energia: 0.7, abito: true }, // Edelweisshütte
  { tipo: 'cameriera', seme: 31, chioma: 'lunghi', lana: 0xc9a25a, energia: 0.85, abito: true }, // Panorama-Hütte
  { tipo: 'tirolese', seme: 19, chioma: 'corti', energia: 0.4, abito: true }, // Saxnerhütte: brizzolato, senza cappello
  { tipo: 'cameriere', seme: 20, chioma: 'corti', barba: 'barbacorta', energia: 0.55, abito: true }, // Summit Mountain Club
  { tipo: 'tirolese', seme: 33, chioma: 'corti', energia: 0.3, abito: true }, // Midls Kostn: il nonno di casa
  { tipo: 'cameriere', seme: 26, chioma: 'corti', barba: 'baffoni', energia: 0.65, abito: true }, // Pizzeria zum Sepp: il pizzaiolo coi baffi
  { tipo: 'cameriera', seme: 27, chioma: 'caschetto', lana: 0x8a6a45, energia: 0.9, abito: true }, // Waldhütte
  { tipo: 'cameriera', seme: 17, chioma: 'ricci', lana: 0x4f6b57, energia: 0.75, abito: true }, // Tenne Lodges
]
/** Chi si appoggia al banco: uno per gazebo anche lui, coi capelli che escono dal berretto. */
export const OSPITI = [
  { tipo: 'montanaro', seme: 23, chioma: 'corti' }, { tipo: 'sciatrice', seme: 24 }, { tipo: 'nonno', seme: 25, chioma: 'corti' }, { tipo: 'montanaro', seme: 26, chioma: 'corti' }, { tipo: 'sciatrice', seme: 27 },
  { tipo: 'nonno', seme: 28, chioma: 'corti' }, { tipo: 'montanaro', seme: 29, chioma: 'corti' }, { tipo: 'sciatrice', seme: 30 }, { tipo: 'nonno', seme: 31, chioma: 'corti' }, { tipo: 'montanaro', seme: 32, chioma: 'corti' },
  { tipo: 'sciatrice', seme: 33 }, { tipo: 'nonno', seme: 34, chioma: 'corti' }, { tipo: 'montanaro', seme: 38, chioma: 'corti' }, { tipo: 'sciatrice', seme: 36 },
]
const COLORE = { bombardino: '#f0a21c', grappa: '#e6bd4c', te: '#b9530a', brule: '#4a0713', cioccolata: '#4a2413' }
const mescola = (a, b, k) => a + (b - a) * k

/** La bottiglia scura col suo tappo, e il bricco smaltato. */
function versatoio(bricco) {
  const P = bricco
    ? [materia(tornio([[0.001, 0.003], [0.062, 0.002], [0.07, 0.01], [0.068, 0.09], [0.05, 0.15], [0.046, 0.175], [0.05, 0.185], [0.046, 0.184], [0.042, 0.17], [0.001, 0.165]], { lati: 64, giri: 60 }), (x, y, z) => { const s = nuvole(x * 60, y * 60, z * 60, 3); return y > 0.178 || s > 0.79 ? [0.02, 0.03, 0.06] : [0.055, 0.13, 0.27] }, { ruvido: 0.2 }), materia(filo([[0.045, 0.16, 0], [0.1, 0.155, 0], [0.108, 0.09, 0], [0.066, 0.045, 0]], 0.008, 14, 36), '#16305c', { ruvido: 0.25 }), materia(filo([[-0.055, 0.1, 0], [-0.085, 0.13, 0], [-0.1, 0.178, 0]], 0.012, 16, 22), '#1f4478', { ruvido: 0.2 })]
    : [materia(tornio([[0.001, 0.004], [0.034, 0.001], [0.039, 0.008], [0.039, 0.14], [0.036, 0.165], [0.017, 0.205], [0.0128, 0.23], [0.0122, 0.275], [0.0148, 0.28], [0.0148, 0.292], [0.01, 0.293], [0.001, 0.29]], { lati: 56, giri: 70 }), '#2a1a08', { tipo: 'vetro', ruvido: 0.07 }), materia(tornio([[0.0393, 0.05], [0.0396, 0.052], [0.0396, 0.118], [0.0393, 0.12]], { lati: 56, giri: 24 }), (x, y, z) => { const a = Math.atan2(z, x), b = Math.min(y - 0.052, 0.118 - y), s = nuvole(x * 90, y * 90, z * 90, 2); if (b < 0.004 && b > 0.0025) return [0.42, 0.24, 0.08]; const m = Math.abs(((a + 7) % 1.5) - 0.75), h = (0.078 + 0.018 * (1 - m * 2.1) - y); return m < 0.45 && y > 0.07 && h > 0 ? (y > 0.088 ? [0.8, 0.8, 0.76] : [0.13, 0.22, 0.16]) : [0.8 - 0.16 * s, 0.72 - 0.17 * s, 0.53 - 0.18 * s] }, { ruvido: 0.9 })]
  const m = new THREE.Mesh(fondiMaterie(P), ricco()); m.castShadow = true; m.userData = bricco ? { nome: 'bricco', bocca: [-0.1, 0.178, 0] } : { nome: 'bottiglia', bocca: [0, 0.292, 0] }; return m
}
const sughero = () => { const m = new THREE.Mesh(materia(tornio([[0.001, 0], [0.0088, 0], [0.0095, 0.002], [0.0098, 0.014], [0.0125, 0.015], [0.0128, 0.024], [0.011, 0.027], [0.001, 0.0275]], { lati: 24, giri: 30 }), (x, y, z) => { const k = 0.7 + 0.5 * nuvole(x * 500, y * 500, z * 500, 3); return [0.56 * k, 0.36 * k, 0.18 * k] }, { ruvido: 0.85 }), ricco()); m.castShadow = true; return m }
/** Il filo di birra che scende dal becco: alto 1, si allunga. */
const getto = () => { const m = new THREE.Mesh(materia(tornio([[0.0032, -1], [0.0036, -0.5], [0.0048, -0.05], [0.0052, 0]], { lati: 12, giri: 12 }), '#e8a01c', { tipo: 'vetro', ruvido: 0.05 }), ricco()); m.visible = false; return m }
/** Lo strofinaccio a quadri: steso sotto la mano (0) o appallottolato (1). */
function straccio(palla) {
  const g = palla
    ? velo((u, v) => { const a = -u * PI * 2, b = (v - 0.5) * PI, r = 0.034 * (1 + 0.24 * Math.sin(a * 5 + 3 * Math.sin(b * 3)) * Math.cos(b) + 0.16 * Math.sin(b * 7 + a * 2)); return [Math.cos(b) * Math.cos(a) * r, Math.sin(b) * r * 1.5, Math.cos(b) * Math.sin(a) * r] }, 90, 60)
    : velo((u, v) => { const x = (u - 0.5) * 0.2, z = (v - 0.5) * 0.15, o = 1 + 0.12 * Math.sin(u * 13 + v * 5), b = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 9), h = Math.max(0, 0.5 * Math.sin(x * 130 + 4 * Math.sin(z * 30)) + 0.5 * Math.sin(z * 95 + 3 * Math.sin(x * 40))); return [x * o + 0.008 * Math.sin(v * 9), 0.0015 + b * 0.004 + 0.011 * h * b, z * o + 0.006 * Math.sin(u * 11)] }, 80, 64, false)
  const c = (x, y, z) => { const f = palla ? 260 : 230, q = (Math.sin(x * f + 2 * Math.sin(z * 30)) > 0.72 ? 1 : 0) + (Math.sin((palla ? y : z) * f) > 0.72 ? 1 : 0), k = 0.82 + 0.18 * nuvole(x * 240, y * 240, z * 240, 2); return q === 2 ? [0.4 * k, 0.03 * k, 0.03 * k] : q ? [0.62 * k, 0.24 * k, 0.22 * k] : [0.82 * k, 0.79 * k, 0.71 * k] }
  const m = new THREE.Mesh(materia(g, c, { ruvido: 0.95, doppio: !palla }), ricco()); m.castShadow = m.receiveShadow = true; return m
}
/** Il coltello da speck e il pezzo che si affetta. */
function affetta() {
  const G = new THREE.Group(), k = new THREE.Mesh(fondiMaterie([
    materia(pezzo(0.017, 0.024, 0.112, 0.007), '#5b3418', { tipo: 'legno', ruvido: 0.5, lungo: 2, scala: 2 }), ...[-0.03, 0.02].map((z) => poni(materia(tornio([[0.001, -0.0092], [0.0032, -0.009], [0.0032, 0.009], [0.001, 0.0092]], { lati: 14, duro: true }), '#c9a45a', { metallo: 1, ruvido: 0.3 }), [0, 0, z], [0, 0, PI / 2])),
    materia(velo((u, v) => { const z = -0.056 - 0.17 * v, h = 0.013 * (1 - 0.15 * v), a = -u * PI * 2, y = Math.sin(a), alto = v > 0.8 ? h * (1 - ((v - 0.8) / 0.2) ** 2 * 0.95) : h; return [Math.cos(a) * 0.0011 * (0.25 + 0.75 * (0.5 + 0.5 * y)), y > 0 ? y * alto : y * h * (v > 0.97 ? 1 - (v - 0.97) * 28 : 1), z] }, 28, 40), '#d3d8de', { metallo: 1, ruvido: 0.16 })]), ricco()); k.castShadow = true
  const s = new THREE.Mesh(materia(pezzo(0.082, 0.04, 0.05, 0.011), (x, y, z) => { const q = nuvole(x * 40, y * 130, z * 40, 3), b = y > 0.0155 || Math.abs(x) > 0.0385; return b ? [0.13, 0.06, 0.03] : q > 0.56 ? [0.86, 0.72, 0.6] : [0.46, 0.09, 0.075] }, { tipo: 'pasta', ruvido: 0.42 }), ricco()); s.castShadow = true; G.add(k, s); return { G, k, s }
}

/** L'orientamento della mano: dita verso d, pollice il più possibile verso su. */
const verso = (d, su = [0, 1, 0], q = new THREE.Quaternion()) => { const z = V(-d[0], -d[1], -d[2]).normalize(), y = V(...su).addScaledVector(z, -(su[0] * z.x + su[1] * z.y + su[2] * z.z)).normalize(); return q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)) }
const E = new THREE.Euler(), Q = new THREE.Quaternion(), QB = new THREE.Quaternion(), UNO = V(1, 1, 1), ASSE_Y = V(0, 1, 0), A = V(), C = V(), D = V(), M = new THREE.Matrix4(), OUT = { p: V(), q: new THREE.Quaternion() }
/** Per il manico, e se no come si può: con che presa la sinistra porta il bicchiere. */
const SCIOLTO = 1.9

export class Oste {
  constructor(G) {
    this.G = G; this.t = 0; this.fase = 'calmo'; this.da = 0; this.u = 0; this.presa = [V(), V()]; this.punto = null; this.cosa = null; this.impugna = V(-0.3, 0.8, -0.3); this.K = new ManiOste(G); this.gesto = null; this.gestoDa = 0; this.n1 = 0; this.parole = 0
    this.Mc = { p: V(), q: new THREE.Quaternion() }; this.Mv = { p: V(), q: new THREE.Quaternion() }; this.monete = null
  }
  /** Un altro rifugio, un'altra persona. */
  cambia(persone, n, terra) {
    if (!persone || (this.persone === persone && this.n === n)) return; this.via(); this.persone = persone; this.n = n
    const mio = () => this.persone === persone && this.n === n && !this.gruppo, abi = ABITI[n % ABITI.length], chi = { ...CHI[n % CHI.length], camicia: abi.camicia } /* i polsini degli uomini sono della loro camicia */, cuci = async () => {
      await (CORPI['caricaCorpi'] ?? CORPI.carica)(); if (!mio()) return null; const a = new Abito(vesti(chi.tipo, chi.seme, chi), abi); for (const attesa of a.cuce()) { await attesa; await calma(this.fetta?.()); if (!mio()) { a.via(); return null } }
      for (const da = performance.now(); !disegnabile(a.mesh) && performance.now() - da < 9000;) { await new Promise((r) => setTimeout(r, 40)); if (!mio()) { a.via(); return null } } // se no al primo arrivo si vede il corpo senza abiti
      return a }
    Promise.all([carica(), cuci()]).then(([, abito]) => {
      if (!abito) return; if (!mio()) return abito.via(); this.abito = abito
      this.gruppo = persone.gruppo({ G: this.G, nome: 'banco', suolo: (x, z) => (z > 0.33 ? terra() : QUI.y), seme: 11 + n, scene: { nasce: (g) => this.nasce(g) }, gente: [
        { ...chi, x: QUI.x, y: QUI.y, z: QUI.z, giro: 0, fa: 'sta', recita: (p, dt) => this.recita(p, dt) },
        { ...OSPITI[n % OSPITI.length], x: 1.04, y: terra(), z: 0.99, giro: -2.2, fa: 'siede', fa2: 'beve', m: { quota: 0.54, tavolo: 1.0, bicchiere: 1, centro: { x: 0, y: 1.5, z: 0.4 } }, cose: [['R', 'boccale']] },
      ] })
    }).catch((e) => console.warn('[oste]', e))
  }
  /** Appena nasce: le mani vere addosso, e dopo ogni posa del corpo le cose tornano in mano. */
  nasce(g) { const p = g.gente[0], c = p.corpo, quadro = c.quadro; this.K.nasce(p); this.abito.indossa(p); this.abito.mesh.userData.mani = () => (this.K.chi === p ? this.K.tutte : null); this.verso = 0; this.passoZ = QUI.z; c.quadro = (dt, riga) => { quadro.call(c, dt, riga); this.abito?.passo(); this.K.dopo(c); for (const l of [0, 1]) this.presa[l].copy(this.K.pezzi[l].mano.position) } }
  via() { const P = this.persone; if (this.gruppo && P) { const i = P.gruppi.indexOf(this.gruppo); if (i >= 0) P.gruppi.splice(i, 1); this.gruppo.via = true; if (this.gruppo.pronto) this.gruppo.spegni() } this.gruppo = null; this.abito?.via(); this.abito = null; this.K.via(); this.lascia(); this.ripone() }
  /** La persona c'è e sta al suo posto? Se scappa o non è ancora scesa dalla rete, le cose si muovono lo stesso. */
  get pronto() { const p = this.gruppo?.pronto && this.gruppo.gente[0]; return p && p.rif.stato === 'festa' && this.K.chi === p ? p : null }
  /** … e la scheda grafica ha finito di prepararlo: se si alza il nero adesso si vede subito, intero. */
  get visibile() { return this.vicino && !!this.abito?.mesh && [this.abito.mesh, this.pronto.maglie[0]].map((m) => disegnabile(m)).every(Boolean) }
  /** C'è e si vede vestito, anche se il suo corpo da vicino non è ancora cucito. */
  get presente() { const p = this.pronto; return !!p && !!this.abito?.mesh && disegnabile(this.abito.mesh) && p.maglie.some((m) => m && disegnabile(m)) }
  /** C'è, ed è già vestita da vicino. */
  get vicino() { const p = this.pronto; return !!p && !!p.maglie[0] && p.liv === 0 }
  fai(fase) { if (fase === this.fase && fase !== 'saluta') return; if (fase === 'saluta') { this.spillata = false; if (this.boccale) this.boccale.visible = false } if (fase !== 'calmo') this.passoX = QUI.x; this.fase = fase; this.da = this.t; if (fase !== 'calmo' || this.gesto === 'scaffale') this.cambiaGesto(fase === 'aspetta' ? 'appoggio' : null) }
  parla(testo) {
    this.parole = Math.min(3.2, 0.35 + 0.062 * testo.length)
    this.battuta = { testo, t: 0, dura: this.parole }
    return this.battuta
  }
  parlaOra(c, t) {
    const T = c.T, audio = labbra(this.battuta)
    if (audio) {
      T[B.bocca] = Math.max(T[B.bocca], 0.75 * audio.apertura)
      T[B.sorriso] = Math.max(T[B.sorriso], 0.35)
    } else if (this.parole > 0 && !this.battuta?.attendiAudio) canta(c, t * 2.3, 0.62)
    else return
    T[B.tx] += 2.5 * Math.sin(t * 5.1)
    T[B.stupore] = Math.max(T[B.stupore], 0.2 + 0.2 * Math.sin(t * 3))
  }

  /** Serve: `p` è il modello, già figlio del banco. soldi: i gettoni da ritirare. Torna quanti secondi ci vogliono. */
  servi(p, id, tipo, soldi = null) {
    this.lascia(); this.ripone(); this.cosa = p; this.id = id; this.tipo = tipo; this.u = 0; this.fai('serve'); p.visible = false; this.monete = soldi; this.tappo = null; this.stappa = false; let anticipo = 0
    if (tipo === 'bere') { const bricco = id !== 'bombardino' && id !== 'grappa'; this.vaso = bricco ? (this.bricco ??= versatoio(true)) : (this.bottiglia ??= versatoio(false)); this.vaso.visible = false; this.G.add(this.vaso); this.stappa = !bricco; anticipo = bricco ? 0.55 : 0; if (!bricco) { this.sughero ??= sughero(); this.tappo = this.sughero; this.G.add(this.tappo); this.tappo.visible = false }
      this.filo ??= new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0022, 1, 12, 8).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.12 })); this.filo.material.color.set(COLORE[id] ?? '#b9530a'); this.filo.visible = false; this.G.add(this.filo); riempi(p, 0) }
    this.affetta = id === 'tagliere'; if (this.affetta) { this.speck ??= affetta(); this.G.add(this.speck.k, this.speck.s); for (const f of p.userData.fette ?? []) f.visible = false }
    this.H = this.tempi(tipo, anticipo); return (this.dura = this.H.fine)
  }
  /** I tempi di questo servizio, in secondi. */
  tempi(tipo, a) {
    if (tipo === 'bere') return { su: 0.55, tappo: 0.72, via: 1.12, versa: 1.6 - a, basta: 2.2 - a, spinge: 2.42 - a, la: 2.86 - a, soldi: 2.95 - a, fine: 3.55 - a }
    if (tipo === 'mangia') { const f = this.affetta ? 1.75 : 0; return { su: 0.65, taglia: 0.78, spinge: 0.72 + f, la: 1.25 + f, soldi: 1.36 + f, fine: 1.95 + f } }
    return { su: 0.5, spinge: 0.45, la: 0.95, soldi: 1.05, fine: 1.6 }
  }
  lascia() { for (const o of [this.vaso, this.filo, this.tappo, this.speck?.k, this.speck?.s]) o?.removeFromParent(); const m = this.K.mani; for (const q of m) if (q.cosa && q.cosa !== this.suo) q.cosa = null; if (this.cosa?.userData.fette) for (const f of this.cosa.userData.fette) f.visible = true; this.vaso = this.tappo = this.cosa = null; this.versando = false }
  /** Il suo bicchierino, per il brindisi. punto: dov'è il tuo bicchiere, nel sistema del banco. */
  brinda(punto) { this.punto = punto; this.fai('brinda'); this.ripone(); this.suo ??= modello('grappa'); this.G.add(this.suo); riempi(this.suo, 0.9); this.suo.visible = false }

  passo(dt) {
    this.t += dt; this.u = this.t - this.da; this.parole -= dt; if (this.suo && this.fase !== 'brinda') { this.suo.visible = false; for (const m of this.K.mani) if (m.cosa === this.suo) m.cosa = null }
    if (this.fase === 'serve' && this.cosa) this.muovi(dt); else if (this.filo) this.filo.visible = false
  }
  /** Dove devono stare le cose in questo istante, mano o non mano. */
  muovi(dt) {
    const u = this.u, p = this.cosa, H = this.H, [X, Z] = DAVANTI, mano = this.pronto, K = this.K, tiene = (o) => mano && K.mani.some((m) => m.cosa === o), va = liscio(H.spinge, H.la, u), su = liscio(0.2, H.su, u)
    const metti = (o, T, scatto = 0) => { if (tiene(o)) return; if (!mano || scatto) { o.position.copy(T.p); o.quaternion.copy(T.q) } else { const k = 1 - Math.exp(-dt * 16); o.position.lerp(T.p, k); o.quaternion.slerp(T.q, k) } }
    if (this.tipo === 'bere') {
      this.Mc.p.set(mescola(0.02, X, va), PIANO - 0.3 * (1 - su), mescola(-0.13, Z, va)); this.Mc.q.setFromAxisAngle(ASSE_Y, mescola(-0.35, 0.55, va)); const nato = !p.visible; p.visible = u > 0.2; metti(p, this.Mc, nato)
      // la bottiglia aspetta in piedi finché non è stappata; poi la bocca sta sopra il bicchiere, il collo punta via da chi versa e il livello sale
      const W = this.vaso, U = W.userData, alto = this.id === 'grappa' ? 0.117 : 0.105, by = PIANO + alto + 0.045, piega = liscio(H.versa - 0.36, H.versa, u) * (1 - liscio(H.basta - 0.04, H.basta + 0.2, u)) * (this.stappa ? 1.72 : 0.92), giro = this.stappa ? 3.35 : 2.75, ci = liscio(H.versa - 0.42, H.versa - 0.06, u) * (1 - liscio(H.basta + 0.08, H.basta + 0.4, u)), giu = liscio(0.22, 0.6, u) * (1 - liscio(H.basta + 0.3, H.basta + 0.7, u))
      this.Mv.q.setFromEuler(E.set(0, giro, piega, 'YXZ')); const b = A.fromArray(U.bocca).applyQuaternion(this.Mv.q); this.Mv.p.set(mescola(-0.17, 0.02 - b.x, ci), mescola(mescola(0.68, PIANO + 0.004, giu), by - b.y, ci), mescola(-0.15, -0.13 - b.z, ci)); const prima = !W.visible; W.visible = u > 0.22 && u < H.basta + 0.75; metti(W, this.Mv, prima)
      const versa = u > H.versa && u < H.basta, pieno = liscio(H.versa, H.basta, u); this.versando = versa; this.filo.visible = versa; riempi(p, pieno)
      if (versa) { b.fromArray(U.bocca).applyQuaternion(W.quaternion).add(W.position); const fondo = p.position.y + 0.012 + (alto - 0.03) * pieno, s = 0.8 + 0.25 * Math.sin(u * 31); this.filo.position.set(b.x, b.y - 0.003, b.z); this.filo.scale.set(s, Math.max(0.01, (b.y - fondo) * Math.min(1, (u - H.versa) / 0.07)), s) }
      if (this.tappo) { const o = this.tappo, in_ = u < H.tappo + 0.12; o.visible = W.visible && u < H.via + 0.3; if (in_ || !mano) { o.quaternion.copy(W.quaternion); o.position.set(0, 0.279, 0).applyQuaternion(W.quaternion).add(W.position); if (!mano && !in_) o.visible = false } }
    } else if (this.tipo === 'mangia') {
      this.Mc.p.set(mescola(0.06, X, va), PIANO - 0.32 * (1 - su) + 0.035 * Math.sin(PI * va), mescola(-0.17, Z + 0.03, va)); this.Mc.q.setFromAxisAngle(ASSE_Y, mescola(0.05, 0.5, va)); const nato = !p.visible; p.visible = u > 0.2; metti(p, this.Mc, nato)
      if (this.affetta) { // una fetta per colpo
        const k = Math.max(0, Math.min(7, (u - H.taglia - 0.32) / 0.17)), n = Math.floor(k), { k: lama, s } = this.speck; p.userData.fette?.forEach((f, i) => { f.visible = i < n || u > H.spinge }); s.visible = u > 0.2 && u < H.spinge - 0.02; s.position.set(-0.066, 0.039, -0.028 + 0.0152 * Math.min(6, k) + 0.034).applyQuaternion(p.quaternion).add(p.position); s.quaternion.copy(p.quaternion); lama.visible = u > H.taglia - 0.35 && u < H.spinge + 0.25; if (!mano) lama.visible = false; this.colpo = k }
    } else { this.Mc.p.set(mescola(-0.05, 0.1, va), PIANO - 0.3 + 0.32 * su + 0.11 * va, mescola(-0.17, 0.07, va)); this.Mc.q.setFromAxisAngle(ASSE_Y, 0.55); const nato = !p.visible; p.visible = u > 0.15; if (!mano) metti(p, this.Mc, nato) }
    if (this.monete && !mano && u > H.fine - 0.1) this.incassa()
  }
  incassa() { for (const g of this.monete ?? []) g.visible = false; this.monete = null }

  // ───────── Le mani: ogni gesto dice dove
  /** Porta la cosa stretta in quel posto. T: { p, q }. gira: quanto la mano si gira attorno alla cosa, se è tonda. */
  porta(l, nome, T, w = 12, gira = 0) { M.compose(T.p, gira ? QB.copy(T.q).multiply(Q.setFromAxisAngle(ASSE_Y, gira)) : T.q, UNO); this.K.per(l, nome, M, OUT); this.K.va(l, OUT, w); return OUT }
  mette(l, x, y, z, q, forma, w = 9) { OUT.p.set(x, y, z); OUT.q.copy(q); this.K.va(l, OUT, w); this.K.vuole(l, forma) }
  /** Il palmo sul legno. */
  appoggia(l, x, z = -0.1, w = 8, alto = 0) { const s = l ? 1 : -1; M.compose(A.set(x + 0.01 * vaga(this.t * 0.3, l * 3 + 1), PIANO + alto, z + 0.008 * vaga(this.t * 0.26, l * 5)), Q.setFromAxisAngle(ASSE_Y, PI + s * 0.42), UNO); this.K.per(l, 'piano', M, OUT); this.K.va(l, OUT, w); this.K.vuole(l, 'piano') }
  ripone() { if (this.getto) this.getto.visible = false; if (this.spina) this.spina.rotation.x = -0.25; if (this.boccale) for (const m of this.K.mani) if (m.cosa === this.boccale) { m.cosa = null; this.boccale.visible = false } for (const o of [this.panno, this.pallotta, this.bicchiere]) if (o) { o.visible = false; for (const m of this.K.mani) if (m.cosa === o) m.cosa = null } }
  cambiaGesto(g) { this.ripone(); this.gesto = g; this.gestoDa = this.t; this.durata = 4.5 + 3.5 * Math.random(); this.verso = 0; this.passoZ = QUI.z; this.passoX = QUI.x; if (g === 'spilla') this.durata = 7.4 }
  /** Quello che fa fra un cliente e l'altro: mai due volte la stessa cosa di fila. */
  ozio(p, c, T, tu) {
    if (!this.gesto || this.t - this.gestoDa > this.durata) { const L = this.fase === 'aspetta' ? ['appoggio', 'asciuga', 'straccio'] : tu ? ['straccio', 'asciuga', 'appoggio'] : ['straccio', 'asciuga', 'scaffale', 'straccio', 'appoggio']; if (this.spina && !this.spillata && this.fase !== 'aspetta') L.push('spilla', 'spilla'); let g; do g = L[Math.floor(Math.random() * L.length)]; while (g === this.gesto); this.cambiaGesto(g) }
    const t = this.t, v = t - this.gestoDa, K = this.K
    if (this.gesto === 'straccio') {
      const o = (this.panno ??= straccio(false)); if (o.parent !== this.G) this.G.add(o); const a = v * (2.3 + 0.5 * vaga(t * 0.3, 4)), r = 1 + 0.35 * vaga(t * 0.7, 9), x = -0.24 + 0.13 * vaga(t * 0.35, 2) + 0.1 * r * Math.sin(a), z = -0.09 + 0.045 * r * Math.cos(a); T[B.sx] += 14; T[B.sy] += 6 * Math.sin(a) - 5; T[B.sz] += 2 * Math.sin(a); T[B.bx] += -0.02
      this.appoggia(1, x, z, 13, 0.011); this.appoggia(0, 0.4, -0.08); const k = 1 - Math.exp(-0.25); C.copy(K.mani[1].p); o.visible = v > 0.35; const px = C.x, pz = C.z + 0.02; if (v < 0.5) o.position.set(px, PIANO, pz); o.position.x += (px - o.position.x) * 0.6; o.position.z += (pz - o.position.z) * 0.6; o.position.y = PIANO; o.rotation.y += (0.3 * Math.sin(a * 0.5) - o.rotation.y) * k; if (tu) this.guarda = Math.sin(t * 0.55) > 0.1 ? 1 : 0; else c.guarda(x, PIANO, z, 0.55)
    } else if (this.gesto === 'asciuga') {
      const G = (this.bicchiere ??= modello('bombardino')), o = (this.pallotta ??= straccio(true)); for (const q of [G, o]) if (q.parent !== this.G) this.G.add(q); riempi(G, 0); G.visible = o.visible = v > 0.3; const luce = liscio(this.durata - 1.9, this.durata - 1.4, v) * (1 - liscio(this.durata - 0.5, this.durata - 0.1, v)), gi = 0.5 * Math.sin(v * 5.2) + 0.2 * vaga(t, 3)
      this.Mc.p.set(0.14 + 0.05 * luce, 1.2 + 0.3 * luce + 0.006 * Math.sin(v * 5.2), -0.2 + 0.02 * luce); this.Mc.q.setFromEuler(E.set(-0.35 + 0.35 * luce, -0.2, 0.75 * (1 - luce) + 0.12, 'YXZ')); this.porta(0, 'bombardino', this.Mc, 9); K.vuole(0, 'bombardino'); K.stringe(0, G, 'bombardino')
      A.set(0, 0.135 + 0.012 * Math.sin(v * 5.2 + 1), 0).applyQuaternion(this.Mc.q).add(this.Mc.p); const dentro = 1 - luce; this.mette(1, mescola(-0.12, A.x - 0.045, dentro), mescola(1.12, A.y - 0.01, dentro), mescola(-0.2, A.z - 0.012, dentro), verso([0.72, 0.1 + 0.25 * gi, 0.62], [-0.3 + 0.5 * gi, 1, 0.2]), 'straccio', 14); C.set(-0.032, -0.004, -0.03).applyQuaternion(K.pezzi[1].mano.quaternion).add(K.pezzi[1].mano.position); o.position.copy(C); o.quaternion.copy(K.pezzi[1].mano.quaternion)
      T[B.tx] += 6 * (1 - luce); this.guarda = luce > 0.3 || !tu ? 0 : Math.sin(t * 0.7) > -0.2 ? 1 : 0; if (!this.guarda) c.guarda(this.Mc.p.x, this.Mc.p.y + 0.06, this.Mc.p.z, 0.85)
    } else if (this.gesto === 'spilla' && this.spina) { // il boccale sotto il becco, piegato; la leva; la birra sale e la schiuma in cima
      const L = this.spina, G = (this.boccale ??= modello('birra')), F = (this.getto ??= getto()); for (const q of [G, F]) if (q.parent !== this.G) this.G.add(q); this.passoX = 0.92; this.spillata = true
      const sotto = liscio(0.7, 1.25, v), tira = liscio(1.5, 1.75, v) * (1 - liscio(4.1, 4.35, v)), pieno = liscio(1.75, 4.2, v) * 0.85 + 0.15 * (v > 1.8 ? liscio(1.8, 4.2, v) : 0), dritto = liscio(3, 4, v), posa = liscio(4.7, 5.5, v), bx = L.position.x, bz = L.position.z - 0.04, scorre = v > 1.7 && v < 4.25
      const T1 = this.Mc, inclina = 0.5 * sotto * (1 - dritto); T1.q.setFromEuler(E.set(0, PI - 0.55, inclina, 'YXZ')); C.set(0, 0.137, 0).applyQuaternion(T1.q); T1.p.set(mescola(mescola(0.5, bx - C.x + 0.012 * (1 - dritto), sotto), 0.6, posa), mescola(mescola(0.8, 1.272 - C.y - 0.02 * dritto, sotto), PIANO + 0.001, posa) + 0.05 * Math.sin(PI * posa), mescola(mescola(-0.2, bz - C.z, sotto), -0.02, posa))
      // la mano arriva un po' corta: si guarda dov'è davvero la bocca del boccale e si corregge, finché sta sotto il becco
      const sc = (this.scarto ??= V()); if (v < 0.5) sc.set(0, 0, 0); else if (sotto > 0.9 && posa === 0 && K.mani[1].cosa === G) { D.set(0, 0.137, 0).applyQuaternion(G.quaternion).add(G.position); sc.x += (bx - D.x) * 0.08; sc.z += (bz - D.z) * 0.08; sc.clampLength(0, 0.07) } T1.p.addScaledVector(sc, 1 - posa)
      if (v < 5.7) { G.visible = v > 0.35; this.porta(1, 'birra', T1, 13); K.vuole(1, 'birra'); if (v > 0.4) K.stringe(1, G, 'birra') } else { if (K.mani[1].cosa === G) { K.lascia(1); G.position.copy(T1.p); G.quaternion.copy(T1.q) } this.appoggia(1, 0.52, -0.14) }
      if (v < 4.6 && v > 0.5) { M.compose(C.set(0, 0.03, 0).applyQuaternion(L.quaternion).add(L.position), QB.copy(L.quaternion).multiply(Q.setFromAxisAngle(ASSE_Y, PI)), UNO); K.per(0, 'collo', M, OUT); K.va(0, OUT, 12); K.vuole(0, 'collo') } else this.appoggia(0, 1.16, -0.16)
      L.rotation.x = -0.25 - 0.62 * tira; riempi(G, pieno); F.visible = scorre; if (scorre) { const giu = G.position.y + 0.018 + 0.084 * pieno; F.position.set(bx, 1.304, bz); F.scale.set(1, Math.max(0.01, (1.304 - giu) * Math.min(1, (v - 1.7) / 0.08)), 1) }
      T[B.sx] += 7 * sotto; T[B.sz] += 3 * tira; if (v < 5.6) { this.guarda = 0; c.guarda(G.position.x, G.position.y + 0.09, G.position.z, 0.9) } else this.guarda = tu ? 1 : 0
    } else if (this.gesto === 'scaffale') { // si gira tutta verso la mensola e raddrizza le bottiglie
      const qui = v < this.durata - 1; this.verso = qui ? PI : 0; this.passoZ = qui ? -0.86 : QUI.z; const k = liscio(0.7, 1.4, v) * (1 - liscio(this.durata - 1.4, this.durata - 1, v)), n = Math.floor(v * 0.8), x = 0.32 - 0.137 * (n % 3), e = Math.sin(PI * Math.min(1, (v * 0.8 % 1) * 1.6)); T[B.sx] += 7 * k
      if (k > 0.05) { this.K.per(1, 'bottiglia', M.compose(A.set(x - 0.02, 1.40 + 0.017, -1.36 + 0.09 * (1 - e)), Q.setFromAxisAngle(ASSE_Y, 0.25), UNO), OUT); K.va(1, OUT, 8); K.vuole(1, e > 0.6 ? 'bottiglia' : 'brinda'); this.K.per(0, 'piano', M.compose(A.set(-0.12, 0.95, -1.33), Q.setFromAxisAngle(ASSE_Y, -0.3), UNO), OUT); K.va(0, OUT, 8); K.vuole(0, 'piano'); c.guarda(x, 1.75, -1.38, 0.9) } else for (const l of [0, 1]) this.fianco(c, l)
    } else { const k = 0.5 + 0.5 * vaga(t * 0.4, 2); T[B.sx] += 11 + 3 * k; T[B.sz] += 3 * vaga(t * 0.3, 8); this.appoggia(0, 0.37, -0.06); this.appoggia(1, -0.22, -0.06); this.guarda = 1; T[B.sorriso] = Math.max(T[B.sorriso], 0.4) }
  }
  /** Le mani giù, mentre ci si gira. */
  fianco(c, l) { const s = l ? -1 : 1, g = c.giro, x = s * 0.27, z = 0.08; this.mette(l, c.x + x * Math.cos(g) + z * Math.sin(g), 0.98, c.z - x * Math.sin(g) + z * Math.cos(g), verso([Math.sin(g) * 0.35, -1, Math.cos(g) * 0.35], [Math.sin(g), 0.3, Math.cos(g)]), 'sciolta', 7) }

  recita(p, dt) {
    const c = p.corpo, T = c.T, u = this.u, t = p.t, K = this.K; c.vx = c.vz = 0; const svolta = Math.atan2(Math.sin((this.verso ?? 0) - c.giro), Math.cos((this.verso ?? 0) - c.giro)); c.giro += svolta * Math.min(1, dt * 5); c.z += ((this.passoZ ?? QUI.z) - c.z) * Math.min(1, dt * 4); c.x += ((this.passoX ?? QUI.x) - c.x) * Math.min(1, dt * 3.6); c.fretta = this.fase === 'serve' || this.fase === 'brinda' ? 1.8 : 1
    AZIONI.sta(c, t, VUOTO); const e = p.gruppo.eroe, cosa = this.cosa, tu = Math.hypot(e.x, e.z) < 6 ? e : null; T[B.aperti] = 9; this.guarda = tu ? 1 : 0; c.gomito(0, 0.8, -1, -0.3); c.gomito(1, -0.8, -1, -0.3)
    if (tu) T[B.sorriso] = Math.max(T[B.sorriso], 0.25 + 0.2 * vaga(t * 0.3, 6))
    if (this.fase === 'serve' && cosa && u < this.dura + 0.4) this.serve(dt, u, c, T)
    else if (this.fase === 'brinda' && u < 3.4) this.alza(u, c, T)
    else if (this.fase === 'saluta' && u < SCIOLTO) { const k = liscio(0, 0.35, u) * (1 - liscio(1.5, SCIOLTO, u)), w = Math.sin(t * 8.5) * k; this.mette(1, mescola(-0.24, -0.3 + 0.05 * w, k), mescola(1.12, 1.56, k), mescola(-0.2, -0.16, k), verso([0.25 * w, 1, 0.15], [1, 0, 0.25]), 'saluto', 9); this.appoggia(0, 0.36); T[B.sorriso] = 0.95; T[B.bocca] = 0.16 * k; T[B.stupore] = 0.35 * k; T[B.sz] += 3 * k }
    else this.ozio(p, c, T, tu)
    this.parlaOra(c, t)
    if (tu && this.guarda) c.guarda(tu.x, tu.y + 1.56, tu.z, 0.95)
    K.guida(c, dt); if (this.vaso && K.mani[1].cosa === this.vaso) this.impugna.copy(K.mani[1].vP)
  }
  serve(dt, u, c, T) {
    const K = this.K, H = this.H, o = this.cosa, va = liscio(H.spinge, H.la, u), basso = 1 - liscio(0.2, H.su, u); T[B.sorriso] = 0.35; this.guarda = u < 0.15 || u > H.la ? 1 : 0; const soldi = this.monete?.length && this.monete[0].visible !== undefined
    if (this.tipo === 'bere') {
      const nome = this.id, W = this.vaso, vaso = W.userData.nome; T[B.sx] += 8 + 13 * basso + 9 * va; T[B.sz] += 3 * basso
      if (this.stappa && u > 0.6 && u < H.via + 0.34) { // via il tappo: lo stringe, tira, e lo mette giù
        const tira = liscio(H.tappo + 0.13, H.via, u), giu = liscio(H.via, H.via + 0.25, u), q = this.Mv; C.set(0, 0.279, 0).applyQuaternion(q.q).add(q.p); D.set(mescola(C.x, 0.2, giu), C.y + 0.075 * tira - 0.2 * giu, mescola(C.z, -0.2, giu)); M.compose(D, Q.setFromAxisAngle(ASSE_Y, PI + 0.55), UNO); K.per(0, 'sughero', M, OUT); K.va(0, OUT, 15); if (K.mani[0].cosa === o) K.lascia(0); if (u > H.tappo + 0.1 && u < H.via + 0.24) K.stringe(0, this.tappo, 'sughero'); else { if (K.mani[0].cosa) K.lascia(0); K.vuole(0, u > H.tappo ? 'sughero' : 'brinda') }
      } else if (u < H.la + 0.03) { this.porta(0, nome, this.Mc, u > 1 ? 15 : 14); K.vuole(0, nome); if (u > 0.2 && (!this.stappa || u < 0.6 || K.mani[0].p.distanceTo(K.mani[0].vP) < 0.02 || u > H.spinge - 0.1)) K.stringe(0, o, nome) } else { K.mani[0].cosa === o && K.lascia(0); this.ritira(H) }
      if (u < H.basta + 0.75) { this.porta(1, vaso, this.Mv, 15); K.vuole(1, vaso); if (u > 0.22) K.stringe(1, W, vaso) } else { if (K.mani[1].cosa === W) K.lascia(1); this.appoggia(1, -0.24) }
      const k = Math.min(1, W.rotation.z ? Math.abs(liscio(H.versa - 0.36, H.versa, u) * (1 - liscio(H.basta, H.basta + 0.2, u))) : 0); c.gomito(1, -1, -1 + 0.8 * k, -0.2); T[B.spR] += 8 * k; T[B.tz] += 4 * k; if (!this.guarda) { const f = this.stappa && u < H.via ? W.position : o.position; c.guarda(f.x, f.y + 0.12, f.z, 0.9) }
    } else if (this.tipo === 'mangia') {
      T[B.sx] += 8 + 13 * basso + 12 * va; const taglia = this.affetta && u > H.su + 0.02 && u < H.spinge - 0.06, tocca = u < H.la + 0.03
      if (taglia) {
        const { k: lama } = this.speck, k = this.colpo ?? 0, su = k > 0 && k < 7 ? Math.abs(Math.cos(PI * k)) : 1, z = -0.05 + 0.0152 * Math.min(6, k) + 0.012; if (K.mani[1].cosa === null || K.mani[1].cosa === o) K.lascia(1); C.set(-0.15 + 0.03 * Math.sin(PI * k * 2), 0.03 + 0.034 * su, z).applyQuaternion(o.quaternion).add(o.position); M.compose(C, Q.setFromAxisAngle(ASSE_Y, -PI / 2 + 0.08).premultiply(o.quaternion), UNO); K.per(1, 'coltello', M, OUT); K.va(1, OUT, 20); K.stringe(1, lama, 'coltello'); c.gomito(1, -1, -0.5, -0.3)
        C.copy(this.speck.s.position); this.mette(0, C.x + 0.055, C.y + 0.05, C.z + 0.005, verso([-0.78, -0.55, 0.28], [-0.2, 0.3, 1]), 'brinda', 14); T[B.tx] += 6; c.guarda(o.position.x - 0.06, PIANO, o.position.z, 0.95)
      } else {
        if (K.mani[1].cosa === this.speck?.k) K.lascia(1); const larga = this.id === 'tagliere' ? 0.122 : this.id === 'canederli' || this.id === 'selvaggina' ? 0.088 : 0.108, via = liscio(H.la, H.la + 0.2, u)
        for (const l of [0, 1]) { if (!l && !tocca) { this.ritira(H); continue } const s = l ? -1 : 1; if (l && u > H.la + 0.25) { this.appoggia(1, -0.24); continue } C.set(this.Mc.p.x + s * (larga + 0.012 + 0.05 * via), this.Mc.p.y + 0.016, this.Mc.p.z - 0.03 - 0.1 * via); this.mette(l, C.x, C.y, C.z, verso([-s * 0.38, -0.02, 0.92], [s * 0.72, 0.68, 0.15]), 'piatto', 14) }
        // il piatto sta fra le due mani
        if (tocca && u > 0.25 && !this.affetta) { const a = K.pezzi[0].mano.position, b = K.pezzi[1].mano.position; C.addVectors(a, b).multiplyScalar(0.5).setY((a.y + b.y) / 2 - 0.016); C.z += 0.03; if (C.y < PIANO && u > H.su) C.y = PIANO; const d = Math.min(1, C.distanceTo(this.Mc.p) / 0.12); o.position.lerp(C, 1 - d) }
        if (!this.guarda) c.guarda(o.position.x, PIANO + 0.05, o.position.z, 0.9)
      }
    } else {
      T[B.sx] += 8 + 13 * basso + 9 * va; const fatto = u > this.dura; this.mette(1, this.Mc.p.x - 0.02, this.Mc.p.y + 0.05, this.Mc.p.z - 0.04, verso([0.25, 0.1, 0.95], [0.25, 1, 0]), this.id, 13); if (u > 0.15 && !fatto) K.stringe(1, o, this.id); if (soldi && u > H.soldi) this.ritira(H); else this.appoggia(0, 0.38); if (u < H.la) c.guarda(o.position.x, o.position.y, o.position.z, 0.9)
    }
  }
  /** La sinistra copre i gettoni, li trascina e li fa sparire sotto il banco. */
  ritira(H) {
    const u = this.u - H.soldi, g = this.monete; if (!g?.length || !g[0].visible && !this.prese) { this.prese = false; this.appoggia(0, 0.37); return }
    const [x, z] = [0.29, 0.13], k = liscio(0.2, 0.5, u); this.appoggia(0, x + 0.05 * k, mescola(z + 0.035, -0.22, k), 17, 0.002); this.prese = u < 0.6; if (u > 0.22) for (const [i, o] of g.entries()) { if (!o.visible) continue; o.position.z = Math.min(o.position.z, this.K.pezzi[0].mano.position.z + 0.02 + 0.01 * i); if (o.position.z < -0.13 || u > 0.55) o.visible = false }
    if (u > 0.58) { this.incassa(); this.prese = false }
  }
  /** Il brindisi: il suo bicchierino va a toccare il tuo, poi lo butta giù. */
  alza(u, c, T) {
    const q = this.punto?.(A), su = liscio(0.05, 0.5, u) * (1 - liscio(0.85, 1.1, u)), be = liscio(1.1, 1.5, u) * (1 - liscio(2.15, 2.55, u)), K = this.K, W = this.suo, O = this.Mv, posa = liscio(2.6, 3, u); T[B.sorriso] = 0.85; T[B.sx] += 13 * su; this.appoggia(0, 0.38)
    O.p.set(-0.15, PIANO + mescola(0.12, 0.004, posa), -0.14); if (q && su > 0) O.p.lerp(C.set(q.x - 0.052, q.y - 0.045, q.z - 0.045 - 0.05 * (1 - liscio(0.42, 0.54, u))), su)
    const giu = be * (0.35 + 0.85 * liscio(1.45, 2, u)); O.q.setFromEuler(E.set(-giu, 0, 0)); if (be > 0) { c.posa.punto(D, 'Head', 0, 0.028, 0.115); C.set(0, 0.1155, -0.0185).applyQuaternion(O.q); O.p.lerp(D.sub(C), be); T[B.tx] -= 13 * be * liscio(1.5, 2, u); T[B.bocca] = 0.22 * be; T[B.sorriso] *= 1 - be; riempi(W, 0.9 * (1 - liscio(1.55, 2.05, u))) }
    W.visible = u > 0.03 && u < 3.3; this.porta(1, 'grappa', O, 13, 3.4); K.vuole(1, 'grappa'); if (u > 0.03 && u < 3.05) K.stringe(1, W, 'grappa'); else if (K.mani[1].cosa === W) K.lascia(1); T[B.spR] += 12 * su; this.guarda = be < 0.3 ? 1 : 0; if (u > 2.5) ridi(c, this.t, 0.55 * (1 - liscio(3, 3.4, u)))
  }
}
