// La carta della neve attorno a chi scia: quanto è alta e come pende, vista dall'alto. La disegna la scheda grafica dal terreno vero
// (e dai mucchi attorno agli edifici) quando ci si sposta di qualche metro. Ogni oggetto la legge per sapere dove finisce lui e comincia la neve.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { GOBBE } from './gobbe.js'
import { ASPETTO, seCambia } from './aspetto.js'

const LATO = 128, PASSO = 14

export class Suolo {
  constructor(ap) {
    this.ap = ap; this.dove = new THREE.Vector2(1e9, 0); this.scena = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-LATO / 2, LATO / 2, -LATO / 2, LATO / 2, 1, 1200); this.firma = 0 // alto e basso scambiati: nella carta il sud (z che cresce) sta dove cresce v
    this.cam.up.set(0, 0, -1); this.u = { uZero: { value: 0 }, ...GOBBE }
    this.m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, uniforms: this.u,
      vertexShader: 'uniform float uZero, uGobbe; attribute vec3 gobba; varying vec3 vN; varying float vH; void main(){ vec4 p=modelMatrix*vec4(position+vec3(0.,gobba.x*uGobbe,0.),1.); vN=mat3(modelMatrix)*normalize(normal-vec3(gobba.y,0.,gobba.z)*uGobbe*normal.y); vH=p.y-uZero; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: 'varying vec3 vN; varying float vH; void main(){ vec3 n=normalize(vN); gl_FragColor=vec4(vH,n.x/max(n.y,.2),n.z/max(n.y,.2),1.); }' })
    this.via = seCambia((Q) => { if (this.rt?.width === Q.suolo) return; this.rt?.dispose(); this.rt = null; this.dove.x = 1e9 })
  }
  /** Quello che fa da terra: i tasselli della neve e i mucchi attorno agli edifici. */
  pezzi(x, z) {
    const R = LATO * 0.71, l = [], S = new THREE.Sphere(), dentro = (o) => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); return Math.hypot(S.center.x - x, S.center.z - z) < S.radius + R }
    for (const o of this.ap.gruppoNeve.children) if (dentro(o)) l.push(o)
    for (const o of this.mucchi ?? []) if (dentro(o)) l.push(o)
    return l
  }
  cercaMucchi() { const m = this.ap.matAttorno; this.mucchi = []; if (m) this.ap.scena.traverse((o) => { if (o.isMesh && o.material === m) { o.updateMatrixWorld(); this.mucchi.push(o) } }) }

  aggiorna(x, z, subito) {
    if (!ASPETTO.suolo) { LUCE.uSuoloDove.value.w = 0; return }
    this.conta = (this.conta ?? 0) + 1
    if (subito || this.conta % 90 === 1) this.cercaMucchi()
    if (!subito && Math.hypot(x - this.dove.x, z - this.dove.y) < PASSO && this.conta % 30) return
    const pezzi = this.pezzi(x, z); let firma = pezzi.length; for (const o of pezzi) firma = (firma * 31 + o.geometry.id) % 1e9
    if (!subito && firma === this.firma && Math.hypot(x - this.dove.x, z - this.dove.y) < PASSO) return
    this.firma = firma; this.dove.set(x, z)
    const n = ASPETTO.suolo, r = this.ap.r, y = this.ap.altezza(x, z), k = LATO / n; x = Math.round(x / k) * k; z = Math.round(z / k) * k
    this.rt ??= new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false })
    this.scena.clear(); for (const o of pezzi) { const q = new THREE.Mesh(o.geometry, this.m); q.matrixAutoUpdate = false; q.matrix.copy(o.matrixWorld); q.matrixWorld.copy(o.matrixWorld); q.frustumCulled = false; this.scena.add(q) }
    this.u.uZero.value = y; this.cam.position.set(x, y + 600, z); this.cam.lookAt(x, y, z); this.cam.updateMatrixWorld()
    const prima = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(), om = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false
    r.setRenderTarget(this.rt); r.setClearColor(0x000000, 0); r.clear(); r.render(this.scena, this.cam); r.setRenderTarget(prima); r.setClearColor(col, a); r.shadowMap.autoUpdate = om
    LUCE.uSuolo.value = this.rt.texture; LUCE.uSuoloDove.value.set(x, z, y, LATO)
  }
}
