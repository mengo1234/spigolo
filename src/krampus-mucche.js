// Le mucche dei Krampus: quattro bestie grigie in un recinto. Mangiano alla mangiatoia, ruminano, camminano piano. Se le disturbi l'umore sale a gradi:
// alzano la testa, sbuffano e raspano la neve, poi caricano a corna basse. Il corpo, i colpi, il sangue e la caduta sono quelli di tutti gli animali
// (animali.js): qui c'è solo che cosa hanno in testa. Ogni mucca ha per `branco` la sua testa, come i lupi; dopo la nascita non si crea più memoria.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { cadi } from './caduta.js'
import { POSTI } from './krampus-posti.js'
import { SPECIE } from './animali-specie.js'
import { QUANTI, scaricaAnimale } from './animali-disegno.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { giro, limita, liscio } from './animali-corpo.js'
import { IMPRONTA } from './animali-tracce.js'

const R = POSTI.altre.find((c) => c.id === 'recinto'), X = R.w / 2, Z = R.d / 2, SN = Math.sin(R.giro), CS = Math.cos(R.giro), PI = Math.PI
const NASCE = 140, SPARISCE = 200, CARICA = 360 // metri dal recinto: quando compaiono, quando si tolgono, quando si scarica il modello
/** I posti alla mangiatoia (x), dove sta il centro della mucca che mangia (z) e quanto deve abbassare la testa per arrivare al fieno. */
export const STALLE = [-0.75, 0.75, 2.25, 3.75], STALLO = -2.15, FIENO = 0.44
const BORDO = 1.22, FONDO = -2.25, CORTILE = -0.25, META = 0.72, GROSSA = 0.40 // quanto sta il centro dalla staccionata; il punto più vicino alla mangiatoia; da dove si può girare; i due cerchi di ogni mucca
export const GRADI = { attenta: 0.25, infuriata: 0.70, passa: 0.42, calma: 0.15 }
/** Le quattro mucche: tinta del pelo (la sua texture), quanto è grande, chiaro o scuro; una ha il corno destro cresciuto storto. La targhetta è la i-esima del modello. */
export const MANDRIA = [{ manto: 'mucca', k: 1.06, tinta: 0.03 }, { manto: 'mucca-bruna', k: 0.97, tinta: 0 }, { manto: 'mucca-pezzata', k: 1, tinta: 0.04 }, { manto: 'mucca', k: 0.94, tinta: -0.16, storto: true }]
export const nomeDi = (i) => (i ? `mucca${i}` : 'mucca')
const fuoriX = (a, b) => R.x + a * CS + b * SN, fuoriZ = (a, b) => R.z - a * SN + b * CS
const dentroX = (x, z) => (x - R.x) * CS - (z - R.z) * SN, dentroZ = (x, z) => (x - R.x) * SN + (z - R.z) * CS
const tra = (a, b) => a + (b - a) * Math.random()
/** Gira verso `a`: al massimo `r` radianti al secondo, che una mucca non è un capriolo. */
const volta = (b, a, r) => { b.verso = b.rotta + limita(giro(a - b.rotta), -r / 5, r / 5) }

/** La i-esima mucca dallo stesso modello: tiene solo la sua targhetta (il verso delle quattro sta a croce) e, se ce l'ha, il corno storto. */
export function sua(F, i, mappa) {
  const A = { ...F.attributi }, { position: p, pelo: m, verso: d } = A, targa = (j) => m.getY(j) * 12.75 > 11.5 && Math.round(Math.atan2(d.getY(j), d.getX(j)) / (PI / 2)) !== (i === 3 ? -1 : i) // materia 12
  const I = F.indici[0].array, tieni = []; for (let k = 0; k < I.length; k += 3) if (!targa(I[k])) tieni.push(I[k], I[k + 1], I[k + 2])
  if (MANDRIA[i].storto && F.corno) {
    const q = A.position = p.clone(), n = A.normal, v = new THREE.Vector3(), w = new THREE.Vector3(), c = new THREE.Vector3(-F.corno[0], F.corno[1], F.corno[2]), asse = new THREE.Vector3(0.25, 0.35, 1).normalize(), N = new Int8Array(p.count * 4)
    for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).multiplyScalar(F.scala); v.x += F.da[0]; v.y += F.da[1]; v.z += F.da[2]; w.fromBufferAttribute(n, j); if (v.x < 0 && Math.abs(m.getY(j) * 12.75 - 3) < 0.5) { v.sub(c); const g = 1.25 * liscio(0, 0.11, v.length()); v.applyAxisAngle(asse, g).add(c); w.applyAxisAngle(asse, g); q.setXYZ(j, (v.x - F.da[0]) / F.scala, (v.y - F.da[1]) / F.scala, (v.z - F.da[2]) / F.scala) } N[j * 4] = w.x * 127; N[j * 4 + 1] = w.y * 127; N[j * 4 + 2] = w.z * 127 }
    A.normal = new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true)
  }
  return { ...F, nome: nomeDi(i), mappa, attributi: A, indici: [new THREE.BufferAttribute(new Uint16Array(tieni), 1), ...F.indici.slice(1)] }
}
/** Il modello una volta sola, poi quattro mucche diverse, una per volta. I ciuffi di pelo, la parte che costa, si seminano solo per la prima: le altre usano gli stessi. */
export async function mandria(disegno, base = `${import.meta.env.BASE_URL}animali/`) {
  const mappe = {}, tinte = [...new Set(MANDRIA.map((q) => q.manto))].slice(1), carica = new THREE.TextureLoader()
  const [F] = await Promise.all([scaricaAnimale('mucca', base), ...tinte.map(async (n) => { const t = mappe[n] = await carica.loadAsync(`${base}${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4 })]); mappe.mucca = F.mappa
  let primi = null; const quanti = QUANTI.ciuffi
  for (let i = 3; i >= 0; i--) {
    let X; try { if (primi) QUANTI.ciuffi = 0; X = disegno.aggiungi(sua(F, i, mappe[MANDRIA[i].manto]), SPECIE.mucca) } finally { QUANTI.ciuffi = quanti }
    if (!primi) primi = X.ciuffi?.g ?? null; else if (X.ciuffi) { for (const n of ['position', 'normal', 'verso', 'pelo', 'uv', 'osso', 'peso', 'nastro']) X.ciuffi.g.setAttribute(n, primi.getAttribute(n)); X.ciuffi.g.setIndex(primi.index) }
    if (i) await new Promise((f) => setTimeout(f, 30)) // `mucca` per ultima: da lì in poi possono nascere
  }
}

/** Quello che una mucca ha in testa. */
class Testa {
  constructor(M, b, i) {
    Object.assign(this, { M, b, i, guidato: false, guardaAvanti: true, umore: 0, grado: 0, sale: 0, sentito: 0, fa: 'rumina', t: 0, dura: 5, a: 0, c: 0, dritta: false, blocco: 0, fuori: false, colpita: false, zampa: 0, raspa: 0, lanciata: false, vp: 0, vr: 0, bp: 0, din: 0, vPrima: 0, verso: tra(7, 20), indole: 0.85 + 0.12 * i, tono: 1.12 - 0.08 * i, sazia: 0, corsa: 0 })
  }
  pensa(b, dt) { this.M.pensa(this, b, dt) }
  sente(perche, d) { // uno sparo, un botto, una rissa: conta il più forte del momento, non la somma
    this.sentito = Math.max(this.sentito, perche === 'botto' ? 0.95 * limita(1 - d / 70, 0, 1) : perche === 'lupi' ? 0.35 : perche === 'rissa' ? (d < 7 ? 0.30 : 0) : 0.42 * limita(1.12 - d / 110, 0, 1))
  }
  passaA(fa, dura = 1) { this.fa = fa; this.t = 0; this.dura = dura; this.blocco = 0 }
}

export class Mucche {
  constructor(mondo, animali) {
    this.mondo = mondo; this.A = animali; this.teste = []; this.attive = false; this.chiesta = false; this.cariche = 0; this.colpite = 0; this.muggisce = tra(4, 12); this.d = null; this.urtato = 0; this.incornate = 0; this.guarda = 0; this.sfondato = false
    this.ascolti = [vivo.su('colpito', (e) => this.colpo(e)), vivo.su('animale', (e) => e.stato === 'morto' && this.morta(e))]
  }
  libera() { for (const f of this.ascolti) f(); this.ascolti.length = 0; this.togli(); this.teste.length = 0 }
  get vive() { let n = 0; for (const q of this.teste) if (q.b.vivo) n++; return n }

  // ───────── Esserci o no
  mostra() {
    const { A } = this; this.attive = true
    if (!this.teste.length) for (let i = 0; i < 4; i++) { // due mangiano, una rumina, una arriva
      const mangia = i < 2, a = mangia ? STALLE[i * 2 + 1] : i === 2 ? -3.6 : 2.6, c = mangia ? STALLO : i === 2 ? 1.2 : 2.2, b = A.nuovo('mucca', fuoriX(a, c), fuoriZ(a, c), Math.random, null), q = new Testa(this, b, i)
      b.branco = q; b.stato = 'pascola'; b.salvo = Infinity; b.X = A.disegno.specie.get(nomeDi(i)) ?? b.X; b.k = b.C.k = MANDRIA[i].k; b.tinta = MANDRIA[i].tinta; b.rotta = b.verso = R.giro + (mangia ? PI : tra(-2, 2)); b.C.posa(b.x, b.z, b.rotta); b.testaGiu = mangia ? FIENO : 0; b.C.bruca = b.testaGiu
      q.posto = mangia ? i * 2 + 1 : -1; if (i === 3) this.scegli(q, true); else q.passaA(mangia ? 'mangia' : 'rumina', tra(12, 40)); this.teste.push(q)
    }
    for (const q of this.teste) if (!A.vivi.includes(q.b)) { A.vivi.push(q.b); q.b.C.salta = q.b.vivo }
  }
  togli() { this.attive = false; const L = this.A.vivi; for (const q of this.teste) { const i = L.indexOf(q.b); if (i >= 0) L.splice(i, 1) } }

  // ───────── Quello che le disturba
  colpo({ chi, rif, come }) {
    if (chi !== 'animale') return
    for (const q of this.teste) if (q.b === rif) {
      const piano = come === 'palla' || come === 'scontro' || come === 'pugno', forza = come === 'palla' ? 0.38 : piano ? 0.50 : 1; q.umore = Math.min(1, q.umore + forza); q.sale = 3; q.colpita ||= !piano; if (!piano) this.colpite = 40
      for (const p of this.teste) if (p !== q) { p.umore = Math.min(1, p.umore + forza * 0.45 * p.indole); p.sale = 2 }
      if (rif.vivo && !piano) this.A.voci.muggito(rif.D, this.A.lato(rif.x, rif.z), q.tono * 1.1, 1)
    }
  }
  morta({ rif }) { for (const q of this.teste) if (q.b === rif) for (const p of this.teste) if (p !== q) { p.umore = Math.min(1, p.umore + 0.55); p.sale = 4 } }

  // ───────── Un passo. d: chi gioca (S.d), anche se il resto è fermo
  passo(dt, d) {
    const { A } = this, m = A.me, D = Math.hypot(m.x - R.x, m.z - R.z)
    if (!this.attive) {
      if (D > CARICA) return
      if (!A.disegno.specie.has('mucca')) { if (!this.chiesta) { this.chiesta = true; mandria(A.disegno).catch((e) => console.warn('animale mucca', e.message)) } return }
      if (D < NASCE) this.mostra(); else return
    }
    if (D > SPARISCE && this.teste.every((q) => !q.b.vivo || !q.fuori || q.b.D > SPARISCE)) return this.togli()
    if (!(dt > 0)) return
    if ((this.guarda -= dt) < 0) { this.guarda = 0.5; this.cancello() }
    this.d = d = A.quieto ? null : d; this.colpite = Math.max(0, this.colpite - dt); this.urtato = Math.max(0, this.urtato - dt)
    const lx = dentroX(m.x, m.z), lz = dentroZ(m.x, m.z), v = d ? Math.abs(d.v ?? 0) : 0, dentro = this.dentro = !!d && Math.abs(lx) < X + 0.2 && Math.abs(lz) < Z + 0.2, accanto = !!d && Math.abs(lx) < X + 3 && Math.abs(lz) < Z + 3
    this.cariche = 0; for (const q of this.teste) if (q.b.vivo && q.fa === 'carica') this.cariche++
    for (const q of this.teste) {
      const { b } = q; if (!b.vivo) { b.C.steso = true; b.C.rumina = 0; continue }
      const l = Math.hypot(m.x - b.x, m.z - b.z); let s = 0, tetto = 1
      if (dentro) { s = v > 2.4 ? 0.36 : v > 0.5 ? 0.08 : 0.02; if (v <= 2.4) tetto = l < 2 && v > 0.5 ? 0.62 : 0.46 } else if (accanto && v > 3.5) s = 0.10; else if (accanto && v > 0.3 && l < 5) { s = 0.06; tetto = 0.34 } // chi entra piano le mette in guardia, chi corre le fa infuriare
      if (q.sentito) { q.umore = Math.min(1, q.umore + q.sentito * q.indole); q.sentito = 0; q.sale = 2 }
      if (s && q.umore < tetto) q.umore = Math.min(tetto, q.umore + s * q.indole * dt); else if (q.sale > 0) q.sale -= dt; else q.umore = Math.max(0, q.umore - (D > 25 ? 0.085 : 0.045) * dt)
      const era = q.grado, u = q.umore; q.grado = u >= GRADI.infuriata || era === 2 && u > GRADI.passa ? 2 : u >= GRADI.attenta || era > 0 && u > GRADI.calma ? 1 : 0
      if (q.grado !== era) this.cambia(q, era)
      this.pendolo(q, b, dt)
    }
    this.spazi(d, dt)
    if ((this.muggisce -= dt) < 0) { const q = this.teste[Math.floor(Math.random() * this.teste.length)], b = q.b; this.muggisce = q.grado === 2 ? tra(3, 7) : tra(11, 32); if (b.vivo && D < 150) { q.muggito = 1.6; A.voci.muggito(b.D, A.lato(b.x, b.z), q.tono, q.grado === 2 ? 0.8 : q.grado * 0.25) } }
  }
  /** Il cancello è una costruzione come le altre: se qualcuno l'ha sfondato, nel varco c'è una breccia. Quando torna intero si richiude. */
  cancello() {
    const M = this.mondo, B = M.brecce; if (!B?.aperto) return
    const buco = (a) => B.aperto(fuoriX(a, Z + 0.02), fuoriZ(a, Z + 0.02)), via = buco(0) || buco(-0.4) && buco(0.4)
    if (via) M.cancelloMucche = this.sfondato = true; else if (this.sfondato) M.cancelloMucche = this.sfondato = false
  }
  cambia(q, era) {
    const { b } = q
    if (q.grado === 2) { if (era < 2) { this.A.voci.sbuffone(b.D, this.A.lato(b.x, b.z)); this.versoLoro(q) } }
    else if (q.grado === 1) { if (era === 2) q.passaA('frena'); else if (q.fa !== 'indietro' && q.fa !== 'va') q.passaA('guarda') }
    else if (q.fuori) q.passaA('torna', 30); else if (q.fa === 'guarda' || q.fa === 'frena' || q.fa === 'sbuffa') { if (this.allaMangiatoia(b) && q.posto >= 0) q.passaA('mangia', tra(20, 45)); else this.scegli(q) }
  }
  allaMangiatoia(b) { return dentroZ(b.x, b.z) < STALLO + 0.35 && Math.abs(giro(b.rotta - R.giro - PI)) < 0.3 }
  /** Prima di voltarsi verso chi le infastidisce si tolgono dalla mangiatoia, a marcia indietro. */
  versoLoro(q) { q.posto = -1; if (!q.fuori && dentroZ(q.b.x, q.b.z) < CORTILE - 0.6) q.passaA('indietro', 4); else q.passaA('sbuffa', tra(1.3, 2.4)) }

  // ───────── La testa di ognuna
  pensa(q, b, dt) {
    q.t += dt; q.guardaAvanti = q.grado === 0; b.stato = q.fa === 'mangia' ? 'pascola' : 'mucca'; const C = b.C, m = this.A.me; let giu = 0, rumina = 0, bocca = 0, rabbia = q.grado === 2 ? 0.55 : 0
    b.gx = m.x; b.gz = m.z; b.vuole = 0; q.corsa = b.v
    if (b.v < 0) { b.x += Math.sin(b.rotta) * b.v * dt; b.z += Math.cos(b.rotta) * b.v * dt } // all'indietro ci pensa lei: cammina() sa solo andare avanti
    if (q.fuori && q.grado === 2 && Math.hypot(b.x - R.x, b.z - R.z) > 45) { q.umore = GRADI.passa; q.grado = 1; q.passaA('torna', 40) }
    switch (q.fa) {
      case 'mangia': { // un boccone, un altro, poi su a masticare
        volta(b, R.giro + PI, 0.5); const c = (q.t + 3 * q.i) % 13; giu = c > 10 ? 0.12 : FIENO + 0.04 * Math.sin(q.t * 1.7) + 0.03 * Math.sin(q.t * 5.3); rumina = c > 10 ? 1 : 0.7; if (q.grado === 1) q.passaA('guarda'); else if (q.t > q.dura) q.passaA('indietro', 6); break
      }
      case 'rumina': giu = 0.06 + 0.04 * Math.sin(q.t * 0.4 + q.i); rumina = (q.t + q.i * 7) % 24 > 21.5 ? 0 : 1; if (q.grado === 1) q.passaA('guarda'); else if (q.t > q.dura) this.scegli(q, true); break // ogni tanto manda giù e ne torna su un altro boccone
      case 'indietro': b.vuole = q.grado === 2 ? -0.85 : -0.42; giu = 0.10; if (this.ostacolo(q, b, -1.7) && q.t > 1) b.vuole = 0; if (dentroZ(b.x, b.z) > CORTILE || q.t > (q.grado === 2 ? 3.2 : 9)) { b.vuole = 0; if (q.grado === 2) q.passaA('sbuffa', tra(1.0, 2)); else { q.posto = -1; this.scegli(q) } } break
      case 'va': this.va(q, b, dt); giu = 0.12; if (q.grado === 1 && q.t > 1.5 && !q.dritta) q.passaA('guarda'); break
      case 'guarda': giu = -0.26; if (b.D > 3 && Math.abs(giro(Math.atan2(m.x - b.x, m.z - b.z) - b.rotta)) > 1.5 && dentroZ(b.x, b.z) > CORTILE - 0.6) { volta(b, Math.atan2(m.x - b.x, m.z - b.z), 0.5); b.vuole = 0.04 } break
      case 'sbuffa': giu = 0.42 + 0.05 * Math.sin(q.t * 6); rabbia = 0.9; this.sbuffa(q, b, dt); break
      case 'carica': giu = b.D < 5 ? 0.68 : 0.58; rabbia = 1; this.carica(q, b, dt); break
      case 'incorna': giu = q.t < 0.16 ? 0.72 : -0.34; rabbia = 1; b.vuole = q.t < 0.3 ? 1.6 : 0; C.bruca += (giu - C.bruca) * Math.min(1, dt * 9); if (q.t > 0.9) { q.umore = Math.max(q.umore - 0.22 * (q.colpita ? 0.5 : 1), 0); q.passaA('sbuffa', tra(2.6, 4)) } break // la testa su di scatto: è quella che ti alza
      case 'frena': giu = 0.2; if (b.v < 0.25) { if (q.grado === 2) this.versoLoro(q); else if (q.fuori) q.passaA('torna', 40); else q.passaA('guarda') } break
      case 'esce': giu = 0.35; this.varco(q, b, 1); break
      case 'torna': giu = 0.1; this.varco(q, b, -1); break
    }
    if (q.muggito > 0) { q.muggito -= dt; bocca = Math.min(1, q.muggito * 2.4); giu = Math.min(giu, -0.22); rumina = 0 }
    b.testaGiu = giu; const e = Math.min(1, dt * 4); C.rumina += (rumina - C.rumina) * e; C.bocca += (bocca - C.bocca) * Math.min(1, dt * 6); C.ringhio += (rabbia - C.ringhio) * e // ringhio, per loro: orecchie indietro e muso teso
    C.scodinzola += ((q.grado === 2 ? 1.3 : 0.16 + 0.75 * Math.max(0, Math.sin(this.A.t * 0.37 + q.i * 1.9))) - C.scodinzola) * Math.min(1, dt * 2)
  }
  /** Dove si va adesso: alla mangiatoia, o in un angolo del cortile a ruminare. */
  scegli(q, mangia = q.sazia % 3 !== 2) {
    q.sazia++; q.dritta = false
    if (mangia) { let k = -1; const da = Math.floor(Math.random() * 4); for (let j = 0; j < 4 && k < 0; j++) { const n = (da + j) & 3; let preso = false; for (const p of this.teste) if (p !== q && (p.b.vivo ? p.posto === n : Math.abs(dentroX(p.b.x, p.b.z) - STALLE[n]) < 1.3 && dentroZ(p.b.x, p.b.z) < 0.4)) preso = true; if (!preso) k = n } if (k >= 0) { q.posto = k; q.a = STALLE[k]; q.c = CORTILE; return q.passaA('va', 26) } }
    q.posto = -1; let ok = false; for (let j = 0; j < 14 && !ok; j++) { q.a = tra(-4.2, 4.2); q.c = tra(0.5, 2.7); ok = true; for (const p of this.teste) if (p !== q && Math.hypot(dentroX(p.b.x, p.b.z) - q.a, dentroZ(p.b.x, p.b.z) - q.c) < 2.3) ok = false }
    q.passaA('va', 18)
  }
  va(q, b, dt) {
    const a = dentroX(b.x, b.z), c = dentroZ(b.x, b.z), ex = q.a - a, ez = q.c - c, l = Math.hypot(ex, ez)
    if (q.dritta) { // l'ultimo tratto, diritta fra le altre
      volta(b, R.giro + PI + limita((a - q.a) * 0.9, -0.35, 0.35), 0.9); b.vuole = Math.max(0.25, Math.min(0.75, (c - STALLO) * 1.2)); if (c <= STALLO + 0.04) { b.vuole = 0; if (b.v < 0.35) q.passaA('mangia', tra(35, 80)) }
    } else {
      const h = R.giro + Math.atan2(ex, ez), s = Math.abs(giro(h - b.rotta)); if (l > 0.45) { volta(b, h, 0.95); b.vuole = s > 0.9 ? 0.06 : b.S.passo * (0.35 + 0.65 * Math.min(1, l / 1.6)) * (1 - 0.6 * s) } else if (q.posto >= 0) { volta(b, R.giro + PI, 0.9); b.vuole = 0.06; if (Math.abs(giro(R.giro + PI - b.rotta)) < 0.16) q.dritta = true } else return q.passaA('rumina', tra(22, 45))
    }
    if (this.ostacolo(q, b, 1.75)) { b.vuole = Math.min(b.vuole, 0.05); q.blocco += dt } if (q.blocco > 3 || q.t > q.dura) { if (dentroZ(b.x, b.z) < CORTILE - 0.6) { q.posto = -1; q.passaA('indietro', 6) } else this.scegli(q) }
  }
  /** C'è un'altra mucca a `l` metri dal centro, davanti (+) o dietro (−)? */
  ostacolo(q, b, l) { const x = b.x + Math.sin(b.rotta) * l, z = b.z + Math.cos(b.rotta) * l; for (const p of this.teste) if (p !== q) { const e = p.b, s = Math.sin(e.rotta), c = Math.cos(e.rotta), t = limita((x - e.x) * s + (z - e.z) * c, -1, 1.1); if (Math.hypot(x - e.x - s * t, z - e.z - c * t) < 0.72) return true } return false }

  // ───────── La rabbia
  /** Chi è a terra, o in salvo oltre la staccionata, non si carica. */
  preda() { const d = this.d; return !!d && !d.caduta && !(d.immune > 0) }
  sbuffa(q, b, dt) {
    const m = this.A.me, h = Math.atan2(m.x - b.x, m.z - b.z), s = Math.abs(giro(h - b.rotta)); volta(b, h, 1.5); if (s > 0.10) { b.vuole = 0.04; q.raspa = 0; q.t = Math.min(q.t, q.dura - 0.5) } else if (b.v < 0.05) this.raspa(q, b, dt)
    if (q.t < q.dura || s > 0.25) return
    const raggiunge = this.dentro || q.fuori, puo = this.preda() && b.D < 38
    if (puo && !raggiunge && this.mondo.cancelloMucche && (q.colpita || this.colpite > 0)) return q.passaA('esce', 14)
    if (puo && this.cariche < 2 && (raggiunge || b.D < 16 && Math.random() < 0.5)) { this.cariche++; q.passaA('carica', 5.5); q.vPrima = 0; this.A.voci.sbuffone(b.D, this.A.lato(b.x, b.z), 1.3); return }
    q.t = 0; q.dura = tra(1.4, 3); this.A.voci.sbuffone(b.D, this.A.lato(b.x, b.z), 0.8)
  }
  /** Una zampa davanti va avanti alzata, poi gratta la neve all'indietro e la butta sotto la pancia. */
  raspa(q, b, dt) {
    const C = b.C, i = q.zampa, p = C.piedi[i], G = C.O.gambe[i]; if (C.piedi[0].su || C.piedi[1].su || C.piedi[2].su || C.piedi[3].su) return
    q.raspa += dt * 1.25; if (q.raspa >= 1) { q.raspa -= 1; q.lanciata = false; if (Math.random() < 0.3) q.zampa ^= 1 }
    const u = q.raspa, k = b.k, su = u < 0.42 ? Math.sin(PI * u / 0.42) * 0.15 : 0, l = u < 0.42 ? -0.12 + 0.25 * liscio(0, 0.42, u) : u < 0.74 ? 0.13 - 0.25 * liscio(0.42, 0.74, u) : -0.12, s = Math.sin(b.rotta), c = Math.cos(b.rotta), x = b.x + c * G.x * k + s * (G.z * k + l), z = b.z - s * G.x * k + c * (G.z * k + l), y = this.A.suolo(x, z)
    p.x = x; p.z = z; p.y = y - b.fondo + su
    if (u > 0.56 && !q.lanciata) { q.lanciata = true; if (b.D < 60) { const sp = this.A.sp; for (let j = 0; j < 9; j++) sp.lancia(x, y + 0.04, z, -s * tra(1.2, 3.4) + tra(-0.6, 0.6), tra(0.6, 1.9), -c * tra(1.2, 3.4) + tra(-0.6, 0.6), 0.03 + 0.03 * Math.random(), GRANELLO, y); sp.lancia(x, y + 0.1, z, -s * 0.9, 0.5, -c * 0.9, 0.2, NUVOLA, y, 0.7); this.A.tracce.metti(IMPRONTA.solco, x, z, 0.12, b.rotta, 0.5) } }
  }
  carica(q, b, dt) {
    const m = this.A.me, d = this.d, dx = m.x - b.x, dz = m.z - b.z, s = Math.sin(b.rotta), c = Math.cos(b.rotta), avanti = dx * s + dz * c
    q.vPrima = Math.min(b.S.corre, Math.max(q.vPrima, b.v) + 3.6 * dt); b.vuole = q.vPrima
    if (avanti > 1) volta(b, Math.atan2(dx + s * 0, dz), b.v > 4 ? 0.85 : 1.6) // lanciata curva poco: chi si scosta all'ultimo la schiva
    if (!this.preda() || q.t > q.dura || avanti < -0.5 || q.grado < 2) return q.passaA('frena')
    const spazio = q.fuori ? 99 : this.davanti(b, s, c); if (spazio < 0.35 + b.v * b.v / 13 && avanti > spazio + 1.5 * b.k) return q.passaA('frena') // la staccionata: si ferma prima, se non ti ha già a tiro
    const lato = Math.abs(dx * c - dz * s); if (avanti < 1.35 * b.k + 0.45 + b.v * dt && lato < 0.62 && Math.abs(m.y - b.y) < 1.7) this.incorna(q, b, d, s, c)
  }
  /** Quanta strada c'è prima della staccionata, dal centro della mucca meno il suo ingombro. */
  davanti(b, s, c) { const a = dentroX(b.x, b.z), e = dentroZ(b.x, b.z), u = s * CS - c * SN, w = s * SN + c * CS, lx = X - BORDO + 0.12, lz = Z - BORDO + 0.12; let t = 99; if (u > 1e-3) t = Math.min(t, (lx - a) / u); else if (u < -1e-3) t = Math.min(t, (-lx - a) / u); if (w > 1e-3) t = Math.min(t, (lz - e) / w); else if (w < -1e-3) t = Math.min(t, (FONDO - e) / w); return Math.max(0, t) }
  /** Seicento chili a sei metri al secondo: ti prende sotto e ti butta avanti. */
  incorna(q, b, d, s, c) {
    const U = this.mondo.urti, v = Math.max(2.4, b.v); this.incornate++; q.passaA('incorna'); b.v *= 0.45
    if (U?.suChi) { U.suona?.('corpo', limita(v / 6, 0.3, 1), b.x, b.z); U.suChi(d, 1.6 + v, s, c, 'scontro'); if (d.caduta) U.velocita?.(d, s * v * 0.8, c * v * 0.8) } else cadi(d, 'scontro', Math.random() < 0.5 ? -1 : 1, limita(v / 6, 0.35, 1))
    d.x += s * 0.35; d.z += c * 0.35; d.scossa = Math.min(1.2, (d.scossa ?? 0) + 0.7); this.A.voci.muggito(1, 0, q.tono, 1)
    for (let j = 0; j < 16; j++) this.A.sp.lancia(d.x, b.y + 0.3, d.z, s * v * tra(0.2, 0.7) + tra(-1, 1), tra(0.8, 2.8), c * v * tra(0.2, 0.7) + tra(-1, 1), j % 4 ? 0.04 : 0.16, j % 4 ? GRANELLO : NUVOLA, b.y)
  }
  /** Dal cancello: prima ci si mette in linea, poi si passa diritte. verso +1 esce, −1 rientra. */
  varco(q, b, verso) {
    const a = dentroX(b.x, b.z), c = dentroZ(b.x, b.z), prima = Z - verso * 1.9, dopo = Z + verso * 1.9
    if (verso < 0 && !this.mondo.cancelloMucche && q.fuori) { q.t = 0; return } // chiuso: aspetta fuori
    if (!q.dritta) { if (Math.hypot(a, c - prima) < 0.55 || Math.abs(a) < 0.3 && (c - prima) * verso > 0) q.dritta = true }
    const tx = 0, tz = q.dritta ? dopo + verso : prima, h = R.giro + Math.atan2(tx - a, tz - c), s = Math.abs(giro(h - b.rotta)); volta(b, h, verso > 0 ? 1.8 : 1); b.vuole = s > 0.5 ? 0.3 : verso > 0 ? 2.2 : 1
    if (q.dritta && (c - dopo) * verso > 0) { q.fuori = verso > 0; q.dritta = false; if (verso > 0) q.passaA('sbuffa', 0.4); else { q.colpita = false; this.scegli(q) } } else if (q.t > q.dura) { q.dritta = false; q.passaA(q.grado === 2 ? 'sbuffa' : verso > 0 ? 'guarda' : 'torna', verso > 0 ? 2 : 40) }
  }

  // ───────── Lo spazio: fra loro, con la staccionata e con chi gioca
  spazi(d, dt) {
    const T = this.teste, n = T.length
    for (let i = 0; i < n; i++) { const p = T[i], a = p.b, sa = Math.sin(a.rotta) * META, ca = Math.cos(a.rotta) * META
      for (let j = i + 1; j < n; j++) { const q = T[j], b = q.b; if (!a.vivo && !b.vivo || Math.abs(a.x - b.x) > 3 || Math.abs(a.z - b.z) > 3) continue
        const sb = Math.sin(b.rotta) * META, cb = Math.cos(b.rotta) * META, pa = !a.vivo ? 0 : p.fa === 'mangia' ? 0.12 : 1, pb = !b.vivo ? 0 : q.fa === 'mangia' ? 0.12 : 1
        for (let k = 0; k < 4; k++) { const u = k & 1 ? 1 : -1, w = k & 2 ? 1 : -1, dx = a.x + sa * u - b.x - sb * w, dz = a.z + ca * u - b.z - cb * w, l = Math.hypot(dx, dz), f = GROSSA * (a.k + b.k) - l; if (f <= 0 || l < 1e-3) continue; const g = Math.min(f, 1.4 * dt) / l / (pa + pb); a.x += dx * g * pa; a.z += dz * g * pa; b.x -= dx * g * pb; b.z -= dz * g * pb }
      }
      if (a.vivo && !p.fuori) { // la staccionata tiene, tranne nel varco del cancello
        let x = dentroX(a.x, a.z), z = dentroZ(a.x, a.z); const varco = (p.fa === 'esce' || p.fa === 'torna') && p.dritta, x0 = x, z0 = z; if (varco) x = z > Z - 1.6 ? limita(x, -0.32, 0.32) : limita(x, BORDO - X, X - BORDO); else { x = limita(x, BORDO - X, X - BORDO); z = limita(z, FONDO, Z - BORDO) } if (x !== x0 || z !== z0) { a.x = fuoriX(x, z); a.z = fuoriZ(x, z) }
      }
      if (d && a.vivo && !d.caduta) { // chi gioca non ci passa attraverso
        const s = Math.sin(a.rotta), c = Math.cos(a.rotta), ex = d.x - a.x, ez = d.z - a.z, t = limita(ex * s + ez * c, -1, 1.05), px = ex - s * t, pz = ez - c * t, l = Math.hypot(px, pz), r = 0.40 * a.k + 0.28; if (l >= r || Math.abs((d.y ?? a.y) - a.y) > 1.5 || p.fa === 'incorna') continue
        if (!this.urtato) { this.urtato = 1.2; p.umore = Math.min(1, p.umore + (d.v > 3 ? 0.75 : 0.22)); p.sale = 2; if (d.v > 3) { const U = this.mondo.urti; if (U?.animale) U.animale(a, d); else cadi(d, 'scontro', px * c - pz * s > 0 ? 1 : -1) } }
        const f = (r - l) / (l || 1); d.x += l > 1e-3 ? px * f : c * r; d.z += l > 1e-3 ? pz * f : -s * r
      }
    }
  }
  /** Il campanaccio: un pendolo tirato dal passo, dalla testa che si alza e si abbassa e dagli strattoni; quando il battaglio tocca, suona. */
  pendolo(q, b, dt) {
    const C = b.C, tira = (C.bruca - q.bp) / dt * 2.2 + (b.v - q.corsa) / dt * 0.10 + b.v * 5 * Math.cos(C.fase * PI * 4) + (q.fa === 'mangia' ? 1.8 * Math.sin(q.t * 5.3) : 0); q.bp = C.bruca
    q.vp += (-58 * Math.sin(C.pende[0]) - 2.6 * q.vp + limita(tira, -14, 14)) * dt; const prima = C.pende[0]; C.pende[0] = limita(prima + q.vp * dt, -0.7, 0.7)
    q.vr += (-58 * Math.sin(C.pende[1]) - 2.6 * q.vr + b.v * 4 * Math.sin(C.fase * PI * 2) + b.rx * 3) * dt; C.pende[1] = limita(C.pende[1] + q.vr * dt, -0.6, 0.6)
    if ((q.din -= dt) < 0 && prima * C.pende[0] <= 0 && Math.abs(q.vp) > 0.62 && b.D < 75) { q.din = 0.24; this.A.voci.campanaccio(b.D, this.A.lato(b.x, b.z), q.tono, limita(Math.abs(q.vp) / 2.6, 0.12, 1)) }
  }
}
