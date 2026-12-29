// La scorta: chi decide, per ogni oggetto di gare e piste, se disegnarlo pezzo per pezzo, senza minuterie o come sagoma.
// Gli esemplari unici (un arco, un gatto) si costruiscono a fette quando ci si avvicina; le serie (paline, cartelli, cestini) stanno in una maglia sola per livello.
import * as THREE from 'three'
import { serieNelCampo } from './fuori-dal-campo.js'
import { ARREDO, sostanza } from './sostanze.js'
import { Banco } from './banco.js'

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0), C = new THREE.Color()
const DIST = { porte: ['porteVicine', 'porteMedie', 'porteLontane'], archi: ['archiVicini', 'archiMedi', 'archiLontani'], pezzi: ['pezziVicini', 'pezziMedi', 'pezziLontani'], macchine: ['macchineVicine', 'macchineMedie', 'macchineLontane'] }

export class Scorta {
  constructor(scena) { Object.assign(this, { scena, unici: [], serie: new Map(), coda: null, fretta: 0, dove: null, ultimo: null, caselle: new Map() }) }

  /** Un oggetto unico: fa(B) è un generatore che costruisce attorno all'origine (x di traverso, z in giù) e ogni tanto si ferma (yield).
   *  suolo(lx, lz): la neve nelle sue coordinate. Restituisce il gruppo: si può spegnere e spostare. */
  unico({ x, z, y = 0, giro = 0, r = 4, tipo = 'pezzi', fa, suolo, dentro = this.scena, piedi = [], acceso = true, assetto = null }) { // piedi: ostacoli [lx, lz, raggio] nelle sue coordinate
    const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = giro; o.userData.senzaPiede = true; dentro.add(o)
    const u = { x, z, r, tipo, fa, suolo, o, livelli: [null, null, null], ora: -1 }; this.unici.push(u); o.visible = acceso; if (assetto) o.quaternion.copy(assetto); const c = Math.cos(giro), s = Math.sin(giro); for (const [a, b, q] of piedi) this.ostacolo(x + a * c + b * s, z - a * s + b * c, q, o)
    this.costruisci(u, 0); this.mostra(u, 0); return o
  }
  /** Un ostacolo tondo: chi ci va addosso viene respinto dal centro. o: se il suo gruppo è spento non conta. */
  ostacolo(x, z, r, o = null) { const k = (Math.floor(x / 16) + 500) * 1000 + Math.floor(z / 16) + 500, q = this.caselle.get(k) ?? this.caselle.set(k, []).get(k), v = { x, z, r, o }; q.push(v); return v }
  /** Gli ostacoli attorno, coi loro esemplari (v.e): li legge src/urti.js. */
  vicini(x, z) { const L = this.vic ??= [], a = Math.floor(x / 16) + 500, b = Math.floor(z / 16) + 500; L.length = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = this.caselle.get((a + i) * 1000 + b + j); if (q) for (const v of q) if (v.e && Math.abs(v.x - x) < 9 && Math.abs(v.z - z) < 9) L.push(v) } return L }
  urto(x, z) {
    const a = Math.floor(x / 16) + 500, b = Math.floor(z / 16) + 500
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = this.caselle.get((a + i) * 1000 + b + j); if (q) for (const v of q) if (!(v.e && this.soloMuti) && Math.abs(v.x - x) < v.r && Math.abs(v.z - z) < v.r && Math.hypot(v.x - x, v.z - z) < v.r && (!v.o || v.o.visible)) return [v.x, v.z] }
    return null
  }
  costruisci(u, g) { const B = this.banco(g, u.suolo); for (const _ of u.fa(B)); this.finito(u, g, B) }
  /** Un banco per cose piantate nella neve del mondo: i collari li fa src/colletti.js. */
  banco(g, suolo) { const B = new Banco(g, suolo); B.manto = true; return B }
  finito(u, g, B) { if (B.piedi) u.piedi = B.piedi; if (!B.n) { u.livelli[g] = new THREE.Group(); return } const m = B.maglia(g > 0); m.visible = false; m.userData.senzaPiede = true; u.livelli[g] = m; u.o.add(m); u.ora = -1 }
  mostra(u, g) { while (g > 0 && !u.livelli[g]) g--; if (u.ora === g) return; u.ora = g; u.livelli.forEach((m, i) => { if (m) m.visible = i === g }) }

  /** Una serie di esemplari uguali: fa(B) costruisce il modello, poi .metti({ x, z, giro, … }) quante volte serve. */
  modello(nome, fa, { tipo = 'pezzi', pieghe = false, quanti = [48, 140, 600], fisso = false } = {}) {
    let s = this.serie.get(nome); if (s) return s
    s = { nome, fa, tipo, quanti, pieghe, fisso, lista: [], o: null, conti: [0, 0, 0], metti: (q) => { const e = { y: 0, giro: 0, scala: 1, colore: '#ffffff', cima: 0, stampa: null, gx: 0, gz: 0, acceso: true, storto: 0, verso: 0, ...q, s }; C.set(e.colore); e.rgb = [C.r, C.g, C.b]; e.casa = [e.x, e.z, e.giro, e.y] /* dov'era piantato: la neve resta lì anche se vola via */; s.lista.push(e); this.ultimo = null; return e } }
    this.serie.set(nome, s); return s
  }
  apri(s) { // la maglia nasce quando si sa quanti sono
    s.o = [0, 1, 2].map((g) => {
      let f; if (s.forma) f = s.forma(g); else { const B = this.banco(g); for (const _ of s.fa(B) ?? []); f = B.forma(); if (B.piedi) s.piedi = B.piedi } const n = Math.max(1, s.fisso ? s.quanti[2 - g] : Math.min(s.quanti[2 - g], s.lista.length) + 6 /* posto per i pezzi spezzati: src/urti.js */), A = (nome, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); f.setAttribute(nome, a) }
      A('tintaI', 4); A('stampaI', 4); A('pianoI', 4); if (s.pieghe) { A('piegaI', 4); A('frustaI', 4) } else A('dannoI', 4)
      const o = new THREE.InstancedMesh(f, sostanza({ serie: true, pieghe: s.pieghe }), n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); serieNelCampo([o], { largo: 1.3, piu: 1 }); o.castShadow = g > 0; o.receiveShadow = true; o.count = 0; o.visible = false; o.userData.senzaPiede = true; this.scena.add(o); return o
    })
  }
  scrivi(o, n, e) {
    Q.setFromAxisAngle(SU, e.giro); if (e.storto) Q.premultiply(Q2.setFromAxisAngle(V.set(Math.cos(e.verso), 0, Math.sin(e.verso)), e.storto)); if (e.Q) Q.copy(e.Q); o.setMatrixAt(n, M.compose(V.set(e.x, e.y, e.z), Q, S.setScalar(e.scala)))
    const a = o.geometry.attributes, t = e.stampa, c = Math.cos(e.giro), s = Math.sin(e.giro); a.tintaI.setXYZW(n, e.rgb[0], e.rgb[1], e.rgb[2], e.cima); if (t) a.stampaI.setXYZW(n, t.u0, t.v0, t.u1 - t.u0, t.v1 - t.v0); a.pianoI.setXYZW(n, e.gx * c - e.gz * s, e.gx * s + e.gz * c, e.taglio ?? 0, e.modo ?? 0); if (a.dannoI) { const D = e.danno; if (D) a.dannoI.setXYZW(n, D.x, D.y, D.z, D.giro + Math.min(0.49, D.prof) + (D.largo > 0.5 ? 0.5 : 0)); else a.dannoI.setXYZW(n, 0, 0, 0, 0) } if (a.piegaI) { const p = e.piega, f = e.frusta; a.piegaI.setXYZW(n, p[0], p[1], p[2], p[3]); if (f) a.frustaI.setXYZW(n, f[0], f[1], f[2], f[3]); else a.frustaI.setXYZW(n, 0, 0, 0, 0) }
  }
  aggiornaSerie(s, x, z) {
    if (!s.lista.length && !s.o) return; if (!s.o) this.apri(s); const D = DIST[s.tipo], d0 = ARREDO[D[0]], d1 = ARREDO[D[1]], d2 = ARREDO[D[2]], n = s.conti; n[0] = n[1] = n[2] = 0
    for (const e of s.lista) {
      e.liv = -1; if (!e.acceso) continue; const d = Math.hypot(e.x - x, e.z - z); if (d > d2) continue
      let g = d < d0 ? 2 : d < d1 ? 1 : 0; while (g >= 0 && n[g] >= s.o[g].instanceMatrix.count) g--; if (g < 0) continue; e.liv = g; e.n = n[g]; this.scrivi(s.o[g], n[g]++, e)
    }
    for (let g = 0; g < 3; g++) { const o = s.o[g]; o.count = n[g]; o.visible = n[g] > 0; if (o.visible) { o.instanceMatrix.needsUpdate = true; const a = o.geometry.attributes; a.tintaI.needsUpdate = a.stampaI.needsUpdate = a.pianoI.needsUpdate = true; if (a.dannoI) a.dannoI.needsUpdate = true; if (a.piegaI) a.piegaI.needsUpdate = a.frustaI.needsUpdate = true } }
  }
  /** Un esemplare si è mosso o piegato: si riscrive solo lui. */
  tocca(s, e) { if (!s.o || !(e.liv >= 0)) return; const o = s.o[e.liv]; this.scrivi(o, e.n, e); o.instanceMatrix.needsUpdate = true; const a = o.geometry.attributes; if (a.dannoI) a.dannoI.needsUpdate = a.pianoI.needsUpdate = true; if (a.piegaI) a.piegaI.needsUpdate = a.frustaI.needsUpdate = true }

  /** A ogni fotogramma: ogni quattro metri si rifanno i conti, e intanto si costruisce a fette quello che serve, dal più vicino.
   *  Arrivati di colpo in un posto si corre per un poco (fettaCorsa), senza mai fermare il fotogramma. */
  passo(x, z) {
    const U = this.ultimo, salto = !U || Math.hypot(x - U[0], z - U[1])
    if (salto === true || salto > 4) { this.ultimo = U ? (U[0] = x, U[1] = z, U) : [x, z]; if (salto === true || salto > 60) { this.coda = null; this.fretta = performance.now() + ARREDO.corsa } this.scegli(x, z) }
    if (!this.coda) return
    const via = performance.now(), tetto = salto === true ? ARREDO.primo : via < this.fretta ? Math.max(ARREDO.fetta, ARREDO.fettaCorsa) : ARREDO.fetta; do { const c = this.coda, r = c.g.next(); if (r.done) { this.finito(c.u, c.livello, c.B); this.coda = null; this.scegli(x, z); if (!this.coda || tetto <= ARREDO.fetta) break } } while (performance.now() - via < tetto)
  }
  scegli(x, z) {
    let meglio = null, voto = 1e9
    for (const u of this.unici) {
      const D = DIST[u.tipo], d = Math.hypot(u.x - x, u.z - z) - u.r, k = u.ora === 2 ? 1.12 : 1, g = d < ARREDO[D[0]] * k ? 2 : d < ARREDO[D[1]] ? 1 : 0
      this.mostra(u, d > ARREDO[D[2]] ? 0 : g); u.livelli[Math.max(0, u.ora)].visible = d < ARREDO[D[2]]; if (d >= ARREDO[D[2]]) u.ora = -1
      if (d < ARREDO.attesa && u.o.visible) for (const q of [1, 2]) if (!u.livelli[q]) { const v = d + (q === 2 ? 60 : 0); if (v < voto) { voto = v; meglio = [u, q] } break }
    }
    if (!this.coda && meglio) { const [u, q] = meglio, B = this.banco(q, u.suolo); this.coda = { u, livello: q, B, g: u.fa(B)[Symbol.iterator]() } }
    for (const s of this.serie.values()) this.aggiornaSerie(s, x, z)
  }
}
const Q2 = new THREE.Quaternion()

let _scorta = null
/** Una scorta sola per tutto il mondo aperto. */
export const scorta = (scena) => (_scorta && (!scena || _scorta.scena === scena) ? _scorta : (_scorta = new Scorta(scena)))
