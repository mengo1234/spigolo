import { Ostacoli } from './animali-ostacoli.js'
import { passaggio, attraversa } from './passaggio-fauna.js'
import { radure } from './radure.js'
// Gli animali di Racines: chi vive dove, cosa fa quando non c'è nessuno, come si accorge di te e come scappa, cosa succede a chi viene
// colpito. I corpi stanno in animali-corpo.js e animali-volo.js, il disegno in animali-disegno.js, i lupi in animali-branco.js.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { cadi } from './caduta.js'
import { Corpo, OSSO as K, limita, liscio, giro } from './animali-corpo.js'
import { Volatile } from './animali-volo.js'
import { Disegno, scaricaAnimale } from './animali-disegno.js'
import { SPECIE, TERRA, CIELO, PALCO } from './animali-specie.js'
import { Tracce, Ombre, IMPRONTA as I } from './animali-tracce.js'
import { Crollo } from './animali-crollo.js'
import { FeriteAnimali } from './animali-ferite.js'
import { Voci } from './animali-voci.js'
import { Branco } from './animali-branco.js'
import { Mucche } from './krampus-mucche.js'
import { inPiazza } from './lago-ghiaccio.js'
import { Spruzzi, GRANELLO, NUVOLA } from './spruzzi.js'

const ACCENDI = 270, SPEGNI = 340, VISTA = 420, TETTO = 46 // metri, e quanti a terra tutti insieme
// dove si mette ogni specie: quanti gruppi in tutta la zona, distanza minima fra due della stessa specie
const QUANTI = { cervo: [9, 330], capriolo: [15, 240], camoscio: [13, 260], stambecco: [8, 330], lepre: [26, 130], volpe: [7, 420], marmotta: [2, 700] }
const P = {}, morbido = (x) => x * x * (3 - 2 * x)
/** Un dado che esce sempre uguale: gli animali stanno dove li hai lasciati la volta prima. */
const dado = (seme) => () => { seme = (seme + 0x6d2b79f5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

const LEPRE = [[0.055, 0.16, 1], [-0.055, 0.15, 1], [0.012, -0.04, 0.55], [-0.014, -0.17, 0.55]] // le due dietro davanti a tutte, larghe; le due davanti in fila
export class Animali {
  /** libero(x, z): lontano da impianti e rifugi; occupa(x, z): dentro una via segreta o altro posto di gioco. */
  constructor(mondo, { libero = () => true, occupa = () => false, feste = [], base } = {}) {
    this.mondo = mondo; this.libero = libero; this.occupa = occupa; this.feste = feste; this.vivi = []; this.uccelli = []; this.gruppi = []; this.t = 0; this.sangue = true; this.notte = 0; this.attivo = true; this.quieto = false
    this.fondoOra = 0; this.suolo = (x, z) => mondo.altezza(x, z); this.affonda = () => this.fondoOra; this.me = { x: 1e9, y: 0, z: 1e9, v: 0, rotta: 0 }; this.lontanoDaPista = 0; this.tregua = 40; this.branchi = []
    const sole = mondo.volta?.material.uniforms?.uSole?.value ?? new THREE.Vector3(-0.56, 0.47, 0.68).normalize()
    this.disegno = new Disegno(mondo.scena); this.ferite = new FeriteAnimali(mondo.scena); this.tracce = new Tracce(mondo.scena, sole, this.suolo); this.ombre = new Ombre(mondo.scena, this.suolo); this.sp = new Spruzzi(mondo.scena, sole, 320); { const m = this.sp.m.material; m.uniforms.uLuce = this.luceNeve = { value: 1 }; m.fragmentShader = m.fragmentShader.replace('uniform sampler2D mappa;', 'uniform sampler2D mappa; uniform float uLuce;').replace('vec4(c,a)', 'vec4(c*uLuce,a)') } this.sole0 = mondo.sole?.intensity || 1; // la neve alzata dalle zampe si spegne col sole: di notte non fa puntini bianchi
    this.voci = new Voci(); this.sp.m.userData.senzaPiede = true
    this.boccone = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.12, 4, 10), new THREE.MeshStandardMaterial({ color: 0x7a2f1c, roughness: 0.45 })); this.boccone.visible = false; this.boccone.userData.senzaPiede = true; mondo.scena.add(this.boccone)
    this.semina(); PALCO.animali = this; this.mucche = new Mucche(mondo, this)
    this.pronto = this.scarica(base)
    this.ascolti = [vivo.su('sparo', (e) => this.spavento(e.x, e.z, 330, 'sparo')), vivo.su('paura', (e) => e.da !== this && this.spavento(e.x, e.z, e.r ?? 60, e.perche)), vivo.su('colpito', (e) => e.chi === 'animale' && !this.mondo.uccelli?.colpito(e) && this.colpito(e))] // i suoi li fa cadere uccelli.js
  }
  async scarica(base) { // uno per volta, in disparte: chi arriva prima si vede prima
    for (const n of ['capriolo', 'cervo', 'camoscio', 'gracchio', 'lupo', 'lepre', 'volpe', 'stambecco', 'aquila', 'cane', 'marmotta']) try { this.disegno.aggiungi(await scaricaAnimale(n, base), SPECIE[n]) } catch (e) { console.warn('animale', n, e.message) }
    return this
  }
  togli() { for (const f of this.ascolti) f(); this.mucche.libera(); if (PALCO.animali === this) PALCO.animali = null }

  // ───────── Dove vivono
  margine(x, z) { return this.mondo.piste.vicina(x, z, P).margine }
  pende(x, z, e = 3) { const M = this.mondo; return Math.hypot(M.grezza(x + e, z) - M.grezza(x - e, z), M.grezza(x, z + e) - M.grezza(x, z - e)) / (2 * e) }
  /** Un posto dove un animale può stare: fuori pista, lontano da muri, impianti, lago e vie di gioco. */
  sgombro(x, z, largo = 6) {
    const M = this.mondo; if (M.coperto(x, z) < 0 || this.margine(x, z) > -largo) return false
    if (M.paese?.occupato(x, z) || !this.libero(x, z) || this.occupa(x, z)) return false
    return !(M.paesaggio && Math.abs(x - M.paesaggio.centro[0]) < 160 && M.paesaggio.riva(x, z) < 4)
  }
  /** Quanto piace questo posto a questa specie, da 0 a 1. */
  habitat(n, x, z) {
    const M = this.mondo, q = M.grezza(x, z) + (M.M.h0 ?? 1800), c = Math.max(0, M.coperto(x, z)), p = this.pende(x, z), roccia = () => { let r = 0; for (let i = 0; i < 6; i++) r = Math.max(r, M.paesaggio.roccia(x + Math.cos(i) * 14, z + Math.sin(i) * 14) || 0); return r }
    const orlo = () => { let a = 0, b = 1; for (let i = 0; i < 8; i++) { const w = Math.max(0, M.coperto(x + Math.cos(i * 0.785) * 28, z + Math.sin(i * 0.785) * 28)); a = Math.max(a, w); b = Math.min(b, w) } return liscio(0.25, 0.6, a) * liscio(0.45, 0.12, b) }
    if (n === 'cervo') return orlo() * liscio(0.62, 0.35, p) * liscio(2150, 1950, q) * liscio(0.7, 0.3, c)
    if (n === 'capriolo') return orlo() * liscio(0.62, 0.30, p) * liscio(2080, 1850, q) * liscio(0.75, 0.35, c)
    if (n === 'camoscio') return liscio(0.28, 0.02, c) * liscio(1850, 1960, q) * limita(liscio(0.45, 0.75, p) + liscio(0.15, 0.5, roccia()), 0, 1) * liscio(1.35, 1.0, p)
    if (n === 'stambecco') return liscio(0.15, 0.01, c) * liscio(1960, 2080, q) * limita(liscio(0.42, 0.7, p) + liscio(0.15, 0.5, roccia()), 0, 1) * liscio(1.4, 1.05, p)
    if (n === 'lepre') return liscio(0.45, 0.15, c) * liscio(0.55, 0.30, p) * liscio(1550, 1700, q)
    if (n === 'volpe') return orlo() * liscio(0.6, 0.35, p)
    if (n === 'marmotta') { const gz = M.grezza(x, z + 6) - M.grezza(x, z - 6); return liscio(0.10, 0.01, c) * liscio(1900, 2020, q) * liscio(0.12, 0.22, p) * liscio(0.6, 0.42, p) * liscio(0.1, -1.2, gz) } // al sole di mezzogiorno
    return 0
  }
  semina() {
    const M = this.mondo, r = dado(20291), lungo = []
    for (const q of M.M.piste) for (let i = 1; i < q.p.length; i++) lungo.push([q.p[i - 1], q.p[i], q.w ?? 30]);
    const lontano = (n, x, z, d) => this.gruppi.every((g) => Math.hypot(g.x - x, g.z - z) > (g.s === n ? d : 45))
    for (const [n, [quanti, d]] of Object.entries(QUANTI)) {
      let fatti = 0
      for (let k = 0; k < quanti * 260 && fatti < quanti; k++) {
        let x, z // due su tre a tiro d'occhio dalle piste, gli altri dove capita
        if (r() < 0.67) { const [a, b, w] = lungo[Math.floor(r() * lungo.length)], t = r(), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = (r() < 0.5 ? -1 : 1) * (w / 2 + 22 + 95 * r()); x = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * o; z = a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * o }
        else { x = M.min[0] + 60 + r() * (M.max[0] - M.min[0] - 120); z = M.min[1] + 60 + r() * (M.max[1] - M.min[1] - 120) }
        const soglia = k > quanti * 170 ? 0.3 : 0.6; if (!lontano(n, x, z, d) || !this.sgombro(x, z, 14) || this.habitat(n, x, z) < soglia) continue
        if (M.case.some((c) => Math.hypot(c.p[0] - x, c.p[1] - z) < 95) || M.impianti.some((i) => Math.hypot(i.valle[0] - x, i.valle[1] - z) < 90)) continue
        if (M.paese) { let case_ = false; for (let i = 0; i < 24 && !case_; i++) { const e = i < 8 ? 20 : i < 16 ? 45 : 70, w = i * 0.785 + (i >> 3) * 0.4; case_ = !!M.paese.occupato(x + Math.cos(w) * e, z + Math.sin(w) * e) } if (case_) continue }
        const [a, b] = SPECIE[n].gruppo; this.gruppi.push({ s: n, x, z, x0: x, z0: z, n: a + Math.floor(r() * (b - a + 1)), seme: Math.floor(r() * 1e9), acceso: false, lista: [], verso: 0, presto: 0 }); fatti++
      }
    }
    for (const c of M.case) { // ai rifugi: i gracchi sempre, un cane in tre, la volpe che gira attorno a due
      const fermo = this.accanto(c, 9, 24, r); if (!fermo) continue
      this.gruppi.push({ s: 'gracchio', x: fermo[0], z: fermo[1], n: 6 + Math.floor(r() * 4), seme: Math.floor(r() * 1e9), acceso: false, lista: [], casa: c, vola: 0 })
      const cani = this.gruppi.filter((g) => g.s === 'cane'), q = this.accanto(c, 13, 27, r, 2.2); if (cani.length < 4 && q && cani.every((g) => Math.hypot(g.x - q[0], g.z - q[1]) > 200)) { this.gruppi.push({ s: 'cane', x: q[0], z: q[1], n: 1, seme: Math.floor(r() * 1e9), acceso: false, lista: [], casa: c }); continue }
      const ladre = this.gruppi.filter((g) => g.s === 'volpe' && g.casa); if (ladre.length < 3) for (let k = 0; k < 120; k++) { const a = r() * 6.283, d = 32 + 22 * r(), x = c.p[0] + Math.cos(a) * d, z = c.p[1] + Math.sin(a) * d; if (this.sgombro(x, z, 7) && !M.urto(x, z) && this.strada(x, z, fermo[0], fermo[1])) { this.gruppi.push({ s: 'volpe', x, z, x0: x, z0: z, n: 1, seme: Math.floor(r() * 1e9), acceso: false, lista: [], casa: c, tavola: fermo, verso: 0, presto: 0 }); break } }
    }
    // l'aquila gira sulle creste
    const cime = M.impianti.map((i) => i.monte).filter((p) => p).sort((a, b) => M.grezza(b[0], b[1]) - M.grezza(a[0], a[1])), scelte = []
    for (const p of cime) if (scelte.length < 4 && scelte.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 700)) { scelte.push(p); this.gruppi.push({ s: 'aquila', x: p[0], z: p[1], n: 1, seme: Math.floor(r() * 1e9), acceso: false, lista: [] }) }
    radure(this, dado(35021))
  }
  /** C'è strada dritta fra due punti, senza muri né tavoli in mezzo? */
  strada(x, z, u, w) { const l = Math.hypot(u - x, w - z), n = Math.ceil(l / 0.8); for (let i = 1; i < n; i++) if (this.mondo.urto(x + (u - x) * i / n, z + (w - z) * i / n)) return false; return true }
  /** Un posto libero vicino a un rifugio, fuori dai muri e dalla pista e non in mezzo a chi balla. */
  accanto(c, da, a, r, aria = 0) {
    for (let k = 0; k < 60; k++) { const w = r() * 6.283, d = da + (a - da) * (k / 60) + 2 * r(), x = c.p[0] + Math.cos(w) * d, z = c.p[1] + Math.sin(w) * d; if (this.margine(x, z) < -3 && !this.mondo.urto(x, z) && this.pende(x, z, 2) < 0.4 && (!aria || ![0, 1, 2, 3, 4, 5, 6, 7].some((q) => this.mondo.urto(x + Math.cos(q * 0.785) * aria, z + Math.sin(q * 0.785) * aria))) && this.feste.every((f) => Math.hypot(f.x - x, f.z - z) > Math.max(f.w ?? 10, f.d ?? 10) * 0.62)) return [x, z] }
    return null
  }

  // ───────── Accendere e spegnere
  nuovo(n, x, z, r, g) {
    const X = this.disegno.specie.get(n), S = SPECIE[n], femmina = r() < 0.62
    const b = { nome: n, S, X, g, x, z, y: this.suolo(x, z), rotta: r() * 6.283, v: 0, vuole: 0, verso: 0, stato: 'pascola', t: r() * 3, dura: 3 + 5 * r(), k: 0.92 + 0.14 * r(), tinta: (r() - 0.5) * 0.24, D: 1e9, vivo: true, giu: false, vita: S.vita, ferite: null, perde: 0, muore: 0, goccia: 0, fondo: 0.05, sguardo: 0, riposo: .06 + .04 * r(), attesa: 0, fiato: r() * 3, base: r() * 6.283, mx: x, mz: z, rx: 0, presto: 0, roccia: 0, salto: 0, ritardo: 0.1 + 0.6 * r(), nascosto: false, senza: 0, crollo: null, pozza: -1, affanno: 0, andatura: 'passo' }
    if (X.F.uccello) { b.C = new Volatile(X.O, b.k); b.C.posa(x, z, b.rotta, b.y); return b }
    b.C = new Corpo(X.O, b.k)
    if (n === 'cervo' && femmina && g?.lista.length) { b.k *= 0.86; b.C.k = b.k; b.C.corna = 0; b.C.collo = 0.8; b.tinta += 0.05 } else if (n === 'capriolo' && (femmina || r() < 0.5)) b.C.corna = 0; else if (n === 'stambecco' && femmina && g?.lista.length) { b.k *= 0.78; b.C.k = b.k; b.C.corna = 0.45; b.C.collo = 0.88 } else if (n === 'camoscio' && femmina) { b.k *= 0.93; b.C.k = b.k; b.C.corna = 0.85 }
    this.cercaFondo(b); b.C.posa(x, z, b.rotta); this.muoviCorpo(b, 0.016, false); return b
  }
  accendi(g) {
    if (!this.disegno.specie.has(g.s)) return
    const r = dado(g.seme), S = SPECIE[g.s]; g.acceso = true; g.lista.length = 0; g.allarme = 0; g.meta = null; g.stufa = 5 + 20 * r()
    for (let i = 0; i < g.n; i++) {
      if (S.battito) { let x = g.x, z = g.z; if (g.casa) [x, z] = this.postoLibero(g, 5, r); const b = this.nuovo(g.s, x, z, r, g); this.avviaVolo(b, g.s === 'aquila'); g.lista.push(b); this.uccelli.push(b); continue }
      let x = g.x, z = g.z; const largo = g.s === 'cane' || g.casa ? 0.5 : g.s === 'marmotta' ? 5 : 3 + g.n * 1.6
      for (let k = 0; k < 24; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * largo, u = g.x + Math.cos(a) * d, w = g.z + Math.sin(a) * d; if ((g.casa || this.sgombro(u, w)) && !this.mondo.urto(u, w) && g.lista.every((q) => Math.hypot(q.x - u, q.z - w) > S.raggio * 3)) { x = u; z = w; break } }
      if (g.casa && this.mondo.urto(x, z)) [x, z] = this.postoLibero(g, 3, r)
      const b = this.nuovo(g.s, x, z, r, g); if (g.s === 'cervo' && i === 0) b.k = b.C.k = 1.02; if (g.s === 'lepre' || g.s === 'marmotta' && i === 0 || g.s === 'cane') b.stato = 'siede'
      g.lista.push(b); this.vivi.push(b); if (g.s === 'marmotta' && i === 0) this.tracce.metti(I.tana, g.x, g.z, 0.26, 0, 1)
    }
  }
  /** Attorno a un rifugio, un punto dove posarsi fuori da muri, tavoli e gente: si allarga finché lo trova. */
  postoLibero(g, largo, r) { for (let k = 0; k < 60; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * (largo + k * 0.35), x = g.x + Math.cos(a) * d, z = g.z + Math.sin(a) * d; if (!this.mondo.urto(x, z) && this.margine(x, z) < -1) return [x, z] } return [g.x, g.z] }
  spegni(g) { g.acceso = false; for (const b of g.lista) { this.ferite.lava(b); const L = b.X.F.uccello ? this.uccelli : this.vivi, i = L.indexOf(b); if (i >= 0) L.splice(i, 1); if (!b.vivo) g.n = Math.max(0, g.n - 1) } g.lista.length = 0; if (g.x0 !== undefined) { g.x = g.x0; g.z = g.z0 } }

  // ───────── Come sentono
  /** Un rumore o una paura in (x, z): chi è entro r scappa da lì, chi è più lontano alza la testa. */
  spavento(x, z, r, perche) {
    for (const b of this.vivi) { const d = Math.hypot(b.x - x, b.z - z); if (!b.vivo || b.stato === 'attore') continue; if (b.branco) { b.branco.sente?.(perche, d); continue } if (d < r) { b.mx = x; b.mz = z; b.scossa = Math.max(0.01, d / 340 + 0.25 * Math.random()) } else if (d < r * 1.5) this.allerta(b) }
    for (const b of this.uccelli) if (b.vivo && b.nome === 'gracchio' && Math.hypot(b.x - x, b.z - z) < r) b.g.vola = 30
  }
  allerta(b) { if (b.stato === 'pascola' || b.stato === 'cammina') { b.stato = 'allerta'; b.t = 0; b.dura = 3 + 3 * Math.random(); b.vuole = 0 } }
  fuggi(b, mx, mz) {
    if (!b.vivo || b.branco || b.stato === 'attore') return
    b.mx = mx; b.mz = mz; if (b.stato !== 'fugge') { b.stato = 'fugge'; b.t = 0; b.presto = 0; b.liberoPer = 0; if (b.g) b.g.verso = Math.atan2(b.x - mx, b.z - mz) }
  }
  lato(x, z) { const m = this.me; return limita(Math.sin(Math.atan2(x - m.x, -(z - m.z)) - m.rotta), -1, 1) }

  // ───────── Un passo di tutto. S: la partita; A: quello che il gioco sa fare
  passo(S, dt, A) {
    const d = S.d, m = this.me; m.x = d.x; m.y = d.y ?? this.suolo(d.x, d.z); m.z = d.z; m.v = d.v; m.rotta = d.rotta; m.direzione = d.moto ?? d.corsa ?? d.rotta; this.voci.s = A.suono; this.voci.muto = false; this.sangue = A.sangue ? A.sangue() : true
    const G = S.R?.extra?.gare; this.quieto = !!(S.demo || S.passi || G?.attiva || G?.griglia)
    this.cubiFauna = S.R?.extra?.giochi?.cubi?.lista
    this.sciatoriFauna = S.gente?.lista
    passaggio(this,S); this.tu = d
    this.mosso = true; this.muovi(dt); if (this.toccato && !this.quieto) this.scontro(this.toccato, d, A); this.toccato = null
  }
  muovi(dt) {
    dt = Math.min(dt, 0.1); this.t += dt; const m = this.me, n = this.gruppi.length
    for (let q = 0; q < 6; q++) { // sei gruppi per quadro: in mezzo secondo si sono guardati tutti
      const g = this.gruppi[this.giro = ((this.giro ?? 0) + 1) % n], D = Math.hypot(g.x - m.x, g.z - m.z), lungo = g.s === 'aquila' ? 3 : 1
      if (!g.acceso && D < ACCENDI * lungo && this.vivi.length + g.n <= TETTO && g.n) this.accendi(g); else if (g.acceso && D > SPEGNI * lungo && g.lista.every((b) => Math.hypot(b.x - m.x, b.z - m.z) > SPEGNI * lungo)) this.spegni(g)
    }
    for (let i = this.vivi.length - 1; i >= 0; i--) { const b = this.vivi[i]; if (b.stato !== 'attore' && !b.branco?.guidato) this.uno(b, dt) }
    for (const b of this.uccelli) this.vola(b, dt)
    for (const q of this.branchi) if (!q.guidato) q.passo(dt)
    this.mucche?.passo(dt, this.tu); this.ferite.passo(dt, this.suolo); this.lupiInGiro(dt); this.sp.aggiorna(dt, this.occhio)
  }
  /** Fuori pista a lungo, o quando fa buio, un branco ti segue da lontano: non attacca, ti accompagna. */
  lupiInGiro(dt) {
    const m = this.me; this.tregua -= dt; if ((this.contaP = (this.contaP ?? 0) + dt) > 0.5) { this.gente = inPiazza(m.x, m.z) /* sul lago c'è il paese che gioca: il branco sta alla larga */; const fuori = !this.gente && this.margine(m.x, m.z) < -45; this.lontanoDaPista = fuori ? this.lontanoDaPista + this.contaP : 0; this.contaP = 0 }
    const b = this.seguace; if (b) { if (b.tempo > 100 || (!this.lontanoDaPista && this.notte < 0.4 && b.tempo > 8) || this.quieto || this.gente) { b.via(); this.seguace = null; this.tregua = 200 } else b.corre(m.x, m.z); return }
    if (this.quieto || this.gente || this.tregua > 0 || this.branchi.length || !this.disegno.specie.has('lupo') || (this.lontanoDaPista < 14 && this.notte < 0.5)) return
    this.seguace = new Branco(this, { x: m.x, z: m.z, quanti: 4, modo: 'segue' }); this.tregua = 200
  }
  /** Il branco del finale: { passo(dt), corre(x, z), attacca(), togli(), lupi } (MONDO_VIVO.md). */
  branco({ x, z, quanti = 5, da }) { this.seguace?.togli(); this.seguace = null; return new Branco(this, { x, z, quanti, da, modo: 'accosta', guidato: true }) }

  // ───────── La testa di ognuno
  uno(b, dt) {
    const m = this.me, S = b.S, dx = m.x - b.x, dz = m.z - b.z, D = b.D = Math.hypot(dx, dz); b.t += dt; b.presto -= dt
    if (!b.vivo) return this.aTerra(b, dt)
    if (b.scossa > 0 && (b.scossa -= dt) <= 0) { b.scossa = 0; this.fuggi(b, b.mx, b.mz) }
    if (b.muore > 0 && (b.muore -= dt) <= 0) return this.crolla(b, Math.sin(b.rotta) * b.v, Math.cos(b.rotta) * b.v)
    if (b.branco) { b.branco.pensa(b, dt) } else this.pensa(b, dt, D)
    if (b.nascosto) return
    if (b.alza > 0) { b.alza -= dt; b.C.accucciato = Math.max(0, b.alza / 0.9); b.v *= 1 - b.C.accucciato * 0.9 }
    // Dietro alla camera possiamo diradare il calcolo degli appoggi.
    // Consuma il tempo rimasto sulla posizione precedente se il prossimo
    // passo supererebbe il limite di 120 ms o tornano visibili le orme.
    if (b.senza && (b.senza + dt > .12 || D < 75)) this.recupera(b)
    this.cammina(b, dt); this.testa(b, dt, dx, dz, D)
    b.senza += dt
    if (!b.fuoriVista || D < 75 || b.C.salta || b.branco?.guidato || b.senza >= b.riposo) {
      this.muoviCorpo(b, b.senza, D < 75)
      b.senza = 0
    }
    if (b.perde > 0 && this.sangue && b.v > 0.3 && (b.goccia -= b.v * dt) < 0 && D < 160) { b.goccia = 0.35 + Math.random() * 0.9; const h = b.C.O.anca * b.k, l = (Math.random() - 0.5) * 0.2; this.tracce.metti(I.goccia, b.x + Math.cos(b.rotta) * l, b.z - Math.sin(b.rotta) * l, (0.03 + 0.05 * Math.random()) * (0.5 + h), Math.random() * 6, Math.min(1, b.perde)) }
    if (!b.segnato && D < 72) { b.segnato = true; this.calpesta(b) }
    // addosso a chi scia
    if (D < S.raggio + 0.7 && Math.abs(m.y - b.y) < 1.6 && !this.toccato && !(b.salvo > this.t)) { this.toccato = b; b.salvo = this.t + 2.5 }
  }
  pensa(b, dt, D) {
    const S = b.S, m = this.me, g = b.g, corsa = 0.55 + 0.75 * limita(m.v / 9, 0, 1), vede = S.vede * (0.6 + 0.4 * limita(m.v / 8, 0, 1)), fugge = S.fugge * corsa
    if (b.passaggio && attraversa(this,b,dt,D)) return
    if (b.nome === 'cane') return this.cane(b, dt, D)
    if (b.nome === 'marmotta' && this.marmotta(b, dt, D, vede)) return
    if (b.nome === 'volpe' && g?.casa && this.ladra(b, dt, D)) return
    // Chi arriva diritto e veloce lascia meno tempo per scansarsi.
    const anticipo = !g?.casa && S.fugge && m.v > 4 && D < fugge+18 ?
      Math.max(0, ((b.x-m.x)*Math.sin(m.direzione ?? m.rotta)-(b.z-m.z)*Math.cos(m.direzione ?? m.rotta))/Math.max(.1,D)-.65) * Math.min(50,m.v*2) : 0
    if (S.fugge && D < fugge+anticipo && b.stato !== 'fugge' && !b.scossa) { // uno scappa, e gli altri dietro a poco a poco
      if (D < fugge * 0.5 || b.stato === 'siede') this.fuggi(b, m.x, m.z); else { b.scossa = 0.12 * Math.random() + 0.02; b.mx = m.x; b.mz = m.z }
      if (g && !(g.allarme > this.t)) { g.allarme = this.t + 6; this.grida(b); for (const q of g.lista) if (q !== b && q.vivo && q.stato !== 'fugge' && !q.scossa) { q.mx = m.x; q.mz = m.z; q.scossa = q.ritardo * (b.nome === 'lepre' ? 4 : 1) } }
    } else if (D < vede && (b.stato === 'pascola' || b.stato === 'cammina')) this.allerta(b)
    if (b.stato === 'pascola') { b.vuole = 0; if (b.t > b.dura) { b.t = 0; b.dura = 4 + 7 * Math.random(); if (Math.random() < 0.55 && g) { const a = Math.random() * 6.283, d = 2 + Math.random() * (4 + g.n * 1.3), x = g.x + Math.cos(a) * d, z = g.z + Math.sin(a) * d; if (this.sgombro(x, z) && !this.mondo.urto(x, z)) { b.stato = 'cammina'; b.px = x; b.pz = z } } } }
    else if (b.stato === 'cammina') { const ex = b.px - b.x, ez = b.pz - b.z, l = Math.hypot(ex, ez); b.verso = Math.atan2(ex, ez); b.vuole = S.passo * (l < 1.2 ? 0.5 : 1); if (l < 0.6 || b.t > 14) { b.stato = 'pascola'; b.t = 0; b.dura = 3 + 6 * Math.random() } }
    else if (b.stato === 'allerta') { b.vuole = 0; if (D < vede) b.t = Math.min(b.t, b.dura - 1.5); if (b.t > b.dura) { b.stato = b.nome === 'lepre' ? 'siede' : 'pascola'; b.t = 0 } }
    else if (b.stato === 'siede') { b.vuole = 0 }
    else if (b.stato === 'fugge') {
      if (D < fugge * 1.6) { b.mx = m.x; b.mz = m.z }
      const da = Math.hypot(b.x - b.mx, b.z - b.mz)
      const spinta = b.zoppa ? 0.42 : 1, lontano = Math.max(95, S.fugge * 2.6); b.vuole = S.corre * spinta * (da > lontano * 0.7 ? 0.55 : 1) * (0.93 + 0.14 * (b.base / 6.283))
      if (b.presto <= 0) { b.presto = 0.22 + 0.12 * Math.random(); this.scegli(b, b.mx, b.mz) }
      if (da > lontano && D > lontano * 0.8 && !b.scossa) { b.stato = 'allerta'; b.t = 0; b.dura = 5 + 5 * Math.random(); if (g && !g.casa && this.sgombro(b.x, b.z, 10)) { g.x += (b.x - g.x) * 0.6; g.z += (b.z - g.z) * 0.6 } }
    }
  }
  grida(b) { const D = b.D, l = this.lato(b.x, b.z), n = b.nome; if (n === 'camoscio' || n === 'stambecco') this.voci.fischio(D, l, n === 'camoscio' ? 1 : 0.8); else if (n === 'marmotta') this.voci.fischio(D, l, 1.3); else if (n === 'capriolo') this.voci.sbuffo(D, l, 1); else if (n === 'cervo') this.voci.sbuffo(D, l, 0.65) }
  /** Da che parte si scappa: via dal pericolo, ma non in pista, non nei muri, non contro gli alberi; ognuno verso il suo rifugio. */
  scegli(b, mx, mz) {
    const M = this.mondo, S = b.S, via = Math.atan2(b.x - mx, b.z - mz), g = b.g?.verso ?? via, voglia = via + giro(g - via) * 0.35 + (b.nome === 'lepre' ? 0.9 * Math.sin(this.t * 2.2 + b.base) : 0.12 * Math.sin(b.base)), y0 = M.grezza(b.x, b.z); let meglio = 1e9, scelta = via
    for (let i = 0; i < 13; i++) {
      const o = ((i + 1) >> 1) * (i & 1 ? 1 : -1) * 0.30, a = voglia + o, s = Math.sin(a), c = Math.cos(a); let p = Math.abs(o) * 0.55 + Math.abs(giro(a - b.rotta)) * 0.18
      for (let k = 0; k < 4; k++) {
        const r = k === 0 ? 5 : k === 1 ? 12 : k === 2 ? 24 : 40, x = b.x + s * r, z = b.z + c * r, w = k === 0 ? 3 : k === 1 ? 2.2 : k === 2 ? 1.3 : 0.6, q = M.piste.vicina(x, z, P).margine
        if (q > -5) p += w * (1.1 + limita(q / 10, -0.4, 0.8)); if (k < 3 && (M.paese?.occupato(x, z) || !this.libero(x, z))) p += w * 1.3
        const cop = M.coperto(x, z); if (cop < 0) p += 6; else if (S.cerca === 'bosco') p -= 0.22 * cop
        const sale = (M.grezza(x, z) - y0) / r; if (S.cerca === 'su') p -= 0.7 * limita(sale, -0.6, 0.8); if (Math.abs(sale) > (S.cerca === 'su' ? 1.25 : 0.8)) p += w * 0.9; else p += Math.max(0, sale) * (S.cerca === 'su' ? 0 : 0.8)
      }
      if (M.urto(b.x + s * 3.2, b.z + c * 3.2)) p += 1.3
      if (M.barriere?.tocca(b.x,b.z,b.x+s*7,b.z+c*7)) p += 15
      // Lascia spazio al compagno che sta già passando da questa parte.
      for (const q of b.g?.lista ?? []) if (q !== b && q.vivo && !q.nascosto) {
        const x = q.x - b.x, z = q.z - b.z, avanti = x*s + z*c
        if (avanti > 0 && avanti < 6 && Math.abs(x*c-z*s) < 2*S.raggio + .35) p += 1.5
      }
      if (p < meglio) { meglio = p; scelta = a }
    }
    b.verso = scelta; if (b.g) b.g.verso = b.g.verso + giro(scelta - (b.g.verso ?? scelta)) * 0.25
  }

  // ───────── Le abitudini
  marmotta(b, dt, D, vede) {
    const g = b.g; if (b.nascosto) { if (b.t > 22 && D > vede * 1.1) { b.nascosto = false; b.stato = b === g.lista[0] ? 'siede' : 'pascola'; b.t = 0; b.C.salta = true } return true }
    if (D < vede && b.stato !== 'tana' && g.lista[0] === b && !(g.allarme > this.t)) { g.allarme = this.t + 5; this.grida(b) }
    if (b.stato !== 'tana' && (D < b.S.fugge || b.stato === 'fugge' || b.scossa > 0)) {
      if (b.scossa > 0 && D > 3) { b.vuole = 0; return true }
      b.stato = 'tana'; b.t = 0; b.scossa = 0
      for (const q of g.lista) if (q.vivo && q.stato !== 'tana' && !q.scossa) q.scossa = q.ritardo
    }
    if (b.stato === 'tana') {
      const ex = g.x - b.x, ez = g.z - b.z, l = Math.hypot(ex, ez)
      b.verso = Math.atan2(ex, ez)
      b.vuole = Math.min(b.S.corre * (b.zoppa ? .5 : 1), Math.sqrt(14*l))
      if (l < .35) { b.nascosto = true; b.t = 0; b.v = b.vuole = 0 }
      return true
    }
    return false
  }
  /** La volpe dei rifugi: aspetta che non guardi nessuno, arriva bassa fino ai tavoli, prende e scappa. */
  ladra(b, dt, D) {
    const g = b.g, [tx, tz] = g.tavola; if (b.stato === 'fugge' || b.scossa > 0) { if (b.stato === 'fugge' && b.t > 7 && D > 45) { b.preso = false; b.ruba = 0 } return false }
    if (b.stato === 'ruba') {
      const ex = tx - b.x, ez = tz - b.z, l = Math.hypot(ex, ez); b.verso = Math.atan2(ex, ez); b.vuole = l < 9 ? 0.9 : 2.1; b.C.accucciato += ((l < 9 ? 0.55 : 0) - b.C.accucciato) * Math.min(1, dt * 3)
      if (l < 0.8) { b.vuole = 0; b.ruba = (b.ruba ?? 0) + dt; if (b.ruba > 1.3) { b.preso = true; b.C.accucciato = 0; this.fuggi(b, tx, tz); this.rubato = { x: tx, z: tz, D } } } else if (b.t > 40 || D < 9) { this.fuggi(b, this.me.x, this.me.z); b.C.accucciato = 0 }
      return true
    }
    if (!b.preso && (g.stufa -= dt) < 0 && D < 95 && Math.hypot(this.me.x - tx, this.me.z - tz) > 12) { g.stufa = 70; b.stato = 'ruba'; b.t = 0; b.ruba = 0; return true }
    return false
  }
  cane(b, dt, D) {
    const g = b.g, m = this.me, casa = Math.hypot(b.x - g.x, b.z - g.z), C = b.C; if (b.stato === 'fugge') { b.vuole = b.S.corre; b.verso = Math.atan2(b.x - b.mx, b.z - b.mz); if (Math.hypot(b.x - b.mx, b.z - b.mz) > 22 + b.ritardo * 10 && D > 9) { b.stato = 'torna'; b.t = 0 } return }
    if (b.scossa > 0) return
    if (D < 26 && !(b.zitto > this.t) && !this.quieto) { b.zitto = this.t + 9 + 8 * Math.random(); this.voci.abbaio(D, this.lato(b.x, b.z)); C.bocca = 0.8 }
    const vuole = D < 22 && m.v < 4 && casa < 24 ? 'saluta' : D < 30 ? 'guarda' : casa > 1.5 ? 'torna' : 'siede'
    if (vuole !== b.stato && b.t > 0.8) { b.stato = vuole; b.t = 0 }
    b.vuole = 0; C.scodinzola += ((b.stato === 'saluta' ? 1.5 : b.stato === 'guarda' ? 0.7 : 0.1) - C.scodinzola) * Math.min(1, dt * 3)
    if (b.stato === 'saluta') { b.verso = Math.atan2(m.x - b.x, m.z - b.z); if (D > 2.3) b.vuole = D > 6 ? 2.6 : 1.1 } else if (b.stato === 'torna') { b.verso = Math.atan2(g.x - b.x, g.z - b.z); if (casa > 1) b.vuole = 1.4 } else if (b.stato === 'guarda') b.verso = Math.atan2(m.x - b.x, m.z - b.z)
  }

  // ───────── Il movimento
  cammina(b, dt) {
    const S = b.S, M = this.mondo, su = b.v > 0.3 ? limita(Math.tan(b.C.beccheggio ?? 0), -0.8, 1) : 0, freno = 1 - Math.max(0, su) * (S.cerca === 'su' ? 0.25 : 0.55) - b.fondo * 0.9, meta = b.vuole * Math.max(0.3, freno)
    const fuga = b.stato === 'fugge' || b.stato === 'tana' || b.passaggio || b.branco?.modo === 'via'
    const ostacoli = fuga && (this.ostacoli ??= new Ostacoli())
    if (fuga) ostacoli.guarda(this, b)
    const verso = fuga && b.vuole ? ostacoli.direzione() : b.verso
    const scarto = giro(verso - b.rotta)
    const velocita = fuga ? meta * Math.max(0, Math.cos(scarto)) : meta
    b.v += limita(velocita - b.v, -9 * dt, (fuga || b.branco ? 11 : 2.5) * dt); if (b.v < 0.03 && !b.vuole) b.v = 0
    const rapido = b.v > 3 ? Math.max(1.3, 4.4 - b.v * 0.22) : b.v > 0.2 ? 2.6 : b.vuole > 0 || b.girati ? 1.8 : 0; b.rx += (limita(scarto * 5, -rapido, rapido) - b.rx) * Math.min(1, dt * 9); b.rotta = giro(b.rotta + b.rx * dt)
    if (b.v > 0) {
      let x = b.x + Math.sin(b.rotta) * b.v * dt, z = b.z + Math.cos(b.rotta) * b.v * dt
      if (fuga) {
        if (ostacoli.chiuso(b.rotta, b.v * dt, .35)) {
          x = b.x; z = b.z; b.v = 0; b.liberoPer = 0
          if (b.passaggio) { b.passaggio = null; this.fuggi(b, this.me.x, this.me.z) }
        } else if (b.liberoPer > 0) b.liberoPer -= b.v * dt
      } else if (b.D < 170) { const o = M.urto(x, z); if (o) { const ex = x - o[0], ez = z - o[1], l = Math.hypot(ex, ez) || 1, r = Math.max(1.22, l); if (l < 1.22 || b.v > 0) { x = o[0] + ex / l * r + (ez / l) * 0.02; z = o[1] + ez / l * r - (ex / l) * 0.02; const sotto = -(Math.sin(b.rotta) * ex + Math.cos(b.rotta) * ez) / l; if (sotto > 0.2) { b.verso = Math.atan2(ex, ez) + (Math.sin(b.rotta) * ez - Math.cos(b.rotta) * ex > 0 ? 1.1 : -1.1); b.v *= 1 - Math.min(0.5, 3 * dt); if (b.stato === 'cammina') b.t = 99 } } } }
      if (!fuga && !b.branco && b.nome !== 'cane' && b.stato !== 'ruba' && M.piste.vicina(x, z, P).margine > -3.5) { b.t = 99; b.vuole = 0; b.v = 0; x = b.x; z = b.z } // tranquillo, in pista non ci va
      b.x = x; b.z = z
    }
    if ((b.attesa -= dt) < 0) { b.attesa = 0.35 + 0.2 * Math.random(); this.cercaFondo(b) }
    b.fondo += ((b.fondoVero ?? 0.02) - b.fondo) * Math.min(1, dt * 4)
    const h = b.C.O.anca * b.k, trot = Math.sqrt(0.5 * 9.81 * h), a = b.andatura, corre = b.v > S.galoppa * (a === S.corsa || a === 'galoppo' ? 0.9 : 1.05)
    b.andatura = corre ? (S.corsa === 'balzi' && b.v < S.corre * 0.62 ? 'galoppo' : b.zoppa ? 'galoppo' : S.corsa) : b.v > trot * (a === 'trotto' ? 0.9 : 1.05) ? 'trotto' : b.C.agguato > 0.3 ? 'agguato' : 'passo'
    b.affanno = limita(b.affanno + (b.v > S.trotta * 1.2 ? 0.12 : -0.05) * dt, 0, 1)
  }
  cercaFondo(b) { const M = this.mondo, q = this.margine(b.x, b.z), r = b.roccia = b.S.cerca === 'su' ? M.paesaggio?.roccia(b.x, b.z) || 0 : 0; b.margine = q; const h = b.X.O.anca * b.k; b.fondoVero = Math.min(b.S.affonda * h * (0.75 + 0.5 * Math.abs(Math.sin(b.x * 0.13 + b.z * 0.09))) * liscio(0.5, -4, q) * (1 - 0.85 * liscio(0.2, 0.6, r)) + 0.006, 0.35 * h) }
  recupera(b) {
    this.muoviCorpo(b, b.senza, false)
    b.senza = 0
  }
  muoviCorpo(b, dt, segni) {
    this.fondoOra = b.fondo; const C = b.C, tocca = C.muovi(Math.min(dt, 0.12), b.x, b.z, b.rotta, b.v, b.andatura, this.suolo, this.affonda); b.y = C.y; if (!tocca || !segni) return
    const [forma, r] = b.S.orma, k = b.k, fondo = limita(b.fondo / 0.16, 0.08, 1)
    for (let i = 0; i < 4; i++) if (tocca & (1 << i)) {
      const p = C.piedi[i]; if (b.roccia < 0.45) this.tracce.metti(forma, p.x, p.z, r * k * (i > 1 ? (forma === I.lepre ? 1.45 : 0.92) : 1), b.rotta + (i & 1 ? -0.08 : 0.08), fondo)
      if (b.v > 3.2 && b.D < 55) { const n = b.v > 7 ? 5 : 3, sx = Math.sin(b.rotta), sz = Math.cos(b.rotta), f = Math.min(1.3, Math.cbrt(b.S.peso / 24)); for (let q = 0; q < n; q++) this.sp.lancia(p.x, p.y + 0.05, p.z, -sx * b.v * (0.10 + 0.22 * Math.random()) + (Math.random() - 0.5) * 1.6, 0.9 + 1.9 * Math.random() * f, -sz * b.v * (0.10 + 0.22 * Math.random()) + (Math.random() - 0.5) * 1.6, 0.022 * f + 0.02 * Math.random(), GRANELLO, p.y); if (b.fondo > 0.04) this.sp.lancia(p.x, p.y + 0.12, p.z, -sx * b.v * 0.12, 0.7, -sz * b.v * 0.12, 0.13 * f, NUVOLA, p.y, 0.8) }
    }
  }
  /** Chi è fermo lì da un po' ha già pestato la neve attorno: le zampe nei loro buchi e un pezzo della strada fatta per arrivare. */
  calpesta(b) {
    const [forma, r] = b.S.orma, fondo = limita(b.fondoVero / 0.16, 0.08, 1), h = b.C.O.anca * b.k; if (b.roccia > 0.45) return; for (const p of b.C.piedi) this.tracce.metti(forma, p.x, p.z, r * b.k, b.rotta, fondo)
    if (b.v > 0.5) return; let x = b.x, z = b.z, a = b.rotta
    if (b.S.corsa === 'lepre') { for (let i = 0; i < 9; i++) { a += 0.3 * Math.sin(i * 1.3 + b.base); const s = Math.sin(a), c = Math.cos(a), q = 0.62 + 0.25 * Math.sin(i * 2.1); x -= s * q; z -= c * q; if (this.margine(x, z) > -3) break; for (const [l, v, k] of LEPRE) this.tracce.metti(forma, x + c * l + s * v, z - s * l + c * v, r * b.k * k, a, fondo) } return }
    for (let i = 0; i < 26; i++) { a += 0.35 * Math.sin(i * 0.9 + b.base); x -= Math.sin(a) * h * 0.55; z -= Math.cos(a) * h * 0.55; const l = (i & 1 ? 1 : -1) * h * 0.09; if (this.margine(x, z) > -3) break; this.tracce.metti(forma, x + Math.cos(a) * l, z - Math.sin(a) * l, r * b.k, a, fondo * (0.7 + 0.3 * Math.sin(i))) }
  }
  /** Le ombre di contatto di chi è vicino. */
  ombreDi(b, d) { this.ombre.animale(b.C, d, b.vivo, b.inAria) }
  /** Testa, orecchie, bocca, fiato: chi ti ha visto ti segue con gli occhi. */
  testa(b, dt, dx, dz, D) {
    const C = b.C, vista = (b.passaggio && b.passaggio.eta < b.passaggio.attesa) || b.stato === 'allerta' || b.stato === 'siede' && D < b.S.vede * 0.7 || b.stato === 'saluta' || b.stato === 'guarda' || !!b.branco && !b.branco.guardaAvanti || b.stato === 'ruba' && Math.sin(this.t * 0.9 + b.base) > 0.5, e = Math.min(1, dt * (vista ? 6 : 2.5)), q = giro(Math.atan2(b.gx !== undefined ? b.gx - b.x : dx, b.gz !== undefined ? b.gz - b.z : dz) - b.rotta)
    const yaw = vista ? limita(q, -1.25, 1.25) : b.stato === 'fugge' ? 0.10 * Math.sin(this.t * 1.7 + b.base) : 0.5 * Math.sin(this.t * 0.35 + b.base) * (b.stato === 'pascola' ? 0.5 : 1), alto = limita(Math.atan2(this.me.y + 1.2 - (b.y + C.O.anca * b.k * 1.4), D), -0.5, 0.32)
    C.gYaw += (yaw - C.gYaw) * e; C.gSu += ((vista ? b.branco ? Math.min(alto, 0.12) - 0.42 : alto + 0.12 : b.stato === 'ruba' ? -0.3 : 0) - C.gSu) * e; b.girati = (vista && Math.abs(q) > 1.15 && b.stato !== 'siede') ; if (b.girati && !b.vuole && !b.branco) b.verso = b.rotta + limita(q, -1.2, 1.2)
    let su = b.stato === 'ruba' && b.ruba > 0 ? 1 : 0
    if (b.stato === 'pascola' && !vista && !b.scossa && !b.vuole && b.v < .12) {
      // Prima di abbassare il collo controlla lo spazio fino al muso.
      const h = C.O.anca * b.k, a = b.rotta + C.gYaw
      const d = Math.hypot(C.O.muso[0], C.O.muso[2]) * b.k + .35 * h
      const x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d
      if (this.strada(b.x, b.z, x, z) && Math.abs(this.suolo(x,z) - b.y) < .85 * h) {
        const attenzione = liscio(.65, 1.15, D / Math.max(1, b.S.vede))
        su = attenzione * (.88 + .12 * Math.sin(C.t * (1 + b.ritardo) + b.base))
      }
    }
    const meta = b.testaGiu ?? su
    C.bruca += (meta - C.bruca) * (1 - Math.exp(-dt * (vista || b.scossa ? 9 : 3)))
    // Correzione continua dalla posa precedente, anche sulla neve inclinata.
    if (C.bruca > .6 && !C.salta && meta > .6) {
      const [x,y,z] = C.muso, h = C.O.anca * b.k
      C.brucaA = limita(C.brucaA + dt * 2 * ((y - this.suolo(x,z)) / h - .045), -.28, .22)
    } else C.brucaA *= Math.exp(-dt * 4)
    for (let i = 0; i < 2; i++) { const v = vista ? limita(q * (i ? -1 : 1) * 0.4, -0.5, 0.8) : Math.sin(this.t * (0.5 + 0.13 * i) + b.base * (i + 1)) > 0.6 ? 0.9 : 0; C.orecchie[i] += (v - C.orecchie[i]) * Math.min(1, dt * 7) }
    const sied = (b.stato === 'siede' || b.stato === 'guarda' && b.t > 1.2) && b.v < 0.1 ? 1 : 0; C.siede += (sied - C.siede) * Math.min(1, dt * 3.2); C.ansima = b.affanno * (b.v < 2 ? 1 : 0.4); if (C.bocca > 0 && !b.branco) C.bocca = Math.max(0, C.bocca - dt * 1.6)
    if (b.nome === 'capriolo' || b.nome === 'cervo' || b.nome === 'lepre') C.coda += ((b.stato === 'fugge' ? 0.9 : 0) - C.coda) * e
    if ((b.fiato -= dt * (1 + 3.5 * b.affanno)) < 0) { b.fiato = 2.4 + 0.8 * Math.random(); if (D < 17) { const s = Math.sin(b.rotta + C.gYaw), c = Math.cos(b.rotta + C.gYaw), f = Math.min(1, C.O.anca * b.k); for (let i = 0; i < 3; i++) this.sp.lancia(C.muso[0] + s * 0.04, C.muso[1], C.muso[2] + c * 0.04, s * (0.5 + 0.5 * i * 0.4) + b.v * Math.sin(b.rotta) * 0.7, 0.12 + 0.1 * Math.random(), c * (0.5 + 0.5 * i * 0.4) + b.v * Math.cos(b.rotta) * 0.7, 0.035 + 0.045 * f, NUVOLA, b.y - 1, 0.42) } }
  }

  // ───────── Gli uccelli
  avviaVolo(b, inAria) { b.inAria = inAria; b.vx = b.vy = b.vz = 0; b.fase = Math.random() * 6.283; b.r = inAria ? 45 + 35 * Math.random() : 8 + 14 * Math.random(); b.q = inAria ? 70 + 45 * Math.random() : 5 + 12 * Math.random(); b.senso = Math.random() < 0.5 ? -1 : 1; if (inAria) { b.y = this.suolo(b.g.x, b.g.z) + b.q; b.x = b.g.x + b.r; b.z = b.g.z } else b.y = this.suolo(b.x, b.z) + b.X.O.alto * b.k; b.C.zampe = inAria ? 0 : 1; b.C.aperte = inAria ? 1 : 0 }
  vola(b, dt) {
    const m = this.me, C = b.C, g = b.g, aq = b.nome === 'aquila', D = b.D = Math.hypot(b.x - m.x, b.z - m.z); b.t += dt
    if (!b.vivo) { // cade: le ali non reggono più
      if (b.giuInTerra) return
      const k = 1 - Math.exp(-dt * (aq ? 6 : 10))
      if (b.appoggiato) {
        // La spalla continua a scendere dopo il primo contatto. L'ala
        // a valle si richiude senza cambiare fianco al passaggio di ±π.
        const r = giro(b.fianco - C.rollio)
        C.rollio += r * k; C.becca += (b.pendenza - C.becca) * k
        C.aperte += (.46 - C.aperte) * k; C.diedro += (.25 - C.diedro) * k
        C.batte *= 1-k
        b.giuInTerra = Math.abs(r) < .015 && Math.abs(C.becca-b.pendenza) < .015 && Math.abs(C.aperte-.46) < .015
        C.aggiorna(dt)
        return
      }
      b.vy -= 9.81 * dt
      const f = Math.exp(-dt * (aq ? .55 : .85))
      b.vx *= f; b.vz *= f; b.vy *= Math.exp(-dt * .35)
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt
      const h = this.suolo(b.x,b.z) + b.X.O.alto * b.k * .42
      b.latoCaduta ??= Math.sign(C.rollio) || b.senso || 1
      C.rollio += dt * b.latoCaduta * (aq ? 2.8 : 5.2)
      C.becca += (Math.atan2(b.vy, Math.max(3,Math.hypot(b.vx,b.vz))) - C.becca) * k
      C.batte *= 1-k; C.aperte += (.85-C.aperte)*k; C.diedro += (.7-C.diedro)*k
      if (b.y <= h) {
        b.y = h; b.appoggiato = true
        const d = b.S.raggio*b.k, x = Math.sin(b.rotta)*d, z = Math.cos(b.rotta)*d
        b.pendenza = Math.atan2(this.suolo(b.x+x,b.z+z) - this.suolo(b.x-x,b.z-z), 2*d)
        b.fianco = b.latoCaduta * 2.7 + Math.atan2(this.suolo(b.x+z,b.z-x) - this.suolo(b.x-z,b.z+x),2*d)
        for (let i = 0; i < 14; i++) this.sp.lancia(b.x, h, b.z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.05, GRANELLO, h); if (this.sangue) this.tracce.metti(I.pozza, b.x, b.z, (0.055 + 0.13 * (b.ferite?.quanto ?? 0.5)) * Math.sqrt(b.S.raggio / 0.16) * (0.85 + 0.35 * Math.random()), Math.random() * 6.283, 0.62 + 0.3 * (b.ferite?.quanto ?? 0.5)) }
      C.x = b.x; C.y = b.y; C.z = b.z; C.aggiorna(dt); return
    }
    if (!aq) { // i gracchi si avvisano fra i tavoli
      if (D < b.S.fugge && m.v > 0.5 && !(g.vola > 0)) { g.vola = 14 + 12 * Math.random(); this.voci.gracchio(D, this.lato(b.x, b.z)) } if (g.lista.find(q => q.vivo) === b) g.vola = Math.max(0, (g.vola ?? 0) - dt)
      if (!b.inAria && g.vola > 0 && (b.scossa = (b.scossa || b.ritardo) - dt) <= 0.01) { b.inAria = true; b.scossa = 0; b.vy = 2.5; b.vx = Math.sin(b.rotta) * 2; b.vz = Math.cos(b.rotta) * 2; b.lx = b.x; b.lz = b.z }
      if (Math.random() < dt * 0.05 && D < 90) this.voci.gracchio(D, this.lato(b.x, b.z))
    }
    if (!b.inAria) {
      b.vuole = 0; if (b.t > b.dura) { b.t = 0; b.dura = 0.8 + 3 * Math.random(); b.verso = Math.random() * 6.283; b.salti = Math.random() < 0.5 ? 0.3 : 0 }
      if (b.salti > 0) { b.salti -= dt; const x = b.x + Math.sin(b.rotta) * 1.1 * dt, z = b.z + Math.cos(b.rotta) * 1.1 * dt; if (Math.hypot(x - g.x, z - g.z) < 8 && this.margine(x, z) < -2 && !this.mondo.urto(x, z)) { b.x = x; b.z = z; if (b.salti <= 0 && D < 40) this.tracce.metti(I.uccello, x, z, 0.022, b.rotta, 0.05) } }
      b.rotta += giro(b.verso - b.rotta) * Math.min(1, dt * 6); b.y = this.suolo(b.x, b.z) + b.X.O.alto * b.k + (b.salti > 0 ? Math.sin(b.salti / 0.3 * Math.PI) * 0.05 : 0); const giu = Math.sin(this.t * 2.1 + b.base) > 0.35
      C.aperte = Math.max(0, C.aperte - dt * 4); C.batte *= Math.exp(-dt * 10); C.zampe = 1; C.rollio *= Math.exp(-dt * 9); C.coda *= Math.exp(-dt * 6); C.becca += ((giu ? -0.75 - 0.25 * Math.sin(this.t * 13) : 0.12) - C.becca) * Math.min(1, dt * 9); C.gYaw = giu ? 0 : 0.7 * Math.sin(this.t * 1.3 + b.base); C.gSu = 0; b.v = 0
    } else {
      b.fase += b.senso * dt * (aq ? 0.2 : 0.55); const base = this.suolo(g.x, g.z), torna = !aq && !(g.vola > 0), r = b.r * (1 + 0.25 * Math.sin(b.fase * 0.37 + b.base)); let tx = g.x + Math.cos(b.fase) * r, tz = g.z + Math.sin(b.fase) * r, ty = base + b.q + (aq ? 14 : 3) * Math.sin(b.fase * 0.61 + b.base)
      let rientra = torna
      if (rientra) {
        const x = b.lx ?? g.x, z = b.lz ?? g.z
        // Se il posto è occupato, resta in circuito e ritenta al prossimo giro.
        if (Math.hypot(m.x-x, m.z-z) > b.S.fugge && !this.mondo.urto(x,z)) {
          tx = x; tz = z; ty = this.suolo(tx, tz) + b.X.O.alto * b.k
        } else rientra = false
      }
      const ex = tx - b.x, ey = ty - b.y, ez = tz - b.z, l = Math.hypot(ex, ey, ez) || 1, vel = aq ? 13 : rientra ? Math.min(7, 0.8 + l * 0.9) : 8, q = Math.min(1, dt * (aq ? 0.8 : rientra ? 3 : 1.7)), r0 = b.rotta
      b.vx += (ex / l * vel - b.vx) * q; b.vy += (limita(ey / l * vel, -4, 3.5) - b.vy) * q; b.vz += (ez / l * vel - b.vz) * q; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const pav = this.suolo(b.x, b.z) + b.X.O.alto * b.k; if (b.y < pav) b.y = pav
      const vo = Math.hypot(b.vx, b.vz); if (vo > 0.3) b.rotta = Math.atan2(b.vx, b.vz); const gir = giro(b.rotta - r0) / Math.max(dt, 1e-3), atterra = rientra && l < 3.5; b.v = vo
      C.rollio += (limita(-gir * vo / 9.81 * 1.0, -0.8, 0.8) - C.rollio) * Math.min(1, dt * 3); C.becca += (limita(b.vy / Math.max(3, vo) * 0.8, -0.5, 0.5) + (atterra ? 0.6 : 0) - C.becca) * Math.min(1, dt * 4)
      // Il battito segue salita e perdita di velocità. In virata lo
      // sguardo anticipa il corpo, mentre la coda si apre per frenare.
      const salita = liscio(.15, 2.8, b.vy), lento = 1 - liscio(.35, .9, vo / vel)
      const batte = atterra ? 1 : aq ? .8 * Math.max(salita, lento) : .08 + .85 * Math.max(salita, lento, liscio(0, .7, Math.abs(C.rollio)))
      const k = 1 - Math.exp(-dt * (aq ? 3 : 6))
      C.batte += (batte - C.batte) * k
      C.aperte = Math.min(1, C.aperte + dt * 5)
      C.zampe += ((atterra ? 1 : 0) - C.zampe) * k
      C.coda += ((atterra ? .75 : .3 * Math.abs(C.rollio)) - C.coda) * k
      C.diedro = aq ? .14 : .10; C.indietro = aq ? .05 : limita(-b.vy * .12, 0, .6)
      C.gYaw += (limita(gir * .4, -.48, .48) - C.gYaw) * k
      C.gSu += ((aq ? -.35 : 0) - C.gSu) * k
      if (rientra && Math.hypot(tx-b.x,tz-b.z) < .12 && b.y-pav < .08 && b.vy <= 0) {
        b.inAria = false; b.y = pav; b.t = 0; b.verso = b.rotta
      }
      if (aq && D < 400 && Math.random() < dt * 0.02) this.voci.aquila(Math.hypot(D, b.y - m.y), this.lato(b.x, b.z))
    }
    C.x = b.x; C.y = b.y; C.z = b.z; C.rotta = b.rotta; C.aggiorna(dt)
  }

  // ───────── Colpiti
  /** Il primo animale su un raggio (direzione di lunghezza uno). parte: testa, collo, cuore, corpo, zampa. */
  mira(x, y, z, dx, dy, dz, portata = 600) {
    let T = portata, rif = null, parte = ''
    const prova = (b, ax, ay, az, bx, by, bz, r, nome) => { const t = this.capsula(x, y, z, dx, dy, dz, ax, ay, az, bx, by, bz, r); if (t >= 0 && t < T) { T = t; rif = b; parte = nome === 'corpo' && this.lungo > 0.66 ? 'cuore' : nome } }
    for (const b of this.vivi) {
      if (!b.vivo || b.nascosto || b.nome === 'cane' || b.stato === 'attore' && !b.visto) continue
      const ex = b.x - x, ez = b.z - z, ey = b.y + 0.5 - y, l = ex * dx + ey * dy + ez * dz; if (l < -3 || l > T + 3 || ex * ex + ey * ey + ez * ez - l * l > 9) continue // fuori dal cono, si passa oltre
      const C = b.C, q = C.P, h = C.O.anca * b.k
      prova(b, q[0], q[1] - 0.10 * h, q[2], q[6], q[7] - 0.10 * h, q[8], (b.S.tozza ?? 0.25) * h, 'corpo'); prova(b, q[9], q[10], q[11], q[15], q[16], q[17], 0.12 * h, 'collo'); prova(b, q[15], q[16], q[17], C.muso[0], C.muso[1], C.muso[2], 0.085 * h, 'testa')
      for (let i = 0; i < 4; i++) { const G = C.O.gambe[i].ossa; for (let j = 0; j < 3; j++) prova(b, q[G[j] * 3], q[G[j] * 3 + 1], q[G[j] * 3 + 2], q[G[j + 1] * 3], q[G[j + 1] * 3 + 1], q[G[j + 1] * 3 + 2], (j ? 0.035 : 0.09) * h, 'zampa') }
    }
    for (const b of this.uccelli) if (b.vivo) { const s = Math.sin(b.rotta) * b.S.raggio * 0.6, c = Math.cos(b.rotta) * b.S.raggio * 0.6; prova(b, b.x - s, b.y, b.z - c, b.x + s, b.y, b.z + c, b.S.raggio * 0.35, 'ala') }
    return rif ? { rif, x: x + dx * T, y: y + dy * T, z: z + dz * T, dist: T, parte } : null
  }
  /** Raggio contro capsula: la distanza a cui entra, o −1. In `lungo` resta a che punto dell'asse. */
  capsula(x, y, z, dx, dy, dz, ax, ay, az, bx, by, bz, r) {
    const ux = bx - ax, uy = by - ay, uz = bz - az, wx = x - ax, wy = y - ay, wz = z - az, b = dx * ux + dy * uy + dz * uz, c = ux * ux + uy * uy + uz * uz, d = dx * wx + dy * wy + dz * wz, e = ux * wx + uy * wy + uz * wz, D = c - b * b
    let s = D > 1e-6 ? limita((e - b * d) / D, 0, 1) : 0; const t = Math.max(0, b * s - d); s = limita((e + b * t) / (c || 1), 0, 1); const t2 = Math.max(0, b * s - d), px = wx + dx * t2 - ux * s, py = wy + dy * t2 - uy * s, pz = wz + dz * t2 - uz * s, q = px * px + py * py + pz * pz
    if (q > r * r) return -1; this.lungo = s; return Math.max(0, t2 - Math.sqrt(r * r - q))
  }
  vicino(x, y, z) { let m = null, d = 2.2; for (const L of [this.vivi, this.uccelli]) for (const b of L) { const q = Math.hypot(b.x - x, (b.y + b.S.raggio - (y ?? b.y)) * 0.6, b.z - z); if (b.vivo && q < d) { d = q; m = b } } return m }
  /** Il fatto «colpito»: rif è quello che ha dato mira(). */
  colpito({ rif, x, y, z, vx = 0, vz = 0, come = 'sparo', giu, parte }) {
    const b = rif?.C ? rif : this.vicino(x, y, z); if (!b || !b.vivo || b.nome === 'cane' || b.magica) return
    x ??= b.x; z ??= b.z; const l = Math.hypot(vx, vz) || 1, da = come === 'sparo' ? 60 : 8, fx = b.x - vx / l * da, fz = b.z - vz / l * da
    if (come === 'palla') return b.X.F.uccello ? void (b.g.vola = 20) : this.fuggi(b, fx, fz)
    if (b.X.F.uccello) { this.apri(b, x, y ?? b.y, z, vx, vz, come); return this.abbatti(b, vx, vz, come) }
    const C = b.C; y ??= b.y + C.O.anca * b.k; const q = parte ?? this.parteDi(b, x, y, z); this.apri(b, x, y, z, vx, vz, come)
    const colpo = giu === true || b.ferite?.apre ? 9 /* col fianco aperto non si scappa */ : giu === false ? 0 : q === 'testa' || q === 'cuore' || q === 'collo' ? 9 : b.S.peso < 8 ? 9 : 1; b.vita -= come === 'scontro' ? 0 : b.perde > 0 && giu !== false ? 9 : colpo
    if (b.vita <= -4 || colpo >= 9) return this.abbatti(b, vx, vz, come)
    if (come === 'scontro') return this.fuggi(b, fx, fz)
    // ferito: zoppica, perde sangue, e se è grave non va lontano
    if (q === 'zampa') { b.zoppa = 1; let i = 0, m = 9; for (let k = 0; k < 4; k++) { const p = C.piedi[k], d = Math.hypot(p.x - x, p.z - z); if (d < m) { m = d; i = k } } C.zoppa = i; b.perde = 0.6 } else { b.perde = 1; b.zoppa = 0.6; C.zoppa = 1; b.muore = (b.S.vita > 1 ? 16 : 6) + 8 * Math.random() }
    b.stato = 'x'; this.fuggi(b, fx, fz); if (b.g) for (const p of b.g.lista) if (p !== b && !p.scossa) { p.mx = fx; p.mz = fz; p.scossa = p.ritardo }
    vivo.manda('animale', { specie: b.nome, stato: 'ferito', x: b.x, z: b.z, rif: b, come })
  }
  parteDi(b, x, y, z) { const q = b.C.P, d = (i) => Math.hypot(q[i * 3] - x, q[i * 3 + 1] - y, q[i * 3 + 2] - z), h = b.C.O.anca * b.k; if (d(K.testa) < 0.24 * h) return 'testa'; if (d(K.collo2) < 0.2 * h) return 'collo'; if (y < b.y + 0.55 * h) return 'zampa'; return d(2) < 0.36 * h ? 'cuore' : 'corpo' }
  /** Lo sparo o lo scoppio che va a segno, prima del fatto «colpito» (azione.js): il punto vero, gli schizzi, la carne. Vero se ci ha pensato lui. */
  ferisce(rif, e, sangue) {
    this.ferite.sangue = sangue; const b = rif?.C ? rif : null; if (!b?.vivo || !this.sangue) return !!b; b.appena = this.t; return this.ferite.colpo(b, { ...e, parteVera: b.X.F.uccello ? 'corpo' : this.parteDi(b, e.x, e.y, e.z) }, sangue)
  }
  /** Le gocce attorno; la ferita sul pelo, se non l'ha già fatta ferisce(). */
  apri(b, x, y, z, vx, vz, come) {
    if (!this.sangue || come === 'scontro') return; if (b.appena !== this.t) this.ferite.colpo(b, { x, y, z, vx, vz, come, forza: 0.6, dist: 30 }, this.ferite.sangue)
    const q = b.ferite?.quanto ?? 0.5, l = Math.hypot(vx, vz) || 1, ux = vx / l, uz = vz / l, piccolo = b.S.peso < 1 ? 0.6 : 1 // le gocce cadono dove andava il colpo, tirate in quel verso
    for (let k = Math.round(2 + 7 * q); k--;) { const d = (0.1 + (0.35 + q) * Math.random()) * (0.5 + 0.5 * piccolo), s = (Math.random() + Math.random() - 1) * (0.06 + 0.35 * d); this.tracce.metti(I.schizzo, b.x + ux * d + uz * s, b.z + uz * d - ux * s, (0.014 + 0.05 * Math.random() ** 3) * (0.6 + 0.6 * q) * piccolo * 1.2, Math.atan2(ux, uz) + (Math.random() - 0.5) * 0.5, 0.9) }
  }
  abbatti(b, vx, vz, come) {
    b.vita = 0; vivo.manda('animale', { specie: b.nome, stato: 'morto', x: b.x, z: b.z, rif: b, come }); const l = Math.hypot(vx, vz) || 1, s = Math.min(3.2, l * 0.02 + 0.5) * Math.min(1.6, 14 / (b.S.peso + 8) + 0.35)
    if (b.g) for (const p of b.g.lista) if (p !== b && p.vivo && !b.X.F.uccello && !p.scossa) { p.mx = b.x - vx / l * 30; p.mz = b.z - vz / l * 30; p.scossa = p.ritardo }
    if (b.X.F.uccello) { b.vivo = false; b.giu = true; b.vx = (b.vx ?? 0) + vx / l * 1.5; b.vz = (b.vz ?? 0) + vz / l * 1.5; b.vy = b.vy ?? 0; return }
    this.crolla(b, Math.sin(b.rotta) * b.v, Math.cos(b.rotta) * b.v, vx / l * s, vz / l * s)
  }
  crolla(b, vx, vz, sx = 0, sz = 0) {
    if (b.senza) this.recupera(b)
    const lato = Math.sign(Math.cos(b.rotta) * sx - Math.sin(b.rotta) * sz) || (b.base > 3.14 ? 1 : -1); if (b.v > 3) for (let i = 0; i < 26; i++) this.sp.lancia(b.x, b.y + 0.1, b.z, vx * 0.5 * Math.random() + (Math.random() - 0.5) * 3, 1 + 2.4 * Math.random(), vz * 0.5 * Math.random() + (Math.random() - 0.5) * 3, 0.04, GRANELLO, b.y)
    b.vivo = false; b.giu = true; b.stato = 'giu'; b.t = 0; b.solco = 0; b.C.siede = b.C.accucciato = b.C.bruca = 0; b.crollo = new Crollo(b.C, vx, vz, this.suolo, { sx, sz, lato, molle: b.v > 3 ? 0.18 : 0.42, affonda: b.fondo * 0.55 }); if (b.muore <= 0) b.muore = 0
  }
  aTerra(b, dt) {
    const c = b.crollo; if (!c) return; if (b.ruzzola && c.t > b.ruzzola && (c.fermo || c.andatura < 0.9 || c.t > 3.5)) return this.rialza(b)
    b.C.ringhio *= 1 - Math.min(1, dt * 2); b.C.agguato *= 1 - Math.min(1, dt * 5); if (c.passo(dt)) { b.x = b.C.x; b.z = b.C.z; b.y = this.suolo(b.x, b.z); b.rotta = b.C.rotta; if (c.andatura > 0.5 && c.t > 0.25 && (b.solco -= c.andatura * dt) < 0 && b.D < 90) { b.solco = 0.34; const v = c.v; this.tracce.metti(I.solco, b.x, b.z, 0.30 * b.C.O.anca * b.k + 0.1, Math.atan2(v[0], v[2]), 0.6); this.sp.lancia(b.x, b.y + 0.1, b.z, v[0] * 0.5, 0.8, v[2] * 0.5, 0.18, NUVOLA, b.y, 0.7) } }
    // il sangue scalda la neve e si allarga piano
    if (this.sangue && !b.ferite && (b.perde > 0 || b.vita <= 0) && !b.ruzzola && c.t > 0.8 && b.t < 26) { const h = b.C.O.anca * b.k; if (b.pozza < 0) { if (c.andatura < 0.4) { const i = 6; b.pozza = this.tracce.metti(I.pozza, b.C.P[i], b.C.P[i + 2], 0.06, b.base, 1); b.pozzaT = 0 } } else if (this.tracce.B.getY(b.pozza) === I.pozza) { b.pozzaT += dt; this.tracce.allarga(b.pozza, h * (0.12 + 0.34 * morbido(Math.min(1, b.pozzaT / 20)))) } }
  }
  /** Era solo un ruzzolone (src/urti.js): si tira su da accucciato e scappa. */
  rialza(b) { b.vivo = true; b.giu = false; b.crollo = null; b.ruzzola = 0; b.stato = 'x'; b.C.posa(b.x, b.z, b.rotta); b.C.accucciato = 1; b.alza = 0.9; b.v = 0; this.sp.lancia(b.x, b.y + 0.2, b.z, 0, 0.8, 0, 0.3, NUVOLA, b.y, 0.7); this.fuggi(b, ...b.via) }
  /** Uno sciatore ci va addosso: cade lui, e l'animale si spaventa a morte e scappa. */
  scontro(b, d, A) {
    const l = Math.sin(d.rotta) * (b.z - d.z) + Math.cos(d.rotta) * (b.x - d.x); A.suono?.botta?.(); const piccolo = b.S.peso < 8
    if (b.branco) return; const U = this.mondo.urti; let giu = null; if (U) giu = U.animale(b, d); else if (d.v > 4 && !piccolo) cadi(d, 'scontro', l > 0 ? -1 : 1); else if (!piccolo) d.v *= 0.4
    if (b.nome !== 'cane') { b.stato = 'x'; this.fuggi(b, d.x, d.z); b.v = Math.max(b.v, 3); b.C.beccheggio -= 0.25; b.zoppa ||= 0; if (giu) { this.crolla(b, giu.vx, giu.vz, giu.vx * 0.2, giu.vz * 0.2); b.ruzzola = giu.giu; b.via = [d.x, d.z] } } else { b.mx = d.x; b.mz = d.z; b.stato = 'fugge'; b.t = 0 }
    if (b.g) for (const q of b.g.lista) if (q !== b && !q.scossa && !q.X.F.uccello) { q.mx = d.x; q.mz = d.z; q.scossa = q.ritardo }
    vivo.manda('animale', { specie: b.nome, stato: 'scontro', x: b.x, z: b.z, rif: b, come: 'scontro' })
  }

  // ───────── Comparse guidate da altri (il capriolo del sentiero)
  attore(n, x, z, rotta) { if (!this.disegno.specie.has(n)) return null; const b = this.nuovo(n, x, z, dado(Math.round(x * 7 + z * 13)), null); b.stato = 'attore'; b.rotta = rotta; b.C.posa(x, z, rotta); this.vivi.push(b); return b }
  guida(b, x, z, rotta, v, dt, mostra = true) { b.visto = mostra; if (!b.vivo) return; b.D = Math.hypot(x - this.me.x, z - this.me.z); b.nascosto = !mostra; if (!mostra) return; if (Math.hypot(x - b.x, z - b.z) > 6) b.C.salta = true; b.x = x; b.z = z; b.rotta = rotta; b.v = v; b.andatura = v > b.S.galoppa ? b.S.corsa : v > 2 ? 'trotto' : 'passo'; if ((b.attesa -= dt) < 0) { b.attesa = 0.4; this.cercaFondo(b); b.fondo = b.fondoVero } this.testa(b, dt, this.me.x - x, this.me.z - z, b.D); this.muoviCorpo(b, dt, b.D < 75) }

  // ───────── Il disegno, a ogni quadro
  disegna(camera, t, sciatore) {
    if (!this.mosso && sciatore) { const m = this.me; m.x = sciatore.x; m.y = sciatore.y; m.z = sciatore.z; m.v = 0; this.quieto = true; this.muovi(limita(t - (this.tPrima ?? t), 0, 0.1)); this.toccato = null } this.mosso = false; this.tPrima = t // in seggiovia si guarda e basta
    const c = camera.position, e = camera.matrixWorld.elements, D = this.disegno, vx = -e[8], vy = -e[9], vz = -e[10]; this.occhio = c; D.comincia(c.x, c.y, c.z); this.ombre.comincia(); this.boccone.visible = false
    const metti = (b, vista) => {
      const dx = b.x - c.x, dy = b.y + 0.6 - c.y, dz = b.z - c.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz)
      b.fuoriVista = d > vista || (d > 14 && dx * vx + dy * vy + dz * vz < d * 0.25)
      if (b.fuoriVista) return
      // Se la camera si gira, riprendi già al primo quadro con la posa
      // corrente, prima di scrivere sia le ossa che le ombre a terra.
      if (b.senza) this.recupera(b)
      D.metti(b.X, b.C, d, b.tinta, this.sangue ? b.ferite : null); this.ombreDi(b, d); if (b.preso) { const o = this.boccone; o.visible = true; o.position.set(b.C.muso[0] - 0.02 * Math.sin(b.rotta), b.C.muso[1] - 0.008, b.C.muso[2] - 0.02 * Math.cos(b.rotta)); o.rotation.set(0, b.rotta, Math.PI / 2) }
    }
    if (this.attivo) { for (const b of this.vivi) if (!b.nascosto) metti(b, VISTA); for (const b of this.uccelli) metti(b, b.nome === 'aquila' ? 900 : 200) }
    const v = D.U.uVento?.value; if (v) v.w = t; if (D.U.uBrilla) D.U.uBrilla.value = this.notte; const luce = this.mondo.sole?.intensity; this.luceNeve.value = luce >= 0 ? limita(0.12 + 0.88 * luce / this.sole0, 0.12, 1) : 1; D.finisci(); this.ombre.finisci(); if (this.eraSangue && !this.sangue) { this.tracce.pulisci(); this.ferite.via() } this.eraSangue = this.sangue; this.tracce.aggiorna()
  }
}
export { TERRA, CIELO, SPECIE }
