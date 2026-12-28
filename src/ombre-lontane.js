// Le ombre a ogni distanza. Vicino: nitide, attorno a chi scia, ferme (si spostano a scatti di un punto intero). Più in là, fino a
// 300 m: una seconda carta con alberi ed edifici, che si ridisegna solo ogni tanto. Oltre: le montagne, che fanno ombra a tutto.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { limitaCarta } from './carta-vicina.js'
import { ASPETTO } from './aspetto.js'
import { CHI, LATI } from './alberi-lontani.js'

export const STRATO = 3 // chi sta in questo strato fa ombra anche da lontano (oggetto.layers.enable(STRATO))
const A = new THREE.Vector3(), B = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0)
/** Sposta il centro della carta di un numero intero di punti, così i bordi delle ombre non tremano mentre si scia. */
function ferma(c, sole, punto) { A.crossVectors(SU, sole).normalize(); B.crossVectors(sole, A); const a = c.dot(A), b = c.dot(B); return c.addScaledVector(A, Math.round(a / punto) * punto - a).addScaledVector(B, Math.round(b / punto) * punto - b) }

/** La seconda luce non illumina: porta la carta delle ombre lontane. C'è sempre, anche spenta (lo dice `intensity`), in tutti e due i mondi: così i programmi sono gli stessi a ogni livello. Va aggiunta dopo il sole. */
export function secondaLuce(scena) {
  const l = new THREE.DirectionalLight(0xffffff, 0), s = l.shadow; l.castShadow = true; s.autoUpdate = s.needsUpdate = false; s.intensity = 0; s.radius = 1; s.camera.layers.set(STRATO); scena.add(l, l.target); return l
}
/** La carta vicina segue (x, y, z) a passi interi dei suoi punti. */
export function stendi(luce, sole, lontano, x, y, z) { const s = luce.shadow, c = luce.target.position.set(x, y, z); ferma(c, sole, 2 * s.camera.right / s.mapSize.x); luce.position.copy(c).addScaledVector(sole, lontano) }
/** Quanto prende e quanto è fitta la carta vicina. Il raggio cambia gratis; il lato rifà la carta, quindi solo quando si può. */
export function ritaglia(luce, Q, tranquillo) {
  const s = luce.shadow, c = s.camera, R = Q.raggio
  if (tranquillo || Q.ombra < s.mapSize.x) s.mapSize.set(Q.ombra, Q.ombra)
  if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix() }
  s.radius = Q.morbida; s.bias = -0.0002; s.normalBias = 0.035 * (R / Q.ombra) / (48 / 2048)
}

const fatte = new WeakSet()
export const CARTE = { colore: false, intera: false } // per le misure: true = come le fa three.js
/** three.js dà a ogni carta anche un'immagine a colori che nessuno legge (a 6144 punti di lato sono 150 MB, riscritti a ogni fotogramma): si toglie e resta la profondità, che è l'ombra. Se la carta si rifà, si rifà anche questo. */
function soloProfondita(r, carta) {
  const fb = !CARTE.colore && carta?.depthTexture && r.properties.get(carta).__webglFramebuffer; if (!fb || fatte.has(fb)) return
  const gl = r.getContext(), t = r.properties.get(carta.texture).__webglTexture, prima = r.getRenderTarget(), attacca = (q) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q, 0)
  r.setRenderTarget(carta); attacca(null); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) gl.deleteTexture(t); else attacca(t) // una scheda che non la vuole senza colori se la tiene
  r.setRenderTarget(prima); fatte.add(fb)
}

export class OmbreLontane {
  constructor(ap, sole) {
    this.ap = ap; this.sole = sole; this.luce = ap.sole; this.lontana = secondaLuce(ap.scena); limitaCarta(this.luce, this.lontana, CARTE); this.lato = 0; this.accesa = false
    this.dove = new THREE.Vector3(1e9, 0, 0); this.verso = new THREE.Vector3(); this.avanti = new THREE.Vector3(); this.ombre = new Map()
  }
  /** Q.lontane 0 = spente (nessun programma da rifare: lo dice un numero allo shader). La carta si alloca solo a gioco fermo o la prima volta. */
  regola(Q, tranquillo = true) {
    const l = this.lontana, s = l.shadow, R = Q.raggioOmbra, m = Q.lontane; this.accesa = m > 0
    if (!m) { s.intensity = 0; if (tranquillo && s.map) { s.map.depthTexture?.dispose(); s.map.depthTexture = null; s.map.dispose(); s.map = null; this.lato = 0 } return }
    if ((tranquillo || !this.lato) && this.lato !== m) { s.mapSize.set(m, m); this.lato = m }
    if (s.camera.right !== R) { Object.assign(s.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 1800 }); s.camera.updateProjectionMatrix() }
    s.bias = -0.0009; s.normalBias = 1.2 * R / this.lato; this.dove.x = 1e9
  }
  /** Gli alberi oltre i 30 m fanno ombra con il loro cartello, girato verso il sole. */
  bosco() {
    const b = this.ap.boschi; if (!b?.colori) return 0
    this.mat ??= new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: b.colori.texture } },
      vertexShader: `attribute vec4 albero; attribute vec2 specie; varying vec2 v;
        void main(){ vec3 su=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); vec3 d=normalize(vec3(su.z,0.,-su.x));
          v=vec2((specie.x+position.x+.5)/5.,position.y/${LATI}.); gl_Position=projectionMatrix*viewMatrix*vec4(albero.xyz+(d*position.x*${(CHI.largo * 0.93).toFixed(3)}+vec3(0.,position.y*${CHI.alto.toFixed(3)}-${CHI.giu.toFixed(3)},0.))*albero.w,1.); }`,
      fragmentShader: 'uniform sampler2D map; varying vec2 v; void main(){ if(texture2D(map,v).a<.4) discard; gl_FragColor=vec4(1.); }' })
    let nuovi = 0
    for (const [k, o] of b.lontani) if (o && !this.ombre.has(k)) { const q = new THREE.Mesh(o.geometry, this.mat); q.customDepthMaterial = this.mat; q.layers.set(STRATO); q.castShadow = true; q.matrixAutoUpdate = false; this.ap.scena.add(q); this.ombre.set(k, q); nuovi++ }
    return nuovi
  }
  /** Edifici, stazioni e piloni: le cose grandi e ferme. Si cercano da sole. */
  grandi() {
    const guarda = (o) => { if (o.isMesh && o.castShadow && !o.isSkinnedMesh && !(o.isInstancedMesh && o.instanceMatrix.usage === THREE.DynamicDrawUsage)) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 2.5) o.layers.enable(STRATO) } for (const c of o.children) guarda(c) }
    for (const c of this.ap.scena.children) if (!c.userData.senzaPiede && c.visible) guarda(c)
  }
  /** Le due carte sono sola profondità. */
  alleggerisci(r) { soloProfondita(r, this.luce.shadow.map); soloProfondita(r, this.lontana.shadow.map) }
  aggiorna(camera, x, y, z, subito) {
    const S = this.sole; camera.getWorldDirection(this.avanti).setY(0).normalize()
    const k = this.luce.shadow.camera.right / 3; stendi(this.luce, S, 130, x + this.avanti.x * k, y, z + this.avanti.z * k)
    if (!this.accesa) return
    this.conta = (this.conta ?? 0) + 1
    const R = ASPETTO.raggioOmbra, tx = x + this.avanti.x * R * 0.55, tz = z + this.avanti.z * R * 0.55, d = Math.hypot(tx - this.dove.x, tz - this.dove.z), gira = this.verso.dot(S)
    if (!subito && this.conta - (this.ultima ?? -99) < 20) return
    const nuovi = this.conta % 40 === 0 || subito ? this.bosco() : 0
    if (!(subito || d > 45 || gira < 0.99996 || nuovi)) return
    if (subito || this.conta % 200 < 20) this.grandi()
    this.ultima = this.conta; this.dove.set(tx, 0, tz); this.verso.copy(S); const l = this.lontana, t = l.target.position.set(tx, y, tz); ferma(t, S, 2 * R / this.lato); l.position.copy(t).addScaledVector(S, 900); l.updateMatrixWorld(); l.target.updateMatrixWorld(); l.shadow.needsUpdate = true; l.shadow.intensity = 1
  }
}

/** Fin dove arriva, in altezza, l'ombra delle montagne: per ogni punto della carta il tetto d'ombra. Chi sta sotto è in ombra. */
export class OmbraMonti {
  /** quota(x, z) in un quadrato che comincia a «da» e misura «L»; U: dove scrivere la carta; margine: metri sotto il tetto prima che sia ombra. */
  constructor(quota, da, L, U = LUCE, margine = 5) {
    const w = this.w = 512, q = this.q = new Float32Array(w * w); this.L = L; this.da = da; this.U = U; this.margine = margine; this.passo = L / (w - 1)
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) q[j * w + i] = quota(da + i * this.passo, da + j * this.passo)
    this.t = new THREE.DataTexture(new Uint16Array(w * w), w, w, THREE.RedFormat, THREE.HalfFloatType); this.t.minFilter = this.t.magFilter = THREE.LinearFilter; this.t.internalFormat = 'R16F'
    this.s = new Float32Array(w * w); this.verso = new THREE.Vector3()
  }
  /** Quanto il punto (x, quota y, z) sta all'ombra di una montagna, 0-1: lo stesso conto dello shader, fatto qui. */
  ombraIn(x, y, z) {
    const { w, s } = this, i = Math.round((x - this.da) / this.passo), j = Math.round((z - this.da) / this.passo); if (i < 0 || j < 0 || i >= w || j >= w || !this.verso.y) return 0
    const t = Math.min(1, Math.max(0, (s[j * w + i] - y - this.margine) / (this.margine * 3.2))); return t * t * (3 - 2 * t)
  }
  /** Una spazzata sola, riga per riga, allontanandosi dal sole. */
  * calcola(sole) {
    const { w, q, s, passo } = this, X = Math.abs(sole.x) > Math.abs(sole.z), piano = Math.hypot(sole.x, sole.z), a = X ? sole.x : sole.z, b = X ? sole.z : sole.x, verso = Math.sign(a) || 1
    const trasv = b / Math.abs(a), cala = passo * (piano / Math.abs(a)) * Math.max(0.015, sole.y) / piano, d = this.t.image.data, k = (r, c) => (X ? c * w + r : r * w + c)
    for (let n = 0; n < w; n++) {
      const r = verso > 0 ? w - 1 - n : n, p = r + verso // la riga dalla parte del sole
      for (let c = 0; c < w; c++) {
        const i = k(r, c); let v = q[i]
        if (n) { const u = c + trasv, m = Math.min(w - 2, Math.max(0, Math.floor(u))), f = Math.min(1, Math.max(0, u - m)); v = Math.max(v, s[k(p, m)] * (1 - f) + s[k(p, m + 1)] * f - cala) }
        s[i] = v; d[i] = THREE.DataUtils.toHalfFloat(v)
      }
      if (n % 16 === 15) yield
    }
    this.t.needsUpdate = true; this.verso.copy(sole)
    this.U.uMonti.value = this.t; this.U.uMontiDove.value.set(this.da - passo / 2, this.L + passo, ASPETTO.ombraMonti, this.margine)
  }
}
