// Le ombre a ogni distanza. Vicino: nitide, attorno a chi scia, ferme (si spostano a scatti di un punto intero). Più in là, fino a
// 300 m: una seconda carta con alberi ed edifici, che si ridisegna solo ogni tanto. Oltre: le montagne, che fanno ombra a tutto.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { ASPETTO, seCambia } from './aspetto.js'

export const STRATO = 3 // chi sta in questo strato fa ombra anche da lontano (oggetto.layers.enable(STRATO))
const A = new THREE.Vector3(), B = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0)
/** Sposta il centro della carta di un numero intero di punti, così i bordi delle ombre non tremano mentre si scia. */
function ferma(c, sole, punto) { A.crossVectors(SU, sole).normalize(); B.crossVectors(sole, A); const a = c.dot(A), b = c.dot(B); return c.addScaledVector(A, Math.round(a / punto) * punto - a).addScaledVector(B, Math.round(b / punto) * punto - b) }

export class OmbreLontane {
  constructor(ap, sole) {
    this.ap = ap; this.sole = sole; this.luce = ap.sole; const L = this.lontana = new THREE.DirectionalLight(0xffffff, 1)
    L.intensity = 0; L.castShadow = true; L.shadow.autoUpdate = false; L.shadow.camera.layers.set(STRATO); L.shadow.radius = 1; ap.scena.add(L, L.target)
    this.dove = new THREE.Vector3(1e9, 0, 0); this.verso = new THREE.Vector3(); this.avanti = new THREE.Vector3(); this.ombre = new Map(); this.regola(); seCambia(() => this.regola())
  }
  regola() {
    const q = this.luce.shadow, l = this.lontana, n = ASPETTO.ombraVicina, R = ASPETTO.raggioOmbra
    if (q.mapSize.x !== n) { q.mapSize.set(n, n); q.map?.dispose(); q.map = null }
    q.bias = -0.0002; q.normalBias = 0.035 * 2048 / n; q.radius = 1.15; this.punto = 96 / n
    l.castShadow = ASPETTO.ombraLontana > 0; if (!l.castShadow) return
    const m = ASPETTO.ombraLontana; if (l.shadow.mapSize.x !== m) { l.shadow.mapSize.set(m, m); l.shadow.map?.dispose(); l.shadow.map = null }
    Object.assign(l.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 1800 }); l.shadow.camera.updateProjectionMatrix(); l.shadow.bias = -0.0009; l.shadow.normalBias = 1.2 * R / m; this.puntoL = 2 * R / m; this.dove.x = 1e9
  }
  /** Gli alberi oltre i 30 m fanno ombra con il loro cartello, girato verso il sole. */
  bosco() {
    const b = this.ap.boschi; if (!b?.colori) return 0
    this.mat ??= new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: b.colori.texture } },
      vertexShader: `attribute vec4 albero; attribute vec2 specie; varying vec2 v;
        void main(){ vec3 su=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); vec3 d=normalize(vec3(su.z,0.,-su.x));
          v=vec2((specie.x+position.x+.5)/5.,position.y); gl_Position=projectionMatrix*viewMatrix*vec4(albero.xyz+(d*position.x*(specie.x<2.5?.65:.72)+vec3(0.,position.y*1.1-.06,0.))*albero.w,1.); }`,
      fragmentShader: 'uniform sampler2D map; varying vec2 v; void main(){ if(texture2D(map,v).a<.4) discard; gl_FragColor=vec4(1.); }' })
    let nuovi = 0
    for (const [k, o] of b.lontani) if (o && !this.ombre.has(k)) { const q = new THREE.Mesh(o.geometry, this.mat); q.customDepthMaterial = this.mat; q.layers.set(STRATO); q.castShadow = true; q.matrixAutoUpdate = false; this.ap.scena.add(q); this.ombre.set(k, q); nuovi++ }
    return nuovi
  }
  /** Edifici, stazioni e piloni: le cose grandi e ferme. Si cercano da sole. */
  grandi() {
    const v = new THREE.Vector3()
    const guarda = (o) => { if (o.isMesh && o.castShadow && !o.isSkinnedMesh && !(o.isInstancedMesh && o.instanceMatrix.usage === THREE.DynamicDrawUsage)) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 2.5) o.layers.enable(STRATO) } for (const c of o.children) guarda(c) }
    for (const c of this.ap.scena.children) if (c !== this.eroe && !c.userData.senzaPiede && c.visible) guarda(c); return v
  }
  aggiorna(camera, x, y, z, subito) {
    const S = this.sole; camera.getWorldDirection(this.avanti).setY(0).normalize()
    const c = this.luce.target.position.set(x + this.avanti.x * 16, y, z + this.avanti.z * 16); ferma(c, S, this.punto); this.luce.position.copy(c).addScaledVector(S, 130)
    if (!ASPETTO.ombraLontana) return
    this.conta = (this.conta ?? 0) + 1
    const R = ASPETTO.raggioOmbra, tx = x + this.avanti.x * R * 0.55, tz = z + this.avanti.z * R * 0.55, d = Math.hypot(tx - this.dove.x, tz - this.dove.z), gira = this.verso.dot(S)
    if (!subito && this.conta - (this.ultima ?? -99) < 20) return
    const nuovi = this.conta % 40 === 0 || subito ? this.bosco() : 0
    if (!(subito || d > 45 || gira < 0.99996 || nuovi)) return
    if (subito || this.conta % 200 < 20) this.grandi()
    this.ultima = this.conta; this.dove.set(tx, 0, tz); this.verso.copy(S); const l = this.lontana, t = l.target.position.set(tx, y, tz); ferma(t, S, this.puntoL); l.position.copy(t).addScaledVector(S, 900); l.updateMatrixWorld(); l.target.updateMatrixWorld(); l.shadow.needsUpdate = true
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
