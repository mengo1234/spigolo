// Perché niente si perda da lontano: un cartellino sopra partenze, porte, arrivo, stelle e snowpark, con i metri che mancano;
// e le monete d'oro, in fila sulle piste delle gare e in volo sopra i salti dello snowpark.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { tinto } from './oggetti.js'

export const DISEGNI = {
  gara: (c) => { c.fillRect(46, 30, 7, 70); c.beginPath(); c.moveTo(53, 32); c.lineTo(96, 46); c.lineTo(53, 62); c.fill() },
  arrivo: (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) c.fillRect(36 + i * 14, 36 + j * 14, 14, 14) },
  porta: (c) => { c.beginPath(); c.moveTo(34, 46); c.lineTo(94, 46); c.lineTo(64, 90); c.fill() },
  stella: (c) => { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 14 : 36; c.lineTo(64 + Math.sin(a) * r, 64 - Math.cos(a) * r) } c.fill() },
  parco: (c) => { c.beginPath(); c.moveTo(28, 90); c.quadraticCurveTo(70, 86, 92, 46); c.lineTo(92, 90); c.fill(); c.beginPath(); c.arc(58, 40, 11, 0, 7); c.fill() },
}
export const COLORI = { gara: '#d3231f', arrivo: '#0b2a52', porta: '#f2601d', stella: '#e0a100', parco: '#5b2bc4' }

/** Un bollino che resta grande uguale da qualsiasi distanza. */
export function bollino(tipo) {
  const tela = document.createElement('canvas'); tela.width = 128; tela.height = 172
  const t = new THREE.CanvasTexture(tela); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: false }))
  s.scale.set(0.074, 0.099, 1); s.center.set(0.5, 0); s.renderOrder = 8
  let scritto = null
  s.userData.metri = (m) => {
    const testo = m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${Math.max(10, Math.round(m / 10) * 10)} m`
    if (testo === scritto) return
    scritto = testo
    const c = tela.getContext('2d'); c.clearRect(0, 0, 128, 172)
    c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.beginPath(); c.moveTo(42, 112); c.lineTo(64, 142); c.lineTo(86, 112); c.fill()
    c.fillStyle = COLORI[tipo]; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill()
    c.fillStyle = '#fff'; DISEGNI[tipo](c)
    c.font = '700 30px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.strokeStyle = 'rgba(8,30,66,.9)'; c.strokeText(testo, 64, 157); c.fillText(testo, 64, 157)
  }
  return s
}

export class Segnali {
  constructor({ scena, altezza, gare, sorprese, altre = [] }) {
    Object.assign(this, { scena, altezza, gare, sorprese, altre }); this.t = 0
    const metti = (tipo) => { const b = bollino(tipo); b.visible = false; scena.add(b); return b }
    this.partenze = gare.lista.map(() => metti('gara'))
    this.stelle = sorprese.stelle.map(() => metti('stella'))
    this.parco = sorprese.parco.length ? metti('parco') : null
    this.porta = metti('porta'); this.arrivo = metti('arrivo')
    this.creaMonete()
  }

  /** In seggiovia niente cartellini davanti al panorama: tornano da soli appena si scia. */
  nascondi() { for (const b of [...this.partenze, ...this.stelle, this.parco, this.porta, this.arrivo]) if (b) b.visible = false }

  creaMonete() {
    const M = []
    for (const g of this.gare.lista) for (let s = 56, k = 0; s < g.lunga - 30; s += 7, k++) {
      if (k % 14 > 5) continue // file di sei, poi una pausa
      const P = this.gare.posto(g, s), l = Math.sin(s / 17) * Math.min(3.5, g.w * 0.12), x = P.x + P.tz * l, z = P.z - P.tx * l
      M.push({ x, z, y: this.altezza(x, z) + 0.9, volo: false })
    }
    for (const r of this.sorprese.parco) for (const [d, alto] of [[4, 2], [7.5, 2.6], [11, 2]]) { const x = r.x + r.tx * (2.75 + d), z = r.z + r.tz * (2.75 + d); M.push({ x, z, y: this.altezza(x, z) + alto, volo: true }) }
    M.push(...this.altre) // quelle dei percorsi segreti
    this.monete = M
    // disco sottile, bordo in rilievo e stella in mezzo: si capisce che è una moneta anche di taglio
    const stella = new THREE.Shape()
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.08 : 0.19; stella[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r) }
    const geo = mergeGeometries([tinto(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24).rotateX(Math.PI / 2), '#ffc21a'), tinto(new THREE.TorusGeometry(0.31, 0.055, 8, 28), '#f08a00'), tinto(new THREE.ExtrudeGeometry(stella, { depth: 0.13, bevelEnabled: false }).translate(0, 0, -0.065), '#fff1a8')])
    const inAria = (o) => { o.userData.inAria = true; return o } // le monete girano sospese apposta (prove/appoggi.mjs)
    this.disco = inAria(new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x6e3c00, roughness: 0.3, metalness: 0.45 }), M.length))
    this.disco.frustumCulled = false; this.scena.add(this.disco)
    // l'alone ambrato sulla neve sotto ogni moneta: sul bianco è quello che si vede da lontano
    const tela = document.createElement('canvas'); tela.width = tela.height = 64; const c = tela.getContext('2d'), sfuma = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    sfuma.addColorStop(0, 'rgba(255,150,0,.6)'); sfuma.addColorStop(0.55, 'rgba(255,160,0,.34)'); sfuma.addColorStop(0.72, 'rgba(255,190,0,.55)'); sfuma.addColorStop(1, 'rgba(255,190,0,0)'); c.fillStyle = sfuma; c.fillRect(0, 0, 64, 64)
    const mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace
    this.alone = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mappa, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), M.length)
    this.alone.frustumCulled = false; this.alone.renderOrder = 1; this.scena.add(this.alone)
    const n = new THREE.Vector3(), su = new THREE.Vector3(0, 1, 0)
    for (const m of M) { const e = 0.7; n.set(this.altezza(m.x - e, m.z) - this.altezza(m.x + e, m.z), 2 * e, this.altezza(m.x, m.z - e) - this.altezza(m.x, m.z + e)).normalize(); m.piatto = new THREE.Quaternion().setFromUnitVectors(su, n); m.suolo = this.altezza(m.x, m.z) + 0.09 }
    this.p = new THREE.Object3D()
  }

  /** d: la discesa libera. Restituisce quante monete hai preso in questo istante. */
  passo(dt, d) {
    this.t += dt
    let prese = 0
    const P = this.p; let k = 0 // alla scheda grafica solo le monete vicine
    this.monete.forEach((m, i) => {
      const l = Math.hypot(d.x - m.x, d.z - m.z)
      if (!m.presa && l < 1.7 && !d.caduta && Math.abs((d.y ?? m.y - 0.9) + 0.9 - m.y) < (m.volo ? 1.6 : 1.4)) { m.presa = this.t; prese++ }
      if (m.presa && this.t - m.presa > 60 && l > 120) m.presa = 0
      if (m.presa || l > 260) return
      const grande = 1 + Math.max(0, l - 60) / 260
      P.position.set(m.x, m.y + 0.08 * Math.sin(this.t * 4 + i), m.z); P.rotation.set(0, this.t * 3 + i * 0.5, 0); P.scale.setScalar(grande); P.updateMatrix(); this.disco.setMatrixAt(k, P.matrix)
      P.position.set(m.x, m.suolo, m.z); P.quaternion.copy(m.piatto); P.scale.setScalar(grande * (m.volo ? 0.8 : 1 + 0.1 * Math.sin(this.t * 4 + i))); P.updateMatrix(); this.alone.setMatrixAt(k++, P.matrix)
    })
    this.disco.count = this.alone.count = k
    this.disco.instanceMatrix.needsUpdate = this.alone.instanceMatrix.needsUpdate = true

    const mostra = (b, x, z, su, max) => { const l = Math.hypot(d.x - x, d.z - z); b.visible = l > 14 && l < max; if (b.visible) { b.position.set(x, this.altezza(x, z) + su, z); b.userData.metri(l); b.material.opacity = Math.min(1, (max - l) / (max * 0.25) + 0.25) } }
    const A = this.gare.attiva
    this.gare.lista.forEach((g, i) => { if (A) this.partenze[i].visible = false; else mostra(this.partenze[i], g.a[0], g.a[1], 5.5, 700) })
    this.sorprese.stelle.forEach((s, i) => { if (A || this.sorprese.prese.has(s.i)) this.stelle[i].visible = false; else mostra(this.stelle[i], s.x, s.z, 3, 170) })
    if (this.parco) { const r = this.sorprese.parco[0]; if (A) this.parco.visible = false; else mostra(this.parco, r.x - r.tx * 16, r.z - r.tz * 16, 5.5, 900) }
    const q = A?.porte.lista[A.i]
    if (q) { mostra(this.porta, q.o.position.x, q.o.position.z, 2.4 + 0.25 * Math.sin(this.t * 6), 300); q.o.children[0].scale.setScalar(1.25 + 0.08 * Math.sin(this.t * 8)) } else this.porta.visible = false
    if (A) { const F = this.gare.posto(A.g, A.g.lunga); mostra(this.arrivo, F.x, F.z, 5.5, 1500) } else this.arrivo.visible = false
    return prese
  }
}
