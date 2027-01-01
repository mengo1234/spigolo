// Gli sci lasciati in giro: stanno dove li hai messi, col loro segno. Da vicino una bandierina da slalom che sventola coi due sci disegnati,
// da lontano un filo di luce che si vede sopra gli alberi, sulla cartina lo stesso disegno con i metri. Qui stanno anche quelli degli altri, piantati ai rifugi.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { attrezzo, geometriaGente, materiaGente, piantato, portata, sceltaGente } from './attrezzi-gente.js'
import { geometriaBastone } from './attacchi.js'
import { Asta, Paio, Pezzo } from './sci-fisica.js'
import { neveSotto } from './neve.js'
import { perLivello } from './qualita.js'
import { vivo } from './vivo.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, caso = (a) => { const q = Math.sin(a * 127.1 + 7.3) * 43758.5453; return q - Math.floor(q) }
const MIE = { piantati: 220, onda: true }
perLivello(MIE, { leggera: { piantati: 90, onda: false }, media: { piantati: 150 } })
const LEGGERO = { v: 3, resta: 0.2 }, ARANCIO = '#f08a12', BLU = '#10233c'
/** I bastoni di un modello sono tutti uguali: una forma sola per tutte le paia piantate. */
const ASTE = new Map(), asta = (id) => ASTE.get(id) ?? ASTE.set(id, geometriaBastone(id, 1)).get(id)
export const eTavola = (id) => id?.startsWith('t-')

/** Il disegno: due sci incrociati (uno solo se si sono divisi, o la tavola) in un tondo arancio col bordo bianco. Lo stesso sulla bandierina e sulla cartina. */
export function segno(c, x, y, r, tavola = false, fondo = true, uno = false) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round'
  if (fondo) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = ARANCIO; c.fill(); c.lineWidth = r * 0.17; c.strokeStyle = '#fff'; c.stroke() }
  const asse = (a, w) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, r * 0.6); c.lineTo(0, -r * 0.42); if (w < 0.3) c.quadraticCurveTo(0, -r * 0.62, r * 0.13, -r * 0.68); c.lineWidth = r * w; c.stroke(); c.restore() }
  c.strokeStyle = fondo ? '#fff' : BLU; if (tavola) { asse(0.6, 0.42); c.strokeStyle = fondo ? ARANCIO : '#fff'; c.save(); c.rotate(0.6); for (const q of [-0.24, 0.3]) { c.beginPath(); c.moveTo(-r * 0.15, r * q); c.lineTo(r * 0.15, r * q); c.lineWidth = r * 0.12; c.stroke() } c.restore() } else if (uno) asse(0.5, 0.2); else { asse(0.52, 0.17); asse(-0.52, 0.17) }
  c.restore()
}

/** La bandierina e il filo di luce. */
class Bandierina {
  constructor(scena) {
    this.g = new THREE.Group(); const k = document.createElement('canvas'); k.width = 256; k.height = 176; this.tratto = k.getContext('2d'); this.tela = new THREE.CanvasTexture(k); this.tela.colorSpace = THREE.SRGBColorSpace; this.tela.anisotropy = 4
    const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.013, 2.3, 8).translate(0, 0.95, 0), new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.42 })), snodo = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.09, 10).translate(0, 0.05, 0), new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.7 })), pomo = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8).translate(0, 2.105, 0), new THREE.MeshStandardMaterial({ color: 0xf08a12, roughness: 0.35 }))
    this.telo = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32, 14, 5).translate(0.236, 1.92, 0), new THREE.MeshStandardMaterial({ map: this.tela, side: THREE.DoubleSide, roughness: 0.82, emissive: 0xffffff, emissiveMap: this.tela, emissiveIntensity: 0.1 })); this.P0 = this.telo.geometry.attributes.position.array.slice(); for (const m of [asta, this.telo, snodo, pomo]) m.castShadow = true
    // il filo di luce: due veli in croce, pieni in basso e sfumati in alto
    const L = document.createElement('canvas'); L.width = 32; L.height = 128; const l = L.getContext('2d'), I = l.createImageData(32, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 32; i++) { const u = Math.abs(i - 15.5) / 15.5, v = 1 - j / 127, o = (j * 32 + i) * 4; I.data[o] = 255; I.data[o + 1] = 170 + 60 * Math.exp(-u * u * 18); I.data[o + 2] = 90 + 130 * Math.exp(-u * u * 18); I.data[o + 3] = 255 * (0.75 * Math.exp(-u * u * 30) + 0.25 * Math.exp(-u * u * 5)) * (1 - u ** 4) * (1 - v) ** 1.5 * Math.min(1, v * 40) } l.putImageData(I, 0, 0)
    this.luce = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(L), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, fog: false })); this.luce.renderOrder = 6; this.luce.frustumCulled = false
    this.g.add(asta, snodo, pomo, this.telo); this.g.visible = this.luce.visible = false; scena.add(this.g, this.luce); this.t = 0
  }
  metti(x, y, z, tavola, uno) { const c = this.tratto; c.fillStyle = ARANCIO; c.fillRect(0, 0, 256, 176); c.fillStyle = '#fff'; c.fillRect(0, 0, 14, 176); c.fillRect(0, 158, 256, 7); c.fillRect(0, 11, 256, 7); segno(c, 134, 88, 98, tavola, false, uno); this.tela.needsUpdate = true; this.g.position.set(x, y, z); this.luce.position.set(x, y, z); this.g.visible = true }
  via() { this.g.visible = this.luce.visible = false }
  passo(dt, c, quieto) {
    if (!this.g.visible) return; this.t += dt; const p = this.g.position, l = Math.hypot(c.x - p.x, c.z - p.z), k = liscio(16, 55, l); this.luce.visible = k > 0.01 && !quieto
    if (this.luce.visible) { this.luce.scale.set(0.5 + l * 0.012, Math.min(120, 26 + l * 0.09), 1); this.luce.rotation.y = Math.atan2(c.x - p.x, c.z - p.z); this.luce.material.opacity = 0.62 * k * (0.9 + 0.1 * Math.sin(this.t * 1.7)) }
    this.g.rotation.y = 0.5 + 0.12 * Math.sin(this.t * 0.4); if (l < 45 && MIE.onda) { const P = this.telo.geometry.attributes.position, a = P.array, b = this.P0; for (let i = 0; i < a.length; i += 3) { const u = b[i] / 0.46, f = this.t * 7.5 - u * 6.5; a[i + 2] = 0.05 * u * Math.sin(f) + 0.02 * u * Math.sin(f * 1.7 + b[i + 1] * 9); a[i] = b[i] * (1 - 0.05 * u); a[i + 1] = b[i + 1] - 0.05 * u * u + 0.012 * u * Math.sin(f * 0.8) } P.needsUpdate = true; this.telo.geometry.computeVertexNormals() }
    if (l > 40) { this.g.scale.setScalar(1) }
  }
}

export class SciLasciati {
  constructor(scena, mondo) { this.scena = scena; this.M = mondo; this.miei = this.ultimo = null; this.altri = []; this.bande = []; this.t = 0; this.pezzi = []; vivo.su('botto', (b) => this.botto(b)) }
  /** Un paio posato: q = { g, x, z, rotta, tipo, id, lato, mio }. Da qui in poi ogni pezzo va per conto suo (sci-fisica.js). */
  lascia(q) {
    const nudi = [...q.g.children], T = q.tipo === 'tavola' ? 1 : 2, W = new THREE.Matrix4(); q.g.updateMatrixWorld(true); for (const o of nudi) { W.copy(o.matrixWorld); this.scena.add(o); W.decompose(o.position, o.quaternion, o.scale); o.updateMatrix(); o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true }) } q.g.removeFromParent(); q.g = null
    q.paio = new Paio(nudi.slice(0, T).map((o) => new Pezzo(o, q.tipo, o.position.x, o.position.z, q.rotta, this.M)), nudi.slice(T).map((o) => new Asta(o, this.M))); q.sdraiato = true; q.dritto = false
    if (q.mio) { if (this.miei) this.togli(this.miei); this.miei = q } else { if (q.segnato) this.ultimo = q; const v = this.altri.filter((a) => a.sdraiato && a !== this.ultimo); if (v.length > 3) this.togli(v[0]); this.altri.push(q) } return q
  }
  togli(q) { q.g?.removeFromParent(); for (const p of q.paio?.tutti ?? []) p.o.removeFromParent(); if (q === this.miei) this.miei = null; if (q === this.ultimo) this.ultimo = null; const i = this.altri.indexOf(q); if (i >= 0) this.altri.splice(i, 1); this.segna() }
  azzera() { if (this.miei) this.togli(this.miei); for (const q of this.altri.filter((a) => a.sdraiato)) this.togli(q); this.segna() }
  /** I posti da segnare: uno per paio, o uno per sci se si sono divisi. */
  posti() { const L = []; for (const q of [this.miei, this.ultimo]) if (q) { const P = q.paio, sparsi = P.divisi || P.pezzi.some((p) => p.mano); if (sparsi) { for (const p of P.pezzi) if (!p.mano) L.push({ q, p, x: p.x, z: p.z, r: p.rotta, uno: true }) } else { const c = P.centro(); L.push({ q, x: c.x, z: c.z, r: c.rotta, uno: false }) } } return L }
  /** Le bandierine: si ripiantano quando il pezzo si è fermato altrove. Dietro le code, dalla parte dove non si sale. */
  segna() {
    const L = this.posti(); for (let i = 0; i < Math.max(L.length, this.bande.length); i++) {
      const b = (this.bande[i] ??= new Bandierina(this.scena)), q = L[i]; if (!q) { b.via(); b.di = null; continue } const chi = q.p ?? q.q.paio, l = q.q.tipo === 'tavola' ? -(q.q.lato ?? 1) : -1, x = q.x + Math.cos(q.r) * 0.45 * l - Math.sin(q.r) * 0.6, z = q.z + Math.sin(q.r) * 0.45 * l + Math.cos(q.r) * 0.6
      if (b.di === chi && b.uno === q.uno && Math.hypot(b.x - x, b.z - z) < 0.9) continue; if (b.di === chi && !q.q.paio.fermi) continue; Object.assign(b, { di: chi, uno: q.uno, x, z }); b.metti(x, this.M.altezza(x, z) - 0.03, z, q.q.tipo === 'tavola', q.uno)
    }
  }
  /** Quelli degli altri: due o tre paia piantate accanto alle rastrelliere, vere, che si possono togliere. */
  semina(posti) {
    for (const [k, r] of (posti ?? []).entries()) for (let i = 0; i < 2 + (caso(k + 0.5) > 0.5 ? 1 : 0); i++) {
      const s = i % 2 ? 1 : -1, a = 1.75 + 0.42 * Math.floor(i / 2) + 0.2 * caso(k * 3 + i), c = Math.cos(r.giro), t = Math.sin(r.giro), x = r.x + c * a * s + t * 0.3, z = r.z - t * a * s + c * 0.3; if (this.M.urto(x, z)) continue
      const n = k * 17 + i * 5 + 3, G = sceltaGente(n), id = caso(n) < 0.34 ? G.tavola : G.sci, m = piantato(id, 0, -0.2, 0, { fianco: (caso(n + 1) - 0.5) * 0.14, indietro: (caso(n + 2) - 0.5) * 0.1, giro: Math.PI / 2 + (caso(n + 3) - 0.5) * 1.2 })
      this.altri.push({ x, z, rotta: Math.PI - r.giro, tipo: eTavola(id) ? 'tavola' : 'sci', id, m, dritto: true, padrone: n })
    }
  }
  /** Si vestono solo quando sei nei paraggi. */
  corpo(q) {
    const g = q.g = new THREE.Group(), o = new THREE.Mesh(portata(q.id, { livello: 'vicino', bastoni: false }), materiaGente()); o.applyMatrix4(q.m); o.userData.condivisa = true; g.add(o)
    if (q.tipo === 'sci') for (const s of [-1, 1]) { const b = new THREE.Mesh(asta(q.id), materiaGente()); b.position.set(0.2 + 0.07 * s, 1.0, 0.1 - 0.03 * s); b.rotation.set(0.04 * s, 0, -0.06 + 0.03 * s); b.userData.condivisa = true; g.add(b) }
    g.position.set(q.x, this.M.altezza(q.x, q.z), q.z); g.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true }); this.scena.add(g); return g
  }
  /** Gli sci piantati che urti correndo vanno giù, e da terra diventano due pezzi. */
  abbatti(q, vx, vz) { if (q.cade || !q.g) return; q.cade = { a: 0, va: 0.9 + 0.35 * Math.hypot(vx, vz), v: Math.atan2(vx, -vz), vx, vz } }
  cade(q, dt) {
    const c = q.cade, s = Math.sin(c.v), k = -Math.cos(c.v); c.va += 6.5 * Math.sin(c.a + 0.12) * dt; c.a += c.va * dt; q.g.quaternion.setFromAxisAngle(V(k, 0, -s), Math.min(1.5, c.a)); if (c.a < 1.45) return
    const i = this.altri.indexOf(q); q.g.removeFromParent(); if (i >= 0) this.altri.splice(i, 1); const n = this.lascia({ tipo: q.tipo, id: q.id, lato: 1, furto: true, x: q.x + s * 0.85, z: q.z + k * 0.85, rotta: c.v, g: disteso(q.id, q.x + s * 0.85, q.z + k * 0.85, c.v, this.M) }); n.padrone = q.padrone
    for (const [j, p] of n.paio.pezzi.entries()) p.colpo(c.vx * 0.4 + (j ? 1 : -1) * k * -0.7, c.vz * 0.4 + (j ? 1 : -1) * s * 0.7, p.x + s * 0.3 * (j ? 1 : -1), p.z, 0.8); this.tonfo?.(n.x, n.z, 1)
  }
  botto({ x, z, r = 3, forza = 1 }) { for (const p of this.vivi()) { const a = p.x - x, b = p.z - z, l = Math.hypot(a, b), k = 1 - l / (r * 1.5); if (k > 0 && !p.mano) p.colpo(a / (l || 1) * 9 * k * forza, b / (l || 1) * 9 * k * forza, x + (Math.random() - 0.5), z + (Math.random() - 0.5), 5 * k * forza) } for (const q of [...this.altri]) if (q.dritto) { const a = q.x - x, b = q.z - z, l = Math.hypot(a, b); if (l < r * 1.3) this.abbatti(q, a / (l || 1) * 4 * forza, b / (l || 1) * 4 * forza) } }
  /** Quello che chi scia deve girare (cervello.js): gli attrezzi a terra, visti come uno fermo. */
  ingombri() { const L = (this.terra ??= []); L.length = 0; for (const q of this.miei ? [this.miei, ...this.altri] : this.altri) for (const p of q.paio?.pezzi ?? []) if (!p.mano) { const o = (p.ingombro ??= { vivo: true, stato: 'fermo', giu: 0, vc: 0, yaw: 0, i: -1 }); o.x = p.x; o.z = p.z; L.push(o) } return L }
  vivi() { const L = this.pezzi; L.length = 0; for (const q of this.miei ? [this.miei, ...this.altri] : this.altri) if (q.paio) L.push(...q.paio.tutti); return L }
  /** Il paio (e il pezzo) più vicino che si può prendere: { q, p }. */
  vicino(x, z, r = 2.2) { let m = null, l = r; for (const q of this.miei ? [this.miei, ...this.altri] : this.altri) for (const p of q.paio ? q.paio.pezzi : [q]) { if (p.mano || q.cade) continue; const k = Math.hypot(p.x - x, p.z - z) - (q.mio ? 0.8 : 0); if (k < l) { l = k; m = { q, p } } } return m }

  /** gente: chi scia intorno, che può passarci sopra. */
  passo(dt, c, quieto, gente, d) {
    for (const q of this.altri) if (q.cade) { this.cade(q, dt); break }
    const L = this.vivi(); let mosso = false; for (const p of L) {
      if (p.mano) continue; if (gente && Math.hypot(p.x - c.x, p.z - c.z) < 70) { for (const n of gente) if (n.vivo && !n.fermo && Math.abs(n.x - p.x) < 1.3 && Math.abs(n.z - p.z) < 1.3 && p.sopra(n.x, n.z, 0.35) /* la sagoma vera, più mezzo passo di chi scia */ && !(p.t < (p.libero ?? 0))) { const v = Math.min(8, n.v ?? 3); if (v > 1) { p.libero = p.t + 1.2; p.colpo(Math.sin(n.yaw) * v * 0.45, Math.cos(n.yaw) * v * 0.45, n.x, n.z, 0.8 + 0.1 * v); this.tonfo?.(p.x, p.z, 0.6) } } }
      if (d && !d.piedi && d.v > 1 && !d.aria && !(p.t < (p.libero ?? 0)) && Math.hypot(d.x - p.x, d.z - p.z) < 0.7) { p.libero = p.t + 1; const a = d.corsa ?? d.rotta; p.colpo(Math.sin(a) * d.v * 0.5, -Math.cos(a) * d.v * 0.5, d.x, d.z, 0.8 + 0.1 * d.v); d.v *= 0.93; d.scossa = Math.min(1, (d.scossa ?? 0) + 0.2); this.tonfo?.(p.x, p.z, 0.8) }
      if (p.sveglio) { mosso = true; const N = (p.n ??= { v: 0, giro: 0, affondo: 0 }); N.x = p.x; N.z = p.z; neveSotto(N, this.M, this.M.piste.vicina(p.x, p.z, (p.via ??= {})), dt, LEGGERO); p.passo(dt, N); if (p.tocco) { this.tonfo?.(p.x, p.z, p.tocco); p.tocco = 0 } else if (p.alto <= 0 && Math.hypot(p.vx, p.vz) > 1.2) this.striscia?.(p) } else p.passo(dt)
    }
    if (mosso || this.mosso) this.segna(); this.mosso = mosso; for (const b of this.bande) b.passo(dt, c, quieto)
    if ((this.t -= dt) > 0) return; this.t = 0.4; this.segna(); let vesti = null, qui = 1e9; for (const q of this.altri) if (q.dritto) { const l = Math.hypot(q.x - c.x, q.z - c.z), si = l < MIE.piantati; if (si && !q.g && l < qui) { qui = l; vesti = q } if (q.g) q.g.visible = si }
    if (vesti) { this.corpo(vesti); this.t = 0.05 } // uno per volta, il più vicino per primo: un modello nuovo costa fino a mezzo decimo di secondo, e arrivando a una festa si facevano tutti insieme
  }

  // ───────── La cartina
  piccola(tela, mappa, x, z) {
    for (const q of this.posti()) {
      const m = Math.hypot(q.x - x, q.z - z); if (m < 12) continue; const c = tela.getContext('2d'), L = tela.width, k = L / 160, [a, b] = mappa.P([x, z]), [u, v] = mappa.P([q.x, q.z]); let dx = (u - a) * k, dy = (v - b) * k; const l = Math.hypot(dx, dy), R = L / 2 - 30, fuori = l > R; if (fuori) { dx *= R / l; dy *= R / l }
      const X = L / 2 + dx, Y = L / 2 + dy; if (fuori) { c.save(); c.translate(X, Y); c.rotate(Math.atan2(dy, dx)); c.beginPath(); c.moveTo(27, 0); c.lineTo(16, -9); c.lineTo(16, 9); c.fillStyle = '#fff'; c.fill(); c.restore() } segno(c, X, Y, 17, q.q.tipo === 'tavola', true, q.uno); metri(c, X, Y + (dy > 0 ? -30 : 30), m, 21)
    }
  }
  grande(tela, mappa, x, z) { const f = mappa.schermo; if (f) for (const q of this.posti()) { const c = tela.getContext('2d'), k = Math.min(devicePixelRatio, 2), [a, b] = f([q.x, q.z]); segno(c, a, b, 15 * k, q.q.tipo === 'tavola', true, q.uno); metri(c, a + 42 * k, b, Math.hypot(q.x - x, q.z - z), 17 * k) } }
}
function metri(c, x, y, m, alto) { const t = m > 995 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${Math.max(5, Math.round(m / 5) * 5)} m`; c.save(); c.font = `800 ${alto}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = alto / 4; c.strokeStyle = '#fff'; c.fillStyle = BLU; c.strokeText(t, x, y); c.fillText(t, x, y); c.restore() }

/** Il paio posato sulla neve in (x, z), voltato di `rotta`, coi bastoncini piantati accanto: il gruppo da dare a `lascia`. */
export function disteso(id, x, z, rotta, M) {
  const g = new THREE.Group(), n = M.normale(x, z), f = V(Math.sin(rotta), 0, -Math.cos(rotta)); f.addScaledVector(n, -f.dot(n)).normalize(); const T = new THREE.Matrix4().makeBasis(V().crossVectors(f, n), n, f.clone().negate()).setPosition(x, M.altezza(x, z), z), metti = (o, m) => { o.applyMatrix4(m); o.applyMatrix4(T); o.userData.condivisa = true; g.add(o) }, G = new THREE.Matrix4().makeRotationY(Math.PI)
  if (eTavola(id)) metti(new THREE.Mesh(attrezzo(id, { livello: 'vicino' }).geometry, materiaGente()), new THREE.Matrix4().makeRotationZ(Math.PI).setPosition(0, 0.12, 0).multiply(G))
  else { for (const s of [-1, 1]) metti(new THREE.Mesh(geometriaGente(id, 'vicino'), materiaGente()), new THREE.Matrix4().makeTranslation(0.105 * s, 0, 0).multiply(G)); for (const [p, m] of [[[0.2, -0.13, -0.48], [0.16, 0.97, -0.42]], [[0.2, -0.13, -0.6], [0.36, 0.95, -0.5]]]) { const P = V(...p).applyMatrix4(T), su = V(...m).applyMatrix4(T).sub(P).normalize(), o = new THREE.Mesh(geometriaBastone(id, 0), materiaGente()); o.position.copy(P).addScaledVector(su, 1.11); o.quaternion.setFromUnitVectors(V(0, 1, 0), su); o.userData.condivisa = true; g.add(o) } }
  return g
}
