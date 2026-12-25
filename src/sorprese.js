// Quello che si trova uscendo dalla pista: trampolini di neve, stelle alpine nascoste, lo yeti, i pupazzi.
import * as THREE from 'three'

const LUNGO = 5.5, LARGO = 4, ALTO = 1.2
/** Numeri sempre uguali: le sorprese stanno sempre negli stessi posti. */
const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }

export class Sorprese {
  constructor({ scena, altezza, piste, vicina, coperto, rifugi, libero = () => true, centro = [0, 0], salvate = [] }) {
    Object.assign(this, { scena, altezza, vicina, coperto })
    this.prese = new Set(salvate); this.t = 0
    const liberi = this.bordi(piste, rifugi)
    this.neve = new THREE.MeshStandardMaterial({ color: 0xf2f6fc, roughness: 0.82 })
    // i trampolini guardano a valle (non lungo la pista, o il pendio ti porta di lato) e stanno abbastanza fuori da non farti riprendere dalla pista
    this.rampe = liberi.map((q) => this.aValle(q)).filter(Boolean).filter((_, i) => i % 2 === 0).slice(0, 26).map((q) => this.rampa(q))
    this.parco = this.creaParco(piste, centro, libero)
    if (this.parco.length) { this.rampe.unshift(...this.parco.map((q) => this.rampa(q))); this.insegna(this.parco[0]) }
    const altri = liberi.filter((q) => !this.rampe.some((r) => Math.hypot(r.x - q.x, r.z - q.z) < 25)).sort((a, b) => caso(a.k, 5) - caso(b.k, 5))
    this.stelle = altri.slice(0, 12).map((q, i) => this.stella(q, i))
    this.pupazzi = altri.slice(12, 22).map((q) => this.pupazzo(q))
    this.yeti = altri[22] ? this.creaYeti(altri[22]) : null
  }

  /** Lo snowpark: cinque trampolini in fila a lato di una pista, sul tratto adatto più vicino a dove si parte. */
  creaParco(piste, [cx, cz], libero) {
    let meglio = null
    for (const p of piste) {
      const P = [] // la pista ricampionata ogni 10 metri, da monte a valle
      for (let i = 0, t = 0; i + 1 < p.p.length; i++) { const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); for (; t < L; t += 10) P.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t -= L }
      if (P.length < 36) continue
      if (this.altezza(...P.at(-1)) > this.altezza(...P[0])) P.reverse()
      const verso = (a, b) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m, m] }
      for (let i = 0; i + 35 < P.length; i += 3) {
        const [tx, tz, L] = verso(P[i], P[i + 35]), dist = Math.hypot(P[i][0] - cx, P[i][1] - cz)
        if (L < 300 || (meglio && dist >= meglio.dist)) continue
        // il tratto dev'essere abbastanza dritto e né piatto né un muro
        let va = true
        for (let k = 0; k < 35 && va; k += 7) { const [ux, uz, m] = verso(P[i + k], P[i + k + 7]), pend = (this.altezza(...P[i + k]) - this.altezza(...P[i + k + 7])) / m; va = pend > 0.1 && pend < 0.45 && ux * tx + uz * tz > 0.85 }
        if (!va) continue
        const scarto = Math.max(3, p.w / 4)
        const rampe = [5, 12, 19, 26, 33].map((k) => { const [ux, uz] = verso(P[i + k - 1], P[i + k + 1]); return { x: P[i + k][0] - uz * scarto, z: P[i + k][1] + ux * scarto, tx: ux, tz: uz } })
        if (rampe.every((r) => libero(r.x, r.z))) meglio = { dist, rampe }
      }
    }
    return meglio?.rampe ?? []
  }

  insegna(r) {
    const x = r.x - r.tx * 16, z = r.z - r.tz * 16, tela = document.createElement('canvas'); tela.width = 512; tela.height = 112
    const c = tela.getContext('2d'); c.fillStyle = '#5b2bc4'; c.fillRect(0, 0, 512, 112); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(8, 8, 496, 96); c.fillStyle = '#fff'; c.font = '700 70px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SNOWPARK', 256, 60)
    const mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace
    const base = this.altezza(x, z), giro = Math.atan2(-r.tx, -r.tz)
    const telo = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.3), new THREE.MeshStandardMaterial({ map: mappa, roughness: 0.8, side: THREE.DoubleSide })); telo.position.set(x, base + 3.9, z); telo.rotation.y = giro; telo.castShadow = true; this.scena.add(telo)
    const palo = new THREE.CylinderGeometry(0.09, 0.09, 5.4, 10), scuro = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.5, metalness: 0.4 })
    for (const l of [-3.1, 3.1]) { const px = x - r.tz * l, pz = z + r.tx * l, m = new THREE.Mesh(palo, scuro); m.position.set(px, this.altezza(px, pz) + 2.3, pz); m.castShadow = true; this.scena.add(m) }
  }

  /** Punti fuori pista ma vicino al bordo, con la direzione di discesa. */
  bordi(piste, rifugi) {
    const out = []; let k = 0
    for (const p of piste) {
      let resto = 60
      for (let i = 0; i + 1 < p.p.length; i++) {
        const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); let t = resto
        for (; t < L; t += 150) {
          k++
          const lato = caso(k, 1) < 0.5 ? -1 : 1, fuori = p.w / 2 + 7 + caso(k, 2) * 9
          const x = ax + (bx - ax) * t / L + (bz - az) / L * lato * fuori, z = az + (bz - az) * t / L - (bx - ax) / L * lato * fuori
          const m = this.vicina(x, z).margine
          if (m > -4.5 || this.coperto(x, z) > 0.25 || rifugi.some((r) => Math.hypot(r.p[0] - x, r.p[1] - z) < 30) || out.some((q) => Math.hypot(q.x - x, q.z - z) < 40)) continue
          let tx = (bx - ax) / L, tz = (bz - az) / L
          if (this.altezza(x + tx * 6, z + tz * 6) > this.altezza(x - tx * 6, z - tz * 6)) { tx = -tx; tz = -tz }
          out.push({ x, z, tx, tz, k })
        }
        resto = t - L
      }
    }
    return out
  }

  aValle(q) {
    const gx = (this.altezza(q.x + 5, q.z) - this.altezza(q.x - 5, q.z)) / 10, gz = (this.altezza(q.x, q.z + 5) - this.altezza(q.x, q.z - 5)) / 10, G = Math.hypot(gx, gz)
    if (G < 0.12 || G > 0.5 || this.vicina(q.x, q.z).margine > -8.5) return null
    return { ...q, tx: -gx / G, tz: -gz / G }
  }

  /** Quanto il trampolino alza la neve in (x, z): la fisica lo somma al terreno, e dal ciglio si vola. */
  quota(x, z) {
    for (const r of this.rampe) {
      const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > 7 || Math.abs(dz) > 7) continue
      const u = dx * r.tx + dz * r.tz + LUNGO / 2, v = dx * r.tz - dz * r.tx
      if (u < 0 || u > LUNGO || Math.abs(v) > LARGO / 2) continue
      return ALTO * (u / LUNGO) ** 1.6 * Math.min(1, (LARGO / 2 - Math.abs(v)) / 0.6)
    }
    return 0
  }

  /** Metri al ciglio del trampolino che stai puntando, altrimenti null. */
  davanti(x, z, rotta) {
    const fx = Math.sin(rotta), fz = -Math.cos(rotta); let meglio = null
    for (const r of this.rampe) {
      const dx = r.x + r.tx * LUNGO / 2 - x, dz = r.z + r.tz * LUNGO / 2 - z, avanti = dx * fx + dz * fz
      if (avanti > -6 && avanti < 45 && Math.abs(dx * fz - dz * fx) < 5 && fx * r.tx + fz * r.tz > 0.5 && (meglio === null || avanti < meglio)) meglio = avanti
    }
    return meglio
  }

  rampa(q) {
    const NU = 14, NV = 10, P = [], I = []
    const punto = (u, v, alza) => { const a = u - LUNGO / 2, x = q.x + q.tx * a + q.tz * v, z = q.z + q.tz * a - q.tx * v; P.push(x, this.altezza(x, z) + alza, z) }
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU + 1; i++) {
      const v = (j / NV - 0.5) * LARGO, u = Math.min(i, NU) / NU * LUNGO, bordo = Math.min(1, (LARGO / 2 - Math.abs(v)) / 0.6)
      punto(u, v, i > NU ? -0.1 : ALTO * (u / LUNGO) ** 1.6 * bordo + 0.04)
    }
    const W = NU + 2
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU + 1; i++) { const a = j * W + i; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals()
    const m = new THREE.Mesh(g, this.neve); m.material.side = THREE.DoubleSide; m.receiveShadow = m.castShadow = true; this.scena.add(m)
    const paletto = new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6), arancio = new THREE.MeshStandardMaterial({ color: 0xf2601d })
    for (const v of [-LARGO / 2, LARGO / 2]) { const x = q.x + q.tx * LUNGO / 2 + q.tz * v, z = q.z + q.tz * LUNGO / 2 - q.tx * v, p = new THREE.Mesh(paletto, arancio); p.position.set(x, this.altezza(x, z) + 0.55, z); this.scena.add(p) }
    return q
  }

  stella(q, i) {
    const g = new THREE.Group(), oro = new THREE.MeshStandardMaterial({ color: 0xffd34a, emissive: 0x8a5a00, roughness: 0.3, metalness: 0.7 })
    const petalo = new THREE.SphereGeometry(0.2, 16, 10).scale(0.55, 0.2, 1.5).translate(0, 0, 0.3)
    for (let k = 0; k < 8; k++) { const p = new THREE.Mesh(petalo, oro); p.rotation.y = k * Math.PI / 4; p.scale.setScalar(k % 2 ? 0.78 : 1); g.add(p) }
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xc99a10 })))
    const fascio = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.45, 16, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.38, depthWrite: false })); fascio.position.y = 8
    const tutto = new THREE.Group(); tutto.add(g, fascio); const y = this.altezza(q.x, q.z); g.position.y = 1; g.rotation.x = 0.5; tutto.position.set(q.x, y, q.z); tutto.visible = !this.prese.has(i); this.scena.add(tutto)
    return { ...q, i, o: tutto, fiore: g }
  }

  pupazzo(q) {
    const g = new THREE.Group(), bianco = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.9 }), nero = new THREE.MeshStandardMaterial({ color: 0x14181d }), pezzi = []
    const palla = (r, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), bianco); m.position.y = y; m.castShadow = true; g.add(m); pezzi.push(m); return m }
    palla(0.5, 0.42); palla(0.34, 1.08); const testa = palla(0.24, 1.55)
    for (const l of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), nero); o.position.set(l * 0.08, 0.05, 0.22); testa.add(o); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x5a3a22 })); b.position.set(l * 0.55, 1.2, 0); b.rotation.z = l * 1.05; b.castShadow = true; g.add(b); pezzi.push(b) }
    const naso = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xf2701d })); naso.rotation.x = Math.PI / 2; naso.position.set(0, 0, 0.33); testa.add(naso)
    const sciarpa = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 10, 28), new THREE.MeshStandardMaterial({ color: 0xc0182a, roughness: 0.9 })); sciarpa.rotation.x = Math.PI / 2; sciarpa.position.y = 1.36; g.add(sciarpa); pezzi.push(sciarpa)
    g.position.set(q.x, this.altezza(q.x, q.z), q.z); g.rotation.y = Math.atan2(-q.tx, -q.tz); this.scena.add(g)
    return { ...q, o: g, pezzi: pezzi.map((m) => ({ m, p: m.position.clone(), r: m.rotation.clone() })), rotto: 0 }
  }

  creaYeti(q) {
    const g = new THREE.Group(), pelo = new THREE.MeshStandardMaterial({ color: 0xe7ebf1, roughness: 1 }), muso = new THREE.MeshStandardMaterial({ color: 0x8fa3b8, roughness: 0.8 }), nero = new THREE.MeshStandardMaterial({ color: 0x10131a })
    /** Una forma arruffata: sfera con la superficie mossa. */
    const ciuffo = (r, sx, sy, sz, x, y, z, dove = g) => {
      const G = new THREE.SphereGeometry(r, 48, 36), p = G.attributes.position
      for (let i = 0; i < p.count; i++) { const k = 1 + 0.09 * (caso(Math.round(p.getX(i) * 90), Math.round(p.getY(i) * 90) + Math.round(p.getZ(i) * 90) * 7) - 0.4); p.setXYZ(i, p.getX(i) * k * sx, p.getY(i) * k * sy, p.getZ(i) * k * sz) }
      G.computeVertexNormals(); const m = new THREE.Mesh(G, pelo); m.position.set(x, y, z); m.castShadow = true; dove.add(m); return m
    }
    ciuffo(0.62, 1, 1.2, 0.85, 0, 1.45, 0); ciuffo(0.36, 1, 1, 1, 0, 2.38, 0.06)
    for (const l of [-1, 1]) ciuffo(0.25, 1, 2.1, 1, l * 0.3, 0.5, 0)
    const braccia = [-1, 1].map((l) => { const b = new THREE.Group(); b.position.set(l * 0.6, 1.9, 0); ciuffo(0.19, 1, 2.6, 1, l * 0.08, -0.42, 0, b); g.add(b); return b })
    const faccia = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 24), muso); faccia.scale.set(1, 0.9, 0.55); faccia.position.set(0, 2.35, 0.34); g.add(faccia)
    for (const l of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), nero); o.position.set(l * 0.085, 2.42, 0.47); g.add(o) }
    const bocca = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 20, Math.PI), nero); bocca.position.set(0, 2.29, 0.465); bocca.rotation.z = Math.PI; g.add(bocca)
    g.position.set(q.x, this.altezza(q.x, q.z), q.z); this.scena.add(g)
    return { ...q, o: g, braccia, visto: 0, x0: q.x, z0: q.z }
  }

  /** d: la discesa libera. Restituisce gli eventi di questo istante. */
  passo(dt, d) {
    this.t += dt; const out = []
    for (const s of this.stelle) {
      if (this.prese.has(s.i)) continue
      s.fiore.rotation.y = this.t * 2; s.fiore.position.y = 1 + 0.12 * Math.sin(this.t * 3 + s.i)
      if (Math.hypot(d.x - s.x, d.z - s.z) < 2.6) { this.prese.add(s.i); s.o.visible = false; out.push({ tipo: 'stella', n: this.prese.size, tot: this.stelle.length }) }
    }
    for (const p of this.pupazzi) {
      if (!p.rotto) {
        if (Math.hypot(d.x - p.x, d.z - p.z) < 1.2 && d.v > 3) { p.rotto = 0.001; p.spinta = [Math.sin(d.rotta) * d.v, -Math.cos(d.rotta) * d.v]; out.push({ tipo: 'pupazzo' }) }
        continue
      }
      p.rotto += dt
      if (p.rotto < 1.6) p.pezzi.forEach((q, i) => { const T = p.rotto, ix = p.spinta[0] * 0.35 + (caso(i, p.k) - 0.5) * 3, iz = p.spinta[1] * 0.35 + (caso(p.k, i) - 0.5) * 3
        // i pezzi volano nel verso in cui andavi (nelle coordinate del pupazzo, che è girato)
        const a = p.o.rotation.y, lx = ix * Math.cos(a) - iz * Math.sin(a), lz = ix * Math.sin(a) + iz * Math.cos(a)
        q.m.position.set(q.p.x + lx * T, Math.max(0.1, q.p.y + (2 + caso(i, 9) * 2) * T - 4.9 * T * T), q.p.z + lz * T); q.m.rotation.x = q.r.x + T * (i + 1) * 2 })
      if (p.rotto > 45 && Math.hypot(d.x - p.x, d.z - p.z) > 80) { p.rotto = 0; for (const q of p.pezzi) { q.m.position.copy(q.p); q.m.rotation.copy(q.r) } }
    }
    const y = this.yeti
    if (y) {
      const l = Math.hypot(d.x - y.o.position.x, d.z - y.o.position.z)
      if (!y.visto && l < 34) { y.visto = 0.001; out.push({ tipo: 'yeti' }) }
      if (y.visto) {
        y.visto += dt
        if (y.visto < 2.8) { y.o.rotation.y = Math.atan2(d.x - y.o.position.x, d.z - y.o.position.z); y.braccia[1].rotation.z = 2.5 + 0.5 * Math.sin(this.t * 11) } // saluta
        else if (y.visto < 10) { // e scappa
          const dx = y.o.position.x - d.x, dz = y.o.position.z - d.z, L = Math.hypot(dx, dz) || 1, x = y.o.position.x + dx / L * 7 * dt, z = y.o.position.z + dz / L * 7 * dt
          y.o.position.set(x, this.altezza(x, z) + Math.abs(Math.sin(this.t * 9)) * 0.25, z); y.o.rotation.y = Math.atan2(dx, dz)
          y.braccia.forEach((b, i) => { b.rotation.z = 0; b.rotation.x = Math.sin(this.t * 9 + i * Math.PI) * 1.2 })
        } else y.o.visible = false
        if (y.visto > 60 && Math.hypot(d.x - y.x0, d.z - y.z0) > 150) { y.visto = 0; y.o.visible = true; y.o.position.set(y.x0, this.altezza(y.x0, y.z0), y.z0); for (const b of y.braccia) b.rotation.set(0, 0, 0) }
      }
    }
    return out
  }
}
