// Il paesaggio naturale di Racines: rocce e massi dove il rilievo vero è aspro, le montagne lontane con le loro
// forme e ombre, il lago dell'innevamento e i torrenti. Dati in public/racines da strumenti/paesaggio.py.
import { qualita } from './qualita.js'
import { CASE_VERE } from './case-vere.js'
import * as THREE from 'three'
import { tramaRoccia, tramaRumore, tramaChiome } from './paesaggio-trame.js'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

/** Il laghetto per l'innevamento sopra la Rinneralm: contorno letto dalla mappa vista dall'alto. Quota dell'acqua in metri. */
const LAGO = [[376, 425], [408, 423], [436, 430], [464, 442], [490, 462], [510, 486], [529, 513], [519, 520], [497, 522], [466, 519], [432, 519], [404, 514], [386, 501], [375, 476], [370, 446]]
const QUOTA_LAGO = 1869.4

export async function scaricaPaesaggio(base) {
  const [J, g] = await Promise.all([fetch(base + 'paesaggio.json').then((r) => r.json()), fetch(base + 'paesaggio.dat').then((r) => r.arrayBuffer())])
  const primi = new Uint8Array(g, 0, 2), b = primi[0] === 0x1f && primi[1] === 0x8b ? await new Response(new Blob([g]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : g
  const n = J.fine.w * J.fine.h, L = J.lontano.w, res = new Int8Array(b, 0, n), roccia = new Uint8Array(b, n, n)
  const d = new DataView(b, 2 * n, L * L * 2), q = new Uint16Array(L * L) // differenze nei due versi: si rifanno le somme
  for (let j = 0; j < L; j++) { let s = 0; for (let i = 0; i < L; i++) { s = (s + d.getUint16((j * L + i) * 2, true)) & 0xffff; q[j * L + i] = (s + (j ? q[(j - 1) * L + i] : 0)) & 0xffff } }
  return { J, res, roccia, q, ombra: new Uint8Array(b, 2 * n + L * L * 2, L * L) }
}

// ───────── Pezzi di shader in comune: pietra, cenge innevate, marmo
export const GLSL_ROCCIA = /* glsl */`
  uniform sampler2D uRoccia, uRumore;
  // le zone di marmo chiaro: le Cime Bianche (Ratschinger Weißen) e le Cime Bianche di Telves
  float marmo(vec2 p){ return max(1.-smoothstep(900.,1900.,length((p-vec2(-7200.,-2250.))*vec2(1.,1.25))), 1.-smoothstep(500.,1300.,length((p-vec2(3400.,-7750.))*vec2(.7,1.2)))); }
  // la trama di roccia proiettata dai tre lati, con gli strati un poco inclinati: x chiaro/scuro, y tenuta della neve
  vec2 sasso(vec3 p, vec3 n, float s, out vec3 dn){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5;
    float su=p.y+.23*p.x+.11*p.z;
    vec4 a=texture2D(uRoccia,vec2(p.z,su)*s), b=texture2D(uRoccia,p.xz*s*.9+.37), c=texture2D(uRoccia,vec2(p.x,su)*s+.61);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return vec2(a.r*w.x+b.r*w.y+c.r*w.z, a.a*w.x+b.a*w.y+c.a*w.z);
  }
  float cengiaNeve(float tiene, float ny){ return smoothstep(.43,.55,(tiene-.5)*.8+(ny-.53)*.85+.35); }
  vec3 pietra(float t, float m, float v){
    vec3 bruno=mix(vec3(.085,.080,.080),vec3(.315,.285,.25),smoothstep(.2,.8,t));
    bruno=mix(bruno,bruno*vec3(1.10,1.0,.82),smoothstep(.52,.78,v));                    // ruggine e licheni
    return mix(bruno,mix(vec3(.19,.19,.20),vec3(.55,.53,.48),smoothstep(.2,.78,t)),m);
  }`

export class Paesaggio {
  constructor(ap, dati) {
    this.ap = ap; this.D = dati; const M = ap.M
    this.x0 = M.x0; this.z0 = M.z0; this.p = dati.J.fine.passo; this.w = dati.J.fine.w; this.h = dati.J.fine.h
    this.res = dati.res; this.roc = dati.roccia; this.prato = new Uint8Array(this.w * this.h)
    // intorno alle case vere non ci sono pareti: le scarpate degli sbancamenti, ripide nel modello del terreno, sono prati
    for (const [x, z, largo, fondo] of CASE_VERE) this.sgombra(x, z, Math.max(largo, fondo) / 2 + 30)
    const L = dati.J.lontano; this.LW = L.w; this.LP = L.passo; this.L0 = L.x0
    this.lon = new Float32Array(L.w * L.w); const h0 = M.h0
    for (let k = 0; k < this.lon.length; k++) this.lon[k] = dati.q[k] + 500 - h0
    this.liscia(this.lon, L.w) // le quote lontane sono al metro: senza questo passaggio i pendii verrebbero a gradini
    this.sponde()
    this.U = { uRoccia: { value: tramaRoccia() }, uRumore: { value: tramaRumore() }, uChiome: { value: tramaChiome() }, uMappa: { value: null }, uLontano: { value: null },
      uMappaDa: { value: new THREE.Vector2(this.x0 - this.p / 2, this.z0 - this.p / 2) }, uMappaDim: { value: new THREE.Vector2(this.w * this.p, this.h * this.p) }, uLago: { value: new THREE.Vector2(...this.centro) },
      uLonDa: { value: L.x0 - L.passo / 2 }, uLonDim: { value: L.w * L.passo }, uTempo: { value: 0 } }
    this.massiPer = new Map(); this.ultimo = new THREE.Vector2(1e9, 0)
  }

  sgombra(x, z, r) {
    const { x0, z0, p, w, h } = this
    for (let j = Math.max(0, Math.ceil((z - r - z0) / p)); j <= Math.min(h - 1, (z + r - z0) / p); j++) for (let i = Math.max(0, Math.ceil((x - r - x0) / p)); i <= Math.min(w - 1, (x + r - x0) / p); i++) {
      const t = Math.min(1, Math.max(0, (Math.hypot(x0 + i * p - x, z0 + j * p - z) - r * 0.6) / (r * 0.4))), k = j * w + i
      this.roc[k] *= t; this.res[k] *= t; if (t < 0.5) this.prato[k] = 1
    }
  }

  liscia(q, w) {
    const t = new Float32Array(q)
    for (let j = 0; j < w; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; t[k] = (q[k - 1] + 2 * q[k] + q[k + 1]) / 4 }
    for (let j = 1; j < w - 1; j++) for (let i = 0; i < w; i++) { const k = j * w + i; q[k] = (t[k - w] + 2 * t[k] + t[k + w]) / 4 }
  }

  // ───────── La roccia vicina
  /** Toglie roccia e gradoni da un cerchio (spiazzi di rifugi e stazioni). */
  piana(x, z, r, sfuma) {
    const p = this.p
    for (let j = Math.max(0, Math.floor((z - r - sfuma - this.z0) / p)); j <= Math.min(this.h - 1, Math.ceil((z + r + sfuma - this.z0) / p)); j++) for (let i = Math.max(0, Math.floor((x - r - sfuma - this.x0) / p)); i <= Math.min(this.w - 1, Math.ceil((x + r + sfuma - this.x0) / p)); i++) {
      const k = smooth(r, r + sfuma, Math.hypot(this.x0 + i * p - x, this.z0 + j * p - z)), c = j * this.w + i
      this.res[c] *= k; this.roc[c] *= k
    }
  }
  /** Quanto è roccia (0–1) in questo punto della zona vicina. */
  roccia(x, z) {
    const u = (x - this.x0) / this.p, v = (z - this.z0) / this.p; if (u < 0 || v < 0 || u >= this.w - 1 || v >= this.h - 1) return 0
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * this.w + i, q = this.roc
    return ((q[k] * (1 - a) + q[k + 1] * a) * (1 - b) + (q[k + this.w] * (1 - a) + q[k + this.w + 1] * a) * b) / 255
  }
  /** Quello che il terreno vero ha in più della griglia di 5 m: gradoni del modello a 2,5 m e spuntoni sulle rocce. Mai in pista. */
  scabro(x, z, margine) {
    if (margine > -1) return 0
    const u = (x - this.x0) / this.p, v = (z - this.z0) / this.p; if (u < 0 || v < 0 || u >= this.w - 1 || v >= this.h - 1) return 0
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * this.w + i, W = this.w, r = this.res, q = this.roc
    const res = ((r[k] * (1 - a) + r[k + 1] * a) * (1 - b) + (r[k + W] * (1 - a) + r[k + W + 1] * a) * b) * 0.1
    const roc = ((q[k] * (1 - a) + q[k + 1] * a) * (1 - b) + (q[k + W] * (1 - a) + q[k + W + 1] * a) * b) / 255
    if (roc < 0.04 && res === 0) return 0
    let punte = 0
    if (roc >= 0.04) { const c1 = 1 - Math.abs(rumore(x / 9.5 + 3, z / 9.5) * 2 - 1), c2 = 1 - Math.abs(rumore(x / 4.3, z / 4.3 + 9) * 2 - 1); punte = (c1 * c1 * 1.7 + c2 * 0.55 - 0.9) * Math.min(1, roc * 1.3) }
    return (res + punte) * smooth(-1, -7, margine)
  }

  // ───────── La carta della zona vicina: roccia, piste (quanto sei dentro e a che distanza dal mezzo), pietrisco
  carta() {
    const { w, h, p, x0, z0 } = this, n = w * h, d = new Uint8Array(n * 4), meglio = new Float32Array(n).fill(-99), lato = new Float32Array(n)
    for (const pista of this.ap.M.piste) for (let k = 0; k + 1 < pista.p.length; k++) {
      const [ax, az] = pista.p[k], [bx, bz] = pista.p[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.2) continue
      const tx = (bx - ax) / L, tz = (bz - az) / L, m = pista.w / 2 + 7
      for (let j = Math.max(0, Math.floor((Math.min(az, bz) - m - z0) / p)); j <= Math.min(h - 1, Math.ceil((Math.max(az, bz) + m - z0) / p)); j++) for (let i = Math.max(0, Math.floor((Math.min(ax, bx) - m - x0) / p)); i <= Math.min(w - 1, Math.ceil((Math.max(ax, bx) + m - x0) / p)); i++) {
        const dx = x0 + i * p - ax, dz = z0 + j * p - az, t = Math.min(L, Math.max(0, dx * tx + dz * tz)), ex = dx - tx * t, ez = dz - tz * t, D = Math.hypot(ex, ez), dentro = pista.w / 2 - D, c = j * w + i
        if (dentro > meglio[c]) { meglio[c] = dentro; lato[c] = D * Math.sign(ex * tz - ez * tx || 1) }
      }
    }
    // il pietrisco: sotto le rocce, verso valle, spuntano sassi (nel canale della roccia lo zero vuol dire prato: niente pareti)
    const somma = new Float32Array(n), sfoca = new Float32Array(n), R = 7
    for (let j = 0; j < h; j++) { let s = 0; for (let i = -R; i < w; i++) { if (i + R < w) s += this.roc[j * w + i + R]; if (i - R - 1 >= 0) s -= this.roc[j * w + i - R - 1]; if (i >= 0) somma[j * w + i] = s / (2 * R + 1) } }
    for (let i = 0; i < w; i++) { let s = 0; for (let j = -R; j < h; j++) { if (j + R < h) s += somma[(j + R) * w + i]; if (j - R - 1 >= 0) s -= somma[(j - R - 1) * w + i]; if (j >= 0) sfoca[j * w + i] = s / (2 * R + 1) } }
    this.pietrisco = sfoca
    for (let c = 0; c < n; c++) { d[c * 4] = this.prato[c] ? 0 : 16 + (this.roc[c] * 239) / 255; d[c * 4 + 1] = Math.max(0, Math.min(255, (meglio[c] + 6) * 25.5)); d[c * 4 + 2] = Math.max(0, Math.min(255, (lato[c] / 48 + 0.5) * 255)); d[c * 4 + 3] = Math.min(255, sfoca[c] * 2.2) }
    const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat)
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
    this.U.uMappa.value = t
  }

  // ───────── Il lago
  /** Distanza dal bordo del lago: negativa dentro. */
  riva(x, z) {
    const P = this.contorno; let d = 1e9, dentro = false
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [ax, az] = P[j], [bx, bz] = P[i], ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)))
      d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t))
      if ((az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * ex) dentro = !dentro
    }
    return dentro ? -d : d
  }
  sponde() {
    const c = new THREE.CatmullRomCurve3(LAGO.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')
    this.contorno = c.getSpacedPoints(64).slice(0, -1).map((v) => [v.x, v.z])
    this.centro = this.contorno.reduce((s, [x, z]) => [s[0] + x / this.contorno.length, s[1] + z / this.contorno.length], [0, 0])
    this.livello = QUOTA_LAGO - this.ap.M.h0
  }
  /** Scava la conca e alza l'argine dove il terreno è più basso dell'acqua (nel rilievo del 2,5 m il bacino è a metà). */
  scava() {
    const M = this.ap.M, q = this.ap.q, H = this.livello, xs = LAGO.map((a) => a[0]), zs = LAGO.map((a) => a[1])
    for (let j = Math.floor((Math.min(...zs) - 34 - M.z0) / M.passo); j <= Math.ceil((Math.max(...zs) + 34 - M.z0) / M.passo); j++) for (let i = Math.floor((Math.min(...xs) - 34 - M.x0) / M.passo); i <= Math.ceil((Math.max(...xs) + 34 - M.x0) / M.passo); i++) {
      const x = M.x0 + i * M.passo, z = M.z0 + j * M.passo, k = smooth(-1, -6, this.ap.piste.vicina(x, z).margine), d = this.riva(x, z), c = j * M.w + i
      if (k <= 0) continue
      const t = d < 0 ? H - Math.min(2.8, 0.5 - d * 0.22) : d < 5 ? Math.max(q[c], H + 1.1 * smooth(-0.5, 3, d)) : Math.max(q[c], H + 1.1 - (d - 5) * 0.42)
      q[c] += (t - q[c]) * k
    }
    this.piana(this.centro[0], this.centro[1], 85, 25)
  }
  lago() {
    const P = this.contorno, [cx, cz] = this.centro, anelli = [-2.5, 0, 2.5, 5.5, 10, 18, 30], n = P.length, pos = [], riva = [], idx = []
    for (const d of anelli) for (const [x, z] of P) { const L = Math.hypot(cx - x, cz - z) || 1, t = Math.min(0.96, d / L); pos.push(x + (cx - x) * t, this.livello, z + (cz - z) * t); riva.push(d) }
    pos.push(cx, this.livello, cz); riva.push(45)
    for (let a = 0; a + 1 < anelli.length; a++) for (let i = 0; i < n; i++) { const p = a * n + i, q = a * n + (i + 1) % n, r = p + n, s = q + n; idx.push(p, r, q, q, r, s) }
    for (let i = 0; i < n; i++) idx.push((anelli.length - 1) * n + i, pos.length / 3 - 1, (anelli.length - 1) * n + (i + 1) % n)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('riva', new THREE.Float32BufferAttribute(riva, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx)
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.008, 0.062, 0.070), roughness: 0.06, metalness: 0, envMapIntensity: 1.7, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => {
      s.uniforms.uRumore = this.U.uRumore; s.uniforms.uTempo = this.U.uTempo
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float riva; varying float vR; varying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=riva; vM=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRumore; uniform float uTempo; varying float vR; varying vec3 vM;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec4 r1=texture2D(uRumore,vM.xz/61.), r2=texture2D(uRumore,vM.xz/15.);
          float ghiaccio=smoothstep(9.5,5.5,vR+(r1.r-.5)*16.+(r2.g-.5)*4.), orlo=smoothstep(3.4,1.6,vR+(r2.r-.5)*5.);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.40,.49)*(.85+.3*r2.b),ghiaccio);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),orlo);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.32,ghiaccio),.9,orlo);')
        .replace('#include <normal_fragment_maps>', `
          { vec2 w=(texture2D(uRumore,vM.xz/17.+uTempo*vec2(.011,.008)).rg+texture2D(uRumore,vM.xz/7.-uTempo*vec2(.009,.015)).ba-1.)*.075*(1.-ghiaccio);
            normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz); }`)
    }
    const acqua = new THREE.Mesh(g, m); acqua.receiveShadow = true; this.ap.scena.add(acqua)
    // la recinzione sull'argine
    const posti = [], fili = []
    for (let i = 0; i <= n; i++) {
      const [x, z] = P[i % n], L = Math.hypot(x - cx, z - cz) || 1, px = x + (x - cx) / L * 4.2, pz = z + (z - cz) / L * 4.2
      posti.push(this.ap.piste.vicina(px, pz).margine < -2 ? [px, this.ap.altezza(px, pz), pz] : null)
    }
    for (let i = 0; i < n; i++) if (posti[i] && posti[i + 1]) for (const su of [0.55, 1.05]) fili.push(posti[i][0], posti[i][1] + su, posti[i][2], posti[i + 1][0], posti[i + 1][1] + su, posti[i + 1][2])
    const veri = posti.slice(0, n).filter(Boolean), legno = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.9 })
    const pali = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.085, 1.25, 5).translate(0, 0.5, 0), legno, veri.length), o = new THREE.Object3D()
    veri.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); pali.setMatrixAt(i, o.matrix) })
    pali.castShadow = true; pali.computeBoundingSphere()
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(fili, 3))
    this.ap.scena.add(pali, new THREE.LineSegments(f, new THREE.LineBasicMaterial({ color: 0x3a2c22 })))
  }

  // ───────── I torrenti: dove l'acqua scende davvero sul rilievo, qua e là coperti di neve
  torrenti() {
    const ap = this.ap, dentro = (x, z) => x > ap.min[0] && x < ap.max[0] && z > ap.min[1] && z < ap.max[1], blocchi = new Map()
    for (const r of this.D.J.torrenti) {
      const P = []
      for (let i = 0; i + 1 < r.length; i++) { const [ax, az, aw] = r[i], [bx, bz, bw] = r[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4.5)); for (let k = 0; k < n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n, aw + (bw - aw) * k / n]) }
      P.push(r[r.length - 1])
      let lun = caso(r[0][0], r[0][1]) * 500, prima = null
      for (let i = 0; i < P.length; i++) {
        const [x, z, w] = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L
        lun += i ? Math.hypot(x - P[i - 1][0], z - P[i - 1][1]) : 0
        const vicino = dentro(x, z), libero = !vicino || (ap.piste.vicina(x, z).margine < -1.5 && !ap.paese?.occupato(x, z) && this.riva(x, z) > 6), qui = []
        for (const l of [-1, 0, 1]) { const px = x + nx * l * w * 1.5, pz = z + nz * l * w * 1.5; qui.push(px, (vicino ? ap.altezza(px, pz) + (l ? 0.22 : 0.12) : this.quotaLontana(px, pz) + 0.8), pz) }
        const chiave = Math.floor(x / 900) * 4096 + Math.floor(z / 900); let B = blocchi.get(chiave); if (!B) blocchi.set(chiave, (B = { pos: [], dat: [], idx: [] }))
        if (prima && (libero || prima.libero)) {
          const k = B.pos.length / 3
          B.pos.push(...prima.qui, ...qui); for (const [t, s] of [[prima.lun, prima.libero], [lun, libero]]) for (const l of [-1, 0, 1]) B.dat.push(l, t, s ? 1 : 0)
          for (const c of [0, 1]) B.idx.push(k + c, k + 3 + c, k + c + 1, k + c + 1, k + 3 + c, k + 4 + c)
        }
        prima = { qui, lun, libero }
      }
    }
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.010, 0.040, 0.055), roughness: 0.16, metalness: 0, envMapIntensity: 1.1, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })
    m.onBeforeCompile = (s) => {
      s.uniforms.uRumore = this.U.uRumore
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 corso; varying vec3 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=corso;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRumore; varying vec3 vC;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec4 r1=texture2D(uRumore,vec2(vC.y/150.,.31)), r2=texture2D(uRumore,vec2(vC.y/23.,vC.x*.21+.6));
          float a=abs(vC.x)+(r2.r-.5)*.85+(r1.g-.5)*.4;
          float scoperto=smoothstep(.36,.5,r1.r+(r2.g-.5)*.35);                 // i ponti di neve
          float acqua=(1.-smoothstep(.26,.46,a))*scoperto, sponda=(1.-smoothstep(.46,.92,a))*(.3+.5*scoperto);
          diffuseColor.rgb=mix(vec3(.30,.41,.57),diffuseColor.rgb,acqua/max(.001,max(acqua,sponda)));
          diffuseColor.a=max(acqua,sponda*.7)*step(.5,vC.z)*smoothstep(1.,.85,abs(vC.x));`)
    }
    for (const B of blocchi.values()) {
      if (!B.idx.length) continue
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setAttribute('corso', new THREE.Float32BufferAttribute(B.dat, 3)); g.setIndex(B.idx); g.computeVertexNormals(); g.computeBoundingSphere()
      const no = g.attributes.normal; for (let i = 0; i < no.count; i++) if (no.getY(i) < 0) no.setXYZ(i, -no.getX(i), -no.getY(i), -no.getZ(i))
      const o = new THREE.Mesh(g, m); o.renderOrder = 1; this.ap.scena.add(o)
    }
  }

  // ───────── Le montagne lontane: rilievo vero a 25 m vicino, poi 50 e 100; forme e ombre punto per punto dalla carta
  quotaLontana(x, z) {
    const w = this.LW, u = Math.min(w - 1.001, Math.max(0, (x - this.L0) / this.LP)), v = Math.min(w - 1.001, Math.max(0, (z - this.L0) / this.LP)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * w + i, q = this.lon
    return (q[k] * (1 - a) + q[k + 1] * a) * (1 - b) + (q[k + w] * (1 - a) + q[k + w + 1] * a) * b
  }
  cartaLontana() {
    const w = this.LW, q = this.lon, d = new Uint8Array(w * w * 4), P = this.LP, media = new Float32Array(w * w), riga = new Float32Array(w * w), R = 3
    for (let j = 0; j < w; j++) { let s = 0; for (let i = -R; i < w; i++) { s += q[j * w + Math.min(w - 1, i + R)] * (i + R < w ? 1 : 0); if (i - R - 1 >= 0) s -= q[j * w + i - R - 1]; if (i >= 0) riga[j * w + i] = s / (Math.min(w - 1, i + R) - Math.max(0, i - R) + 1) } }
    for (let i = 0; i < w; i++) { let s = 0; for (let j = -R; j < w; j++) { if (j + R < w) s += riga[(j + R) * w + i]; if (j - R - 1 >= 0) s -= riga[(j - R - 1) * w + i]; if (j >= 0) media[j * w + i] = s / (Math.min(w - 1, j + R) - Math.max(0, j - R) + 1) } }
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, a = q[k - (i > 0 ? 1 : 0)] - q[k + (i < w - 1 ? 1 : 0)], b = q[k - (j > 0 ? w : 0)] - q[k + (j < w - 1 ? w : 0)], c = 2 * P, l = Math.hypot(a, b, c)
      d[k * 4] = (a / l * 0.5 + 0.5) * 255; d[k * 4 + 1] = (b / l * 0.5 + 0.5) * 255
      d[k * 4 + 2] = Math.max(0, Math.min(255, 128 + (q[k] - media[k]) * 11))  // creste (sopra) e canaloni (sotto)
      d[k * 4 + 3] = this.D.ombra[k]
    }
    const t = new THREE.DataTexture(d, w, w, THREE.RGBAFormat)
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
    this.U.uLontano.value = t
  }
  materialeMontagne() {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.55 })
    m.onBeforeCompile = (s) => {
      for (const n of ['uRoccia', 'uRumore', 'uChiome', 'uLontano', 'uLonDa', 'uLonDim']) s.uniforms[n] = this.U[n]
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float alberi; varying vec3 vM; varying float vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=position; vB=alberi;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM; varying float vB; uniform sampler2D uLontano, uChiome; uniform float uLonDa, uLonDim;
        ${GLSL_ROCCIA}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec4 l=texture2D(uLontano,(vM.xz-uLonDa)/uLonDim);
          vec3 n0; n0.xz=l.rg*2.-1.; n0.y=sqrt(max(.04,1.-dot(n0.xz,n0.xz)));
          float dst=length(vViewPosition), cresta=l.b-.5;
          vec4 r1=texture2D(uRumore,vM.xz/610.), r2=texture2D(uRumore,vM.xz/137.);
          float mm=marmo(vM.xz);
          float roccia=smoothstep(.215,.33,1.-n0.y+(r2.r-.5)*.12+(r1.g-.5)*.08+cresta*.24+mm*.055)*(1.-.72*vB);
          vec3 neve=vec3(.80,.85,.94)*(.93+.14*r2.g)*(1.+cresta*.05), col=neve, dn=vec3(0.);
          if(roccia>.002){
            vec3 d1,d2, pm=vM+vec3(0.,(r1.r-.5)*130.+(r2.a-.5)*30.,0.); vec2 a=sasso(pm,n0,1./330.,d1), b=sasso(pm,n0,1./85.,d2);
            float nv=cengiaNeve(a.y*.62+b.y*.38-cresta*.34, n0.y);
            col=mix(neve,pietra(a.x*.55+b.x*.45,mm,r1.b),roccia*(1.-nv)); dn=(d1+d2*.7)*roccia;
          }
          // canaloni e schiene: la neve non è un lenzuolo liscio
          col*=1.-.10*smoothstep(.02,-.22,cresta)*vec3(1.,.75,.4);
          vec4 ch=texture2D(uChiome,vM.xz/137.+r2.ba*.08);
          float fitto=clamp(vB*(1.12-roccia*.3)+(r2.b-.5)*.45*step(.03,vB),0.,1.)*step(.02,vB);
          float chioma=smoothstep(.95-fitto*.93,1.09-fitto*.93,ch.r+.02)*step(.03,fitto);
          chioma=mix(chioma,fitto*clamp(.62+1.5*(texture2D(uRumore,vM.xz/290.).a-.34),.25,1.),smoothstep(1500.,3800.,dst));   // lontano: macchie, non vernice
          col=mix(col,mix(vec3(.008,.019,.017),vec3(.070,.098,.098),ch.g*ch.g*.75+r2.a*.28),chioma*.97);
          diffuseColor.rgb=col;`)
        .replace('#include <normal_fragment_maps>', `
          { vec3 nn=normalize(n0+dn*1.25+vec3(r2.r-.5,0.,r2.g-.5)*.13*(1.-chioma));
            normal=normalize((viewMatrix*vec4(nn,0.)).xyz); }`)
        .replace('#include <opaque_fragment>', `
          outgoingLight-=reflectedLight.directDiffuse*l.a*.86;              // le ombre delle montagne
          outgoingLight+=vec3(.004,.012,.035)*l.a*(1.-roccia);
          #include <opaque_fragment>`)
    }
    return m
  }
  *montagne() { // un pezzo per volta
    this.cartaLontana()
    const ap = this.ap, m = this.materialeMontagne(), H0 = ap.M.h0
    const dentro = (x, z, k) => x > ap.min[0] + k && x < ap.max[0] - k && z > ap.min[1] + k && z < ap.max[1] - k
    const bosco = (x, z) => {
      const vero = ap.coperto(x, z); if (vero >= 0) return vero
      const quota = this.quotaLontana(x, z) + H0, macchia = rumore(x / 300 + 5, z / 300) * 0.6 + rumore(x / 90, z / 90 + 2) * 0.4
      return smooth(2150, 1900, quota + 200 * (rumore(x / 420, z / 420) - 0.5)) * smooth(0.3, 0.55, macchia) * smooth(1180, 1350, quota)
    }
    this.pezzi = []
    for (const [passo, mezzo, buco, seguente, B] of [[25, 3600, 0, 50, 48], [50, 6400, 3600, 100, 64], [100, 12800, 6400, 0, 64]]) {
      const n = (2 * mezzo) / passo
      const salta = (x, z) => (buco ? Math.abs(x + passo / 2) < buco && Math.abs(z + passo / 2) < buco : dentro(x, z, 40) && dentro(x + passo, z + passo, 40))
      for (let bj = 0; bj < n; bj += B) for (let bi = 0; bi < n; bi += B) {
        const pos = [], nor = [], alb = [], idx = [], nodo = new Map()
        const v = (i, j) => {
          const chiave = j * (n + 1) + i; let k = nodo.get(chiave); if (k !== undefined) return k
          const x = -mezzo + i * passo, z = -mezzo + j * passo; let y = this.quotaLontana(x, z)
          // sul bordo dell'anello i punti di troppo stanno sulla retta dell'anello dopo: niente fessure
          if (seguente && (i === 0 || i === n) && (z + mezzo) % seguente) y = (this.quotaLontana(x, z - passo) + this.quotaLontana(x, z + passo)) / 2
          if (seguente && (j === 0 || j === n) && (x + mezzo) % seguente) y = (this.quotaLontana(x - passo, z) + this.quotaLontana(x + passo, z)) / 2
          if (!buco && dentro(x, z, 0)) y -= dentro(x, z, 30) ? 45 : 5 // sotto la neve vicina non deve spuntare
          const a = this.quotaLontana(x - passo, z) - this.quotaLontana(x + passo, z), b = this.quotaLontana(x, z - passo) - this.quotaLontana(x, z + passo), l = Math.hypot(a, b, 2 * passo)
          k = pos.length / 3; nodo.set(chiave, k); pos.push(x, y, z); nor.push(a / l, 2 * passo / l, b / l); alb.push(bosco(x, z)); return k
        }
        for (let j = bj; j < Math.min(n, bj + B); j++) for (let i = bi; i < Math.min(n, bi + B); i++) {
          if (salta(-mezzo + i * passo, -mezzo + j * passo)) continue
          const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); idx.push(a, c, b, b, c, d)
        }
        if (!idx.length) continue
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('alberi', new THREE.Float32BufferAttribute(alb, 1)); g.setIndex(idx); g.computeBoundingSphere()
        const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; ap.scena.add(o); this.pezzi.push(o); yield
      }
    }
  }

  // ───────── Massi e spuntoni: dove il rilievo vero è roccia, e sparsi subito sotto
  massi() {
    const forme = [1, 2, 3].map((seme) => {
      const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new THREE.Vector3()
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.62 + 0.75 * caso(Math.round(v.x * 40) + seme * 17 + Math.round(v.y * 40) * 3.1, Math.round(v.z * 40) - seme); p.setXYZ(i, v.x * k * 1.15, v.y * k * (seme === 3 ? 1.05 : 0.72), v.z * k) }
      g.deleteAttribute('uv'); g.computeVertexNormals(); return g
    })
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.5 })
    m.onBeforeCompile = (s) => {
      s.uniforms.uRoccia = this.U.uRoccia; s.uniforms.uRumore = this.U.uRumore
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM, vW, vT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=(instanceMatrix*vec4(position,1.)).xyz; vW=normalize(mat3(instanceMatrix)*normal); vT=normalize(mat3(instanceMatrix)*position);')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM, vW, vT;\n${GLSL_ROCCIA}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 dn; vec3 nw=normalize(vW); vec2 s=sasso(vM,nw,1./5.5,dn);
          vec4 rr=texture2D(uRumore,vM.xz/7.);
          float nv=smoothstep(.5,.78,nw.y*.55+vT.y*.45+(s.y-.5)*.9+(rr.g-.5)*.7);
          diffuseColor.rgb=mix(pietra(s.x,marmo(vM.xz),rr.b),vec3(.82,.87,.95)*(.94+.1*rr.r),nv);`)
        .replace('#include <normal_fragment_maps>', 'normal=normalize(mix(normal+(viewMatrix*vec4(dn,0.)).xyz*1.1, (viewMatrix*vec4(normalize(vec3(vT.x*.6,1.,vT.z*.6)),0.)).xyz, nv*.75));')
    }
    // per ogni forma un gruppo vicino, che fa ombra, e uno lontano che non la fa
    this.gruppi = [...forme, ...forme].map((g, k) => { const o = new THREE.InstancedMesh(g, m, k < 3 ? 90 : 380); o.count = 0; o.castShadow = k < 3; o.receiveShadow = true; o.frustumCulled = false; this.ap.scena.add(o); return o })
  }
  semina(i, j) {
    const chiave = j * 4096 + i; let f = this.massiPer.get(chiave); if (f) return f
    const ap = this.ap, out = [], P = 4.6, T = 80, x0 = i * T, z0 = j * T, p = {}
    for (let cz = Math.floor(z0 / P); cz * P < z0 + T; cz++) for (let cx = Math.floor(x0 / P); cx * P < x0 + T; cx++) {
      const x = (cx + caso(cx + 3, cz)) * P, z = (cz + caso(cz + 29, cx)) * P
      if (x < x0 || z < z0 || x >= x0 + T || z >= z0 + T) continue
      const u = Math.round((x - this.x0) / this.p), v = Math.round((z - this.z0) / this.p); if (u < 1 || v < 1 || u >= this.w - 1 || v >= this.h - 1) continue
      const roc = this.roc[v * this.w + u] / 255, sotto = this.pietrisco[v * this.w + u] / 255, caccia = caso(cx + 71, cz + 13)
      // a grappoli: un masso non sta mai da solo in mezzo al pendio
      const grappolo = smooth(0.42, 0.68, rumore(x / 31 + 11, z / 31))
      if (caccia >= roc * (0.12 + 0.4 * grappolo) + sotto * 0.55 * grappolo + 0.0016 * grappolo) continue
      ap.piste.vicina(x, z, p); if (p.margine > -6 || ap.paese?.occupato(x, z) || ap.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) || this.riva(x, z) < 9) continue
      if (ap.M.rifugi.some((r) => Math.hypot(r.p[0] - x, r.p[1] - z) < 26)) continue
      if (ap.impianti.some((q) => { const dx = x - q.valle[0], dz = z - q.valle[1], t = dx * q.ux + dz * q.uz; return t > -34 && t < q.L + 34 && Math.abs(dx * q.uz - dz * q.ux) < 8 })) continue
      const s = 0.45 + caso(cx, cz + 57) ** 3 * (1.1 + roc * 2.3)
      out.push(x, ap.altezza(x, z) - s * 0.3, z, s, caso(cx + 8, cz) * 6.283, (caso(cx, cz + 8) - 0.5) * 0.5, Math.floor(caso(cx + 5, cz + 23) * 3))
    }
    f = new Float32Array(out); this.massiPer.set(chiave, f); return f
  }
  /** Rimette i massi attorno a (x, z). Se non è «tutto», prepara al più un riquadro nuovo per volta. */
  aggiornaMassi(x, z, tutto) {
    const T = 80, R = 330 * qualita.ora.massi, o = new THREE.Object3D(), n = [0, 0, 0, 0, 0, 0], lista = []
    for (let j = Math.floor((z - R) / T); j <= Math.floor((z + R) / T); j++) for (let i = Math.floor((x - R) / T); i <= Math.floor((x + R) / T); i++) { const d = Math.hypot((i + 0.5) * T - x, (j + 0.5) * T - z); if (d < R + 57) lista.push([d, i, j]) }
    lista.sort((a, b) => a[0] - b[0])
    let nuovi = 0; this.daFare = false
    for (const [, i, j] of lista) {
      if (!tutto && !this.massiPer.has(j * 4096 + i)) { if (nuovi++) { this.daFare = true; continue } }
      const f = this.semina(i, j)
      for (let k = 0; k < f.length; k += 7) {
        const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d > R || (f[k + 3] < 0.9 && d > 150)) continue
        const t = f[k + 6] + (d < 70 && n[f[k + 6]] < 90 ? 0 : 3), g = this.gruppi[t]; if (n[t] >= g.instanceMatrix.count) continue
        o.position.set(f[k], f[k + 1], f[k + 2]); o.rotation.set(f[k + 5], f[k + 4], f[k + 5] * 0.6); o.scale.setScalar(f[k + 3]); o.updateMatrix(); g.setMatrixAt(n[t]++, o.matrix)
      }
    }
    this.gruppi.forEach((g, t) => { g.count = n[t]; g.instanceMatrix.needsUpdate = true })
  }

  /** Il lago o un masso grosso in mezzo alla strada: il punto da cui allontanarsi. */
  urto(x, z) {
    if (Math.abs(x - this.centro[0]) < 110 && Math.abs(z - this.centro[1]) < 90 && this.riva(x, z) < 1) return this.centro
    const f = this.massiPer.get(Math.floor(z / 80) * 4096 + Math.floor(x / 80)); if (!f) return null
    for (let k = 0; k < f.length; k += 7) if (f[k + 3] > 1.5 && Math.abs(f[k] - x) < f[k + 3] * 0.6 && Math.abs(f[k + 2] - z) < f[k + 3] * 0.6) return [f[k], f[k + 2]]
    return null
  }

  *costruisci() { yield* this.montagne(); this.massi(); yield; this.lago(); this.torrenti() }
  aggiorna(x, z, t, tutto) {
    this.U.uTempo.value = t ?? this.U.uTempo.value
    if (tutto || Math.hypot(x - this.ultimo.x, z - this.ultimo.y) > 22) { this.ultimo.set(x, z); this.aggiornaMassi(x, z, tutto) }
    else if (this.daFare) this.aggiornaMassi(x, z)
  }
}
