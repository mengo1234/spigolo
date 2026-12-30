import { ancora } from './ik-puntali.js'
import { fasciaPolso, sospendi } from './laccio-polso.js'
import { sopraNeve } from './contatto-arto.js'
// Lo sciatore 3D. Lo scheletro è ricostruito dalle misure del corpo, con i piedi sempre sugli sci;
// giacca e pantaloni sono superfici continue ricalcolate a ogni fotogramma, quindi si piegano senza giunture.
import { gomitoSano } from './gomito.js'
import { primaDelLancio, lancioSci, posaSciLibero } from './sci-in-caduta.js'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { limita } from './corpo.js'
import { NeveAddosso } from './neve-addosso.js'
import { aria } from './neve-cadute.js'
import { LUCE, materia } from './luce.js'
import { Atleta, atletiPronti } from './atleta.js'
import { materiali } from './attrezzi.js'
import { orientaBastone } from './presa-bastoni.js'
import { oscillaLana } from './inerzia-lana.js'
import { ManiAddosso, carica as caricaMani, POLSO, PUGNO } from './mani-addosso.js'
import { casco, occhiali, BRINA } from './caschi.js'
import { sostanza } from './sostanze.js'
import { calzaSciatore } from './mascherine.js'
import { Zaino, ZAINI_DI } from './zaini.js'
import { Attrezzatura, passoRigido } from './attrezzatura.js'
import { manette } from './manette.js'
import { SNODO_SCI as SNODO, SUOLA_SCI, PENDE_SCI } from './scarponi.js'
const R = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COSCIA = 0.44, TIBIA = 0.43, SUOLA = 0.13, TALLONE = 0.055 // la caviglia sta nel terzo posteriore dello scarpone
const LUNGA = 1.11 // dal pugno al puntale del bastone

let pieghe = null
function tessuto() {
  if (pieghe) return pieghe
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n
  const x = c.getContext('2d'), im = x.createImageData(n, n), h = new Float32Array(n * n)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / n * 6.2832, v = j / n * 6.2832
    let a = 0.5 * Math.sin(v * 5 + 1.6 * Math.sin(u * 2 + v) + 0.7 * Math.sin(u * 3)) + 0.3 * Math.sin(v * 9 + 2.1 * Math.sin(u + 1) + u * 2) + 0.12 * Math.sin(u * 7 - v * 4)
    h[j * n + i] = Math.sign(a) * Math.pow(Math.abs(a), 0.8) + 0.05 * ((i + j) % 2)
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = h[j * n + (i + 1) % n] - h[j * n + (i + n - 1) % n], dy = h[((j + 1) % n) * n + i] - h[((j + n - 1) % n) * n + i], k = 1 / Math.hypot(dx * 2, dy * 2, 1), q = (j * n + i) * 4
    im.data.set([(-dx * 2 * k * 0.5 + 0.5) * 255, (-dy * 2 * k * 0.5 + 0.5) * 255, (k * 0.5 + 0.5) * 255, 255], q)
  }
  x.putImageData(im, 0, 0)
  pieghe = new THREE.CanvasTexture(c); pieghe.wrapS = pieghe.wrapT = THREE.RepeatWrapping; pieghe.anisotropy = 4
  return pieghe
}

/** Superficie tubolare lungo una linea, con sezione ellittica variabile. */
class Guaina {
  constructor(anelli, lati, materiale) {
    this.a = anelli; this.l = lati
    const n = anelli * (lati + 1), g = this.g = new THREE.BufferGeometry(), idx = [], uv = []
    this.p = new Float32Array((n + 2) * 3); this.nn = new Float32Array((n + 2) * 3)
    for (let i = 0; i < anelli; i++) for (let j = 0; j <= lati; j++) { uv.push(j / lati * 2, i / anelli * 1.6); if (i < anelli - 1 && j < lati) { const q = i * (lati + 1) + j, w = q + lati + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) } }
    uv.push(0, 0, 0, 1)
    for (let j = 0; j < lati; j++) { idx.push(n, j, j + 1); const q = (anelli - 1) * (lati + 1) + j; idx.push(n + 1, q + 1, q) }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
    this.m = new THREE.Mesh(g, materiale); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false
    this.t = V(); this.s = V(); this.u = V()
  }
  /** punti: centri; raggi: [laterale, frontale]; assi: direzione laterale (una o una per anello) */
  posa(punti, raggi, assi) {
    if (!this.m.visible) return // i tubi coperti dalla tuta vera non si ricalcolano
    const { t, s, u, a, l } = this
    for (let i = 0; i < a; i++) {
      const p0 = punti[Math.max(0, i - 1)], p1 = punti[Math.min(a - 1, i + 1)], c = punti[i], asse = Array.isArray(assi) ? assi[i] : assi
      t.subVectors(p1, p0); const len = t.length() || 1; t.divideScalar(len)
      s.copy(asse).addScaledVector(t, -asse.dot(t)).normalize(); u.crossVectors(s, t)
      const r0 = raggi[Math.max(0, i - 1)], r1 = raggi[Math.min(a - 1, i + 1)], r = raggi[i], dr = (r1[0] + r1[1] - r0[0] - r0[1]) / 2 / len
      for (let j = 0; j <= l; j++) {
        const g = j / l * 6.283185, co = Math.cos(g), se = Math.sin(g), k = (i * (l + 1) + j) * 3
        this.p[k] = c.x + s.x * co * r[0] + u.x * se * r[1]; this.p[k + 1] = c.y + s.y * co * r[0] + u.y * se * r[1]; this.p[k + 2] = c.z + s.z * co * r[0] + u.z * se * r[1]
        const e = co * r[1], f = se * r[0], m = 1 / (Math.hypot(e, f) || 1)
        this.nn[k] = (s.x * e + u.x * f) * m - t.x * dr; this.nn[k + 1] = (s.y * e + u.y * f) * m - t.y * dr; this.nn[k + 2] = (s.z * e + u.z * f) * m - t.z * dr
      }
    }
    const n = a * (l + 1) * 3
    for (const [q, i, w] of [[n, 0, -1], [n + 3, a - 1, 1]]) { const c = punti[i]; this.p.set([c.x, c.y, c.z], q); t.subVectors(punti[Math.min(a - 1, i + 1)], punti[Math.max(0, i - 1)]).normalize().multiplyScalar(w); this.nn.set([t.x, t.y, t.z], q) }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true
  }
}

const base4 = new THREE.Matrix4()
const terna = (x, y) => { const a = x.clone().normalize(), z = V().crossVectors(a, y).normalize(), u = V().crossVectors(z, a); return new THREE.Quaternion().setFromRotationMatrix(base4.makeBasis(a, u, z)) }
/** Come sta il piede in caduta: punta verso `punta`, gambale sulla tibia (un po' piegato in avanti, come nello scarpone). */
function assettoPiede(punta, tibia) {
  const f = punta.normalize(), u = tibia.normalize().clone().addScaledVector(f, -0.3); u.addScaledVector(f, -u.dot(f))
  if (u.lengthSq() < 0.01) u.set(0, 1, 0).addScaledVector(f, -f.y)
  // lo scarpone lascia andare la tibia solo fra dritta e mezza flessione: oltre si gira il piede, con lo sci finché può, poi scatta l'attacco e lo sci resta dov'è
  u.normalize(); const pende = Math.atan2(tibia.dot(f) + 0.3, tibia.dot(u)), gira = limita(pende, 0.14, 0.62) - pende, insieme = limita(gira, -0.05, 0.3), z = f.negate()
  const q = new THREE.Quaternion().setFromRotationMatrix(base4.makeBasis(V().crossVectors(u, z), u, z)); return { q: q.multiply(QX(gira)), molla: gira - insieme }
}
const ASSE_X = new THREE.Vector3(1, 0, 0), QX = (a) => new THREE.Quaternion().setFromAxisAngle(ASSE_X, a)

const tra = (tab, t) => { let i = 0; while (i < tab.length - 2 && t > tab[i + 1][0]) i++; const a = tab[i], b = tab[i + 1], k = limita((t - a[0]) / (b[0] - a[0]), 0, 1), q = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q] }
/** Punti lungo a→b→c con lo spigolo in b ammorbidito. */
function curva(a, b, c, n, morbido = 0.09, estendi = 0) {
  const L1 = a.distanceTo(b), T = L1 + b.distanceTo(c), k = L1 / T
  const su = (t) => (t < k ? a.clone().lerp(b, t / k) : b.clone().lerp(c, (t - k) / (1 - k)))
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * (1 + estendi), w = Math.min(morbido, t, Math.abs(1 + estendi - t)); return su(t - w).add(su(t)).add(su(t + w)).divideScalar(3) })
}
/** Terza articolazione: dato inizio, fine e le due lunghezze, piega verso `polo`. */
function piegaIn(a, c, l1, l2, polo, minimo = 0) {
  const d = c.clone().sub(a), D = limita(d.length(), 0.05, (l1 + l2) * 0.9995); d.normalize()
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const n = polo.clone().addScaledVector(d, -polo.dot(d)).normalize()
  sopraNeve(d, n, a.y + d.y*x, h, minimo)
  return a.clone().addScaledVector(d, x).addScaledVector(n, h)
}

// Come stanno in testa il giocatore e il maestro, finché l'armadio non dice altro.
export const TESTE = {
  tu: { casco: { tipo: 'monte', colori: { base: '#eef1f4', riga: '#f08a12', terzo: '#3b5573', finitura: 'lucida', adesivi: 1, usura: 0.4 } }, occhiali: { tipo: 'sfera', colori: { fascia: '#17222f', filo: '#f08a12' } } },
  maestro: { casco: { tipo: 'gara', colori: { base: '#b8141c', riga: '#f4f6f8', terzo: '#5e0a10', adesivi: 2, usura: 0.7 } }, occhiali: { tipo: 'cilindro', colori: { fascia: '#f1f3f5', scritta: '#16191e', filo: '#b8141c' } } },
}
const COLORI = {
  tu: { guanti: 0x22272e, giacca: 0xf08a12, spalle: 0x17222f, pantaloni: 0x2b3b52, filo: 0xeef1f5, scritta: 'SPIGOLO', casco: 0xf4f6f8, zaino: 0x243444, attrezzi: { sci: 'cresta', scarponi: 's-cresta' } },
  maestro: { guanti: 0x22272e, giacca: 0xc0161f, spalle: 0xeceef1, pantaloni: 0x262a31, filo: 0xf6f7f9, scritta: 'MAESTRO', casco: 0xb8141c, zaino: 0x8f0f16, attrezzi: { sci: 'brace', scarponi: 's-brace' } },
}

export const BRACCIA = { sopraS: [-0.42, -0.78, 0.46], sottoS: [0.02, 0.12, 0.99], sopraD: [0.42, -0.78, 0.46], sottoD: [-0.02, 0.12, 0.99] }

/** La posa giusta per uno spigolo dato: quella del maestro. */
export function posaIdeale(spigolo, fase = 0) {
  const e = Math.abs(spigolo), s = Math.sign(spigolo)
  return { piega: 50 + 10 * Math.min(1, e / 45) + fase, spigolo, angolazione: s * Math.min(26, e * 0.52), bustoAvanti: 28, giroSpalle: 0, avanti: 0, base: 1, braccia: BRACCIA }
}

const SNELLE = new WeakMap()
/** La stessa forma con meno triangoli: i vertici che cadono nella stessa celletta (con la normale simile) diventano uno.
 *  I dati dei vertici restano in comune con l'originale: cambia solo l'elenco dei triangoli. */
function snella(geo, passo) {
  let C = SNELLE.get(geo); if (!C) SNELLE.set(geo, C = {}); if (C[passo]) return C[passo]
  const A = geo.attributes, P = A.position, N = A.normal, n = P.count, capo = new Uint32Array(n), celle = new Map()
  for (let i = 0; i < n; i++) {
    const q = (v, k) => Math.round(v * k), c = 1 / passo
    const chiave = `${q(P.getX(i), c)},${q(P.getY(i), c)},${q(P.getZ(i), c)},${q(N.getX(i), 0.9)},${q(N.getY(i), 0.9)},${q(N.getZ(i), 0.9)}`
    if (!celle.has(chiave)) celle.set(chiave, i); capo[i] = celle.get(chiave)
  }
  const I = geo.index, tot = I ? I.count : n, gruppi = geo.groups.length ? geo.groups : [{ start: 0, count: tot, materialIndex: 0 }], out = [], g = new THREE.BufferGeometry()
  for (const G of gruppi) {
    const da = out.length
    for (let k = G.start; k + 2 < Math.min(tot, G.start + G.count); k += 3) { const [a, b, c] = [0, 1, 2].map((j) => capo[I ? I.getX(k + j) : k + j]); if (a !== b && b !== c && a !== c) out.push(a, b, c) }
    if (geo.groups.length) g.addGroup(da, out.length - da, G.materialIndex)
  }
  for (const k in A) g.setAttribute(k, A[k]); g.morphAttributes = geo.morphAttributes; g.morphTargetsRelative = geo.morphTargetsRelative
  g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(out), 1) : new THREE.BufferAttribute(new Uint16Array(out), 1)); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox
  return (C[passo] = g)
}

/** Con che finezza si parte: 0 sul PC, 1 sul telefono (da vicino quasi non si distingue), 2 se il telefono ha poca memoria. Si può sempre cambiare con sciatore.dettaglio(n). */
export const finezza = () => (!matchMedia('(pointer: coarse)').matches ? 0 : (navigator.deviceMemory ?? 8) <= 4 ? 2 : 1)

/** Come sta la mano che stringe un'asta (su: la sua cima) con l'avambraccio in v. */
const inPugno = (su, v) => { const s = su.clone().normalize(), z = v.clone().negate().addScaledVector(s, v.dot(s)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(s, z), s, z)) }

const morbido = t => t * t * (3 - 2 * t)
// Casco, occhiali e quello che ha in mano usano lo stesso materiale degli arredi: a chi gioca se ne dà uno suo, uguale. Quello degli arredi resta segnato com'era, così il mondo non cambia aspetto
const delMondo = (q) => { const m = sostanza(); if (q.material !== m) return; m.userData.insieme ??= [1, 0]; q.material = sostanza({ mio: true }) }, soloMio = (o) => o.traverse(delMondo)
export class Sciatore {
  constructor(tipo = 'tu') {
    this.mio = tipo !== 'maestro'
    const C = COLORI[tipo], g = this.gruppo = new THREE.Group()
    const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, normalMap: tessuto(), normalScale: new THREE.Vector2(0.55, 0.55), ...o })
    const liscio = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2, ...o })
    this.mat = { gambaS: mat(C.pantaloni), gambaD: mat(C.pantaloni), busto: mat(C.giacca), braccia: mat(C.giacca), spalle: mat(C.spalle), mani: mat(C.guanti, { roughness: 0.7, normalMap: null }) }
    this.torso = new Guaina(22, 28, this.mat.busto)
    this.carre = new Guaina(8, 28, this.mat.spalle)
    this.collo = new Guaina(4, 16, this.mat.spalle)
    this.bacino = new Guaina(7, 24, mat(C.pantaloni))
    this.gambe = [new Guaina(30, 22, this.mat.gambaS), new Guaina(30, 22, this.mat.gambaD)]
    this.maniche = [new Guaina(20, 14, this.mat.braccia), new Guaina(20, 14, this.mat.braccia)]
    this.polsini = [new Guaina(4, 14, this.mat.spalle), new Guaina(4, 14, this.mat.spalle)]
    for (const q of [this.torso, this.carre, this.collo, this.bacino, ...this.gambe, ...this.maniche, ...this.polsini]) g.add(q.m)
    const agg = (geo, m, dove = g) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; dove.add(o); return o }
    // Testa: casco, mascherina, viso
    const testa = this.testa = new THREE.Group(); g.add(testa)
    agg(new THREE.SphereGeometry(0.102, 24, 18), new THREE.MeshStandardMaterial({ color: 0xd9a583, roughness: 0.7 }), testa).scale.set(0.86, 1.1, 0.95)
    const nero = new THREE.MeshStandardMaterial({ color: 0x14171b, roughness: 0.55 }), M = this.M = materiali(tipo)
    this.acconcia(TESTE[tipo])
    // Zaino: una sagoma finché non c'è il modello, poi quello vero (src/zaini.js), cucito sulla giacca
    const z = this.zaino = new THREE.Group(); g.add(z)
    const zm = mat(C.zaino, { roughness: 0.7 })
    agg(new RoundedBoxGeometry(0.25, 0.36, 0.11, 5, 0.045), zm, z); const tasca = agg(new RoundedBoxGeometry(0.19, 0.17, 0.05, 4, 0.02), zm, z); tasca.position.set(0, -0.06, 0.065)
    for (const x of [-0.065, 0.065]) { const o = agg(new THREE.BoxGeometry(0.016, 0.35, 0.004), nero, z); o.position.set(x, 0, 0.058) }
    // Mani, bastoncini
    this.dita = new ManiAddosso(this); this.guanti = this.dita.pezzi; for (const q of this.guanti) g.add(q.mano, q.polso) // src/mani-addosso.js
    this.mani = this.guanti.map((q) => q.mano)
    // Sci, attacchi, scarponi e bastoni (attrezzatura.js)
    const Q = this.attrezzi = new Attrezzatura(this, C.attrezzi); this.piedi = Q.piedi; this.bastoni = Q.bastoni; g.add(...this.piedi, ...this.bastoni)
    this.posa = posaIdeale(0)
    this.punti = {}
    this.applica(this.posa)
    this.pronto = Promise.all([atletiPronti, this.attrezzi.pronti, caricaMani()]).then(() => this.vesti(tipo, C)).catch((e) => console.warn('[atleta]', e)) // senza modello resta il disegno semplice
  }

  /** Arrivato il modello: al posto delle sagome entra la persona vestita. Restano casco, mascherina, sci e bastoni. */
  vesti(tipo, C) {
    this.atleta = new Atleta(tipo, C); this.gruppo.add(this.atleta.gruppo)
    for (const q of [this.torso, this.carre, this.collo, this.bacino, ...this.gambe, ...this.maniche, ...this.polsini]) q.m.visible = false // c'è la tuta modellata
    // Se la giacca non si può leggere, tieni lo zaino semplice e monta comunque viso e guanti.
    try { this.metti(...ZAINI_DI[tipo]) } catch (e) { console.warn('[zaino]', e) }
    this.testa.children[0].visible = false; this.testa.scale.setScalar(1.02) // il viso è quello del modello
    this.dita.monta(C.spalle); this.applica(this.posa); if (this.fine) this.dettaglio(this.fine); calzaSciatore(this)
  }

  /** Che zaino ha addosso: metti('vetta', { base: '#…' }), i tipi e i colori stanno in src/zaini.js. */
  metti(tipo, colori) {
    const prima = this.zaino, nuovo = new Zaino(this.atleta, tipo, colori)
    try {
      nuovo.visible = prima.visible
      nuovo.riempi(prima instanceof Zaino ? prima.va.pieno : 0.7, true)
      nuovo.dettaglio(this.fine ?? 0)
    } catch (e) { nuovo.libera(); throw e }
    if (prima instanceof Zaino) prima.libera()
    else this.gruppo.remove(prima)
    return this.zaino = nuovo
  }

  /** Che cosa ha in testa: { casco: { tipo, colori }, occhiali: { tipo, colori, dove } }. Quello che non dici resta com'è; occhiali: null li toglie. */
  acconcia(cosa = {}) {
    const A = this.inTesta = { ...this.inTesta, ...cosa }, d = this.fine ?? 0, k = JSON.stringify([A, d]); if (k === this.chiaveTesta) return this; this.chiaveTesta = k
    for (const o of this.capo ?? []) { this.testa.remove(o); o.traverse((m) => { m.geometry?.dispose(); if (m.material?.map?.isCanvasTexture && m.material.isMeshPhysicalMaterial) m.material.dispose() }) }
    this.capo = [casco(A.casco.tipo, A.casco.colori, d)]; if (A.occhiali && A.casco.tipo !== 'visiera') this.capo.push(occhiali(A.occhiali.tipo, A.occhiali.colori, d, { casco: A.casco.tipo, dove: A.occhiali.dove, brina: this.lente ??= { value: 0.12 } })); this.capo.forEach(soloMio)
    this.testa.add(...this.capo); calzaSciatore(this); return this
  }

  /** Quanto è fine lo sciatore: 0 tutto, 1 telefoni medi, 2 telefoni deboli (meno triangoli, vernici semplici, niente grana e neve sulla tuta).
   *  Si può chiamare quando si vuole, anche prima che il modello sia arrivato. */
  dettaglio(livello = 0) {
    this.fine = livello; this.acconcia(); this.dita.dettaglio(livello); this.zaino.dettaglio?.(livello); this.attrezzi.dettaglio(livello); this.tavola3d?.dettaglio(livello); const vernici = new Set()
    this.gruppo.traverse((o) => {
      if (!o.isMesh || !o.geometry.attributes.normal) return
      for (const m of [o.material].flat()) vernici.add(m); if (o.userData.fatto || o.userData.finito) return // gli attrezzi hanno i loro livelli
      const intera = o.userData.intera ??= o.geometry, passo = o.isSkinnedMesh ? 0 : [0, 0.005, 0.009][livello] // la tuta resta intera: diradata si aprirebbe nelle cuciture
      o.geometry = passo ? snella(intera, passo) : intera
    })
    for (const m of vernici) {
      if (m.isMeshPhysicalMaterial) { m.userData.vernice ??= m.clearcoat; const c = livello > 1 ? 0 : m.userData.vernice; if (!c !== !m.clearcoat) m.needsUpdate = true; m.clearcoat = c }
      if ((m.userData.tuta || m.userData.alleggeribile || m.userData.alleggerisci) && !!m.defines?.LEGGERA !== livello > 1) { m.defines ??= {}; if (livello > 1) m.defines.LEGGERA = ''; else delete m.defines.LEGGERA; m.needsUpdate = true }
    }
    return this
  }

  /** Neve addosso [corpo, gambe, bagnato]: i conti sono in neve-addosso.js. `chi`: la fisica di chi scia (velocità, affondo, sbandata), la mette la scena. */
  /** La neve che ti cade addosso (src/nevicata.js): fermo o in seggiovia si posa su spalle e casco, in corsa il vento la porta via, cadendo si scrolla. */
  nevicaSu(dt, o) {
    const c = LUCE.uFresca.value.z, prima = this.posata ?? 0, mira = LUCE.uAddosso.value * (1 - 0.72 * limita((o.v - 5) / 14, 0, 1))
    this.posata = o.caduto ? Math.max(0, prima - dt * 0.25) : mira > prima ? Math.min(mira, prima + dt * (0.004 + 0.02 * c)) : Math.max(mira, prima - dt * (0.012 + 0.0035 * o.v))
    const k = LUCE.uAddosso.value > 0.002 ? limita(this.posata / LUCE.uAddosso.value, 0, 1) : 0
    if (!this.miei || this.internoEra !== this.interno || (this.contaMiei = (this.contaMiei ?? 0) + 1) % 120 === 0) { this.internoEra = this.interno; this.miei = new Set(); this.gruppo.traverse((q) => { delMondo(q); for (const m of Array.isArray(q.material) ? q.material : q.material ? [q.material] : []) if (!m.transparent && !m.isShaderMaterial) this.miei.add(materia(m)) }) }
    for (const u of this.miei) { u.value.z = k; u.value.w = this.interno ?? 0 } // interno: le plafoniere del mezzo in cui sei, 0 all'aperto (luce.js). Appena cambia si rifà l'elenco: casco, zaino e sci arrivati dopo restavano spenti
    if (this.mio) BRINA.value = 0.12 + Math.max(0.52 * this.posata, 0.4 * (this.neve?.brina ?? 0)) // e sul casco
    // chi cade in neve si ritrova la lente bianca dai bordi: l'aria e il calore la puliscono in una ventina di secondi
    this.schizzo = o.caduto ? Math.min(1, (this.schizzo ?? 0) + dt * 1.6) : Math.max(0, (this.schizzo ?? 0) - dt * (0.035 + 0.0022 * o.v)); if (this.lente) this.lente.value = Math.min(0.86, 0.12 + 0.52 * this.posata + 0.62 * this.schizzo)
  }

  innevato(p) {
    const C = p.caduto, fr = limita(p.fresca ?? 0, 0, 1)
    if (p.tempo === undefined) return [C ? limita((C.t - 0.3) / 0.7, 0, 1) * 0.8 : 0, 0.7 * fr]
    const N = this.neve ??= new NeveAddosso(), d = this.chi, U = this.punti, dt = limita(p.tempo - (this.ora ?? p.tempo), 0, 0.2), o = { v: d?.v ?? 0, fresca: d ? fr : 0, affondo: d?.affondo, sbando: d?.sbando, aria: d?.aria, caduto: C }; this.ora = p.tempo
    if (C && U?.assS) { // da che parte il corpo guarda la neve
      const su = U.petto.clone().sub(U.anche).normalize(), verso = (a) => { const f = su.clone().cross(a); return [-f.y, a.y] }
      Object.assign(o, { petto: U.petto.y, anche: U.anche.y, testa: U.testa.y, mani: Math.min(U.manine[0].y, U.manine[1].y), verso: verso(U.assS), verso2: verso(U.assB) })
    }
    N.passo(dt, o); this.nevicaSu(dt, o); if (dt > 0) this.attrezzi.nevica(dt, Object.assign(aria(this.mondoN, d, this.ariaN ??= {}), { v: o.v, spigolo: p.spigolo, fresca: o.fresca, affondo: o.affondo, sbando: o.sbando, aria: !!o.aria, impatto: d?.impatto, caduto: !!C && !C.nascosta && !!C.causa, duro: d?.gelo ?? 0, tavola: !!this.tavola3d?.addosso })); return [N.corpo, N.gambe, N.bagnato]
  }

  /** p: { piega, spigolo, angolazione, bustoAvanti, giroSpalle, avanti, braccia, rotta } in gradi, + = destra.
   *  In volo anche: raccolta (0..1, i piedi salgono sotto il bacino), apre (0..1, gambe larghe e sci a ventaglio),
   *  presa [S, D] (0..1, la mano va ad afferrare lo sci), beccheggio e rollio del corpo intero (gradi, li usa colloca). */
  applica(p) {
    this.posa = p; { const [n, g] = this.addosso = this.innevato(p); const S = this.neve; this.M.neve.value = S ? S.testa : n; this.M.neveMani.value = S ? S.mani : n; this.M.neveMani.brina.value = S?.brina ?? 0; this.M.neveGiu.value = Math.max(n, g); if (p.tempo === undefined) this.attrezzi.neve(n, g, this.addosso[2]) }
    const lato = Math.sign(p.spigolo) || 1, e = p.spigolo, fi = e * 0.74 * R
    const b = 0.17 * limita(p.base ?? 1, 0.55, 1.5) + 0.02 * Math.min(1, Math.abs(e) / 40), piega = limita(p.piega, 4, 105)
    // Bacino: altezza e arretramento dalla piega, con la tibia che va avanti insieme al ginocchio
    const tib = (3 + piega * 0.33) * R, cos = piega * R - tib
    const h = TIBIA * Math.cos(tib) + COSCIA * Math.cos(cos) - 0.035 * (p.uovo ?? 0), dietro = -TIBIA * Math.sin(tib) + COSCIA * Math.sin(cos) - limita((p.avanti ?? 0) / 100, -0.35, 0.2) * 0.87
    const spazza = limita(p.spazza ?? 0, 0, 1), apre = limita(p.apre ?? 0, 0, 1), tira = 0.27 * limita(p.raccolta ?? 0, 0, 1), alza = [limita(p.alzaS ?? 0, 0, 0.45), limita(p.alzaD ?? 0, 0, 0.45)] // spazzaneve e piede alzato
    const cav = [0, 1].map((i) => { const l = i ? 1 : -1, interno = l === lato; return V(l * (b + 0.24 * spazza + 0.27 * apre + (p.larghi?.[i] ?? 0)), SUOLA + alza[i] + tira, (interno ? -0.07 : 0.03) * Math.min(1, Math.abs(e) / 35) - (p.passi?.[i] ?? 0)) }) // passi: i piedi avanti e indietro di chi cammina (salita.js)
    // Passo pattinato: ogni gamba posa stretta, scivola aprendosi, spinge distesa sulla lamina interna, poi si alza e torna sotto.
    // Nella neve fresca il passo è più corto e più dritto, il piede sale fin sopra la neve e la punta esce per prima.
    const N = p.pattina, alta = N ? limita(N.fresca ?? 0, 0, 1) : 0, esce = 0.18 + limita(0.6 * (N?.fondo ?? 0) + 0.04 * alta, 0, 0.17), stretto = 1 - 0.42 * alta
    const passo = [0, 1].map((i) => { const q = N?.quanto ?? 0; if (!q) return null; const u = N.fase - (i ? 0 : Math.PI), su = Math.max(0, -Math.sin(u)), stacca = Math.max(0, -Math.sin(u) * Math.cos(u) * 2) // stacca: appena sollevato, il tallone resta indietro
      return { su: esce * q * su, fuori: q * stretto * (0.1 - 0.18 * Math.cos(u)), dietro: q * (0.11 - (0.15 + 0.03 * alta) * Math.cos(u - 0.45)), apri: q * stretto * (0.3 - 0.1 * su), lamina: q * (0.26 - 0.1 * alta) * Math.max(0, Math.sin(u) * 0.35 - Math.cos(u) * 0.8) * (1 - su), punta: q * su * (0.05 + 0.2 * alta) + 0.05 * q * stacca * alta } })
    this.passo = N ? passo : null
    if (N) for (const i of [0, 1]) { cav[i].x += (i ? 1 : -1) * passo[i].fuori; cav[i].z += passo[i].dietro; alza[i] += passo[i].su; cav[i].y += passo[i].su }
    const anche = V(Math.sin(fi) * h + (alza[0] - alza[1]) * 0.14 + (N ? N.quanto * 0.15 * Math.sin(N.fase) : 0), SUOLA + Math.cos(fi) * (h + tira * 0.3), dietro) // su un piede il bacino va sopra quello che regge
    if (p.sede) anche.lerp(V(0, p.sede.y, p.sede.z), p.sede.w) // seduti: il bacino sta sul cuscino, non sopra i piedi (salita.js)
    const inclBac = (e * 0.3) * R, giroB = limita((p.giroSpalle ?? 0) * 0.4, -14, 14) * R // il bacino accompagna le spalle, meno di loro
    const assB = V(Math.cos(inclBac) * Math.cos(giroB), -Math.sin(inclBac), -Math.cos(inclBac) * Math.sin(giroB))
    // Caduta: il corpo intero arriva dai fotogrammi di caduta.js e prende il posto della posa (k 0..1).
    const C = p.caduto, k = C ? C.k : 0, vec = (a) => V(a[0], a[1], a[2])
    const psiS = limita(fi / R - (p.angolazione ?? 0) * 1.35, -30, 58) * R
    if (C) for (const i of [0, 1]) cav[i].lerp(vec(C.p[i]), C.fermi ? 1 : k) // fermi: gli scarponi li comanda chi scrive il fotogramma (attacco.js)
    if (C) anche.lerp(vec(C.a), k)
    const ank = [anche.clone().addScaledVector(assB, -0.095), anche.clone().addScaledVector(assB, 0.095)]
    // Gli sci si mettono prima: le caviglie stanno dove le porta lo scarpone, che sulla lamina si inclina con lo sci.
    const convergenze = [0, 1].map((i) => {
      const st = cav[i], verso = i ? 1 : -1
      // Spazzaneve: punte vicine, code larghe e sci sulle lamine interne. Le punte restano a una spanna, senza incrociarsi.
      const conv = verso * Math.asin(limita((Math.abs(st.x) - 0.115) / 0.98, 0, 0.36)) * spazza * (1 - k), giu = Math.asin(limita((alza[i] - (passo[i]?.su ?? 0)) * 0.55, 0, 0.22)) - (passo[i]?.punta ?? 0)
      const P = this.piedi[i]; P.rotation.set(-giu + 0.12 * apre * (i ? 1 : 0.6), conv - verso * (0.3 * apre + (passo[i]?.apri ?? 0)), -e * R * (i === (lato > 0 ? 1 : 0) ? 0.94 : 1) + verso * (0.17 * spazza + 0.36 * apre + (passo[i]?.lamina ?? 0)))
      const scarico = limita(Math.max(alza[i] * 12, tira * 9, apre * 3), 0, 1); this.attrezzi.piega(P, P.rotation.z, limita(p.fresca ?? 0, 0, 1), scarico, 1 - k)
      P.position.set(st.x - Math.sin(conv) * TALLONE, this.attrezzi.spigolo(P.rotation.z) + alza[i] + tira - SUOLA_SCI * (p.scalzo ?? 0), st.z - Math.cos(conv) * TALLONE)
      return conv
    })
    if (!C) { // il corpo intero segue le caviglie, così le gambe tengono la forma che hai
      const sposta = V()
      for (const i of [0, 1]) { const q = V(0, SUOLA, TALLONE).applyQuaternion(this.piedi[i].quaternion).add(this.piedi[i].position); sposta.addScaledVector(q.clone().sub(cav[i]), 0.5); cav[i].copy(q) }
      anche.add(sposta); for (const q of ank) q.add(sposta)
      this.attrezzi.allaccia(p.scalzo ?? 0); if (p.scalzo) passoRigido(this.piedi, p.scalzo, ank, cav, (i) => piegaIn(ank[i], cav[i], COSCIA, TIBIA, V(i ? -0.25 : 0.25, 0.1, -1)), SUOLA, TALLONE)
    }
    // La gamba esterna non può allungarsi oltre la sua misura: se serve, abbassa il bacino.
    for (let k = 0; k < 6; k++) for (let i = 0; i < 2; i++) { const d = ank[i].distanceTo(cav[i]) - (COSCIA + TIBIA) * 0.985; if (d > 0) { const v = cav[i].clone().sub(ank[i]).normalize().multiplyScalar(d); ank[0].add(v); ank[1].add(v); anche.add(v) } }
    const psi = psiS, fa = limita(p.bustoAvanti ?? 27, -12, 84) * R
    const giro = limita((p.giroSpalle ?? 0) + (p.rotta ?? 0) * 0.65, -70, 70) * R
    let su = V(Math.sin(psi), Math.cos(psi) * Math.cos(fa), -Math.cos(psi) * Math.sin(fa)).normalize()
    let assS = V(Math.cos(giro), 0, -Math.sin(giro)).addScaledVector(V(0, -1, 0), Math.sin(psi) * 0.9); assS.addScaledVector(su, -assS.dot(su)).normalize()
    let fronte = V().crossVectors(su, assS).normalize() // verso la valle (−z)
    if (fronte.z > 0) fronte.negate()
    if (C) {
      const uc = vec(C.su).normalize(), xc = V().crossVectors(vec(C.fr), uc).normalize()
      const q = terna(assS, su).slerp(terna(xc, uc), k)
      su = V(0, 1, 0).applyQuaternion(q); assS = V(1, 0, 0).applyQuaternion(q); fronte = V(0, 0, -1).applyQuaternion(q)
      assB.lerp(C.xb ? vec(C.xb) : xc, k).normalize()
    }
    const petto = anche.clone().addScaledVector(su, 0.47)
    // Gambe
    const ginocchia = [], avantiG = [], giriPiede = []
    for (const i of [0, 1]) {
      const st = cav[i], verso = i ? 1 : -1
      const polo = V(Math.sin(e * R) * 0.35 + (i ? 0.05 : -0.05) - (i ? 0.3 : -0.3) * spazza, 0.1, -1)
      if (C) polo.lerp(vec(C.gi[i]), k)
      let gi = piegaIn(ank[i], cav[i], COSCIA, TIBIA, polo)
      const P = this.piedi[i], lascia = { q: new THREE.Quaternion(), p: V(), quanto: 0 } // lascia: dove sta lo sci rispetto allo scarpone quando l'attacco è scattato
      if (C?.fissi) { P.quaternion.copy(C.fissi[i]); P.position.copy(st).sub(V(0, SUOLA, TALLONE).applyQuaternion(P.quaternion)) } // legati alla tavola (tavola-posa.js)
      else if (C) { // lo scarpone segue la tibia e la punta dello sci va dove dice la caduta; niente sci sotto la neve
        const diritto = P.quaternion.clone(), pos = P.position.clone(), st0 = C.fusi && st.clone(), sganciato = C.sganci[i] > 0.5
        for (let giro = 0, su = 0; giro < 4; giro++) {
          const { q, molla } = assettoPiede(vec(C.sc[i]), gi.clone().sub(st)), perno = V(0, SUOLA_SCI, molla < 0 ? -0.186 : 0.169); P.quaternion.copy(diritto).slerp(q, k); lascia.q.copy(QX(-molla * k)); lascia.p.copy(perno).sub(perno.clone().applyQuaternion(lascia.q)); lascia.quanto = Math.abs(molla) * k
          P.position.copy(pos).lerp(st.clone().sub(V(0, SUOLA, TALLONE).applyQuaternion(P.quaternion)), k)
          let sotto = 9
          const F = this.attrezzi.F
          for (const z of sganciato ? [-0.17, 0.16] : [-F.avanti * 0.97, -0.5, 0, 0.45, F.dietro * 0.97]) for (const x of [-0.045, 0.045]) { const v = V(x, sganciato ? SUOLA_SCI : 0, z); if (!sganciato) v.applyQuaternion(lascia.q).add(lascia.p); sotto = Math.min(sotto, v.applyQuaternion(P.quaternion).y + P.position.y) }
          const alza = Math.max(0, su - sotto - (C.affonda?.[i] ?? C.affonda ?? 0) /* uno per piede in ginocchio su un pendio: a-terra.js */) - su; if (giro > 2 || Math.abs(alza) < 0.004) { P.position.y += alza * k; break } // sale quanto serve perché niente entri nella neve, e ridiscende se il piede si è girato
          su += alza; st.y += alza * k; gi = piegaIn(ank[i], st, COSCIA, TIBIA, polo)
        }
        if (gi.y < 0.085) gi = piegaIn(ank[i], st, COSCIA, TIBIA, polo, .085)
        if (C.fusi) { st.lerp(st0, C.fusi.w[i]); gi = piegaIn(ank[i], st, COSCIA, TIBIA, polo); P.quaternion.slerp(C.fusi.q[i], C.fusi.w[i]); P.position.lerp(st.clone().sub(V(0, SUOLA, TALLONE).applyQuaternion(P.quaternion)), C.fusi.w[i]) } // appena sceso dagli attacchi: lo scarpone lascia piano l'inclinazione che aveva
      }
      ginocchia.push(gi); giriPiede.push(this.piedi[i].quaternion); avantiG.push(V(0, 0, -0.25).lerp(C ? vec(C.gi[i]).normalize().multiplyScalar(0.3) : V(0, 0, -0.25), k))
      const alto = ank[i].clone().add(V(0, -0.02, 0))
      const c = curva(alto, gi, cav[i].clone().lerp(gi, 0.27), 30, 0.12)
      this.gambe[i].posa(c, c.map((_, k) => { const t = k / 29, f = 1 + 0.035 * Math.sin(t * 46) * Math.exp(-(((t - 0.6) / 0.16) ** 2)) * Math.min(1, piega / 40), r = tra([[0, 0.098, 0.112], [0.3, 0.098, 0.108], [0.58, 0.082, 0.088], [0.75, 0.083, 0.09], [0.93, 0.088, 0.098], [1, 0.084, 0.094]], t); return [r[0] * f, r[1] * f] }), V(1, 0, 0))
      // lo sci sganciato se ne va per conto suo (scivola di lato) e poi torna sotto lo scarpone
      const sci = P.userData.sci, via = C ? C.sganci[i] : 0
      if (via > 0) {
        const S = C.sciVia?.[i], mira = S ? vec(S.p) : V(verso * 0.82 + C.lato * 0.12, 0.012, (i ? 0.15 : 0.6) + limita(C.s * 0.16, 0, 1)), gira = S?.q ? S.q.clone() : new THREE.Quaternion().setFromEuler(new THREE.Euler(0, S ? S.giro : i ? 0.55 : -0.85, 0))
        const qs = P.quaternion.clone().multiply(lascia.q), dove = lascia.p.clone().applyQuaternion(P.quaternion).add(P.position)
        if (S?.libero) lancioSci(sci, C, S, via, dove, qs, gira)
        else qs.slerp(gira, via)
        dove.lerp(mira, via); dove.y += (C.t < 1.5 ? 0.22 : 0.02) * Math.sin(Math.PI * via) // quando lo riprendi striscia sulla neve fin sotto lo scarpone
        const inv = P.quaternion.clone().invert()
        if (S?.libero) sci.userData.lancio.centro = dove.clone()
        sci.quaternion.copy(inv).multiply(qs); sci.position.copy(dove.sub(P.position).applyQuaternion(inv))
      } else { sci.userData.lancio = null; sci.position.copy(lascia.p); sci.quaternion.copy(lascia.q) }
      this.attrezzi.apri(P, limita(Math.max(via * 5, lascia.quanto * 5), 0, 1))
    }
    // Busto: dal bordo della giacca al collo
    const giu = anche.clone().addScaledVector(su, -0.13).lerp(ginocchia[0].clone().add(ginocchia[1]).multiplyScalar(0.5), 0.13)
    const cT = curva(giu, anche.clone().addScaledVector(su, 0.16), petto.clone().addScaledVector(su, 0.075), 22, 0.16)
    const assi = cT.map((_, k) => assB.clone().lerp(assS, limita((k / 21 - 0.15) / 0.6, 0, 1)).normalize())
    const rT = [[0, 0.212, 0.2], [0.06, 0.213, 0.2], [0.2, 0.198, 0.176], [0.36, 0.168, 0.13], [0.55, 0.182, 0.134], [0.78, 0.196, 0.136], [0.9, 0.165, 0.115], [1, 0.082, 0.078]]
    this.torso.posa(cT, cT.map((_, k) => { const t = k / 21, r = tra(rT, t), q = 1 + 0.022 * Math.sin(t * 50); return [r[0] * q, r[1] * q] }), assi)
    const cC = Array.from({ length: 8 }, (_, k) => petto.clone().addScaledVector(su, -0.075 + k * 0.0225))
    this.carre.posa(cC, cC.map((_, k) => { const r = tra(rT, 0.735 + k * 0.0378); return [r[0] * 1.03 + 0.004, r[1] * 1.03 + 0.004] }), assS)
    const cB = [-0.13, -0.1, -0.06, -0.02, 0.02, 0.06, 0.1].map((d) => anche.clone().addScaledVector(su, d))
    this.bacino.posa(cB, [[0.04, 0.04], [0.08, 0.068], [0.112, 0.084], [0.13, 0.092], [0.132, 0.09], [0.12, 0.086], [0.1, 0.078]], assB)
    const base = petto.clone().addScaledVector(su, 0.05), t0 = petto.clone().addScaledVector(su, 0.22).addScaledVector(fronte, 0.035)
    this.collo.posa([0, 1, 2, 3].map((k) => base.clone().lerp(t0, k / 3.4)), [[0.085, 0.08], [0.074, 0.074], [0.071, 0.073], [0.074, 0.076]], assS)
    this.testa.position.copy(petto).addScaledVector(su, 0.245).addScaledVector(fronte, 0.05).add(V(0, 0.02, 0))
    // La testa segue la tua: la giri, la alzi, la pieghi.
    this.testa.rotation.set(-0.08 + limita(p.testaS ?? 0, -35, 40) * R, limita((p.rotta ?? 0) * 0.7, -50, 50) * R - limita(p.testaG ?? 0, -75, 75) * R, -psi * 0.35 - limita(p.testaL ?? 0, -35, 35) * R, 'YXZ')
    if (C) this.testa.quaternion.slerp(terna(assS, su).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(C.te[0] * R, -C.te[1] * R, -(C.te[2] ?? 0) * R, 'YXZ'))), k)
    if (!(this.zaino instanceof Zaino)) { const M = new THREE.Matrix4().makeBasis(assS, su, V().crossVectors(assS, su)); this.zaino.quaternion.setFromRotationMatrix(M); this.zaino.position.copy(petto).addScaledVector(su, -0.13).addScaledVector(fronte, -0.178) }
    // Braccia
    const Q = p.tiene?.(this, petto, assS, su, fronte), T = C && !C.libere ? null : Q, kT = (i) => T?.[i].k ?? 0 // chi tiene un'arma: dove stringono le mani (src/armi.js)
    const B = p.braccia ?? BRACCIA, gomiti = [], manine = [], poli = [], dirB = (d) => V(d[0], d[1], -d[2]).applyAxisAngle(V(0, 1, 0), (p.rotta ?? 0) * 0.65 * R).normalize()
    for (const i of [0, 1]) {
      const l = i ? 'D' : 'S'
      const sp = petto.clone().addScaledVector(assS, i ? 0.172 : -0.172).addScaledVector(su, -0.012), go = sp.clone().addScaledVector(dirB(B['sopra' + l]), 0.285), ma = go.clone().addScaledVector(dirB(B['sotto' + l]), 0.25)
      if (C) { // in caduta le mani vanno a cercare la neve: il braccio si distende fin dove arriva
        const mc = vec(C.m[i]), d = mc.clone().sub(sp); { const l = d.length(), M = 0.53 + (this.atleta && C.disteso || 0); if (l > M && !(p.pugno && this.atleta)) mc.copy(sp).addScaledVector(d, M / l); else if (l < 0.27) { if (l < 0.02) d.copy(fronte); mc.copy(sp).addScaledVector(d.normalize(), 0.27) } } /* con la giacca il gomito non si chiude oltre i 120 gradi: di più la manica si accartoccia */ mc.y = Math.max(mc.y, 0.07)
        const polo = vec(C.g[i]); if (C.sciVia) gomitoSano(mc.clone().sub(sp).normalize(), polo, assS.clone().multiplyScalar(i ? 1 : -1), su, fronte); const gc = piegaIn(sp, mc, 0.285, 0.25, polo, .075); (C.poli_ ??= [])[i] = polo
        go.lerp(gc, k); ma.lerp(mc, k)
      }
      const presa = C ? 0 : limita(p.presa?.[i] ?? 0, 0, 1)
      if (presa > 0) { // la mano arriva davvero sullo sci, di fianco allo scarpone
        const P = this.piedi[i], q = V((i ? 1 : -1) * 0.082, 0.075, -0.04).applyQuaternion(P.quaternion).add(P.position)
        go.lerp(piegaIn(sp, q, 0.31, 0.3, V((i ? 1 : -1) * 0.9, 0.1, 0.5)), presa); ma.lerp(q, presa)
      }
      if (kT(i) > 0) { // la mano sta dove dice chi tiene la cosa: da lì si trova il polso, e dal polso il braccio
        const t = T[i], gt0 = t.q ? null : t.gomito ?? piegaIn(sp, t.p, 0.285, 0.25 + PUGNO, t.polo), q = t.q ?? inPugno(t.asse, t.p.clone().sub(gt0).normalize()), w = V(POLSO.x * (i ? 1 : -1), POLSO.y, POLSO.z).applyQuaternion(q).add(t.p); (this.giroMano ??= [])[i] = q
        go.lerp(t.oltre ?? (t.sci ? w.clone().add(t.polo) : piegaIn(sp, w, 0.285, 0.25, t.polo)), kT(i)); ma.lerp(w, kT(i))
      }
      gomiti.push(go); manine.push(ma); poli.push(C && (!(kT(i) > 0) || T[i].piano) && !(presa > 0) ? C.poli_?.[i] ?? null : null)
      const pre = sp.clone().addScaledVector(assS, i ? -0.05 : 0.05)
      const c = curva(pre, go, ma, 20, 0.1)
      this.maniche[i].posa(c, c.map((_, k) => { const t = k / 19, r = tra([[0, 0.075, 0.08], [0.12, 0.084, 0.088], [0.35, 0.069, 0.072], [0.58, 0.061, 0.063], [0.85, 0.053, 0.055], [1, 0.05, 0.052]], t), f = 1 + 0.045 * Math.sin(t * 52) * (0.4 + Math.exp(-(((t - 0.58) / 0.14) ** 2))); return [r[0] * f, r[1] * f] }), V(1, 0.01, 0))
      const v = ma.clone().sub(go).normalize(); this.polsini[i].posa([0, 1, 2, 3].map((k) => ma.clone().addScaledVector(v, -0.015 + k * 0.018)), [[0.05, 0.052], [0.053, 0.055], [0.051, 0.053], [0.044, 0.046]], V(1, 0.01, 0))
    }
    this.punti = { cav, ginocchia, ank, anche, petto, gomiti, manine, testa: this.testa.position, assS, assB }
    const A = this.atleta, polsi = manine, avambracci = [0, 1].map((i) => manine[i].clone().sub(gomiti[i]).normalize())
    if (A) {
      A.coperto.value = this.capo?.[0]?.visible === false || this.inTesta?.casco.tipo === 'visiera' ? 0 : 1 // senza casco, o con la visiera aperta, si vedono i capelli
      const versi = C && k > 0.999 ? null : [0, 1].map((i) => { const l = i ? 'D' : 'S', w = 1 - limita(p.presa?.[i] ?? 0, 0, 1) - k - kT(i); return w <= 0.001 ? null : { w, sopra: dirB(B['sopra' + l]), sotto: dirB(B['sotto' + l]) } })
      const J = { inCaduta: !!C?.sciVia, bacino: C?.ba && vec(C.ba), versi, anche, petto, assB, assS, cav, ginocchia, gomiti, manine, poli, testa: this.testa.rotation, avantiG, piedi: C ? giriPiede : null, k, uovo: p.uovo ?? 0, vento: p.vento ?? 0, tempo: p.tempo ?? 0, neve: this.addosso, coperta: this.neve, pende: limita((p.spigolo ?? 0) / 60, -1, 1) * 0.6 * (1 - k), molle: p.dondolo && { x: (p.dondolo[0].x + p.dondolo[1].x) / 2, z: (p.dondolo[0].z + p.dondolo[1].z) / 2 } }; A.applica(J); if (C && !C.fissi && this.raddrizza(A.gambe, k * (1 - Math.max(...(C.fusi?.w ?? [0]))))) A.applica(J) // in caduta lo scarpone va dove arriva la gamba vera, e la gamba riprende il piede
      const q = A.neve.value; this.gruppo.updateWorldMatrix(true, false); this.zaino.passo?.(limita((p.tempo ?? 0) - (this.oraZaino ?? 0), 0, 0.05), (p.vento ?? 0) * 18 + (p.vento ? 4 : 0), this.neve ? Math.max(this.neve.busto[1], 0.6 * this.neve.corpo, q.y * 0.25) : Math.max(q.x, q.y * 0.6), this.neve?.brina ?? 0); this.oraZaino = p.tempo ?? 0
      this.testa.position.copy(A.cima).add(V(0, 0.142 - (this.testaGiu ?? 0), 0).applyEuler(this.testa.rotation)).add(V(0, 0, -0.012).applyEuler(this.testa.rotation)); this.testaMia?.segui(this) // il viso di Bomba: src/viso-bomba.js
    }
    if (A) this.punti.manine = A.braccia.map((b) => b.polso.clone().addScaledVector(b.polso.clone().sub(b.gomito).normalize(), PUGNO)) // dove stringi davvero: lì vanno gli oggetti (corretto sotto, a mano messa)
    // Il gambale abbraccia la tibia che si vede (quella della tuta): stessa inclinazione, stesso asse.
    for (const i of [0, 1]) {
      const P = this.piedi[i], gamb = P.children.find((c) => c.userData.gambale)?.userData.gambale; if (!gamb) continue
      const st = A ? A.gambe[i].caviglia : cav[i], gi = A ? A.gambe[i].ginocchio : ginocchia[i]
      const inv = P.quaternion.clone().invert(), a = st.clone().sub(P.position).applyQuaternion(inv), v = gi.clone().sub(st).applyQuaternion(inv).normalize()
      const t = (SNODO.y - a.y) / Math.max(0.3, v.y), av = limita(Math.atan2(-v.z, v.y), -0.3, 0.85)
      gamb.position.set(a.x + v.x * t, SNODO.y, a.z + v.z * t); gamb.rotation.set(-(av - PENDE_SCI), 0, limita(Math.atan2(-v.x, v.y), -0.4, 0.4))
    }
    // Il puntale di solito va indietro; sotto le braccia a uovo; sulla neve quando punti o spingi.
    // Soltanto la remata automatica sugli sci fornisce quotaAsta. Conserva
    // il comando originale di questo quadro prima che impugna orienti l'asta.
    const automatico = p.quotaAsta < .03 && p.leva && p.paliAutomatici &&
      A?.tipo === 'tu' && !C && !p.sede && !p.manette && !this.dita.senza
    // Anima normalizza in vento il tratto 4–22 m/s.
    const oltreQuattro = (p.vento ?? 0) * 18
    let quotaNeve = p.quotaAsta
    if (automatico) {
      // In dissolvenza avvicina la presa di al massimo 1,5 mm.
      // Lascia libera la punta quando il polso è al limite di estensione.
      const t = limita((quotaNeve - .014) / .013, 0, 1)
      const corsa = limita((oltreQuattro - 2.5) / .15, 0, 1)
      quotaNeve -= .0015 * (4 * t * (1 - t)) ** 2 * morbido(corsa)
    }
    const appoggi = this.appoggiNeve = automatico ? [] : null
    const punte = this.punti.punte = []
    for (const i of [0, 1]) {
      const l = i ? 1 : -1, polso = A ? A.braccia[i].polso : polsi[i], v = A ? A.braccia[i].polso.clone().sub(A.braccia[i].gomito).normalize() : avambracci[i]
      const voluta = V(l * 0.17 + Math.sin(fi) * 0.25, -0.72, 0.66).applyAxisAngle(V(0, 1, 0), -(p.rotta ?? 0) * 0.3 * R).normalize()
      const giu = limita((polso.y + PUGNO * v.y - 0.03) / LUNGA, 0.05, 0.995), oltre = Math.sqrt(1 - giu * giu) // l'inclinazione che porta il puntale sulla neve
      let sciolto = 0 // quanto il bastone va dove deve, anche se il polso si piega di più
      const verso = (x, y, z, quanto) => { if (quanto > 0) { voluta.normalize().lerp(V(x, y, z).normalize(), quanto); sciolto = Math.max(sciolto, quanto) } }
      const q = p.dondolo?.[i]; if (q) { const libero = (1 - (p.uovo ?? 0)) * (1 - (p.punta?.[i] ?? 0)); voluta.x += q.x * libero; voluta.z += q.z * libero }
      verso(l * 0.3, -0.04, 1, p.uovo ?? 0)
      verso(l * 0.2 * oltre, -giu, oltre, limita((p.spinge ?? 0) * 1.4, 0, 1))
      // puntata: il puntale va avanti, tocca, e resta lì mentre tu gli passi davanti
      const passato = limita((0.72 - (p.fasePunta?.[i] ?? 1)) / 0.6, 0, 1)
      // La mano automatica è già avanzata: il puntale arriva davanti
      // allo sciatore senza ribaltare il polso oltre la verticale.
      const rinvio = p.paliAutomatici ? .12 + .27 * passato : -.66 + 1.05 * passato
      verso(l * 0.75 * oltre, -giu, rinvio * oltre, limita((p.punta?.[i] ?? 0) * 1.3, 0, 1))
      verso(l * 0.75, 0.12, 0.66, p.presa?.[i] ?? 0)
      if (p.sede) { const { w, appesi } = p.sede; if (appesi) verso(l * 0.1, -1, -0.1, w); else verso(l * 0.12, -giu, -oltre, w) } // da seduti: penzolano fuori dalle ginocchia, o puntano sul pavimento della cabina
      verso(l * 0.38, -1, -0.12, p.ciondola?.[i] ?? 0) // la mano fa altro: il bastone pende dal laccio
      if (C) voluta.lerp(vec(C.as[i]), k)
      const stretto = p.pugno?.[i]; if (stretto) { voluta.set(...stretto); voluta.addScaledVector(v, -voluta.dot(v)) } // a pugno chiuso il polso non si piega: nocche dritte sull'avambraccio (src/pugni.js)
      const molle = stretto ? 1 : (C?.sciolto ?? 0) * k
      const punta = limita((Math.max(p.punta?.[i] ?? 0, p.spinge ?? 0) - .42) * 2.5, 0, 1)
      if (appoggi && !stretto && !molle && !kT(i) && !p.appeso?.[i] && !p.mani?.[i] &&
          !p.presa?.[i] && !p.pollice?.[i] && !p.sparisce?.[i]) {
        // Compensa parte dell'apertura delle mani durante il carico.
        // Con il polso vicino al fianco a velocità maggiore lascia
        // spazio al vincolo di passaggio esterno al ginocchio.
        const carico = morbido(limita((.027 - p.quotaAsta) / .022, 0, 1))
        const basso = morbido(limita((1.10 - polso.y) / .12, 0, 1))
        const fianco = morbido(limita((.43 - l * polso.x) / .09, 0, 1))
        const lenta = morbido(limita((2.5 - oltreQuattro) / .5, 0, 1))
        const libero = 1 - fianco * morbido(limita(oltreQuattro, 0, 1))
        const apertura = limita(.55 - l * polso.x, -.035, .24)
        voluta.x += (l * apertura - voluta.x) * .5 * basso * carico * libero * lenta * punta
        appoggi[i] = { polso, v, voluta: voluta.clone(), sciolto, punta, quotaNeve }
      }
      this.impugna(i, polso, v, voluta, Math.max(sciolto * (1 - k), molle), p.sede?.appesi ? p.sede.w : molle, punta, p.uovo ?? 0, p.paliAutomatici, !!stretto, appoggi?.[i]?.quotaNeve ?? p.quotaAsta)
      if (kT(i) > 0.02) this.afferra(i, polso, v, T[i], p); else if (!C && p.appeso?.[i] > 0.02) this.appendi(i, polso, p, limita(p.appeso[i], 0, 1))
      const b = this.bastoni[i], via = C ? C.cadute[i] : 0, appeso = kT(i) > 0.02 || !C && p.appeso?.[i] > 0.02, g = this.guanti[i].mano
      if (A) this.punti.manine[i].copy(g.position)
      this.dita.vuole(i, p.mani?.[i] ?? (kT(i) > 0.3 ? T[i].presa ?? (i ? 'grilletto' : 'canna') : via > 0.3 || C?.nascosta ? (g.position.y < 0.22 ? 'neve' : 'sciolta') : (p.presa?.[i] ?? 0) > 0.4 ? 'sbarra' : appeso ? 'sciolta' : 'bastone'), stretto ? 34 : 12); const q0 = p.sparisce?.[i] ?? 0; this.dita.lacci(i, !via && !C?.nascosta && q0 < 0.5, appeso); b.scale.setScalar(Math.max(1e-4, 1 - q0)) // si ritira nel pugno, e ne rispunta
      const guanto = this.guanti[i]
      const lascia = A?.tipo === 'tu' && !C && !stretto && !p.mani?.[i] && !kT(i) && !(p.presa?.[i] > .4)
      guanto.rilascio = lascia && (p.appeso?.[i] > 0 || guanto.rilascio > 0) ? limita(p.appeso?.[i] ?? 0, 0, 1) : null
      if (A?.tipo === 'tu' && guanto.laccio && !this.dita.senza && (guanto.laccio.visible || guanto.appeso.visible)) {
        guanto.appeso.visible = false
        guanto.laccio.visible = true
        fasciaPolso(guanto, b)
      }
      if (via > 0) { // il bastone sfuggito resta sulla neve, coricato
        const S = C.astaVia?.[i], mira = S ? vec(S.p) : V(l * 0.95, 0.045, -0.35 + limita(C.s * 0.12, 0, 0.8))
        b.position.lerp(mira, via); b.position.y += 0.35 * Math.sin(Math.PI * via)
        b.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), S ? vec(S.d) : V(l * 0.45, 0, 1).normalize()), via)
      }
      if (p.pollice?.[i]) this.libera(i, polso, v, p.pollice[i], b) // mano vuota: polso dritto, bastone per terra
      punte.push(b.position.clone().addScaledVector(V(0, -1, 0).applyQuaternion(b.quaternion), LUNGA))
    }
    this.dita.passo(p.tempo); if (p.manette || this.ferri) manette(this, p.manette)
  }

  /** La mano lascia il bastone (che resta appeso al polso per il lacciolo) e stringe l'arma. */
  afferra(i, polso, v, T, p) {
    const g = this.guanti[i], q = this.giroMano?.[i] ?? inPugno(T.asse, v), k = T.q ? T.k : limita(T.k * 1.6 - 0.3, 0, 1); this.dita.metti(i, polso, g.mano.quaternion.clone().slerp(q, k))
    if (T.sci) {
      // La coppia segue il pugno anche se il gesto richiesto supera
      // l'escursione del polso, soprattutto a metà del sollevamento.
      const mano = g.mano.quaternion, asse = V(0,0,-1).applyQuaternion(mano)
      const piega = asse.angleTo(v)
      const torna = new THREE.Quaternion().setFromUnitVectors(asse,v)
      g.polso.quaternion.copy(torna).multiply(mano)
      if (piega > .6) this.dita.metti(i,polso,mano.slerp(g.polso.quaternion,1 - .6 / piega))
    }
    this.appendi(i, polso, p, k)
  }
  /** Il bastone lasciato: pende dal polso per il lacciolo e dondola. */
  appendi(i, polso, p, k) {
    const o = p.dondolo?.[i], l = i ? 1 : -1, b = this.bastoni[i]
    const giu = V(l * .12 + (o?.x ?? 0) * .7, -1, .34 + (o?.z ?? 0) * .7).normalize()
    if (this.atleta?.tipo === 'tu' && !this.dita.senza) return sospendi(b, polso, giu, k, LUNGA, l)
    const cima = polso.clone().add(V(l * .03, -.15, .02)), basso = (.03 - cima.y) / LUNGA
    if (giu.y < basso) {
      const y = Math.max(-1, basso), f = Math.sqrt((1 - y * y) / Math.max(1e-4, giu.x * giu.x + giu.z * giu.z))
      giu.set(giu.x * f, y, giu.z * f)
    }
    b.position.lerp(cima, k)
    b.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), giu), k)
  }

  /** La mano senza niente dentro: dritta sull'avambraccio, col pollice verso `verso`. k quanto, cade: da quanti secondi ha lasciato il bastone. */
  libera(i, polso, v, { verso, k = 1, cade = 0 }, b) {
    const g = this.guanti[i], s = V(...verso), q = inPugno(s.addScaledVector(v, -s.dot(v)), v), l = i ? 1 : -1; this.dita.metti(i, polso, g.mano.quaternion.clone().slerp(q, k)); g.polso.quaternion.slerp(q, k); this.punti.manine[i].copy(g.mano.position)
    if (!(cade > 0)) return; const u = Math.min(1, cade / 0.5), y = b.position.y; this.dita.lacci(i, false, false); b.position.lerp(V(l * 0.72, 0.045, -0.2 + 0.25 * i), u); b.position.y = y + (0.045 - y) * u * u
    b.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), V(l * (0.35 + 0.2 * i), 0, 1).normalize()), u)
  }

  /** Mette guanto e bastone: il bastone segue il braccio (il polso si piega solo fin dove può) e non entra nella neve. */
  impugna(i, polso, avambraccio, voluta, sciolto = 0, appeso = 0, punta = 0, uovo = 0, automatici = false, vuoto = false, quotaAsta) { // appeso: in seggiovia il puntale pende sotto gli scarponi
    const v = avambraccio, asta = voluta.normalize(), P = this.dita.posto(i, 'bastone')
    asta.y += 0.5 * Math.max(0, v.y) * (1 - sciolto); asta.x += 0.3 * v.x * (1 - sciolto); asta.normalize()
    const tuo = this.atleta?.tipo === 'tu'
    if (tuo && !vuoto) orientaBastone(i, polso, v, asta, P, LUNGA, appeso, punta, uovo, this.atleta.gambe[i], automatici, quotaAsta)
    else {
      const pugno = polso.clone().addScaledVector(v, PUGNO)
      const c = asta.dot(v), tetto = limita(c, -0.62, 0.45); asta.addScaledVector(v, (tetto - c) * (1 - sciolto)).normalize()
      const basso = limita((0.03 - pugno.y) / 1.12, -1, 0.3) - 2 * appeso; if (asta.y < basso) { const q = Math.sqrt((1 - basso * basso) / Math.max(1e-4, asta.x * asta.x + asta.z * asta.z)); asta.set(asta.x * q, basso, asta.z * q) }
    }
    const g = this.guanti[i], q = inPugno(asta.clone().negate(), v), b = this.bastoni[i]; b.position.copy(this.dita.metti(i, polso, q)); if (P) b.position.add(V().setFromMatrixPosition(P).applyQuaternion(q)); b.quaternion.copy(q) // il bastone sta nella mano, non la mano sul bastone
    g.polso.position.copy(polso)
    const asse = V(0, 0, 1)
    if (tuo) asse.applyQuaternion(q)
    g.polso.quaternion.setFromUnitVectors(asse, v.clone().negate())
    if (tuo) g.polso.quaternion.multiply(q)
  }

  /** In caduta: nessuna caviglia rotta. La tibia sta nello scarpone solo fra quasi dritta e mezza flessione e pochi gradi di lato: oltre, gira lo scarpone; e la caviglia resta attaccata alla gamba. Lo sci sganciato non si muove. Torna se ha cambiato qualcosa. */
  raddrizza(gambe, k) {
    let mosso = false
    for (const i of [0, 1]) {
      const P = this.piedi[i], sci = P.userData.sci, inv = P.quaternion.clone().invert(), cav = gambe[i].caviglia, v = gambe[i].ginocchio.clone().sub(cav).applyQuaternion(inv).normalize(), libero = sci.position.length() > 0.1 && [sci.position.clone().applyQuaternion(P.quaternion).add(P.position), P.quaternion.clone().multiply(sci.quaternion)]
      const lato = Math.asin(limita(v.x, -1, 1)), pende = Math.atan2(-v.z, v.y), l = limita(lato, -0.2, 0.2), a = limita(pende, 0.02, 0.76), giusta = V(Math.sin(l), Math.cos(l) * Math.cos(a), -Math.cos(l) * Math.sin(a)), d = new THREE.Quaternion().setFromUnitVectors(giusta, v)
      const gira = giusta.angleTo(v), q = P.quaternion.clone(); if (gira > 0.01) q.multiply(new THREE.Quaternion().slerp(d, k))
      const dove = cav.clone().sub(V(0, SUOLA, TALLONE).applyQuaternion(q)), via = dove.distanceTo(P.position); if (gira <= 0.01 && via < 0.004) continue
      P.quaternion.copy(q); P.position.lerp(dove, k > 0.05 ? 1 : k * 20); mosso = true
      if (libero) { inv.copy(q).invert(); sci.position.copy(libero[0].sub(P.position).applyQuaternion(inv)); sci.quaternion.copy(inv).multiply(libero[1]) }
      else if (gira > 0.01) { const via = new THREE.Quaternion().slerp(d, k), perno = V(0, SUOLA_SCI, via.x * via.w < 0 ? -0.186 : 0.169); via.invert(); sci.position.sub(perno).applyQuaternion(via).add(perno); sci.quaternion.premultiply(via)
        let sotto = 0; const F = this.attrezzi.F; for (const z of [-F.avanti * 0.97, -0.4, 0.4, F.dietro * 0.97]) for (const x of [-0.045, 0.045]) sotto = Math.min(sotto, V(x, 0, z).applyQuaternion(sci.quaternion).add(sci.position).applyQuaternion(P.quaternion).y + P.position.y); if (sotto < -0.004) sci.position.add(V(0, -0.004 - sotto, 0).applyQuaternion(inv.copy(P.quaternion).invert())) } // l'attacco cede e lo sci resta disteso, incernierato alla punta o al tacco
    }
    return mosso
  }

  /** Accende la parte del corpo da correggere. forza 0..1, bene = verde */
  evidenzia(parte, forza, bene = false) {
    const col = bene ? [0.05, 0.75, 0.25] : [1, 0.06, 0.02]
    const acc = { gambaS: ['gambaS'], gambaD: ['gambaD'], gambe: ['gambaS', 'gambaD'], busto: ['busto', 'spalle'], mani: ['mani', 'braccia'], tutto: Object.keys(this.mat) }[parte] ?? []
    for (const [k, m] of Object.entries(this.mat)) { m.emissive.setRGB(...col); m.emissiveIntensity = acc.includes(k) ? forza : 0 }
    this.atleta?.evidenzia(parte, forza, bene)
  }

  // Solo ora conosciamo il piano degli sci nel mondo. Campiona il terreno
  // sulla verticale del puntale, senza cambiare la base o il tempo della posa.
  appoggiaPuntali(mondo, normale) {
    const p = this.posa, g = this.gruppo
    for (let i = 0; i < this.appoggiNeve.length; i++) {
      const presa = this.appoggiNeve[i], fine = this.punti.punte[i]
      if (!presa || presa.quotaNeve >= .015 || fine.y >= .055) continue
      const piano = V(fine.x, 0, fine.z).applyQuaternion(g.quaternion).add(g.position)
      const salto = (mondo.altezza(piano.x, piano.z) - piano.y) * normale.y
      // Lascia un decimo di millimetro di tolleranza su entrambi i lati
      // e raccorda senza salti al caso di neve piana.
      if (!Number.isFinite(salto) || Math.abs(salto) <= .0001) continue
      const correzione = salto - Math.sign(salto) * .0001
      // Sfuma quando la posa torna a tenere l'asta sollevata.
      const k = limita((.015 - presa.quotaNeve) / .009, 0, 1)
      const peso = k * k * (3 - 2 * k) * limita((.055 - fine.y) / .025, 0, 1)
      const quota = presa.quotaNeve + limita(correzione, -.016, .016) * peso
      const { polso, v, voluta, sciolto, punta } = presa
      this.impugna(i, polso, v, voluta, sciolto, 0, punta, p.uovo ?? 0, true, false, quota)
      const guanto = this.guanti[i], b = this.bastoni[i]
      this.punti.manine[i].copy(guanto.mano.position)
      fine.copy(b.position).addScaledVector(V(0, -1, 0).applyQuaternion(b.quaternion), LUNGA)
      if (guanto.laccio?.visible) fasciaPolso(guanto, b)
    }
  }

  /** Appoggia lo sciatore sulla neve. rotta in radianti, + = destra */
  colloca(x, z, mondo, rotta, y = null) {
    const suolo = mondo.altezza(x, z), p = this.posa, q = mondo.normale(x, z), n = this.sotto ??= V(0, 1, 0), alto = (y ?? suolo) - suolo
    // In volo il corpo non si raddrizza di scatto quando la neve sotto cambia pendenza: ci arriva mentre scende.
    const dt = p.tempo === undefined ? 1 : limita(p.tempo - (this.quando ?? -9), 0, 1); this.quando = p.tempo
    if ((p.tocca > 0 || alto > 0.05) && dt < 0.2) n.lerp(q, 1 - Math.exp(-dt * (1.2 + 16 * (1 - limita((p.tocca ?? 0) / 0.3, 0, 1))))).normalize()
    else if (dt < 0.2 && n.dot(q) < 0.985) n.lerp(q, 1 - Math.exp(-dt * 7)).normalize() // sul ciglio del salto la neve sparisce di colpo: gli sci no
    else n.copy(q)
    const f = V(Math.sin(rotta), 0, -Math.cos(rotta)); f.addScaledVector(n, -f.dot(n)).normalize()
    const d = V().crossVectors(f, n), M = new THREE.Matrix4().makeBasis(d, n, f.clone().negate())
    this.gruppo.quaternion.setFromRotationMatrix(M); this.gruppo.position.set(x, y ?? suolo, z)
    if (p.beccheggio || p.rollio) { // il corpo intero ruota attorno al bacino, non ai piedi
      const perno = V(0, 0.8, 0), g = this.gruppo, giro = new THREE.Quaternion().setFromEuler(new THREE.Euler((p.beccheggio ?? 0) * R, 0, -(p.rollio ?? 0) * R))
      g.position.add(perno.clone().sub(perno.clone().applyQuaternion(giro)).applyQuaternion(g.quaternion)); g.quaternion.multiply(giro)
    }
    if (this.appoggiNeve && !this.tavola3d?.addosso && !p.beccheggio && !p.rollio && Math.abs(alto) < .001) {
      this.appoggiaPuntali(mondo, n)
      this.morsi ??= []
      for (const i of [0, 1]) {
        if (ancora(this, i, mondo, LUNGA) && this.guanti[i].laccio?.visible)
          fasciaPolso(this.guanti[i], this.bastoni[i])
      }
    } else this.morsi = null
    this.appoggiNeve = null
    this.gruppo.updateMatrixWorld()
    const C = p.caduto
    if (C?.sciVia && !this.tavola3d?.addosso) {
      for (let i = 0; i < 2; i++) {
        if (!C.sciVia[i]?.libero) continue
        if (!C.sganci[i]) primaDelLancio(this.piedi[i], C.t)
        else posaSciLibero(this.piedi[i], this.attrezzi.F, mondo, C.sganci[i])
      }
    }
    oscillaLana(this.testa,dt,p.vento)
    if (this.tavola3d?.addosso) this.tavola3d.terreno(mondo, p.caduto?.t < 5 ? 0 : limita(1 - alto / 0.05, 0, 1)); else if (!p.caduto) this.attrezzi.terreno(mondo, limita(1 - alto / 0.05, 0, 1) * (1 - limita(p.scalzo ?? 0, 0, 1)))
  }
}
