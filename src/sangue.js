// Il sangue: chiazze e strisce che tingono la neve vera (come le tracce: la neve si moltiplica, non si copre), gocce in volo,
// macchie sui vestiti. Tutto a numero chiuso: le più vecchie lasciano il posto alle nuove. Si spegne dal menu.
import * as THREE from 'three'

const QUANTE = 180, GOCCE = 64, caso = (n) => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x) }
/** Quattro disegni in un foglio: schizzo tondo, schizzo con le code, striscia, gocce sparse. Bianco = quanto tinge. */
function foglio() {
  const L = 256, c = document.createElement('canvas'); c.width = c.height = L * 2; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, L * 2, L * 2)
  const macchia = (cx, cy, r, forza, n) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, q = r * (0.78 + 0.22 * caso(n + (i % 40)) + 0.12 * Math.sin(a * 3 + n)); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q) } const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(255,255,255,${forza})`); g.addColorStop(0.7, `rgba(255,255,255,${forza * 0.9})`); g.addColorStop(1, `rgba(255,255,255,${forza * 0.5})`); x.fillStyle = g; x.fill() }
  x.filter = 'blur(1.2px)'
  macchia(128, 128, 62, 1, 1); for (let i = 0; i < 46; i++) { const a = caso(i) * 6.28, d = 60 + caso(i + 50) * 56; macchia(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 1.5 + 9 * caso(i + 90) ** 3, 0.9, i) }
  macchia(384, 80, 40, 1, 7); for (let i = 0; i < 40; i++) { const a = Math.PI / 2 + (caso(i + 3) - 0.5) * 1.1, d = 40 + caso(i + 60) * 120; x.save(); x.translate(384 + Math.cos(a) * d * 0.8, 80 + Math.sin(a) * d); x.rotate(a); x.scale(2.4, 1); macchia(0, 0, 1.6 + 6 * caso(i + 11) ** 2, 0.85, i + 30); x.restore() }
  for (let i = 0; i < 90; i++) { const u = caso(i + 400), y = 256 + 256 * caso(i + 500); x.globalAlpha = 0.25 + 0.4 * caso(i + 7); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(128 + (u + caso(i + 9) - 1) * 92, y, 2 + 11 * caso(i), 34 + 60 * caso(i + 2), 0, 0, 7); x.save(); x.beginPath(); x.rect(0, 256, 256, 256); x.clip(); x.beginPath(); x.ellipse(128 + (u + caso(i + 9) - 1) * 80, y, 2 + 9 * caso(i), 34 + 60 * caso(i + 2), 0, 0, 7); x.fill(); x.restore() } x.globalAlpha = 1
  for (let i = 0; i < 16; i++) macchia(384 + (caso(i + 70) - 0.5) * 170, 384 + (caso(i + 80) - 0.5) * 170, 3 + 11 * caso(i + 90) ** 2, 0.95, i + 60)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t
}

export class Sangue {
  constructor(scena, quota) {
    Object.assign(this, { scena, quota, acceso: true, k: 0, vivi: 0, t: 0 })
    const g = new THREE.InstancedBufferGeometry(), n = 4, P = [], U = [], I = []
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { P.push(i / n - 0.5, 0, j / n - 0.5); U.push(i / n, 1 - j / n) }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2) }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I)
    const attr = (nome, m) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(QUANTE * m), m); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, a); return a }
    this.A = attr('dove', 4); this.H = attr('piano', 4); this.D = attr('come', 4) // dove: x y z giro · piano: pendenza x z, larga, lunga · come: disegno, forza, nascita, –
    g.instanceCount = 0; this.g = g
    const m = this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -5, uniforms: { uF: { value: foglio() }, uT: { value: 0 } },
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'attribute vec4 dove,piano,come; varying vec2 vU; varying vec4 C; varying float D; uniform float uT; void main(){ C=come; vec2 q=position.xz*piano.zw; float c=cos(dove.w),s=sin(dove.w); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vU=uv; vec4 p=viewMatrix*vec4(dove.x+q.x,dove.y+q.x*piano.x+q.y*piano.y+.012,dove.z+q.y,1.); D=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: `varying vec2 vU; varying vec4 C; varying float D; uniform sampler2D uF; uniform float uT;
        void main(){ vec2 o=vec2(mod(C.x,2.),1.-floor(C.x*.5+.01)); float eta=uT-C.z, a=texture2D(uF,(vU*.98+.01+o)*.5).r;
          a*=smoothstep(0.,.25,eta+.08)*C.y*(1.-smoothstep(90.,170.,D)); float k=smoothstep(.12,.5,a), denso=smoothstep(.45,1.,a);
          vec3 c=mix(vec3(.47,.12,.12),vec3(.25,.006,.012),denso); c=mix(c,c*vec3(.8,.75,.8),smoothstep(4.,40.,eta)); // fresco è vivo, poi scurisce
          gl_FragColor=vec4(mix(vec3(.5),c,k*min(1.,C.y*1.4)),1.); }`,
    })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.visible = false; scena.add(this.m)
    this.goccia = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 6, 5), new THREE.MeshStandardMaterial({ color: 0x5a0408, roughness: 0.18, metalness: 0.05 }), GOCCE); this.goccia.frustumCulled = false; this.goccia.count = 0; scena.add(this.goccia); this.volo = []; this.o = new THREE.Object3D()
  }
  /** Una macchia sulla neve. disegno: 0 tonda, 1 con le code, 2 striscia, 3 gocce. */
  macchia(x, z, disegno, larga, lunga = larga, giro = Math.random() * 6.28, forza = 1) {
    if (!this.acceso) return
    const i = this.k++ % QUANTE, e = 0.35, y = this.quota(x, z)
    this.A.setXYZW(i, x, y, z, giro); this.H.setXYZW(i, (this.quota(x + e, z) - this.quota(x - e, z)) / (2 * e), (this.quota(x, z + e) - this.quota(x, z - e)) / (2 * e), larga, lunga); this.D.setXYZW(i, disegno, forza, this.t, 0)
    for (const a of [this.A, this.H, this.D]) { a.addUpdateRange(i * 4, 4); a.needsUpdate = true } this.g.instanceCount = Math.min(QUANTE, this.k); this.m.visible = true
  }
  /** Il colpo che va a segno: gocce nel verso del proiettile e una macchia dove cadono. */
  schizzo(x, y, z, dx, dy, dz, forza = 1) {
    if (!this.acceso) return
    for (let k = 0; k < 12 * forza && this.volo.length < GOCCE; k++) { const v = (1.5 + 4 * Math.random()) * Math.min(1.4, forza); this.volo.push({ x, y, z, vx: dx * v + (Math.random() - 0.5) * 1.6, vy: dy * v + 0.6 + Math.random() * 1.8, vz: dz * v + (Math.random() - 0.5) * 1.6, r: 0.5 + Math.random() * 1.3, segna: k % 3 === 0 }) }
    this.macchia(x + dx * 0.9, z + dz * 0.9, 1, 0.5 + 0.3 * forza, 0.9 + 0.5 * forza, Math.atan2(-dx, dz), 0.85)
  }
  /** Chi scivola lascia la striscia: si chiama a ogni quadro, disegna ogni 45 cm. `S` è la memoria della scia. */
  striscia(S, x, z, forza) {
    if (!this.acceso) return
    if (S.sx === undefined) { S.sx = x; S.sz = z; return }
    const dx = x - S.sx, dz = z - S.sz, l = Math.hypot(dx, dz); if (l < 0.45) return
    if (l < 3 && forza > 0.05) this.macchia(x - dx / 2, z - dz / 2, 2, 0.2 + 0.22 * forza, l * 1.3, Math.atan2(-dx, dz), Math.min(1, 0.3 + forza * 0.7))
    S.sx = x; S.sz = z
  }
  /** Sulla giacca o sui pantaloni di una persona: `posto` è sul corpo com'è a riposo. */
  addosso(maglia, posto, raggio) { const L = maglia?.material?.userData?.sangue; if (!L || !this.acceso) return; const v = L.find((q) => !q.w) ?? L[this.k % 3]; v.set(...posto, raggio) }
  pulisci(maglia) { for (const v of maglia?.material?.userData?.sangue ?? []) v.w = 0 }
  accendi(si) { this.acceso = si; if (!si) { this.k = 0; this.g.instanceCount = 0; this.m.visible = false; this.volo = []; this.goccia.count = 0 } }
  passo(dt) {
    this.t += dt; this.mat.uniforms.uT.value = this.t; const V = this.volo; if (!V.length) { if (this.goccia.count) this.goccia.count = 0; return }
    for (let i = V.length - 1; i >= 0; i--) { const q = V[i]; q.vy -= 9.81 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < this.quota(q.x, q.z)) { if (q.segna) this.macchia(q.x, q.z, 3, 0.22 + 0.15 * q.r, undefined, undefined, 0.9); V[i] = V.at(-1); V.pop() } }
    const o = this.o; V.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.lookAt(q.x + q.vx, q.y + q.vy, q.z + q.vz); o.scale.set(q.r, q.r, q.r * (1 + Math.hypot(q.vx, q.vy, q.vz) * 0.35)); o.updateMatrix(); this.goccia.setMatrixAt(i, o.matrix) }); this.goccia.count = V.length; this.goccia.instanceMatrix.needsUpdate = true
  }
}
