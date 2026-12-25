// Gli altri sciatori: seguono le piste, ti schivano se possono, e se li centri cadono e protestano.
import { qualita } from './qualita.js'
import * as THREE from 'three'
import { folla, materialeGente, CADUTA_ALTRI } from './folla.js'

const PROTESTE = ['Ehi! Ma guarda dove vai!', 'Sei matto?! Vai piano!', 'Ero davanti io: la precedenza è mia!', 'Ma dai, il mio ginocchio!', 'La pista è larga, eh!', 'Al rifugio offri tu, capito?']
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export function fumetto(testo) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 130; const x = c.getContext('2d')
  x.font = '700 46px "Barlow Condensed", sans-serif'; const w = Math.min(616, x.measureText(testo).width + 56), a = (640 - w) / 2
  x.fillStyle = '#fff'; x.strokeStyle = '#10233c'; x.lineWidth = 5; x.beginPath(); x.roundRect(a, 6, w, 84, 26); x.fill(); x.stroke()
  x.beginPath(); x.moveTo(306, 87); x.lineTo(320, 122); x.lineTo(346, 87); x.fill(); x.stroke(); x.fillRect(309, 80, 34, 9)
  x.fillStyle = '#10233c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 320, 50, 590)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, depthTest: false, sizeAttenuation: false })); s.scale.set(0.42, 0.085, 1); s.renderOrder = 9
  return s
}

export class AltriSciatori {
  /** percorsi: [{ p: s => [x, z], lunga, w }] in discesa. */
  constructor({ scena, altezza, percorsi, quanti = 12 }) {
    Object.assign(this, { scena, altezza, percorsi, quanti, lista: [], pronti: false })
    this.campioni = []
    percorsi.forEach((q, i) => { for (let s = 0; s < q.lunga - 20; s += 14) { const [x, z] = q.p(s); this.campioni.push([x, z, i, s]) } })
    folla().then((F) => F.muoviti().then(() => { if (this.chiusa) return; this.F = F; this.crea(); this.pronti = true })).catch((e) => console.warn('[sciatori]', e))
  }

  crea() {
    for (let i = 0; i < this.quanti; i++) {
      const g = new THREE.Group(), corpo = new THREE.Group()
      // una maglia sola (con sci e bastoni, o la tavola) che si muove fra le pose; più è lontano, più è leggera
      const maglie = [0, 1, 2].map((livello) => { const o = new THREE.Mesh(this.F.animata(i, livello), materialeGente); o.castShadow = true; o.userData.condivisa = true; return o })
      const lod = new THREE.LOD(); maglie.forEach((o, k) => lod.addLevel(o, [0, 16, 60][k])); corpo.add(lod)
      g.add(corpo); g.visible = false; this.scena.add(g)
      this.lista.push({ g, corpo, maglie, i, basso: i % 3 === 0 ? 0.85 : 0, vivo: false, giu: 0, q: null })
    }
  }

  /** La posa di chi scia: in curva (`piega` + a destra), caduto (`giu` secondi) o in piedi che protesta.
   *  `punta` (−1 sinistra, +1 destra) pianta il bastone fra una curva e l'altra. */
  muovi(n, curva, punta = 0) {
    const w = n.maglie[0].morphTargetInfluences, F = CADUTA_ALTRI.length, P = 3 + F; w.fill(0)
    const t = n.giu
    if (!t) { w[0] = Math.max(0, curva); w[1] = Math.max(0, -curva); w[2] = n.basso * (1 - Math.abs(curva)); w[P + 2] = Math.max(0, -punta); w[P + 3] = Math.max(0, punta) }
    else if (t < CADUTA_ALTRI[F - 1]) { // fra un fotogramma e l'altro della caduta
      let i = 0; while (i < F - 1 && t > CADUTA_ALTRI[i]) i++
      const u = (t - (i ? CADUTA_ALTRI[i - 1] : 0)) / (CADUTA_ALTRI[i] - (i ? CADUTA_ALTRI[i - 1] : 0))
      w[3 + i] = u; if (i) w[2 + i] = 1 - u
    } else { // in piedi, scuote il bastone
      const su = liscio(2.55, 2.95, t), torna = liscio(7.9, 8.5, t), agita = 0.5 + 0.5 * Math.sin(t * 9), k = su * (1 - torna)
      w[2 + F] = (1 - su); w[P] = k * (1 - agita); w[P + 1] = k * agita
    }
    for (const o of [n.maglie[1], n.maglie[2]]) o.morphTargetInfluences.splice(0, w.length, ...w)
  }

  /** Mette uno sciatore in un punto non troppo vicino, meglio se davanti a te. */
  semina(n, d, rotta, primo) {
    const fx = Math.sin(rotta), fz = -Math.cos(rotta), min = primo ? 18 : 55, buoni = []
    for (const c of this.campioni) { const dx = c[0] - d.x, dz = c[1] - d.z, l = Math.hypot(dx, dz); if (l < min || l > 230) continue; if (!primo && dx * fx + dz * fz < 0 && l < 110) continue; buoni.push(c) }
    if (!buoni.length) return false
    const davanti = buoni.filter((c) => (c[0] - d.x) * fx + (c[1] - d.z) * fz > 0), scelta = davanti.length && Math.random() < 0.8 ? davanti : buoni
    const [x, z, q, s] = scelta[Math.random() * scelta.length | 0]
    if (this.lista.some((o) => o.vivo && Math.hypot(o.x - x, o.z - z) < 7)) return false
    const P = this.percorsi[q]
    Object.assign(n, { vivo: true, q: P, s, x, z, v: 3.5 + Math.random() * 6, amp: P.w * (0.1 + Math.random() * 0.22), onda: 22 + Math.random() * 20, fase: Math.random() * 6.28, scarto: 0, giu: 0, protesta: 0 })
    n.corpo.scale.x = 1; if (n.fum) n.fum.visible = false
    return true
  }

  /** d: { x, z, y, rotta, a } dove sei. Restituisce lo sciatore centrato in questo istante, se c'è. */
  passo(dt, d) {
    if (!this.pronti) return null
    let colpito = null; const primo = !this.nati
    for (const n of this.lista) {
      if (!n.vivo) { if (this.semina(n, d, d.rotta, primo)) this.nati = true; else { n.g.visible = false; continue } }
      const P = n.q, [ax, az] = P.p(n.s), [bx, bz] = P.p(n.s + 2), L = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / L, tz = (bz - az) / L
      const k = 6.283 / n.onda, lat = n.amp * Math.sin(n.s * k + n.fase) + n.scarto
      let x = ax + tz * lat, z = az - tx * lat
      const dx = d.x - x, dz = d.z - z, dist = Math.hypot(dx, dz)
      let yaw = Math.atan2(tx + tz * n.amp * k * Math.cos(n.s * k + n.fase), tz - tx * n.amp * k * Math.cos(n.s * k + n.fase)), rollio = 0, corsa = n.v
      if (n.giu) {
        n.giu += dt; corsa = 0; x = n.x; z = n.z; yaw = n.yaw
        if (n.giu < 1) { n.x += tx * n.v * 0.5 * (1 - n.giu) ** 2 * dt; n.z += tz * n.v * 0.5 * (1 - n.giu) ** 2 * dt } // scivola un poco
        if (n.giu < 2.6) yaw += n.lato * Math.PI * 2 * (1 - (1 - Math.min(1, n.giu / 1.25)) ** 2.2) // e gira su se stesso
        else if (n.giu < 8.5) { // di nuovo in piedi: ti guarda e protesta
          const verso = Math.atan2(d.x - x, d.z - z); yaw += Math.atan2(Math.sin(verso - yaw), Math.cos(verso - yaw)) * liscio(2.6, 3.1, n.giu)
          if (!n.protesta && n.giu > 2.8) { n.protesta = 1; const testo = PROTESTE[Math.random() * PROTESTE.length | 0]; if (n.fum) n.g.remove(n.fum); n.fum = fumetto(testo); n.fum.position.y = 2.35; n.g.add(n.fum); this.detto = testo }
        } else { n.giu = 0; n.protesta = 0; n.corpo.scale.x = 1; if (n.fum) n.fum.visible = false; n.tregua = 3 }
      } else {
        // se sei fermo davanti a loro provano a passarti di fianco
        const avanti = dx * tx + dz * tz, fianco = dx * tz - dz * tx
        if (avanti > 0 && avanti < 9 && Math.abs(fianco - lat) < 2.2 && (d.v ?? 0) < n.v) n.scarto += (fianco > lat ? -1 : 1) * dt * 3.5
        else n.scarto *= 1 - Math.min(1, dt * 0.6)
        n.s += corsa * dt; rollio = -Math.cos(n.s * k + n.fase) * Math.min(0.42, n.amp * k * n.v * 0.07); n.x = x; n.z = z; n.yaw = yaw
        n.tregua = Math.max(0, (n.tregua ?? 0) - dt)
      }
      const y = this.altezza(x, z); n.y = y
      n.g.position.set(x, y, z); n.g.rotation.set(0, yaw, 0); n.g.visible = dist < 260 * qualita.ora.gente
      // inclinato come il pendio, poi in curva
      const su = (this.altezza(x + tx, z + tz) - this.altezza(x - tx, z - tz)) / 2
      n.corpo.rotation.set(-Math.atan(su), 0, 0, 'YXZ')
      // alla fine di una curva si punta il bastone dalla parte della prossima
      const curva = rollio / 0.42, punta = Math.max(0, 1 - Math.abs(curva) / 0.45) * Math.sign(Math.sin(n.s * k + n.fase))
      this.muovi(n, curva, punta)
      if (!n.giu && !n.tregua && dist < 1.15 && Math.abs((d.y ?? y) - y) < 1.4 && !d.a) colpito = n
      if (dist > 290 || n.s > P.lunga - 6) { n.vivo = false; n.g.visible = false }
    }
    return colpito
  }

  /** Cade a un paio di metri da te, così poi non ti resta addosso. */
  butta(n, lato, x, z) {
    const dx = n.x - x, dz = n.z - z, l = Math.hypot(dx, dz) || 1
    n.x = x + dx / l * 2.4; n.z = z + dz / l * 2.4; n.giu = 0.001; n.lato = lato; n.protesta = 0; n.corpo.scale.x = lato // la caduta, specchiata
  }
  togli() { for (const n of this.lista) this.scena.remove(n.g); this.lista = []; this.pronti = false; this.F = null; this.chiusa = true }
}
