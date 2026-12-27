// La carta delle ombre vicine, senza lavoro buttato. L'immagine è la stessa, punto per punto.
// 1: chi getta la sua ombra fuori da quello che si vede non si disegna nella carta. Il mondo aperto guarda da una parte sola: metà delle cose attorno è alle spalle.
// 2: three.js dà alla carta anche un'immagine a colori che nessuno legge (a 6144 punti di lato sono 150 MB, scritti a ogni fotogramma): si tiene solo la profondità.
import * as THREE from 'three'

/** tutti: per un po' servono le ombre di ogni cosa attorno (le fotografie per i vetri, src/fabbrica.js); piena: l'ultima carta disegnata le aveva. Per le misure (prove/giro-fluido.mjs): spento = si disegnano tutti, colore = si tiene l'immagine a colori, conserva = si conservano i campioni. */
export const QUADRO = { tutti: false, piena: false, spento: false, colore: false, conserva: false }
const LARGO = 0.6 // metri in più attorno a ognuno: la sfumatura dell'ombra, lo scarto delle normali e quello della camera
const X = new THREE.Vector3(), Y = new THREE.Vector3(), O = new THREE.Vector3(), D = new THREE.Vector3(), PV = new THREE.Matrix4(), F = new THREE.Frustum(), S = new THREE.Sphere()

/** Il quadrato della carta, più quello che vede la camera: una sfera passa solo se la sua ombra può finire nell'immagine. */
class Quadro extends THREE.Frustum {
  constructor() { super(); this.ombra = true; this.lati = [0, 0, 0, 0, 0, 0]; this.stretto = false; this.piani = []; this.x = new THREE.Vector3(); this.y = new THREE.Vector3() }
  /** camera: chi guarda; luce: la camera della carta. */
  guarda(camera, luce) {
    this.stretto = false; this.piani.length = 0; QUADRO.piena = QUADRO.tutti; if (QUADRO.spento || QUADRO.tutti || !camera.isPerspectiveCamera) return
    // le ombre scendono lungo z della luce: chi è fuori da un lato della vista, e scendendo se ne allontana, non ci entrerà mai
    luce.matrixWorld.extractBasis(X, Y, D); D.negate(); F.setFromProjectionMatrix(PV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth); for (const p of F.planes) if (p.normal.dot(D) <= 0) this.piani.push(p)
    // visti dal sole i quattro spigoli della vista partono dall'occhio: se stanno in un angolo, quello che è fuori dall'angolo non conta
    this.x.copy(X); this.y.copy(Y); const e = camera.projectionMatrix.elements, L = this.lati; O.setFromMatrixPosition(camera.matrixWorld); const ox = O.dot(X), oy = O.dot(Y), v = []
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { D.set((a + e[8]) / e[0], (b + e[9]) / e[5], -1).transformDirection(camera.matrixWorld); v.push([D.dot(X), D.dot(Y)]) }
    for (const s of [1, -1]) { // il lato di qua e quello di là: uno spigolo che ha tutti gli altri dalla stessa parte
      const q = v.find((a) => Math.hypot(a[0], a[1]) > 1e-4 && v.every((b) => s * (a[0] * b[1] - a[1] * b[0]) >= -1e-9)); if (!q) return
      const l = Math.hypot(q[0], q[1]), k = s > 0 ? 0 : 3; L[k] = -s * q[1] / l; L[k + 1] = s * q[0] / l; L[k + 2] = -(L[k] * ox + L[k + 1] * oy)
    }
    this.stretto = true
  }
  intersectsSphere(q) {
    if (!super.intersectsSphere(q)) return false; const c = q.center, r = -q.radius - LARGO, L = this.lati
    for (const p of this.piani) if (p.distanceToPoint(c) < r) return false
    if (!this.stretto) return true; const x = c.dot(this.x), y = c.dot(this.y); return L[0] * x + L[1] * y + L[2] >= r && L[3] * x + L[4] * y + L[5] >= r
  }
}

/** La gente si piega nello scheletro e per three.js non ha misura: qui sì, è attorno ai suoi piedi. Nella vista si disegna come prima. */
function misura(p, F) { const c = p.corpo; S.center.set(c.x, c.y + 1, c.z).applyMatrix4(p.gruppo.G.matrixWorld); S.radius = 2.6; return F.intersectsSphere(S) }
function gente(persone) {
  for (const g of persone?.gruppi ?? []) if (g.pronto) {
    for (const p of g.gente) for (const m of p.maglie) if (m && !m.frustumCulled) { m.intersectsFrustum = (F) => !F.ombra || misura(p, F); m.frustumCulled = true }
    const m = g.maglia[2]; if (m && !m.frustumCulled) { m.intersectsFrustum = (F) => !F.ombra || g.gente.some((p) => misura(p, F)); m.frustumCulled = true }
  }
}

const fatte = new WeakSet()
/** Toglie alla carta l'immagine a colori: resta la profondità, che è l'ombra. Se la carta si rifà, si rifà anche questo. */
export function soloProfondita(r, carta) {
  const fb = !QUADRO.colore && carta?.depthTexture && r.properties.get(carta).__webglFramebuffer; if (!fb || fatte.has(fb)) return
  const gl = r.getContext(), t = r.properties.get(carta.texture).__webglTexture, prima = r.getRenderTarget(); r.setRenderTarget(carta)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) gl.deleteTexture(t); else gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
  r.setRenderTarget(prima); fatte.add(fb)
}

/** I campioni della foto, già fusi nell'immagine e nella profondità, non servono più: dirlo risparmia alla scheda di conservarli. */
export function butta(r, foto) {
  const fb = !QUADRO.conserva && foto.samples > 0 && r.properties.get(foto).__webglMultisampledFramebuffer; if (!fb) return
  const gl = r.getContext(); r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null)
}

/** Il sole del mondo aperto: da qui in poi la sua carta la disegna solo chi serve. ap: il mondo, per la gente. */
export function soloNelQuadro(luce, ap) {
  const s = luce.shadow, F = s._frustum = new Quadro(), prima = s.updateMatrices
  s.updateMatrices = function (l, camera) { prima.call(this, l, camera); gente(ap.persone); F.guarda(camera, this.camera) }
}
