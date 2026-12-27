// La carta della neve attorno a chi scia, vista dall'alto. Metà sinistra: quanto è alta e come pende. Metà destra: i tetti, per sapere chi è al coperto quando nevica. La disegna la scheda grafica dal terreno vero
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
      vertexShader: 'uniform float uZero, uGobbe; attribute vec3 gobba; varying vec3 vN; varying float vH; void main(){ vec4 p=vec4(position+vec3(0.,gobba.x*uGobbe,0.),1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p; vN=mat3(modelMatrix)*normalize(normal-vec3(gobba.y,0.,gobba.z)*uGobbe*normal.y); vH=p.y-uZero; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: 'varying vec3 vN; varying float vH; void main(){ vec3 n=normalize(vN); gl_FragColor=vec4(vH,n.x/max(n.y,.2),n.z/max(n.y,.2),1.); }' })
    this.via = seCambia((Q) => { if (this.rt?.height === (Q.suolo || 128)) return; this.rt?.dispose(); this.rt = null; this.dove.x = 1e9 })
  }
  /** Quello che fa da terra: i tasselli della neve e i mucchi attorno agli edifici. */
  pezzi(x, z) {
    const R = LATO * 0.71, l = [], S = new THREE.Sphere(), dentro = (o) => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); return Math.hypot(S.center.x - x, S.center.z - z) < S.radius + R }
    for (const o of this.ap.gruppoNeve.children) if (dentro(o)) l.push(o)
    for (const o of this.mucchi ?? []) if (dentro(o)) l.push(o)
    return l
  }
  /** Quello che ripara dalla neve: rifugi, stazioni e case del paese qui attorno. Le forme sono quelle vere, viste da sopra. */
  tetti(x, z) {
    this.scena.clear(); const ap = this.ap, R = LATO * 0.71, S = this.sfera ??= new THREE.Sphere(), via = (o) => { // un gruppo nascosto (un livello di dettaglio che non si vede) non ripara
      if (!o.visible) return
      if (o.isMesh && !o.isSkinnedMesh && !o.material?.transparent && o.geometry.index?.count !== 0) {
        if (!o.isInstancedMesh && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.isInstancedMesh && !o.boundingSphere) o.computeBoundingSphere()
        S.copy(o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere).applyMatrix4(o.matrixWorld)
        if (S.radius > 0.8 && Math.hypot(S.center.x - x, S.center.z - z) < S.radius + R) { let q; if (o.isInstancedMesh) { q = new THREE.InstancedMesh(o.geometry, this.m, 0); q.instanceMatrix = o.instanceMatrix; q.count = o.count } else q = new THREE.Mesh(o.geometry, this.m); q.matrixAutoUpdate = false; q.matrix.copy(o.matrixWorld); q.matrixWorld.copy(o.matrixWorld); q.frustumCulled = false; this.scena.add(q) }
      }
      for (const f of o.children) via(f)
    }
    if (LUCE.uFresca.value.x + LUCE.uFresca.value.z + LUCE.uAddosso.value < 0.004) { this.asciutto = true; return } // non nevica e non c'è neve nuova: niente da riparare
    this.asciutto = false
    for (const c of ap.case ?? []) if (c.o && Math.hypot(c.p[0] - x, c.p[1] - z) < R + 40) { c.o.updateWorldMatrix(true, true); via(c.o) } // appena montato il rifugio non sa ancora dov'è: lo scopre solo al primo disegno
    for (const o of ap.stazioni ?? []) if (Math.hypot(o.position.x - x, o.position.z - z) < R + 40) via(o)
    if (ap.paese?.gruppo) via(ap.paese.gruppo)
  }
  /** Cambia quando un rifugio qui attorno si monta o si smonta: la carta di chi è al coperto va rifatta. */
  montati(x, z) {
    let f = 0; if (this.asciutto) return f
    for (const c of this.ap.case ?? []) if (c.o && Math.hypot(c.p[0] - x, c.p[1] - z) < LATO * 0.71 + 40) for (const R of c.o.children) { if (R.visible) for (const E of [R, ...R.children]) if (E.visible) for (const o of E.children) if (o.isMesh && o.userData.tipo) f = (f * 31 + o.geometry.id) % 1e6 }
    return f
  }
  cercaMucchi() { const m = this.ap.matAttorno, m2 = this.ap.matSpalata; this.mucchi = []; if (m) this.ap.scena.traverse((o) => { if (o.isMesh && (o.material === m || o.material === m2)) { o.updateMatrixWorld(); this.mucchi.push(o) } }) }

  aggiorna(x, z, subito) {
    this.conta = (this.conta ?? 0) + 1
    if (subito || this.conta % 90 === 1) this.cercaMucchi()
    if (!subito && Math.hypot(x - this.dove.x, z - this.dove.y) < PASSO && this.conta % 30) return
    const pezzi = this.pezzi(x, z); let firma = pezzi.length + (this.asciutto && LUCE.uFresca.value.z > 0.01 ? 7e5 : 0); for (const o of pezzi) firma = (firma * 31 + o.geometry.id) % 1e9; firma += this.montati(x, z) * 1e3
    if (!subito && firma === this.firma && Math.hypot(x - this.dove.x, z - this.dove.y) < PASSO) return
    this.firma = firma; this.dove.set(x, z)
    const n = ASPETTO.suolo || 128, r = this.ap.r, y = this.ap.altezza(x, z), k = LATO / n; x = Math.round(x / k) * k; z = Math.round(z / k) * k
    this.rt ??= new THREE.WebGLRenderTarget(n * 2, n, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false })
    this.scena.clear(); for (const o of pezzi) { const q = new THREE.Mesh(o.geometry, this.m); q.matrixAutoUpdate = false; q.matrix.copy(o.matrixWorld); q.matrixWorld.copy(o.matrixWorld); q.frustumCulled = false; this.scena.add(q) }
    this.u.uZero.value = y; this.cam.position.set(x, y + 600, z); this.cam.lookAt(x, y, z); this.cam.updateMatrixWorld()
    const prima = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(), om = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false
    r.setRenderTarget(this.rt); r.setClearColor(0x000000, 0); r.clear(); const auto = r.autoClear; r.autoClear = false
    if (ASPETTO.suolo) { this.rt.viewport.set(0, 0, n, n); r.setRenderTarget(this.rt); r.render(this.scena, this.cam) }
    this.tetti(x, z); if (this.scena.children.length) { this.rt.viewport.set(n, 0, n, n); r.setRenderTarget(this.rt); r.render(this.scena, this.cam) }
    r.autoClear = auto; this.scena.clear(); r.setRenderTarget(prima); r.setClearColor(col, a); r.shadowMap.autoUpdate = om
    LUCE.uSuolo.value = this.rt.texture; LUCE.uSuoloDove.value.set(x, z, y, ASPETTO.suolo ? LATO : -LATO) // sotto zero: valgono solo i tetti
  }
}
