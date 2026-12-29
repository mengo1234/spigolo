// La porta vera di un rifugio che si apre: le sue facce si prendono dalla maglia della casa, girano sui cardini verso l'interno e poi tornano a posto.
// Chi entra e chi esce chiede il turno: uno alla volta, gli altri aspettano in fila davanti.
import * as THREE from 'three'
import { EDIFICI } from './breccia.js'

const V = new THREE.Vector3(), W = new THREE.Vector3(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), liscio = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t) }
const APRE = 0.85, CHIUDE = 1.35, ANGOLO = 1.62, TIENE = 0.7
let stanza = null
/** Quello che si intravede oltre la soglia: un andito in penombra, con la luce calda dal soffitto. */
function andito() {
  if (stanza) return stanza; const g = new THREE.BoxGeometry(1, 1, 1, 6, 8, 6).toNonIndexed(), P = g.attributes.position, c = new Float32Array(P.count * 3)
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + 0.5, z = P.getZ(i) + 0.5, l = 0.05 + 0.34 * y * y * (1 - 0.55 * z) + 0.12 * Math.exp(-((z - 0.35) ** 2 + (y - 0.95) ** 2) * 9), giu = y < 0.01 ? 0.5 : 1, a = l * giu * (1 - 0.3 * Math.abs(x)); c[i * 3] = a; c[i * 3 + 1] = a * 0.7; c[i * 3 + 2] = a * 0.42 }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return (stanza = { g, m: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }) })
}

class Porta {
  constructor(E, i) { const [a, b, c, nx, , nz, w, h] = E.R.userData.terra.cardini[i]; Object.assign(this, { E, i, c: new THREE.Vector3(a, b, c), n: new THREE.Vector3(nx, 0, nz).normalize(), w, h, f: 0, vuole: 0, fila: [], ante: null }); this.t = new THREE.Vector3(this.n.z, 0, -this.n.x) }
  get rotta() { return !!this.E.saltate?.has(this.i) || this.E.buttato }
  get aperta() { return this.f > 0.72 }
  /** Stacca le facce della porta dalle maglie della casa: gli stessi vertici, un indice suo. */
  prendi() {
    this.ante = []; const { c, n, t, w, h } = this, R = this.E.R
    for (const o of R.children) {
      if (!o.isMesh || o.isInstancedMesh || o.userData.breccia || !o.geometry.index || !o.geometry.attributes.position || !(o.userData.fino || o.userData.gruppo !== undefined)) continue
      const g = o.geometry, P = g.attributes.position, I = g.index.array, dentro = (k) => { const x = P.getX(k) - c.x, y = P.getY(k) - c.y, z = P.getZ(k) - c.z, d = x * n.x + z * n.z; return d > -0.05 && d < 0.115 && Math.abs(y) < h / 2 + 0.03 && Math.abs(x * t.x + z * t.z) < w / 2 + 0.03 }, posti = [], mio = []
      for (let k = 0; k < I.length; k += 3) if (I[k] !== I[k + 1] && dentro(I[k]) && dentro(I[k + 1]) && dentro(I[k + 2])) { posti.push(k); mio.push(I[k], I[k + 1], I[k + 2]) }
      if (!posti.length) continue; const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new (I.constructor)(mio), 1)); q.boundingSphere = new THREE.Sphere(c.clone(), Math.hypot(w, h)); q.morphAttributes = {}
      const m = new THREE.Mesh(q, o.material); m.onBeforeRender = o.onBeforeRender; m.customDepthMaterial = o.customDepthMaterial; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.matrixAutoUpdate = false; m.userData = { breccia: true, senzaUrto: true, anta: true }; R.add(m); this.ante.push({ o, g, m, posti, mio })
    }
    if (!this.ante.length) return
    const { g, m } = andito(), s = this.dietro = new THREE.Mesh(g, m); s.userData = { breccia: true, senzaUrto: true }; s.matrixAutoUpdate = false; const lungo = w + 0.55, largo = w + 0.12; M1.makeBasis(W.copy(t).multiplyScalar(largo), V.set(0, h + 0.06, 0), n.clone().multiplyScalar(lungo)); M1.setPosition(c.x - n.x * (lungo / 2 + 0.055), c.y, c.z - n.z * (lungo / 2 + 0.055)); s.matrix.copy(M1); R.add(s); this.togli(true)
  }
  togli(si) { for (const { g, posti, mio } of this.ante) { const I = g.index; posti.forEach((k, j) => { if (si) I.array[k + 1] = I.array[k + 2] = I.array[k]; else { I.array[k + 1] = mio[j * 3 + 1]; I.array[k + 2] = mio[j * 3 + 2] } }); I.addUpdateRange(posti[0], posti.at(-1) + 3 - posti[0]); I.needsUpdate = true } }
  lascia() { if (!this.ante) return; if (!this.rotta) this.togli(false); for (const { m } of this.ante) { m.removeFromParent(); m.geometry.index = null } this.dietro?.removeFromParent(); this.ante = null }
  passo(dt) {
    if (this.rotta) { this.lascia(); this.fila.length = 0; this.f = 1; return }
    this.vuole -= dt; const su = this.vuole > 0; if (su && !this.ante) this.prendi(); this.f = Math.min(1, Math.max(0, this.f + (su ? dt / APRE : -dt / CHIUDE))); if (!this.ante) return
    const { c, n, t, w } = this, a = liscio(this.f) * ANGOLO, x = c.x - t.x * (w / 2 + 0.01) - n.x * 0.04, z = c.z - t.z * (w / 2 + 0.01) - n.z * 0.04 // il cardine, sul filo interno
    M1.makeTranslation(x, 0, z).multiply(M2.makeRotationY(a)).multiply(M2.makeTranslation(-x, 0, -z)); for (const q of this.ante) { q.m.matrix.copy(M1); q.m.matrixWorldNeedsUpdate = true; q.m.visible = q.o.visible && !!q.o.parent }
    if (!su && this.f <= 0) this.lascia()
  }
}

export class PorteVive {
  constructor() { this.di = new Map() }
  /** La porta più vicina a un punto del mondo, o niente se lì non c'è un'anta che si può aprire. */
  vicina(x, z) {
    let m = 1.1, r = null; for (const E of EDIFICI) { const L = !E.buttato && E.R.parent && E.R.userData.terra?.cardini; if (!L) continue; const e = E.R.matrixWorld.elements; if (Math.hypot(e[12] - x, e[14] - z) > 45) continue
      L.forEach((q, i) => { if (q[7] < 1.7 || q[6] > 1.6) return; V.set(q[0], q[1], q[2]).applyMatrix4(E.R.matrixWorld); const l = Math.hypot(V.x - x, V.z - z); if (l < m && Math.abs(V.y - e[13]) < 4) { m = l; r = [E, i] } }) }
    if (!r) return null; const k = r[0].R.uuid + r[1]; let D = this.di.get(k); if (!D) this.di.set(k, (D = new Porta(...r))); return D
  }
  /** Chi vuole passare si mette in fila: torna quanti ha davanti. Quando tocca a lui la porta si apre. */
  turno(D, p) { let k = D.fila.indexOf(p); if (k < 0) k = D.fila.push(p) - 1; if (!k) D.vuole = TIENE; return k }
  passato(D, p) { const k = D.fila.indexOf(p); if (k >= 0) D.fila.splice(k, 1) }
  passo(dt) { for (const [k, D] of this.di) { if (D.fila.length) D.fila = D.fila.filter((p) => p.anta === D && (p.rif.stato === 'entra' || p.dentro)); D.passo(dt); if (!D.ante && (D.E.buttato || !D.E.R.parent)) this.di.delete(k) } }
}
