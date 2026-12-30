// Gli edifici nella pagina: chiede i numeri al lavoratore (fabbrica.worker.js) e li monta, una maglia per fotogramma.
// Da vicino (quanto, lo dice edifici-livelli.js) sopra la base si accendono i pezzi veri di pezzi.js: pietre che sporgono, assi, tronchi, travi, telai.
import { EDIFICI } from './breccia.js'
import * as THREE from 'three'
import { DISTANZE } from './edile.js'
import { costruisci } from './officina-case.js'
import { fiamme } from './fiamme.js'
import { accendi } from './lumi.js'
import { drappi as stoffe } from './bandiere.js'
import { DINTORNI, muratura, vetri, stampe, orme, pesta, fumo, insegne, foglioArrivato, TEMPO, pronti, scalda } from './disegni.js'
import { ADESSO, fissa, quandoSiSa } from './edifici-livelli.js'
import { inverno, compilaPrima } from './ombre.js'
import { conMagri, conOmbra } from './magri.js'
import { LUCE } from './luce.js'
import { inPari } from './anticipo.js'
import { smaltita } from './scheda-libera.js'
import { folla, genteViva } from './folla.js'
import { geometriaGente, portata, posati } from './attrezzi-gente.js'


// ───────── Materiali veri
const veri = {}
const FAI = { muratura, vetro: vetri, stampe, orme, pesta, lastra: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.05, metalness: 0.3, transparent: true, depthWrite: false }) } // lastra: vetri dei parapetti e ghiaccioli, quanto sono pieni lo dice il quarto canale
/** Il materiale di un tipo di pezzo: `muratura`, `vetro`, `stampe`, `orme`, `pesta` o `lastra`. */
export const materiale = (tipo) => (veri[tipo] ??= (pronti(), FAI[tipo]()))

// ───────── Il lavoratore
let operaio, conto = 0
const attese = new Map()
function risposta({ data: d }) {
  if (d.che === 'trama') return void accoda(() => foglioArrivato(d.k, d.c, d.r))
  if (d.che === 'errore') console.warn('[fabbrica]', d.testo)
  const f = attese.get(d.id + (d.che === 'errore' ? 'monta' : d.che)) ?? attese.get(d.id + 'fini'); if (f) f(d.che === 'errore' ? null : d)
}
/** Il villaggio dei Krampus ha un lavoratore suo, che dopo si congeda: prepara anche le copie leggere, e le case non devono aspettarlo. */
const diKrampus = []
const aParte = () => { // due insieme dove i processori bastano: un villaggio intero è mezzo minuto di conti
  const n = ((k) => (k > 12 ? 3 : k > 6 ? 2 : 1))(navigator.hardwareConcurrency ?? 4); if (diKrampus.length < n) { const w = new Worker(new URL('./krampus.worker.js', import.meta.url), { type: 'module' }); w.onmessage = risposta; w.onerror = (e) => { console.warn('[krampus]', e.message); for (const f of [...attese.values()]) f(null) }; diKrampus.push(w); return w }
  diKrampus.push(diKrampus.shift()); return diKrampus.at(-1) }
export const congeda = () => { for (const w of diKrampus) w.terminate(); diKrampus.length = 0 }
function chiama() {
  if (operaio !== undefined) return operaio
  try {
    operaio = new Worker(new URL('./fabbrica.worker.js', import.meta.url), { type: 'module' })
    operaio.onmessage = risposta
    operaio.onerror = (e) => { console.warn('[fabbrica]', e.message); operaio = null; for (const f of [...attese.values()]) f(null) }
    const lato = fissa(); operaio.postMessage({ che: 'trame', dove: new URL(lato > 1024 ? 'muri/2k/' : 'muri/', document.baseURI).href, lato })
  } catch { operaio = null }
  return operaio
}
const chiedi = (m) => new Promise((fine) => { const k = m.id + m.che; attese.set(k, (d) => { attese.delete(k); fine(d) }); if (chiama()) (m.lavoro?.tipo === 'krampus' ? aParte() : operaio).postMessage(m); else attese.get(k)(null) })
if (typeof document !== 'undefined') quandoSiSa(() => { scalda(); chiama() }) // i disegni e le trame si preparano mentre si guarda la schermata di casa

// Quello che resta da fare nella pagina, un pezzetto per volta fra un fotogramma e l'altro
const coda = []; let gira = false
const accoda = (f) => { coda.push(f); if (!gira) { gira = true; setTimeout(avanti, 12) } }
function avanti() { const t = performance.now(); while (coda.length && performance.now() - t < 3) { const i = performance.now(), f = coda.shift(); f(); if (passiFatti.length < 5000) passiFatti.push([f.che ?? 'coda', performance.now() - i]) } if (coda.length) setTimeout(avanti, 16); else gira = false }
/** Quando non c'è più niente in lavorazione (per le prove). */
export const finito = async () => { while (coda.length || attese.size || scatto) await new Promise((r) => setTimeout(r, 60)) }
/** Quanto è durato ogni passo nella pagina (per le prove): [nome, millesimi]. */
const passiFatti = []
globalThis.__fabbrica = { finito, passi: passiFatti, livello: ADESSO }

// ───────── Le maglie
const passa = () => { TEMPO.value = (performance.now() / 1000) % 3600 }
/** Da numeri stretti a geometria. */
function geometria({ p, n, u, c, s, i, magri, elencoOmbra }) {
  const g = new THREE.BufferGeometry(), S = new THREE.InterleavedBuffer(s, 4)
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true))
  g.setAttribute('strato', new THREE.InterleavedBufferAttribute(S, 1, 0)); g.setAttribute('ao', new THREE.InterleavedBufferAttribute(S, 1, 1, true)); g.setIndex(new THREE.BufferAttribute(i, 1)); return conOmbra(conMagri(g, magri), elencoOmbra) /* m.ombra è già il sì o no di chi fa ombra */
}
/** La base subito, com'è uscita dal cantiere: senza ombra negli angoli, che arriva dopo. */
function sciolta(v) {
  const g = new THREE.BufferGeometry(), B = new THREE.InterleavedBuffer(v, 13)
  for (const [n, q, da] of [['position', 3, 0], ['normal', 3, 3], ['uv', 2, 6], ['color', 4, 8], ['strato', 1, 12]]) g.setAttribute(n, new THREE.InterleavedBufferAttribute(B, q, da)); return g
}
/** Il materiale di un tipo di pezzo finito e cosa fare prima di disegnarlo: per il villaggio dei Krampus visto da lontano (krampus-lontano.js). */
export const vestito = (tipo) => [inverno(materiale(tipo), true), tipo === 'muratura' ? passa : null]
function maglia(m, g, ao) {
  const mat = materiale(m.tipo), o = new THREE.Mesh(g, inverno(mat, ao)); o.castShadow = m.ombra; o.receiveShadow = true; o.userData.gruppo = m.g; o.userData.tipo = m.tipo; if (m.tipo === 'muratura') o.onBeforeRender = passa; if (m.tipo === 'vetro') { o.onBeforeRender = specchia; o.userData.vetro = true } return o
}
/** I programmi della scheda grafica, uno per tipo di pezzo, si compilano a parte prima di mostrare la prima casa: è lo stesso aggancio delle stazioni (ombre.js). */
const compilati = new Set()
function* programmi(maglie) {
  for (const m of maglie) {
    if (compilati.has(m.tipo)) continue
    compilati.add(m.tipo); let pronto = false; const fine = () => { pronto = true }, limite = performance.now() + 4000
    compilaPrima(maglia(m, geometria(m), true)).then(fine, fine); while (!pronto && performance.now() < limite) if (yield 'attesa') return
  }
}
// ───────── Quello che si specchia nei vetri: sei fotografie piccole di quello che c'è intorno, una per volta, quando ci si avvicina a una casa
let occhio = null, provino = null, dove = null, scatto = false, conLuce = 1 // conLuce: quanta ce n'era alla fotografia. Se cala la sera mentre si sta fermi in terrazza, si rifà
const PUNTO = new THREE.Vector3()
function specchia(r, scena, camera) {
  if (scatto || !ADESSO.specchio || !camera.isPerspectiveCamera || camera.userData.occhio) return
  PUNTO.setFromMatrixPosition(camera.matrixWorld); const o = this.geometry.boundingSphere; if (!o) return
  const ora = LUCE.uGiorno.value.x; if (dove && dove.distanceTo(PUNTO) < 22 && Math.abs(Math.log(ora / conLuce)) < 0.45) return
  PUNTOCASA.copy(o.center).applyMatrix4(this.matrixWorld); if (PUNTOCASA.distanceTo(PUNTO) > o.radius + 30 || !inPari()) return // le sei fotografie guardano dappertutto: prima salgono le forme, un poco per volta (src/anticipo.js)
  scatto = true; conLuce = ora; dove = PUNTO.clone(); accoda(() => fotografa(r, scena, dove.clone()))
}
const PUNTOCASA = new THREE.Vector3()
const BUIO = new THREE.CubeTexture()
function fotografa(r, scena, p) {
  if (!occhio) { const t = new THREE.WebGLCubeRenderTarget(ADESSO.specchio, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); t.texture.colorSpace = THREE.SRGBColorSpace; t.isXRRenderTarget = true /* stessi programmi dello schermo, come in finitura.js: se no la prima fotografia ne prepara altrettanti e ferma tutto per secondi */; occhio = new THREE.CubeCamera(0.6, 4000, t); for (const c of occhio.children) c.userData.occhio = true; DINTORNI.cubo.value = t.texture }
  const t = occhio.renderTarget; occhio.position.copy(p); occhio.updateMatrixWorld(true); if (occhio.coordinateSystem !== r.coordinateSystem) { occhio.coordinateSystem = r.coordinateSystem; occhio.updateCoordinateSystem() }
  // Prima si prova in piccolo (quattro punti di lato, un'immagine a parte: quella vera nel frattempo la stanno guardando i vetri), poi si scatta. Fra un passo e l'altro la scheda deve aver finito.
  const foto = occhio.userData.foto ??= { visti: new WeakMap(), tetto: 10, nuovi: 0, prova: false }; for (const c of occhio.children) c.userData.foto = foto
  if (!provino) { provino = new THREE.WebGLCubeRenderTarget(4, { type: THREE.HalfFloatType, generateMipmaps: false }); provino.texture.colorSpace = THREE.SRGBColorSpace; provino.isXRRenderTarget = true }
  const disegna = (t, k, prova) => {
    const prima = r.getRenderTarget(), tono = LUCE.uLineare.value, ombra = r.shadowMap.autoUpdate, chiede = r.shadowMap.needsUpdate, mip = t.texture.generateMipmaps, spenti = []
    LUCE.uLineare.value = 1; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; t.texture.generateMipmaps = k === 5 && mip; foto.prova = prova; foto.nuovi = 0
    scena.traverseVisible((o) => { if (o.userData.fino || o.userData.vetro || o.userData.gruppo === 1 || o.isSprite) spenti.push(o) }); for (const o of spenti) o.visible = false // ai pezzi minuti lo specchio non ci arriva
    const visti = DINTORNI.cubo.value; DINTORNI.cubo.value = BUIO; r.setRenderTarget(t, k); r.render(scena, occhio.children[k]); r.setRenderTarget(prima); DINTORNI.cubo.value = visti // le macchine riflettono questa stessa fotografia: mentre la si scatta non la possono leggere
    for (const o of spenti) o.visible = true; t.texture.generateMipmaps = mip; LUCE.uLineare.value = tono; r.shadowMap.autoUpdate = ombra; r.shadowMap.needsUpdate = chiede; return foto.nuovi
  }
  let prove = 0; const dopo = (f) => smaltita(r).then(() => accoda(f)), attesa = performance.now()
  const faccia = (k) => {
    if (!inPari() && performance.now() - attesa < 20000) return void setTimeout(() => accoda(() => faccia(k)), 90) // è arrivata roba nuova: prima sale
    if (prove < 60) { prove++; if (disegna(provino, k, true)) return dopo(() => faccia(k)) }
    dopo(() => { disegna(t, k, false); if (k < 5) dopo(() => faccia(k + 1)); else { scatto = false; DINTORNI.quanto.value ||= 0.01; sfuma() } })
  }
  accoda(() => faccia(0))
}
const sfuma = () => { DINTORNI.quanto.value = Math.min(1, DINTORNI.quanto.value + 0.08); if (DINTORNI.quanto.value < 1) setTimeout(sfuma, 40) }
class Edificio {
  constructor(lavoro) { this.id = ++conto; this.lavoro = lavoro; this.R = new THREE.Group(); this.basi = []; this.fini = null; this.celle = []; this.inv = new THREE.Matrix4(); this.R.userData.distanza = (d, x, z) => this.distanza(d, x, z); this.R.userData.butta = () => this.butta() }
  /** Insegne, fumo, gente e misure: uguali nella base di fretta e in quella finita. */
  * contorno({ cartelli, fumi, drappi, lumi, gente, attrezzi, terra }) {
    const R = this.R; accendi(R, lumi); R.userData.terra = terra; this.prima = null
    if (cartelli.length) { const s = yield* insegne(cartelli.map(([t, w, m, o]) => [t, w, new THREE.Matrix4().fromArray(m), o])); s.userData.gruppo = 0; R.add(s); yield }
    for (const q of attrezzi ?? []) { const t = performance.now(); q.coppia ? portata(q.id, q) : geometriaGente(q.id, q.livello, q.colori); if (performance.now() - t > 0.8) yield } // ogni modello nuovo di sci o tavola in un passo suo: farli tutti insieme fermava il disegno
    if (attrezzi?.length) { const s = posati(attrezzi.map((q) => ({ ...q, m: new THREE.Matrix4().fromArray(q.m) }))); s.userData.gruppo = 2; R.add(s); yield }
    for (const [L, fa] of [[fumi.filter((q) => !q[3]), fumo], [fumi.filter((q) => q[3]), fiamme]]) if (L.length) { const s = fa(L); s.userData.gruppo = 3; R.add(s) }
    if (drappi?.length) { const s = stoffe(drappi); s.userData.gruppo = 3; R.add(s) }
    if (gente.length) folla().then((F) => R.add(genteViva(F, gente))).catch((e) => console.warn('[folla]', e))
  }
  /** Un passo per fotogramma finché l'edificio è pronto; con `next(true)` si monta tutto adesso, qui nella pagina. */
  * passi(subito) {
    const attesa = chiedi({ che: 'monta', id: this.id, lavoro: this.lavoro }); let d; attesa.then((q) => { d = q })
    while (d === undefined && !subito) subito = yield 'attesa' // il lavoratore non ha finito: inutile insistere in questo fotogramma
    if (d) { yield* programmi(d.dati.maglie); yield* this.contorno(d.dati); for (const m of d.dati.maglie) { this.metti(m); yield } this.finita(d.dati); return this.R }
    const q = costruisci(this.lavoro); yield* this.contorno(q); for (const m of q.maglie) { const o = maglia(m, sciolta(m.v), false); this.basi.push(o); this.R.add(o) }
    attesa.then((e) => { if (!e) return; const vecchie = this.basi; this.basi = []; const nuove = e.dati.maglie.map((m) => () => { this.metti(m).visible = false }); for (const f of nuove) accoda(f); accoda(() => { if (this.buttato) return; for (const o of vecchie) { this.R.remove(o); o.geometry.dispose() } for (const o of this.basi) o.visible = true; this.finita(e.dati); this.prima = null }) })
    return this.R
  }
  metti(m) { const o = maglia(m, geometria(m), true); if (m.parti) { o.userData.parti = m.parti; o.userData.lontana = m.lontana } this.basi.push(o); this.R.add(o); return o }
  finita({ box }) { this.box = box; EDIFICI.add(this) }
  /** Da lontano spariscono telai, ghiaccioli, tazze e tavoli: a quella distanza sono meno di un punto. Da vicino (x, z nel mondo) si accendono i pezzi veri. */
  distanza(d, x, z) {
    const k = (d < DISTANZE.particolari ? 1 : 0) + (d < DISTANZE.arredi ? 2 : 0) + (d < DISTANZE.fumo ? 4 : 0)
    if (k !== this.prima) { this.prima = k; for (const o of this.R.children) if (o.userData.gruppo) o.visible = !!(k & (1 << (o.userData.gruppo - 1))) }
    if (!this.box || x === undefined || (d > 200 && !this.fini)) return
    this.R.updateWorldMatrix(true, false); const e = this.inv.copy(this.R.matrixWorld).invert().elements, X = e[0] * x + e[8] * z + e[12], Z = e[2] * x + e[10] * z + e[14], b = this.box, q = Math.hypot(Math.max(b[0] - X, 0, X - b[3]), Math.max(b[2] - Z, 0, Z - b[5]))
    if (!this.fini && q < ADESSO.chiedi) this.chiediFini()
    else if (this.fini && q > ADESSO.butta) { for (const o of this.celle) { this.R.remove(o); o.geometry.dispose() } this.celle = []; this.fini = null }
    if (!this.celle.length || (Math.hypot(X - this.cx, Z - this.cz) < 0.4 && this.quante === this.celle.length && this.livello === ADESSO.nome)) return
    this.cx = X; this.cz = Z; this.quante = this.celle.length; this.livello = ADESSO.nome; let resto = ADESSO.tetto
    for (const o of this.celle) { const c = o.userData; c.w = Math.hypot(Math.max(Math.abs(X - c.x) - c.r, 0), Math.max(Math.abs(Z - c.z) - c.r, 0)) }
    for (const o of this.celle.sort((a, b) => a.userData.w - b.userData.w)) { const c = o.userData; o.visible = c.w < (c.minuti ? ADESSO.minuti : ADESSO.grossi) && resto > 0; if (o.visible) resto -= c.tri }
  }
  chiediFini() {
    const mio = (this.fini = {}), b = this.box, P = 1.5, nx = Math.ceil((b[3] - b[0]) / P) + 1, nz = Math.ceil((b[5] - b[2]) / P) + 1, M = this.R.matrixWorld.elements, h = new Float32Array(nx * nz).fill(-1e9), quota = this.R.userData.quota
    if (quota) for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const u = b[0] + i * P, v = b[2] + j * P; h[k] = quota(M[0] * u + M[8] * v + M[12], M[2] * u + M[10] * v + M[14]) - M[13] }
    chiedi({ che: 'fini', id: this.id, suolo: { x0: b[0], z0: b[2], P, nx, nz, h } }).then((d) => { if (d) for (const m of d.celle) accoda(() => { if (this.fini !== mio || this.buttato) return; const o = maglia({ tipo: 'muratura', g: 0, ombra: false }, geometria(m), true); o.userData = { x: m.x, z: m.z, r: m.r, minuti: m.minuti, fino: true, tri: m.i.length / 3 }; o.visible = false; this.celle.push(o); this.R.add(o) }) })
  }
  butta() { this.buttato = true; EDIFICI.delete(this); operaio?.postMessage({ che: 'butta', id: this.id }); this.R.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose() }) }
}
/** Un edificio a passi: il valore finale è il gruppo, con userData.terra e userData.distanza(d, x, z). */
export const edificio = (lavoro, subito = false) => new Edificio(lavoro).passi(subito)
/** Un cantiere aperto nella pagina, montato adesso; l'ombra negli angoli arriva dal lavoratore un attimo dopo. */
export function posa(C, come) { const g = edificio({ tipo: 'pronto', dati: C.chiudi(come) }, true); let q = g.next(); while (!q.done) q = g.next(true); return q.value }
