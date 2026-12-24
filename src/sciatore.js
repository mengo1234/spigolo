// Lo sciatore 3D. Lo scheletro è ricostruito dalle misure del corpo, con i piedi sempre sugli sci;
// giacca e pantaloni sono superfici continue ricalcolate a ogni fotogramma, quindi si piegano senza giunture.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { limita } from './corpo.js'
import { Atleta, atletiPronti } from './atleta.js'
const R = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COSCIA = 0.44, TIBIA = 0.43, SUOLA = 0.13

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

const COLORI = {
  tu: { guanti: 0x15181c, giacca: 0xf08a12, spalle: 0x16202c, pantaloni: 0x1b2836, casco: 0xf4f6f8, zaino: 0x243444, sci: ['#17222f', '#f08a12', '#f08a12'] },
  maestro: { guanti: 0x15181c, giacca: 0xb8141c, spalle: 0xf2f3f5, pantaloni: 0x22262c, casco: 0xb8141c, zaino: 0x8f0f16, sci: ['#b8141c', '#1a1a1a', '#ffffff'] },
}

export const BRACCIA = { sopraS: [-0.42, -0.78, 0.46], sottoS: [0.02, 0.12, 0.99], sopraD: [0.42, -0.78, 0.46], sottoD: [-0.02, 0.12, 0.99] }

/** La posa giusta per uno spigolo dato: quella del maestro. */
export function posaIdeale(spigolo, fase = 0) {
  const e = Math.abs(spigolo), s = Math.sign(spigolo)
  return { piega: 50 + 10 * Math.min(1, e / 45) + fase, spigolo, angolazione: s * Math.min(26, e * 0.52), bustoAvanti: 28, giroSpalle: 0, avanti: 0, base: 1, braccia: BRACCIA }
}

export class Sciatore {
  constructor(tipo = 'tu') {
    const C = COLORI[tipo], g = this.gruppo = new THREE.Group()
    const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, normalMap: tessuto(), normalScale: new THREE.Vector2(0.55, 0.55), ...o })
    const liscio = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2, ...o })
    this.mat = { gambaS: mat(C.pantaloni), gambaD: mat(C.pantaloni), busto: mat(C.giacca), braccia: mat(C.giacca), spalle: mat(C.spalle), mani: mat(0x15181c, { roughness: 0.75 }) }
    this.torso = new Guaina(22, 28, this.mat.busto)
    this.carre = new Guaina(8, 28, this.mat.spalle)
    this.collo = new Guaina(4, 16, this.mat.spalle)
    this.bacino = new Guaina(7, 24, mat(C.pantaloni))
    this.gambe = [new Guaina(26, 18, this.mat.gambaS), new Guaina(26, 18, this.mat.gambaD)]
    this.maniche = [new Guaina(20, 14, this.mat.braccia), new Guaina(20, 14, this.mat.braccia)]
    this.polsini = [new Guaina(4, 14, this.mat.spalle), new Guaina(4, 14, this.mat.spalle)]
    for (const q of [this.torso, this.carre, this.collo, this.bacino, ...this.gambe, ...this.maniche, ...this.polsini]) g.add(q.m)
    const agg = (geo, m, dove = g) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; dove.add(o); return o }
    // Testa: casco, mascherina, viso
    const testa = this.testa = new THREE.Group(); g.add(testa)
    agg(new THREE.SphereGeometry(0.102, 24, 18), new THREE.MeshStandardMaterial({ color: 0xd9a583, roughness: 0.7 }), testa).scale.set(0.86, 1.1, 0.95)
    const casco = liscio(C.casco), nero = new THREE.MeshStandardMaterial({ color: 0x14171b, roughness: 0.55 })
    agg(new THREE.SphereGeometry(0.136, 36, 24, 0, 6.2832, 0, 1.72), casco, testa).scale.set(0.93, 1.02, 1.1)
    for (const l of [-1, 1]) { const o = agg(new THREE.SphereGeometry(0.056, 18, 14), nero, testa); o.scale.set(0.5, 1.15, 1); o.position.set(l * 0.108, -0.045, 0.01) }
    for (const x of [-0.05, 0, 0.05]) { const o = agg(new RoundedBoxGeometry(0.018, 0.012, 0.09, 2, 0.005), nero, testa); o.position.set(x, 0.112 - Math.abs(x) * 0.35, 0.055); o.rotation.x = -0.45 }
    const fascia = agg(new THREE.TorusGeometry(0.132, 0.013, 8, 48), nero, testa); fascia.scale.set(0.94, 1.12, 1.5); fascia.rotation.x = Math.PI / 2 + 0.06; fascia.position.y = 0.012
    const lente = agg(new THREE.SphereGeometry(0.118, 32, 16, Math.PI * 1.13, Math.PI * 0.74, 1.12, 0.72), new THREE.MeshPhysicalMaterial({ color: 0x2a1204, metalness: 0.9, roughness: 0.08, iridescence: 1, iridescenceIOR: 1.9, envMapIntensity: 2.2, side: THREE.DoubleSide }), testa); lente.scale.set(1, 1.05, 1.2); lente.position.z = -0.004
    // Zaino
    const z = this.zaino = new THREE.Group(); g.add(z)
    const zm = mat(C.zaino, { roughness: 0.7 })
    agg(new RoundedBoxGeometry(0.25, 0.36, 0.11, 5, 0.045), zm, z); const tasca = agg(new RoundedBoxGeometry(0.19, 0.17, 0.05, 4, 0.02), zm, z); tasca.position.set(0, -0.06, 0.065)
    for (const x of [-0.065, 0.065]) { const o = agg(new THREE.BoxGeometry(0.016, 0.35, 0.004), nero, z); o.position.set(x, 0, 0.058) }
    // Mani, bastoncini
    this.mani = [0, 1].map(() => { const m = new THREE.Group(); g.add(m); const o = agg(new THREE.SphereGeometry(0.052, 18, 14), this.mat.mani, m); o.scale.set(0.86, 1.05, 1.15); const p = agg(new THREE.SphereGeometry(0.02, 10, 8), this.mat.mani, m); p.scale.set(1, 1, 2); p.position.set(0, 0.035, -0.02); return m })
    const asta = new THREE.CylinderGeometry(0.0085, 0.006, 1.12, 10).translate(0, -0.5, 0), am = liscio(tipo === 'tu' ? 0xf08a12 : 0xe8eaee, { metalness: 0.4 })
    this.bastoni = [0, 1].map(() => { const b = new THREE.Group(); g.add(b); agg(asta, am, b); const m = agg(new THREE.CylinderGeometry(0.016, 0.014, 0.13, 12), nero, b); const r = agg(new THREE.CylinderGeometry(0.014, 0.045, 0.02, 14), nero, b); r.position.y = -1; m.position.y = 0.01; return b })
    // Scarponi e sci
    const grafica = this.graficaSci(C.sci), sciG = geometriaSci()
    this.piedi = [0, 1].map((i) => {
      const p = new THREE.Group(); g.add(p)
      const s = agg(sciG, [new THREE.MeshPhysicalMaterial({ map: grafica, roughness: 0.25, clearcoat: 1 }), new THREE.MeshStandardMaterial({ color: 0x1b1d20, metalness: 0.7, roughness: 0.35 })], p); s.position.y = 0.012
      const guscio = liscio(tipo === 'tu' ? 0x20262e : 0xeceef1)
      const f = agg(new RoundedBoxGeometry(0.106, 0.085, 0.3, 5, 0.035), guscio, p); f.position.set(0, 0.088, -0.02)
      const c = agg(new RoundedBoxGeometry(0.108, 0.13, 0.17, 5, 0.045), guscio, p); c.position.set(0, 0.15, 0.05)
      for (const [zz, y] of [[-0.09, 0.128], [-0.03, 0.134]]) { const o = agg(new RoundedBoxGeometry(0.112, 0.018, 0.028, 2, 0.006), nero, p); o.position.set(0, y, zz) }
      for (const [zz, l] of [[-0.2, 0.09], [0.16, 0.11]]) { const o = agg(new RoundedBoxGeometry(0.07, 0.06, l, 3, 0.014), nero, p); o.position.set(0, 0.05, zz) }
      return p
    })
    this.gambali = [new Guaina(6, 18, liscio(tipo === 'tu' ? 0x20262e : 0xeceef1)), new Guaina(6, 18, liscio(tipo === 'tu' ? 0x20262e : 0xeceef1))]; for (const q of this.gambali) g.add(q.m)
    this.posa = posaIdeale(0)
    this.punti = {}
    this.applica(this.posa)
    this.pronto = atletiPronti.then(() => this.vesti(tipo, C)).catch((e) => console.warn('[atleta]', e)) // senza modello resta il disegno semplice
  }

  /** Arrivato il modello: al posto delle sagome entra la persona vestita. Restano casco, mascherina, sci e bastoni. */
  vesti(tipo, C) {
    this.atleta = new Atleta(tipo, C); this.gruppo.add(this.atleta.gruppo)
    for (const q of [this.torso, this.carre, this.collo, this.bacino, ...this.gambe, ...this.maniche, ...this.polsini]) q.m.visible = false
    for (const m of this.mani) m.visible = false
    this.zaino.visible = false
    this.testa.children[0].visible = false; this.testa.scale.setScalar(1.08) // il viso è quello del modello
    this.applica(this.posa)
  }

  graficaSci([a, b, c]) {
    const k = document.createElement('canvas'); k.width = 64; k.height = 1024; const x = k.getContext('2d')
    x.fillStyle = a; x.fillRect(0, 0, 64, 1024); x.fillStyle = b; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 0); x.lineTo(64, 190); x.lineTo(0, 300); x.fill(); x.fillStyle = c; x.beginPath(); x.moveTo(0, 310); x.lineTo(64, 200); x.lineTo(64, 225); x.lineTo(0, 335); x.fill(); x.fillRect(0, 860, 64, 164)
    x.save(); x.translate(44, 800); x.rotate(-Math.PI / 2); x.font = 'bold 40px "Barlow Condensed", sans-serif'; x.fillStyle = c; x.fillText('SPIGOLO', 0, 0); x.restore()
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
  }

  /** p: { piega, spigolo, angolazione, bustoAvanti, giroSpalle, avanti, braccia, rotta } in gradi, + = destra */
  applica(p) {
    this.posa = p
    const lato = Math.sign(p.spigolo) || 1, e = p.spigolo, fi = e * 0.74 * R
    const b = 0.17 * limita(p.base ?? 1, 0.55, 1.5) + 0.02 * Math.min(1, Math.abs(e) / 40), piega = limita(p.piega, 4, 105)
    // Bacino: altezza e arretramento dalla piega, con la tibia che va avanti insieme al ginocchio
    const tib = (3 + piega * 0.33) * R, cos = piega * R - tib
    const h = TIBIA * Math.cos(tib) + COSCIA * Math.cos(cos), dietro = -TIBIA * Math.sin(tib) + COSCIA * Math.sin(cos) - limita((p.avanti ?? 0) / 100, -0.35, 0.2) * 0.87
    const cav = [0, 1].map((i) => { const l = i ? 1 : -1, interno = l === lato; return V(l * b, SUOLA, (interno ? -0.07 : 0.03) * Math.min(1, Math.abs(e) / 35)) })
    const anche = V(Math.sin(fi) * h, SUOLA + Math.cos(fi) * h, dietro)
    const inclBac = (e * 0.3) * R, assB = V(Math.cos(inclBac), -Math.sin(inclBac), 0)
    const ank = [anche.clone().addScaledVector(assB, -0.095), anche.clone().addScaledVector(assB, 0.095)]
    // La gamba esterna non può allungarsi oltre la sua misura: se serve, abbassa il bacino.
    for (let k = 0; k < 6; k++) for (let i = 0; i < 2; i++) { const d = ank[i].distanceTo(cav[i]) - (COSCIA + TIBIA) * 0.985; if (d > 0) { const v = cav[i].clone().sub(ank[i]).normalize().multiplyScalar(d); ank[0].add(v); ank[1].add(v); anche.add(v) } }
    const psi = limita(fi / R - (p.angolazione ?? 0) * 1.35, -30, 58) * R, fa = limita(p.bustoAvanti ?? 27, -5, 75) * R
    const giro = limita((p.giroSpalle ?? 0) + (p.rotta ?? 0) * 0.65, -70, 70) * R
    const su = V(Math.sin(psi), Math.cos(psi) * Math.cos(fa), -Math.cos(psi) * Math.sin(fa)).normalize()
    const petto = anche.clone().addScaledVector(su, 0.47)
    const assS = V(Math.cos(giro), 0, -Math.sin(giro)).addScaledVector(V(0, -1, 0), Math.sin(psi) * 0.9); assS.addScaledVector(su, -assS.dot(su)).normalize()
    const fronte = V().crossVectors(su, assS).normalize() // verso la valle (−z)
    if (fronte.z > 0) fronte.negate()
    // Gambe
    const ginocchia = []
    for (const i of [0, 1]) {
      const polo = V(Math.sin(e * R) * 0.35 + (i ? 0.05 : -0.05), 0.1, -1), gi = piegaIn(ank[i], cav[i], COSCIA, TIBIA, polo); ginocchia.push(gi)
      const alto = ank[i].clone().add(V(0, -0.02, 0))
      const c = curva(alto, gi, cav[i].clone().lerp(gi, 0.2), 26, 0.12)
      this.gambe[i].posa(c, c.map((_, k) => { const t = k / 25, f = 1 + 0.035 * Math.sin(t * 46) * Math.exp(-(((t - 0.6) / 0.16) ** 2)) * Math.min(1, piega / 40), r = tra([[0, 0.098, 0.112], [0.3, 0.098, 0.108], [0.58, 0.082, 0.088], [0.75, 0.083, 0.09], [0.93, 0.088, 0.098], [1, 0.084, 0.094]], t); return [r[0] * f, r[1] * f] }), V(1, 0, 0))
      const st = cav[i], cimaS = st.clone().lerp(gi, 0.42)
      this.gambali[i].posa(Array.from({ length: 6 }, (_, k) => st.clone().lerp(cimaS, k / 5 - 0.06)), [[0.056, 0.076], [0.058, 0.078], [0.06, 0.08], [0.063, 0.083], [0.064, 0.085], [0.062, 0.083]], V(1, 0, 0))
      const P = this.piedi[i]; P.position.set(st.x, 0, st.z); P.rotation.set(0, 0, -e * R * (i === (lato > 0 ? 1 : 0) ? 0.94 : 1)); P.position.y = Math.abs(Math.sin(e * R)) * 0.03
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
    this.bacino.posa(cB, [[0.05, 0.05], [0.1, 0.095], [0.14, 0.115], [0.15, 0.115], [0.14, 0.1], [0.12, 0.09], [0.1, 0.08]], assB)
    const base = petto.clone().addScaledVector(su, 0.05), t0 = petto.clone().addScaledVector(su, 0.22).addScaledVector(fronte, 0.035)
    this.collo.posa([0, 1, 2, 3].map((k) => base.clone().lerp(t0, k / 3.4)), [[0.085, 0.08], [0.074, 0.074], [0.071, 0.073], [0.074, 0.076]], assS)
    this.testa.position.copy(petto).addScaledVector(su, 0.245).addScaledVector(fronte, 0.05).add(V(0, 0.02, 0))
    this.testa.rotation.set(-0.08, limita(-(p.rotta ?? 0) * -0.7, -50, 50) * R, -psi * 0.35, 'YXZ')
    const M = new THREE.Matrix4().makeBasis(assS, su, V().crossVectors(assS, su)); this.zaino.quaternion.setFromRotationMatrix(M); this.zaino.position.copy(petto).addScaledVector(su, -0.13).addScaledVector(fronte, -0.178)
    // Braccia
    const B = p.braccia ?? BRACCIA, gomiti = [], manine = []
    for (const i of [0, 1]) {
      const l = i ? 'D' : 'S', dir = (d) => V(d[0], d[1], -d[2]).applyAxisAngle(V(0, 1, 0), (p.rotta ?? 0) * 0.65 * R).normalize()
      const sp = petto.clone().addScaledVector(assS, i ? 0.172 : -0.172).addScaledVector(su, -0.012), go = sp.clone().addScaledVector(dir(B['sopra' + l]), 0.285), ma = go.clone().addScaledVector(dir(B['sotto' + l]), 0.25)
      gomiti.push(go); manine.push(ma)
      const pre = sp.clone().addScaledVector(assS, i ? -0.05 : 0.05)
      const c = curva(pre, go, ma, 20, 0.1)
      this.maniche[i].posa(c, c.map((_, k) => { const t = k / 19, r = tra([[0, 0.075, 0.08], [0.12, 0.084, 0.088], [0.35, 0.069, 0.072], [0.58, 0.061, 0.063], [0.85, 0.053, 0.055], [1, 0.05, 0.052]], t), f = 1 + 0.045 * Math.sin(t * 52) * (0.4 + Math.exp(-(((t - 0.58) / 0.14) ** 2))); return [r[0] * f, r[1] * f] }), V(1, 0.01, 0))
      const v = ma.clone().sub(go).normalize(); this.polsini[i].posa([0, 1, 2, 3].map((k) => ma.clone().addScaledVector(v, -0.015 + k * 0.018)), [[0.05, 0.052], [0.053, 0.055], [0.051, 0.053], [0.044, 0.046]], V(1, 0.01, 0))
      this.mani[i].position.copy(ma).addScaledVector(v, 0.065); this.mani[i].lookAt(this.gruppo.localToWorld(this.mani[i].position.clone().addScaledVector(v, -1)))
      const asta = V((i ? 1 : -1) * 0.16 + Math.sin(fi) * 0.25, -0.72, 0.68).normalize(); this.bastoni[i].position.copy(this.mani[i].position); this.bastoni[i].quaternion.setFromUnitVectors(V(0, -1, 0), asta)
    }
    this.punti = { cav, ginocchia, ank, anche, petto, gomiti, manine, testa: this.testa.position }
    const A = this.atleta
    if (!A) return
    A.applica({ anche, petto, assB, assS, cav, ginocchia, gomiti, manine, testa: this.testa.rotation })
    this.testa.position.copy(A.cima).add(V(0, 0.103, 0).applyEuler(this.testa.rotation)).add(V(0, 0, -0.012).applyEuler(this.testa.rotation))
    for (const i of [0, 1]) this.bastoni[i].position.copy(A.palmi[i])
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
    const n = mondo.normale(x, z), f = V(Math.sin(rotta), 0, -Math.cos(rotta)); f.addScaledVector(n, -f.dot(n)).normalize()
    const d = V().crossVectors(f, n), M = new THREE.Matrix4().makeBasis(d, n, f.clone().negate())
    this.gruppo.quaternion.setFromRotationMatrix(M); this.gruppo.position.set(x, y ?? mondo.altezza(x, z), z); this.gruppo.updateMatrixWorld()
  }
}

function geometriaSci() {
  const n = 44, pos = [], uv = [], idx = [], avanti = 0.93, dietro = 0.74, sp = 0.013
  for (let i = 0; i <= n; i++) {
    const t = i / n, z = -avanti + t * (avanti + dietro), punta = Math.max(0, 1 - t / 0.1), coda = Math.max(0, (t - 0.965) / 0.035)
    let w = 0.034 + 0.026 * Math.pow(Math.abs(t - 0.55) / 0.45, 2); w *= Math.sqrt(Math.max(0.0004, 1 - punta ** 2.4)) * (1 - coda * 0.35)
    const y = 0.085 * Math.pow(Math.max(0, 1 - t / 0.13), 2) + 0.012 * coda
    for (const [x, yy] of [[-w, y + sp], [w, y + sp], [w, y], [-w, y]]) { pos.push(x, yy, z); uv.push(x < 0 ? 0 : 1, 1 - t) }
  }
  const sopra = [], altri = []
  for (let i = 0; i < n; i++) { const a = i * 4, b = a + 4; sopra.push(a, b, a + 1, a + 1, b, b + 1); for (const [p, q] of [[1, 2], [2, 3], [3, 0]]) altri.push(a + p, b + p, a + q, a + q, b + p, b + q) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([...sopra, ...altri]); g.addGroup(0, sopra.length, 0); g.addGroup(sopra.length, altri.length, 1)
  const o = g.toNonIndexed(); o.clearGroups(); o.addGroup(0, sopra.length, 0); o.addGroup(sopra.length, altri.length, 1); o.computeVertexNormals(); return o
}
