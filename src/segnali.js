// Perché niente si perda da lontano: un cartellino sopra partenze, porte, arrivo, stelle e snowpark, con i metri che mancano;
// e le monete d'oro, in fila sulle piste delle gare e in volo sopra i salti dello snowpark.
import { stretto, tocca } from './prendi-passando.js'
import * as THREE from 'three'
import { Monete } from './monete.js'
import { comeNellaFoto, davanti } from './fumo-sopra.js'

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
  const s = new THREE.Sprite(comeNellaFoto(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: false })))
  s.scale.set(0.074, 0.099, 1); s.center.set(0.5, 0); s.renderOrder = 8; davanti(s)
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
    this.mucchio = new Monete(this.scena, M.length); this.vicine = []; this.inVolo = []; this.fila = -1; this.ultima = -9 // fila: quante ne hai prese di seguito
    // sotto ogni gettone la luce che l'oro rimanda sulla neve, a fili che si muovono, più calda in lontananza perché si trovi la fila
    this.luce = { value: 0 }
    this.alone = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, uniforms: { uT: this.luce },
      vertexShader: 'varying vec2 vU; varying float vD,vF; void main(){ vU=position.xz/.85; vF=instanceMatrix[3].x+instanceMatrix[3].z; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: `varying vec2 vU; varying float vD,vF; uniform float uT;
        void main(){ float r=length(vU), a=atan(vU.y,vU.x), t=uT*.7+vF, lontano=smoothstep(12.,45.,vD); if(r>1.) discard;
          vec2 q=vU*3.1; float n=0.; for(int i=0;i<3;i++){ q+=.55*vec2(sin(q.y*1.7+t*.8+float(i)),cos(q.x*1.5-t*.7)); n+=1./(.6+9.*abs(sin(q.x+q.y))); } n=clamp(n*.42-.12,0.,1.); // fili di luce che si intrecciano, come sotto un bicchiere al sole
          float al=smoothstep(1.,.25,r)*(.10+.62*n); al=mix(al,smoothstep(1.,.35,r)*.50,lontano); gl_FragColor=vec4(mix(vec3(1.,.70,.22),vec3(1.,.55,.05),lontano),al);
          #include <colorspace_fragment>
        }` }), M.length)
    this.alone.frustumCulled = false; this.alone.renderOrder = 1; this.scena.add(this.alone)
    const n = new THREE.Vector3(), su = new THREE.Vector3(0, 1, 0)
    for (const m of M) { const e = 0.7; n.set(this.altezza(m.x - e, m.z) - this.altezza(m.x + e, m.z), 2 * e, this.altezza(m.x, m.z - e) - this.altezza(m.x, m.z + e)).normalize(); m.piatto = new THREE.Quaternion().setFromUnitVectors(su, n); m.suolo = this.altezza(m.x, m.z) + 0.09 }
    this.p = new THREE.Object3D()
  }

  /** Il giro di un gettone: rallenta quando ti mostra la faccia e corre quando è di taglio. */
  giroDi(m, i) { const a = this.t * 1.9 + i * 0.5; return a - 0.32 * Math.sin(2 * a) }
  /** d: la discesa libera. Restituisce quante monete hai preso in questo istante. */
  passo(dt, d) {
    this.t += dt; this.luce.value = this.t
    let prese = 0
    const P = this.p, V = this.vicine; let k = 0; V.length = 0; this.mucchio.inizia(this.t); this.mucchio.uTu.value.set(d.x, d.y ?? 0, d.z) // alla scheda grafica solo le monete vicine
    this.monete.forEach((m, i) => {
      const l = Math.hypot(d.x - m.x, d.z - m.z)
      if (d.caduta) m.avvicina = null
      if (!m.presa && !d.caduta && l < 9 && tocca(m, l, l < 1.7 && Math.abs((d.y ?? m.y - 0.9) + 0.9 - m.y) < (m.volo ? 1.6 : 1.4))) { // quando la mano ci arriva: prendi-passando.js
        this.fila = this.t - this.ultima < 1.6 ? this.fila + 1 : 0; this.ultima = m.presa = this.t; prese++; this.inVolo.push({ t: 0, x: (m.qui?.[0] ?? m.x) - d.x, y: (m.qui?.[1] ?? m.y) - (d.y ?? m.y - 0.9), z: (m.qui?.[2] ?? m.z) - d.z, giro: this.giroDi(m, i), fila: this.fila, lato: this.fila % 2 ? -1 : 1, mano: this.coglie?.quale(m) ?? null, in: 0 })
      }
      if (m.presa && this.t - m.presa > 60 && l > 120) m.presa = 0
      if (m.presa || l > 260) return
      m.l = l; m.i = i; let j = V.length; V.push(m); while (j > 0 && V[j - 1].l < l) { V[j] = V[j - 1]; j-- } V[j] = m // dalla più lontana: si vede una moneta attraverso l'altra
    })
    for (const m of V) {
      const i = m.i, grande = 1 + Math.max(0, m.l - 60) / 260
      const onda = this.t * 2.2 - i * 0.55, su = 0.5 + 0.5 * Math.sin(onda), attira = m.volo ? 0 : Math.max(0, 1 - m.l / 6) ** 2 // l'onda corre lungo la fila; da vicino si sporge verso di te
      P.position.set(m.x + (d.x - m.x) * attira * 0.35, m.y + 0.10 * su ** 1.5 + 0.12 * attira, m.z + (d.z - m.z) * attira * 0.35); if (m.l < 20) { const q = m.qui ??= [0, 0, 0]; q[0] = P.position.x; q[1] = P.position.y; q[2] = P.position.z } else m.qui = null /* dove si vede: la mano va lì */; P.rotation.set(0.10 * Math.sin(onda + 0.8), this.giroDi(m, i), 0.09 * Math.cos(onda * 0.5), 'YXZ'); P.scale.setScalar(grande); P.updateMatrix(); this.mucchio.metti(P.matrix, m.l)
      P.position.set(m.x, m.suolo, m.z); P.quaternion.copy(m.piatto); P.scale.setScalar(grande * (m.volo ? 0.8 : 1.08 - 0.14 * su)); P.updateMatrix(); this.alone.setMatrixAt(k++, P.matrix)
    }
    // quelli appena presi: girano forte, salgono ad arco sopra la testa insieme a te e lì scoppiano
    this.inVolo = this.inVolo.filter((q) => {
      if (q.mano !== null) { // prima la mano lo stringe per il bordo, poi lo lancia su
        q.in += dt; const m = d.caduta ? null : this.coglie.dove(q.mano, this.vMano ??= P.position.clone()); if (m) { m.x -= d.x; m.y -= d.y ?? 0; m.z -= d.z } const r = m && stretto(q, m, q.in)
        if (r) { q.ora = r; P.position.set(d.x + r[0], (d.y ?? 0) + r[1], d.z + r[2]); P.rotation.set(0, q.giro, 0, 'YXZ'); P.scale.setScalar(r[3]); P.updateMatrix(); this.mucchio.metti(P.matrix, 3); return true }
        q.mano = null; if (q.ora) { [q.x, q.y, q.z, q.da] = q.ora }
      }
      q.t += dt / 0.42; const s = Math.sin(d.rotta), c = -Math.cos(d.rotta), t = Math.min(1, q.t), e = t * t * (3 - 2 * t), arco = Math.sin(Math.PI * t), ax = s * 0.9 - c * 0.55 * q.lato * arco, az = c * 0.9 + s * 0.55 * q.lato * arco, x = q.x + (ax - q.x) * e, y = q.y + (2.15 - q.y) * (1 - (1 - t) ** 2.2), z = q.z + (az - q.z) * e
      if (q.t >= 1) { this.mucchio.scoppia(ax, 2.15, az, q.fila); return false }
      P.position.set(d.x + x, (d.y ?? 0) + y, d.z + z); P.rotation.set(0, q.giro + 15 * t * (2 - t), 0.25 * q.lato * arco, 'YXZ'); P.scale.setScalar(((q.da ?? 1) + (1 - (q.da ?? 1)) * e + 0.18 * arco) * (1 - 0.35 * t)); P.updateMatrix(); this.mucchio.metti(P.matrix, 3); return true
    })
    if (globalThis.document?.body?.classList?.contains('dialogo')) { this.mucchio.n.fill(0); k = 0 }
    this.mucchio.finisci(); this.alone.count = k; this.alone.instanceMatrix.needsUpdate = true

    const mostra = (b, x, z, su, max) => { const l = Math.hypot(d.x - x, d.z - z); b.visible = l > 14 && l < max; if (b.visible) { b.position.set(x, this.altezza(x, z) + su, z); b.userData.metri(l); b.material.opacity = Math.min(1, (max - l) / (max * 0.25) + 0.25) } }
    const A = this.gare.attiva
    this.gare.lista.forEach((g, i) => { if (A || this.zitti) this.partenze[i].visible = false; else mostra(this.partenze[i], g.a[0], g.a[1], 5.5, 700) })
    this.sorprese.stelle.forEach((s, i) => { if (A || this.zitti || this.sorprese.prese.has(s.i)) this.stelle[i].visible = false; else mostra(this.stelle[i], s.x, s.z, 3, 170) })
    if (this.parco) { const r = this.sorprese.parco[0]; if (A || this.zitti) this.parco.visible = false; else mostra(this.parco, r.x - r.tx * 16, r.z - r.tz * 16, 5.5, 900) }
    const q = A?.porte.lista[A.i]
    if (q) { mostra(this.porta, q.o.position.x, q.o.position.z, 2.3 + 0.2 * Math.sin(this.t * 6), 300) } else this.porta.visible = false
    if (A) { const F = this.gare.posto(A.g, A.g.lunga); mostra(this.arrivo, F.x, F.z, 5.5, 1500) } else this.arrivo.visible = false
    return prese
  }
}
