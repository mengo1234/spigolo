// Lo sciatore 3D. Lo scheletro è ricostruito dalle misure del corpo, con i piedi sempre sugli sci;
// giacca e pantaloni sono superfici continue ricalcolate a ogni fotogramma, quindi si piegano senza giunture.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { limita } from './corpo.js'
import { Atleta, atletiPronti } from './atleta.js'
import { Unita } from './unita.js'
import { casco, occhiali } from './caschi.js'
import { Zaino, ZAINI_DI } from './zaini.js'
import { materiali, piede, bastone, guanto, attrezziPronti, SNODO } from './attrezzi.js'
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
  const f = punta.normalize(), u = tibia.normalize().addScaledVector(f, -0.3); u.addScaledVector(f, -u.dot(f))
  if (u.lengthSq() < 0.01) u.set(0, 1, 0).addScaledVector(f, -f.y)
  const z = f.negate(); u.normalize()
  return new THREE.Quaternion().setFromRotationMatrix(base4.makeBasis(V().crossVectors(u, z), u, z))
}

const tra = (tab, t) => { let i = 0; while (i < tab.length - 2 && t > tab[i + 1][0]) i++; const a = tab[i], b = tab[i + 1], k = limita((t - a[0]) / (b[0] - a[0]), 0, 1), q = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q] }
/** Punti lungo a→b→c con lo spigolo in b ammorbidito. */
function curva(a, b, c, n, morbido = 0.09, estendi = 0) {
  const L1 = a.distanceTo(b), T = L1 + b.distanceTo(c), k = L1 / T
  const su = (t) => (t < k ? a.clone().lerp(b, t / k) : b.clone().lerp(c, (t - k) / (1 - k)))
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * (1 + estendi), w = Math.min(morbido, t, Math.abs(1 + estendi - t)); return su(t - w).add(su(t)).add(su(t + w)).divideScalar(3) })
}
/** Terza articolazione: dato inizio, fine e le due lunghezze, piega verso `polo`. */
function piegaIn(a, c, l1, l2, polo) {
  const d = c.clone().sub(a), D = limita(d.length(), 0.05, (l1 + l2) * 0.9995); d.normalize()
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const n = polo.clone().addScaledVector(d, -polo.dot(d)).normalize()
  return a.clone().addScaledVector(d, x).addScaledVector(n, h)
}

// Come stanno in testa il giocatore e il maestro, finché l'armadio non dice altro.
export const TESTE = {
  tu: { casco: { tipo: 'monte', colori: { base: '#eef1f4', riga: '#f08a12', terzo: '#3b5573', finitura: 'lucida', adesivi: 1, usura: 0.4 } }, occhiali: { tipo: 'sfera', colori: { fascia: '#17222f', filo: '#f08a12' } } },
  maestro: { casco: { tipo: 'gara', colori: { base: '#b8141c', riga: '#f4f6f8', terzo: '#5e0a10', adesivi: 2, usura: 0.7 } }, occhiali: { tipo: 'cilindro', colori: { fascia: '#f1f3f5', scritta: '#16191e', filo: '#b8141c' } } },
}
const COLORI = {
  tu: { guanti: 0x22272e, giacca: 0xf08a12, spalle: 0x17222f, pantaloni: 0x2b3b52, filo: 0xeef1f5, scritta: 'SPIGOLO', casco: 0xf4f6f8, zaino: 0x243444, sci: ['#17222f', '#f08a12', '#eef2f6'], fianco: 0xb9640a },
  maestro: { guanti: 0x22272e, giacca: 0xc0161f, spalle: 0xeceef1, pantaloni: 0x262a31, filo: 0xf6f7f9, scritta: 'MAESTRO', casco: 0xb8141c, zaino: 0x8f0f16, sci: ['#b8141c', '#1a1a1a', '#ffffff'], fianco: 0x1a1a1a },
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

export class Sciatore {
  constructor(tipo = 'tu') {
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
    this.guanti = [-1, 1].map((l) => { const q = guanto(this.mat.mani, M, l); g.add(q.mano, q.polso); return q })
    this.mani = this.guanti.map((q) => q.mano)
    this.bastoni = [0, 1].map(() => { const q = bastone(M, liscio(tipo === 'tu' ? 0xf08a12 : 0xe8eaee, { metalness: 0.4 })); g.add(q); return q })
    // Sci, attacchi e scarponi
    const grafica = this.graficaSci(C.sci), sciG = geometriaSci()
    this.piedi = [0, 1].map((i) => {
      const p = new THREE.Group(); g.add(p)
      const s = agg(sciG, [new THREE.MeshPhysicalMaterial({ map: grafica, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }), new THREE.MeshPhysicalMaterial({ color: C.fianco, roughness: 0.3, clearcoat: 0.8 }),
        new THREE.MeshStandardMaterial({ color: 0xd4d9de, metalness: 0.95, roughness: 0.18 }), new THREE.MeshStandardMaterial({ color: 0x23272c, roughness: 0.6 })], p); s.position.y = 0.01
      // sci e attacco stanno insieme (nelle cadute si sganciano), lo scarpone resta al piede
      const q = piede(M, i ? 1 : -1), sci = p.userData.sci = new THREE.Group(); p.userData.lama = s; sci.add(s, q.userData.attacco); p.add(sci, q)
      return p
    })
    this.posa = posaIdeale(0)
    this.punti = {}
    this.applica(this.posa)
    this.pronto = Promise.all([atletiPronti, attrezziPronti]).then(() => this.vesti(tipo, C)).catch((e) => console.warn('[atleta]', e)) // senza modello resta il disegno semplice
  }

  /** Arrivato il modello: al posto delle sagome entra la persona vestita. Restano casco, mascherina, sci e bastoni. */
  vesti(tipo, C) {
    this.atleta = new Atleta(tipo, C); this.gruppo.add(this.atleta.gruppo)
    for (const q of [this.torso, this.carre, this.collo, this.bacino, ...this.gambe, ...this.maniche, ...this.polsini]) q.m.visible = false // c'è la tuta modellata
    this.gruppo.remove(this.zaino); this.metti(...ZAINI_DI[tipo])
    this.testa.children[0].visible = false; this.testa.scale.setScalar(1.02) // il viso è quello del modello
    this.applica(this.posa); if (this.fine) this.dettaglio(this.fine)
  }

  /** Che zaino ha addosso: metti('vetta', { base: '#…' }), i tipi e i colori stanno in src/zaini.js. */
  metti(tipo, colori) { const k = this.zaino instanceof Zaino ? this.zaino.va.pieno : 0.7; const si = this.zaino.visible; this.zaino.libera?.(); this.zaino = new Zaino(this.atleta, tipo, colori); this.zaino.visible = si; this.zaino.riempi(k, true); this.zaino.dettaglio(this.fine ?? 0); return this.zaino }

  /** Che cosa ha in testa: { casco: { tipo, colori }, occhiali: { tipo, colori, dove } }. Quello che non dici resta com'è; occhiali: null li toglie. */
  acconcia(cosa = {}) {
    const A = this.inTesta = { ...this.inTesta, ...cosa }, d = this.fine ?? 0, k = JSON.stringify([A, d]); if (k === this.chiaveTesta) return this; this.chiaveTesta = k
    for (const o of this.capo ?? []) { this.testa.remove(o); o.traverse((m) => { m.geometry?.dispose(); if (m.material?.map?.isCanvasTexture && m.material.isMeshPhysicalMaterial) m.material.dispose() }) }
    this.capo = [casco(A.casco.tipo, A.casco.colori, d)]; if (A.occhiali && A.casco.tipo !== 'visiera') this.capo.push(occhiali(A.occhiali.tipo, A.occhiali.colori, d, { casco: A.casco.tipo, dove: A.occhiali.dove }))
    this.testa.add(...this.capo); return this
  }

  /** Quanto è fine lo sciatore: 0 tutto, 1 telefoni medi, 2 telefoni deboli (meno triangoli, vernici semplici, niente grana e neve sulla tuta).
   *  Si può chiamare quando si vuole, anche prima che il modello sia arrivato. */
  dettaglio(livello = 0) {
    this.fine = livello; this.acconcia(); this.zaino.dettaglio?.(livello); this.unita?.sciogli(); const vernici = new Set()
    this.gruppo.traverse((o) => {
      if (!o.isMesh || o.userData.unita || o.userData.finito || !o.geometry.attributes.normal) return
      const intera = o.userData.intera ??= o.geometry, passo = o.isSkinnedMesh ? 0 : [0, 0.005, 0.009][livello] // la tuta resta intera: diradata si aprirebbe nelle cuciture
      o.geometry = passo ? snella(intera, passo) : intera
      for (const m of [o.material].flat()) vernici.add(m)
    })
    for (const m of vernici) {
      if (m.isMeshPhysicalMaterial) { m.userData.vernice ??= m.clearcoat; const c = livello > 1 ? 0 : m.userData.vernice; if (!c !== !m.clearcoat) m.needsUpdate = true; m.clearcoat = c }
      if ((m.userData.tuta || m.userData.alleggeribile) && !!m.defines?.LEGGERA !== livello > 1) { m.defines ??= {}; if (livello > 1) m.defines.LEGGERA = ''; else delete m.defines.LEGGERA; m.needsUpdate = true }
    }
    if (livello > 1) (this.unita ??= new Unita(this.M)).unisci(this.rigidi()) // una maglia per pezzo invece di quattro o cinque
    return this
  }

  /** I gruppi i cui pezzi stanno fermi uno rispetto all'altro (casco e occhiali nascono già in due maglie: src/caschi.js). */
  rigidi() { const G = new Set(); for (const r of [...this.bastoni, ...this.piedi]) r.traverse((o) => { if (o.isMesh && o.parent !== this.gruppo) G.add(o.parent) }); return G }

  graficaSci([a, b, c]) { // la punta è in alto (v = 1), la coda in basso
    const W = 256, H = 2048, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d')
    const forma = (colore, ...p) => { x.fillStyle = colore; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.fill() }
    const scritta = (testo, y, corpo, colore, dx = 0) => { x.save(); x.translate(W / 2 + dx, y); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 800 ${corpo}px "Barlow Condensed", sans-serif`; x.fillStyle = colore; x.fillText(testo, 0, 0); x.restore() }
    // Disegno originale «cresta»: cime in punta e in coda, con le curve di livello della montagna.
    x.fillStyle = a; x.fillRect(0, 0, W, H)
    const cresta = (y, verso, colore, alte) => forma(colore, 0, y, ...alte.flatMap(([px, py]) => [px * W, y + py * verso]), W, y, W, y - 900 * verso, 0, y - 900 * verso)
    const curve = (cx, cy, da, a_, colore) => { x.strokeStyle = colore; x.lineWidth = 3.5; for (let r = da; r < a_; r += 30) { x.beginPath(); for (let i = 0; i <= 72; i++) { const u = i / 72 * Math.PI * 2, q = r * (1 + 0.13 * Math.sin(u * 3 + r * 0.021) + 0.07 * Math.sin(u * 7 - r * 0.037)); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(u) * q * 0.8, cy + Math.sin(u) * q * 1.35) } x.stroke() } }
    // punta: campo acceso, curve di livello, tre cime che scendono nel blu
    const CIME = [[0.14, 90], [0.3, 20], [0.52, 190], [0.68, 70], [0.82, 130]]
    cresta(560, 1, c, CIME.map(([u, v]) => [u, v + 34]))
    x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 560); for (let i = CIME.length - 1; i >= 0; i--) x.lineTo(CIME[i][0] * W, 560 + CIME[i][1]); x.lineTo(0, 560); x.clip()
    x.fillStyle = b; x.fillRect(0, 0, W, 800); curve(W * 0.62, 250, 24, 460, 'rgba(0,0,0,.2)'); x.restore()
    scritta('SPIGOLO', 318, 96, a, -8)
    // centro (sotto l'attacco): fine, con le righe sui fianchi
    curve(W * 0.2, 1120, 40, 300, 'rgba(255,255,255,.08)')
    for (const px of [20, W - 26]) { x.fillStyle = b; x.fillRect(px, 760, 6, 760) }
    scritta('CRESTA GS', 900, 58, c, -44); scritta('172 · R17', 1270, 40, '#aeb7c0', 52)
    // coda: quella che vedi sempre — cima grande, fascia chiara e il nome
    cresta(1640, -1, c, [[0.18, -20], [0.42, 150], [0.6, 60], [0.76, 110], [0.9, 30]].map(([u, v]) => [u, v + 30]))
    x.save(); x.beginPath(); x.moveTo(0, 1640); for (const [u, v] of [[0.18, -20], [0.42, 150], [0.6, 60], [0.76, 110], [0.9, 30]]) x.lineTo(u * W, 1640 - v); x.lineTo(W, 1640); x.lineTo(W, H); x.lineTo(0, H); x.clip()
    x.fillStyle = b; x.fillRect(0, 1200, W, H); curve(W * 0.4, 1760, 20, 380, 'rgba(0,0,0,.2)'); x.restore()
    scritta('SPIGOLO', 1818, 70, a)
    // salvapunta e salvacoda in metallo scuro
    x.fillStyle = '#20262d'; x.fillRect(0, 0, W, 58); x.fillRect(0, H - 44, W, 44)
    x.fillStyle = '#8b939b'; x.fillRect(0, 58, W, 9); x.fillRect(0, H - 52, W, 8)
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
  }

  /** Neve addosso [corpo, gambe]: si attacca cadendo, e in fresca sotto il ginocchio; poi cade via da sola in qualche secondo. */
  innevato(p) {
    const C = p.caduto, N = this.neve ??= [0, 0], presa = C ? limita((C.t - 0.3) / 0.7, 0, 1) * (C.causa === 'valanga' ? 1 : 0.8) : 0
    if (p.tempo === undefined) return [presa, 0.7 * limita(p.fresca ?? 0, 0, 1)]
    const dt = limita(p.tempo - (this.ora ?? p.tempo), 0, 0.2); this.ora = p.tempo
    N[0] = C && C.t < 2.3 ? Math.max(N[0], presa) : Math.max(0, N[0] - dt * (C ? 0.22 : 0.085)) // ti scrolli rialzandoti, il resto vola via sciando
    N[1] += limita(0.75 * limita(p.fresca ?? 0, 0, 1) - N[1], -0.14 * dt, 0.5 * dt); return N
  }

  /** p: { piega, spigolo, angolazione, bustoAvanti, giroSpalle, avanti, braccia, rotta } in gradi, + = destra.
   *  In volo anche: raccolta (0..1, i piedi salgono sotto il bacino), apre (0..1, gambe larghe e sci a ventaglio),
   *  presa [S, D] (0..1, la mano va ad afferrare lo sci), beccheggio e rollio del corpo intero (gradi, li usa colloca). */
  applica(p) {
    this.posa = p; { const [n, g] = this.addosso = this.innevato(p); this.M.neve.value = n * 1.05; this.M.neveGiu.value = Math.max(n, g) }
    const lato = Math.sign(p.spigolo) || 1, e = p.spigolo, fi = e * 0.74 * R
    const b = 0.17 * limita(p.base ?? 1, 0.55, 1.5) + 0.02 * Math.min(1, Math.abs(e) / 40), piega = limita(p.piega, 4, 105)
    // Bacino: altezza e arretramento dalla piega, con la tibia che va avanti insieme al ginocchio
    const tib = (3 + piega * 0.33) * R, cos = piega * R - tib
    const h = TIBIA * Math.cos(tib) + COSCIA * Math.cos(cos) - 0.035 * (p.uovo ?? 0), dietro = -TIBIA * Math.sin(tib) + COSCIA * Math.sin(cos) - limita((p.avanti ?? 0) / 100, -0.35, 0.2) * 0.87
    const spazza = limita(p.spazza ?? 0, 0, 1), apre = limita(p.apre ?? 0, 0, 1), tira = 0.27 * limita(p.raccolta ?? 0, 0, 1), alza = [limita(p.alzaS ?? 0, 0, 0.45), limita(p.alzaD ?? 0, 0, 0.45)] // spazzaneve e piede alzato
    const cav = [0, 1].map((i) => { const l = i ? 1 : -1, interno = l === lato; return V(l * (b + 0.17 * spazza + 0.27 * apre), SUOLA + alza[i] + tira, (interno ? -0.07 : 0.03) * Math.min(1, Math.abs(e) / 35) - (p.passi?.[i] ?? 0)) }) // passi: i piedi avanti e indietro di chi cammina (salita.js)
    // Passo pattinato: ogni gamba posa stretta, scivola aprendosi, spinge distesa sulla lamina interna, poi si alza e torna sotto.
    const N = p.pattina, passo = [0, 1].map((i) => { const q = N?.quanto ?? 0; if (!q) return null; const u = N.fase - (i ? 0 : Math.PI), su = Math.max(0, -Math.sin(u)); return { su: 0.15 * q * su, fuori: q * (0.09 - 0.15 * Math.cos(u)), dietro: q * (0.1 - 0.1 * Math.cos(u - 0.45)), apri: q * (0.27 - 0.1 * su), lamina: q * 0.26 * Math.max(0, Math.sin(u) * 0.35 - Math.cos(u) * 0.8) * (1 - su) } })
    if (N) for (const i of [0, 1]) { cav[i].x += (i ? 1 : -1) * passo[i].fuori; cav[i].z += passo[i].dietro; alza[i] += passo[i].su; cav[i].y += passo[i].su }
    const anche = V(Math.sin(fi) * h + (alza[0] - alza[1]) * 0.14 + (N ? N.quanto * 0.12 * Math.sin(N.fase) : 0), SUOLA + Math.cos(fi) * (h + tira * 0.3), dietro) // su un piede il bacino va sopra quello che regge
    const inclBac = (e * 0.3) * R, giroB = limita((p.giroSpalle ?? 0) * 0.4, -14, 14) * R // il bacino accompagna le spalle, meno di loro
    const assB = V(Math.cos(inclBac) * Math.cos(giroB), -Math.sin(inclBac), -Math.cos(inclBac) * Math.sin(giroB))
    // Caduta: il corpo intero arriva dai fotogrammi di caduta.js e prende il posto della posa (k 0..1).
    const C = p.caduto, k = C ? C.k : 0, vec = (a) => V(a[0], a[1], a[2])
    const psiS = limita(fi / R - (p.angolazione ?? 0) * 1.35, -30, 58) * R
    if (C) for (const i of [0, 1]) cav[i].lerp(vec(C.p[i]), k)
    if (C) anche.lerp(vec(C.a), k)
    const ank = [anche.clone().addScaledVector(assB, -0.095), anche.clone().addScaledVector(assB, 0.095)]
    // Gli sci si mettono prima: le caviglie stanno dove le porta lo scarpone, che sulla lamina si inclina con lo sci.
    const convergenze = [0, 1].map((i) => {
      const st = cav[i], verso = i ? 1 : -1
      // Spazzaneve: punte vicine, code larghe e sci sulle lamine interne. Le punte restano a una spanna, senza incrociarsi.
      const conv = verso * Math.asin(limita((Math.abs(st.x) - 0.06) / 0.9, 0, 0.36)) * spazza * (1 - k), giu = Math.asin(limita(alza[i] * 0.55, 0, 0.22))
      const P = this.piedi[i]; P.rotation.set(-giu + 0.12 * apre * (i ? 1 : 0.6), conv - verso * (0.3 * apre + (passo[i]?.apri ?? 0)), -e * R * (i === (lato > 0 ? 1 : 0) ? 0.94 : 1) + verso * (0.17 * spazza + 0.36 * apre + (passo[i]?.lamina ?? 0)))
      // di quanto deve piegarsi perché tutta la lamina tocchi la neve, e quanto la spatola sale in fresca
      const lama = P.userData.lama.morphTargetInfluences; lama[0] = Math.tan(Math.min(1.05, Math.abs(P.rotation.z))) * (1 - k); lama[1] = limita(p.fresca ?? 0, 0, 1) * (1 - k)
      P.position.set(st.x - Math.sin(conv) * TALLONE, Math.abs(Math.sin(e * R)) * 0.03 + 0.006 * spazza + alza[i] + tira, st.z - Math.cos(conv) * TALLONE)
      return conv
    })
    if (!C) { // il corpo intero segue le caviglie, così le gambe tengono la forma che hai
      const sposta = V()
      for (const i of [0, 1]) { const q = V(0, SUOLA, TALLONE).applyQuaternion(this.piedi[i].quaternion).add(this.piedi[i].position); sposta.addScaledVector(q.clone().sub(cav[i]), 0.5); cav[i].copy(q) }
      anche.add(sposta); for (const q of ank) q.add(sposta)
    }
    // La gamba esterna non può allungarsi oltre la sua misura: se serve, abbassa il bacino.
    for (let k = 0; k < 6; k++) for (let i = 0; i < 2; i++) { const d = ank[i].distanceTo(cav[i]) - (COSCIA + TIBIA) * 0.985; if (d > 0) { const v = cav[i].clone().sub(ank[i]).normalize().multiplyScalar(d); ank[0].add(v); ank[1].add(v); anche.add(v) } }
    const psi = psiS, fa = limita(p.bustoAvanti ?? 27, -5, 84) * R
    const giro = limita((p.giroSpalle ?? 0) + (p.rotta ?? 0) * 0.65, -70, 70) * R
    let su = V(Math.sin(psi), Math.cos(psi) * Math.cos(fa), -Math.cos(psi) * Math.sin(fa)).normalize()
    let assS = V(Math.cos(giro), 0, -Math.sin(giro)).addScaledVector(V(0, -1, 0), Math.sin(psi) * 0.9); assS.addScaledVector(su, -assS.dot(su)).normalize()
    let fronte = V().crossVectors(su, assS).normalize() // verso la valle (−z)
    if (fronte.z > 0) fronte.negate()
    if (C) {
      const uc = vec(C.su).normalize(), xc = V().crossVectors(vec(C.fr), uc).normalize()
      const q = terna(assS, su).slerp(terna(xc, uc), k)
      su = V(0, 1, 0).applyQuaternion(q); assS = V(1, 0, 0).applyQuaternion(q); fronte = V(0, 0, -1).applyQuaternion(q)
      assB.lerp(xc, k).normalize()
    }
    const petto = anche.clone().addScaledVector(su, 0.47)
    // Gambe
    const ginocchia = [], avantiG = [], giriPiede = []
    for (const i of [0, 1]) {
      const st = cav[i], verso = i ? 1 : -1
      const polo = V(Math.sin(e * R) * 0.35 + (i ? 0.05 : -0.05) - (i ? 0.3 : -0.3) * spazza, 0.1, -1)
      if (C) polo.lerp(vec(C.gi[i]), k)
      let gi = piegaIn(ank[i], cav[i], COSCIA, TIBIA, polo)
      const P = this.piedi[i]
      if (C?.fissi) { P.quaternion.copy(C.fissi[i]); P.position.copy(st).sub(V(0, SUOLA, TALLONE).applyQuaternion(P.quaternion)) } // legati alla tavola (tavola-posa.js)
      else if (C) { // lo scarpone segue la tibia e la punta dello sci va dove dice la caduta; niente sci sotto la neve
        const diritto = P.quaternion.clone(), pos = P.position.clone(), sganciato = C.sganci[i] > 0.5
        for (let giro = 0; giro < 2; giro++) {
          P.quaternion.copy(diritto).slerp(assettoPiede(vec(C.sc[i]), gi.clone().sub(st)), k)
          P.position.copy(pos).lerp(st.clone().sub(V(0, SUOLA, TALLONE).applyQuaternion(P.quaternion)), k)
          let sotto = 0
          for (const z of sganciato ? [-0.14, 0.14] : [-0.93, -0.5, 0, 0.45, 0.75]) for (const x of [-0.06, 0.06]) sotto = Math.min(sotto, V(x, 0.015, z).applyQuaternion(P.quaternion).y + P.position.y)
          if (giro || sotto > -0.01) { P.position.y -= sotto * k; break }
          st.y -= sotto * k; gi = piegaIn(ank[i], st, COSCIA, TIBIA, polo)
        }
        if (gi.y < 0.085) gi = piegaIn(ank[i], st, COSCIA, TIBIA, polo.clone().setY(polo.y + 1.2))
      }
      ginocchia.push(gi); giriPiede.push(this.piedi[i].quaternion); avantiG.push(V(0, 0, -0.25).lerp(C ? vec(C.gi[i]).normalize().multiplyScalar(0.3) : V(0, 0, -0.25), k))
      const alto = ank[i].clone().add(V(0, -0.02, 0))
      const c = curva(alto, gi, cav[i].clone().lerp(gi, 0.27), 30, 0.12)
      this.gambe[i].posa(c, c.map((_, k) => { const t = k / 29, f = 1 + 0.035 * Math.sin(t * 46) * Math.exp(-(((t - 0.6) / 0.16) ** 2)) * Math.min(1, piega / 40), r = tra([[0, 0.098, 0.112], [0.3, 0.098, 0.108], [0.58, 0.082, 0.088], [0.75, 0.083, 0.09], [0.93, 0.088, 0.098], [1, 0.084, 0.094]], t); return [r[0] * f, r[1] * f] }), V(1, 0, 0))
      // lo sci sganciato se ne va per conto suo (scivola di lato) e poi torna sotto lo scarpone
      const sci = P.userData.sci, via = C ? C.sganci[i] : 0
      if (via > 0) {
        const S = C.sciVia?.[i], mira = S ? vec(S.p) : V(verso * 0.82 + C.lato * 0.12, 0.012, (i ? 0.15 : 0.6) + limita(C.s * 0.16, 0, 1)), gira = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, S ? S.giro : i ? 0.55 : -0.85, 0))
        const dove = P.position.clone().lerp(mira, via); dove.y += (C.t < 1.5 ? 0.22 : 0.02) * Math.sin(Math.PI * via) // quando lo riprendi striscia sulla neve fin sotto lo scarpone
        const inv = P.quaternion.clone().invert()
        sci.quaternion.copy(inv).multiply(P.quaternion.clone().slerp(gira, via)); sci.position.copy(dove.sub(P.position).applyQuaternion(inv))
      } else { sci.position.set(0, 0, 0); sci.quaternion.identity() }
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
    if (C) this.testa.quaternion.slerp(terna(assS, su).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(C.te[0] * R, -C.te[1] * R, 0, 'YXZ'))), k)
    if (!this.atleta) { const M = new THREE.Matrix4().makeBasis(assS, su, V().crossVectors(assS, su)); this.zaino.quaternion.setFromRotationMatrix(M); this.zaino.position.copy(petto).addScaledVector(su, -0.13).addScaledVector(fronte, -0.178) }
    // Braccia
    const Q = p.tiene?.(this, petto, assS, su, fronte), T = C && !C.libere ? null : Q, kT = (i) => T?.[i].k ?? 0 // chi tiene un'arma: dove stringono le mani (src/armi.js)
    const B = p.braccia ?? BRACCIA, gomiti = [], manine = [], dirB = (d) => V(d[0], d[1], -d[2]).applyAxisAngle(V(0, 1, 0), (p.rotta ?? 0) * 0.65 * R).normalize()
    for (const i of [0, 1]) {
      const l = i ? 'D' : 'S'
      const sp = petto.clone().addScaledVector(assS, i ? 0.172 : -0.172).addScaledVector(su, -0.012), go = sp.clone().addScaledVector(dirB(B['sopra' + l]), 0.285), ma = go.clone().addScaledVector(dirB(B['sotto' + l]), 0.25)
      if (C) { // in caduta le mani vanno a cercare la neve: il braccio si distende fin dove arriva
        const mc = vec(C.m[i]), d = mc.clone().sub(sp); if (d.length() > 0.53) mc.copy(sp).addScaledVector(d.normalize(), 0.53); mc.y = Math.max(mc.y, 0.07)
        const polo = vec(C.g[i]); let gc = piegaIn(sp, mc, 0.285, 0.25, polo); if (gc.y < 0.075) gc = piegaIn(sp, mc, 0.285, 0.25, polo.setY(polo.y + 1.2))
        go.lerp(gc, k); ma.lerp(mc, k)
      }
      const presa = C ? 0 : limita(p.presa?.[i] ?? 0, 0, 1)
      if (presa > 0) { // la mano arriva davvero sullo sci, di fianco allo scarpone
        const P = this.piedi[i], q = V((i ? 1 : -1) * 0.082, 0.075, -0.04).applyQuaternion(P.quaternion).add(P.position)
        go.lerp(piegaIn(sp, q, 0.31, 0.3, V((i ? 1 : -1) * 0.9, 0.1, 0.5)), presa); ma.lerp(q, presa)
      }
      if (kT(i) > 0) { const gt = piegaIn(sp, T[i].p, 0.285, 0.32, T[i].polo), v = T[i].p.clone().sub(gt), l = v.length(); if (l > 0.32) v.multiplyScalar(0.32 / l); go.lerp(gt, kT(i)); ma.lerp(gt.clone().add(v.multiplyScalar(0.25 / 0.32)), kT(i)) }
      gomiti.push(go); manine.push(ma)
      const pre = sp.clone().addScaledVector(assS, i ? -0.05 : 0.05)
      const c = curva(pre, go, ma, 20, 0.1)
      this.maniche[i].posa(c, c.map((_, k) => { const t = k / 19, r = tra([[0, 0.075, 0.08], [0.12, 0.084, 0.088], [0.35, 0.069, 0.072], [0.58, 0.061, 0.063], [0.85, 0.053, 0.055], [1, 0.05, 0.052]], t), f = 1 + 0.045 * Math.sin(t * 52) * (0.4 + Math.exp(-(((t - 0.58) / 0.14) ** 2))); return [r[0] * f, r[1] * f] }), V(1, 0.01, 0))
      const v = ma.clone().sub(go).normalize(); this.polsini[i].posa([0, 1, 2, 3].map((k) => ma.clone().addScaledVector(v, -0.015 + k * 0.018)), [[0.05, 0.052], [0.053, 0.055], [0.051, 0.053], [0.044, 0.046]], V(1, 0.01, 0))
    }
    this.punti = { cav, ginocchia, ank, anche, petto, gomiti, manine, testa: this.testa.position }
    const A = this.atleta, polsi = manine, avambracci = [0, 1].map((i) => manine[i].clone().sub(gomiti[i]).normalize())
    if (A) {
      A.coperto.value = this.capo?.[0]?.visible === false || this.inTesta?.casco.tipo === 'visiera' ? 0 : 1 // senza casco, o con la visiera aperta, si vedono i capelli
      const versi = C && k > 0.999 ? null : [0, 1].map((i) => { const l = i ? 'D' : 'S', w = 1 - limita(p.presa?.[i] ?? 0, 0, 1) - k - kT(i); return w <= 0.001 ? null : { w, sopra: dirB(B['sopra' + l]), sotto: dirB(B['sotto' + l]) } })
      A.applica({ versi, anche, petto, assB, assS, cav, ginocchia, gomiti, manine, testa: this.testa.rotation, avantiG, piedi: C ? giriPiede : null, k, uovo: p.uovo ?? 0, vento: p.vento ?? 0, tempo: p.tempo ?? 0, neve: this.addosso, pende: limita((p.spigolo ?? 0) / 60, -1, 1) * 0.6 * (1 - k), molle: p.dondolo && { x: (p.dondolo[0].x + p.dondolo[1].x) / 2, z: (p.dondolo[0].z + p.dondolo[1].z) / 2 } })
      const q = A.neve.value; this.gruppo.updateWorldMatrix(true, false); this.zaino.passo(limita((p.tempo ?? 0) - (this.oraZaino ?? 0), 0, 0.05), (p.vento ?? 0) * 18 + (p.vento ? 4 : 0), Math.max(q.x, q.y * 0.6)); this.oraZaino = p.tempo ?? 0
      this.testa.position.copy(A.cima).add(V(0, 0.142, 0).applyEuler(this.testa.rotation)).add(V(0, 0, -0.012).applyEuler(this.testa.rotation))
    }
    if (A) this.punti.manine = A.braccia.map((b) => b.polso.clone().addScaledVector(b.polso.clone().sub(b.gomito).normalize(), 0.07)) // dove stringi davvero: lì vanno gli oggetti
    // Il gambale abbraccia la tibia che si vede (quella della tuta): stessa inclinazione, stesso asse.
    for (const i of [0, 1]) {
      const P = this.piedi[i], gamb = P.children.find((c) => c.userData.gambale)?.userData.gambale; if (!gamb) continue
      const st = A ? A.gambe[i].caviglia : cav[i], gi = A ? A.gambe[i].ginocchio : ginocchia[i]
      const inv = P.quaternion.clone().invert(), a = st.clone().sub(P.position).applyQuaternion(inv), v = gi.clone().sub(st).applyQuaternion(inv).normalize()
      const t = (SNODO.y - a.y) / Math.max(0.3, v.y), av = limita(Math.atan2(-v.z, v.y), -0.3, 0.85)
      gamb.position.set(a.x + v.x * t, SNODO.y, a.z + v.z * t); gamb.rotation.set(-(av - 0.291), 0, limita(Math.atan2(-v.x, v.y), -0.4, 0.4))
    }
    // Il puntale di solito va indietro; sotto le braccia a uovo; sulla neve quando punti o spingi.
    const punte = this.punti.punte = []
    for (const i of [0, 1]) {
      const l = i ? 1 : -1, polso = A ? A.braccia[i].polso : polsi[i], v = A ? A.braccia[i].polso.clone().sub(A.braccia[i].gomito).normalize() : avambracci[i]
      const voluta = V(l * 0.17 + Math.sin(fi) * 0.25, -0.72, 0.66).applyAxisAngle(V(0, 1, 0), -(p.rotta ?? 0) * 0.3 * R).normalize()
      const giu = limita((polso.y + 0.07 * v.y - 0.03) / LUNGA, 0.05, 0.995), oltre = Math.sqrt(1 - giu * giu) // l'inclinazione che porta il puntale sulla neve
      let sciolto = 0 // quanto il bastone va dove deve, anche se il polso si piega di più
      const verso = (x, y, z, quanto) => { if (quanto > 0) { voluta.normalize().lerp(V(x, y, z).normalize(), quanto); sciolto = Math.max(sciolto, quanto) } }
      const q = p.dondolo?.[i]; if (q) { const libero = (1 - (p.uovo ?? 0)) * (1 - (p.punta?.[i] ?? 0)); voluta.x += q.x * libero; voluta.z += q.z * libero }
      verso(l * 0.3, -0.04, 1, p.uovo ?? 0)
      verso(l * 0.2 * oltre, -giu, oltre, limita((p.spinge ?? 0) * 1.4, 0, 1))
      // puntata: il puntale va avanti, tocca, e resta lì mentre tu gli passi davanti
      const passato = limita((0.72 - (p.fasePunta?.[i] ?? 1)) / 0.6, 0, 1)
      verso(l * 0.75 * oltre, -giu, (-0.66 + 1.05 * passato) * oltre, limita((p.punta?.[i] ?? 0) * 1.3, 0, 1))
      verso(l * 0.75, 0.12, 0.66, p.presa?.[i] ?? 0)
      if (C) voluta.lerp(vec(C.as[i]), k)
      this.impugna(i, polso, v, voluta, sciolto * (1 - k)); if (kT(i) > 0.02) this.afferra(i, polso, v, T[i], p); else if (!C && p.appeso?.[i] > 0.02) this.appendi(i, polso, p, limita(p.appeso[i], 0, 1))
      const b = this.bastoni[i], via = C ? C.cadute[i] : 0
      if (via > 0) { // il bastone sfuggito resta sulla neve, coricato
        const S = C.astaVia?.[i], mira = S ? vec(S.p) : V(l * 0.95, 0.045, -0.35 + limita(C.s * 0.12, 0, 0.8))
        b.position.lerp(mira, via); b.position.y += 0.35 * Math.sin(Math.PI * via)
        b.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), S ? vec(S.d) : V(l * 0.45, 0, 1).normalize()), via)
      }
      punte.push(b.position.clone().addScaledVector(V(0, -1, 0).applyQuaternion(b.quaternion), LUNGA))
    }
  }

  /** La mano lascia il bastone (che resta appeso al polso per il lacciolo) e stringe l'arma. */
  afferra(i, polso, v, T, p) {
    const g = this.guanti[i], su = T.asse, dietro = v.clone().negate().addScaledVector(su, v.dot(su)).normalize(), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(su, dietro), su, dietro)), k = limita(T.k * 1.6 - 0.3, 0, 1)
    g.mano.quaternion.slerp(q, k); g.mano.position.lerp(polso.clone().addScaledVector(v, 0.07), k)
    this.appendi(i, polso, p, k)
  }
  /** Il bastone lasciato: pende dal polso per il lacciolo e dondola. */
  appendi(i, polso, p, k) {
    const o = p.dondolo?.[i], l = i ? 1 : -1, cima = polso.clone().add(V(l * 0.03, -0.15, 0.02)), giu = V(l * 0.12 + (o?.x ?? 0) * 0.7, -1, 0.34 + (o?.z ?? 0) * 0.7).normalize(), basso = (0.03 - cima.y) / LUNGA
    if (giu.y < basso) { const y = Math.max(-1, basso), f = Math.sqrt((1 - y * y) / Math.max(1e-4, giu.x * giu.x + giu.z * giu.z)); giu.set(giu.x * f, y, giu.z * f) }
    const b = this.bastoni[i]; b.position.lerp(cima, k); b.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), giu), k)
  }

  /** Mette guanto e bastone: il bastone segue il braccio (il polso si piega solo fin dove può) e non entra nella neve. */
  impugna(i, polso, avambraccio, voluta, sciolto = 0) {
    const v = avambraccio, asta = voluta.normalize(), pugno = polso.clone().addScaledVector(v, 0.07)
    asta.y += 0.5 * Math.max(0, v.y) * (1 - sciolto); asta.x += 0.3 * v.x * (1 - sciolto); asta.normalize()
    const c = asta.dot(v), tetto = limita(c, -0.62, 0.45); asta.addScaledVector(v, (tetto - c) * (1 - sciolto)).normalize()
    const basso = limita((0.03 - pugno.y) / 1.12, -1, 0.3); if (asta.y < basso) { const q = Math.sqrt((1 - basso * basso) / Math.max(1e-4, asta.x * asta.x + asta.z * asta.z)); asta.set(asta.x * q, basso, asta.z * q) }
    this.bastoni[i].position.copy(pugno); this.bastoni[i].quaternion.setFromUnitVectors(V(0, -1, 0), asta)
    const su = asta.clone().negate(), indietro = v.clone().negate().addScaledVector(su, v.dot(su)).normalize(), x = V().crossVectors(su, indietro)
    const g = this.guanti[i]; g.mano.position.copy(pugno); g.mano.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, su, indietro))
    g.polso.position.copy(polso); g.polso.quaternion.setFromUnitVectors(V(0, 0, 1), v.clone().negate())
  }

  /** Accende la parte del corpo da correggere. forza 0..1, bene = verde */
  evidenzia(parte, forza, bene = false) {
    const col = bene ? [0.05, 0.75, 0.25] : [1, 0.06, 0.02]
    const acc = { gambaS: ['gambaS'], gambaD: ['gambaD'], gambe: ['gambaS', 'gambaD'], busto: ['busto', 'spalle'], mani: ['mani', 'braccia'], tutto: Object.keys(this.mat) }[parte] ?? []
    for (const [k, m] of Object.entries(this.mat)) { m.emissive.setRGB(...col); m.emissiveIntensity = acc.includes(k) ? forza : 0 }
    this.atleta?.evidenzia(parte, forza, bene)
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
    this.gruppo.updateMatrixWorld()
  }
}

/** Lo sci da gigante: spatola, coda rialzata, sciancratura, fianchetti inclinati, lamine in acciaio e soletta. */
export function geometriaSci() {
  const n = 90, avanti = 0.95, dietro = 0.77, pos = [], uv = [], gruppi = [[], [], [], []] // grafica, fianchetti, lamine, soletta
  // sezione da destra a sinistra passando sopra: [larghezza relativa, quota relativa allo spessore, gruppo della striscia che segue]
  const sez = [[1, 0, 2], [1.018, 0.2, 1], [0.985, 0.25, 1], [0.9, 0.86, 0], [0.84, 1, 0], [0.45, 1.1, 0], [0, 1.14, 0], [-0.45, 1.1, 0], [-0.84, 1, 0], [-0.9, 0.86, 1], [-0.985, 0.25, 1], [-1.018, 0.2, 2], [-1, 0, 2], [-0.93, -0.01, 3], [0.93, -0.01, 2]]
  const k = sez.length
  for (let i = 0; i <= n; i++) {
    const t = i / n, z = -avanti + t * (avanti + dietro)
    const punta = Math.max(0, 1 - t / 0.085), coda = Math.max(0, (t - 0.972) / 0.028)
    // sciancratura: 118 mm in spatola, 68 al centro, 100 in coda
    let w = t < 0.55 ? 0.034 + 0.025 * ((0.55 - t) / 0.47) ** 2 : 0.034 + 0.016 * ((t - 0.55) / 0.45) ** 2
    w *= Math.sqrt(Math.max(0.0016, 1 - punta ** 2.2)) * Math.sqrt(1 - 0.55 * coda ** 2)
    const y = 0.092 * Math.max(0, 1 - t / 0.15) ** 2.2 + 0.016 * Math.max(0, (t - 0.94) / 0.06) ** 2
    const sp = 0.0095 + 0.0095 * Math.exp(-(((t - 0.55) / 0.26) ** 2)) // più spesso sotto l'attacco
    for (const [a, q] of sez) { pos.push(a * w, y + q * sp, z); uv.push(a * 0.5 + 0.5, 1 - t) }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; gruppi[sez[j][2]].push(a, b, a + k, b, b + k, a + k) }
  for (const [i, verso] of [[0, 1], [n, 0]]) for (let j = 1; j < k - 1; j++) { const b = i * k; gruppi[1].push(...(verso ? [b, b + j + 1, b + j] : [b, b + j, b + j + 1])) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  let inizio = 0; gruppi.forEach((q, m) => { g.addGroup(inizio, q.length, m); inizio += q.length }); g.setIndex(gruppi.flat())
  // spigoli netti dove cambia materiale: maglia non indicizzata per gruppo
  const o = g.toNonIndexed(); o.clearGroups(); inizio = 0; gruppi.forEach((q, m) => { o.addGroup(inizio, q.length, m); inizio += q.length }); o.computeVertexNormals()
  // due forme in più, dosate dalla posa: piegato sulla lamina (quanto è più largo che al centro) e spatola che galleggia in fresca
  const P = o.attributes.position, lama = new Float32Array(P.count * 3), galla = new Float32Array(P.count * 3)
  for (let i = 0; i < P.count; i++) {
    const z = P.getZ(i), t = (z + avanti) / (avanti + dietro)
    lama[i * 3 + 1] = t < 0.55 ? 0.025 * ((0.55 - t) / 0.47) ** 2 : 0.016 * ((t - 0.55) / 0.45) ** 2
    galla[i * 3 + 1] = 0.25 * Math.max(0, -z / avanti) ** 1.7
  }
  o.morphTargetsRelative = true; o.morphAttributes.position = [new THREE.BufferAttribute(lama, 3), new THREE.BufferAttribute(galla, 3)]
  return o
}
