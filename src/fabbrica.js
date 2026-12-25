// Gli edifici nella pagina: chiede i numeri al lavoratore (fabbrica.worker.js) e li monta, una maglia per fotogramma.
// Da vicino (VICINO metri) sopra la base si accendono i pezzi veri di pezzi.js: pietre che sporgono, assi, tronchi, travi, telai.
import * as THREE from 'three'
import { DISTANZE } from './edile.js'
import { costruisci } from './officina.js'
import { muratura, vetri, stampe, orme, pesta, fumo, insegne, foglioArrivato, LATO_TRAME, TEMPO, pronti, scalda } from './disegni.js'
import { inverno } from './ombre.js'
import { folla, genteViva } from './folla.js'

/** Metri dal muro: dove si accendono i pezzi grossi (tronchi, travi, pietre) e quelli minuti (chiodi, cavicchi), quando si chiedono e quando si buttano. */
export const VICINO = { grossi: 26, minuti: 11, chiedi: 48, butta: 130 }

// ───────── Materiali veri
const veri = {}
const FAI = { muratura, vetro: vetri, stampe, orme, pesta, lastra: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.05, metalness: 0.3, transparent: true, depthWrite: false }) } // lastra: vetri dei parapetti e ghiaccioli, quanto sono pieni lo dice il quarto canale
/** Il materiale di un tipo di pezzo: `muratura`, `vetro`, `stampe`, `orme`, `pesta` o `lastra`. */
export const materiale = (tipo) => (veri[tipo] ??= (pronti(), FAI[tipo]()))

// ───────── Il lavoratore
let operaio, conto = 0
const attese = new Map()
function chiama() {
  if (operaio !== undefined) return operaio
  try {
    operaio = new Worker(new URL('./fabbrica.worker.js', import.meta.url), { type: 'module' })
    operaio.onmessage = ({ data: d }) => {
      if (d.che === 'trama') return void accoda(() => foglioArrivato(d.k, d.c, d.r))
      if (d.che === 'errore') console.warn('[fabbrica]', d.testo)
      const f = attese.get(d.id + (d.che === 'errore' ? 'monta' : d.che)) ?? attese.get(d.id + 'fini'); if (f) f(d.che === 'errore' ? null : d)
    }
    operaio.onerror = (e) => { console.warn('[fabbrica]', e.message); operaio = null; for (const f of [...attese.values()]) f(null) }
    operaio.postMessage({ che: 'trame', dove: new URL('muri/', document.baseURI).href, lato: LATO_TRAME })
  } catch { operaio = null }
  return operaio
}
const chiedi = (m) => new Promise((fine) => { const k = m.id + m.che; attese.set(k, (d) => { attese.delete(k); fine(d) }); if (chiama()) operaio.postMessage(m); else attese.get(k)(null) })
if (typeof document !== 'undefined') { scalda(); chiama() } // i disegni e le trame si preparano mentre si guarda la schermata di casa

// Quello che resta da fare nella pagina, un pezzetto per volta fra un fotogramma e l'altro
const coda = []; let gira = false
const accoda = (f) => { coda.push(f); if (!gira) { gira = true; setTimeout(avanti, 12) } }
function avanti() { const t = performance.now(); while (coda.length && performance.now() - t < 3) coda.shift()(); if (coda.length) setTimeout(avanti, 16); else gira = false }
/** Quando non c'è più niente in lavorazione (per le prove). */
export const finito = async () => { while (coda.length || attese.size) await new Promise((r) => setTimeout(r, 60)) }
globalThis.__fabbrica = { finito }

// ───────── Le maglie
const passa = () => { TEMPO.value = (performance.now() / 1000) % 3600 }
/** Da numeri stretti a geometria. */
function geometria({ p, n, u, c, s, i }) {
  const g = new THREE.BufferGeometry(), S = new THREE.InterleavedBuffer(s, 4)
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true))
  g.setAttribute('strato', new THREE.InterleavedBufferAttribute(S, 1, 0)); g.setAttribute('ao', new THREE.InterleavedBufferAttribute(S, 1, 1, true)); g.setIndex(new THREE.BufferAttribute(i, 1)); return g
}
/** La base subito, com'è uscita dal cantiere: senza ombra negli angoli, che arriva dopo. */
function sciolta(v) {
  const g = new THREE.BufferGeometry(), B = new THREE.InterleavedBuffer(v, 13)
  for (const [n, q, da] of [['position', 3, 0], ['normal', 3, 3], ['uv', 2, 6], ['color', 4, 8], ['strato', 1, 12]]) g.setAttribute(n, new THREE.InterleavedBufferAttribute(B, q, da)); return g
}
function maglia(m, g, ao) {
  const mat = materiale(m.tipo), o = new THREE.Mesh(g, inverno(mat, ao)); o.castShadow = m.ombra; o.receiveShadow = true; o.userData.gruppo = m.g; if (m.tipo === 'muratura') o.onBeforeRender = passa; return o
}
class Edificio {
  constructor(lavoro) { this.id = ++conto; this.lavoro = lavoro; this.R = new THREE.Group(); this.basi = []; this.fini = null; this.celle = []; this.inv = new THREE.Matrix4(); this.R.userData.distanza = (d, x, z) => this.distanza(d, x, z); this.R.userData.butta = () => this.butta() }
  /** Insegne, fumo, gente e misure: uguali nella base di fretta e in quella finita. */
  * contorno({ cartelli, fumi, gente, terra }) {
    const R = this.R; R.userData.terra = terra; this.prima = null
    if (cartelli.length) { const s = insegne(cartelli.map(([t, w, m, o]) => [t, w, new THREE.Matrix4().fromArray(m), o])); s.userData.gruppo = 0; R.add(s); yield }
    if (fumi.length) { const s = fumo(fumi); s.userData.gruppo = 3; R.add(s) }
    if (gente.length) folla().then((F) => R.add(genteViva(F, gente))).catch((e) => console.warn('[folla]', e))
  }
  /** Un passo per fotogramma finché l'edificio è pronto; con `next(true)` si monta tutto adesso, qui nella pagina. */
  * passi(subito) {
    const attesa = chiedi({ che: 'monta', id: this.id, lavoro: this.lavoro }); let d; attesa.then((q) => { d = q })
    while (d === undefined && !subito) subito = yield
    if (d) { yield* this.contorno(d.dati); for (const m of d.dati.maglie) { this.metti(m); yield } this.finita(d.dati); return this.R }
    const q = costruisci(this.lavoro); yield* this.contorno(q); for (const m of q.maglie) { const o = maglia(m, sciolta(m.v), false); this.basi.push(o); this.R.add(o) }
    attesa.then((e) => { if (!e) return; const vecchie = this.basi; this.basi = []; const nuove = e.dati.maglie.map((m) => () => { this.metti(m).visible = false }); for (const f of nuove) accoda(f); accoda(() => { if (this.buttato) return; for (const o of vecchie) { this.R.remove(o); o.geometry.dispose() } for (const o of this.basi) o.visible = true; this.finita(e.dati); this.prima = null }) })
    return this.R
  }
  metti(m) { const o = maglia(m, geometria(m), true); this.basi.push(o); this.R.add(o); return o }
  finita({ box }) { this.box = box }
  /** Da lontano spariscono telai, ghiaccioli, tazze e tavoli: a quella distanza sono meno di un punto. Da vicino (x, z nel mondo) si accendono i pezzi veri. */
  distanza(d, x, z) {
    const k = (d < DISTANZE.particolari ? 1 : 0) + (d < DISTANZE.arredi ? 2 : 0) + (d < DISTANZE.fumo ? 4 : 0)
    if (k !== this.prima) { this.prima = k; for (const o of this.R.children) if (o.userData.gruppo) o.visible = !!(k & (1 << (o.userData.gruppo - 1))) }
    if (!this.box || x === undefined || (d > 200 && !this.fini)) return
    this.R.updateWorldMatrix(true, false); const e = this.inv.copy(this.R.matrixWorld).invert().elements, X = e[0] * x + e[8] * z + e[12], Z = e[2] * x + e[10] * z + e[14], b = this.box, q = Math.hypot(Math.max(b[0] - X, 0, X - b[3]), Math.max(b[2] - Z, 0, Z - b[5]))
    if (!this.fini && q < VICINO.chiedi) this.chiediFini()
    else if (this.fini && q > VICINO.butta) { for (const o of this.celle) { this.R.remove(o); o.geometry.dispose() } this.celle = []; this.fini = null }
    for (const o of this.celle) { const c = o.userData, w = Math.hypot(Math.max(Math.abs(X - c.x) - c.r, 0), Math.max(Math.abs(Z - c.z) - c.r, 0)); o.visible = w < (c.minuti ? VICINO.minuti : VICINO.grossi) }
  }
  chiediFini() {
    const mio = (this.fini = {}), b = this.box, P = 1.5, nx = Math.ceil((b[3] - b[0]) / P) + 1, nz = Math.ceil((b[5] - b[2]) / P) + 1, M = this.R.matrixWorld.elements, h = new Float32Array(nx * nz).fill(-1e9), quota = this.R.userData.quota
    if (quota) for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const u = b[0] + i * P, v = b[2] + j * P; h[k] = quota(M[0] * u + M[8] * v + M[12], M[2] * u + M[10] * v + M[14]) - M[13] }
    chiedi({ che: 'fini', id: this.id, suolo: { x0: b[0], z0: b[2], P, nx, nz, h } }).then((d) => { if (d) for (const m of d.celle) accoda(() => { if (this.fini !== mio || this.buttato) return; const o = maglia({ tipo: 'muratura', g: 0, ombra: false }, geometria(m), true); o.userData = { x: m.x, z: m.z, r: m.r, minuti: m.minuti, fino: true }; o.visible = false; this.celle.push(o); this.R.add(o) }) })
  }
  butta() { this.buttato = true; operaio?.postMessage({ che: 'butta', id: this.id }); this.R.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose() }) }
}
/** Un edificio a passi: il valore finale è il gruppo, con userData.terra e userData.distanza(d, x, z). */
export const edificio = (lavoro, subito = false) => new Edificio(lavoro).passi(subito)
