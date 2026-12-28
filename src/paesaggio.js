// Il paesaggio naturale di Racines: rocce e massi dove il rilievo vero è aspro, le montagne lontane con le loro
// forme e ombre, il lago dell'innevamento e i torrenti. Dati in public/racines da strumenti/paesaggio.py.
import { scaricaOrizzonte, cartaOrizzonte, maglieOrizzonte, quotaOrizzonte } from './orizzonte.js'
import { CASE_VERE } from './case-vere.js'
import * as THREE from 'three'
import { MASSI } from './massi.js'
import { Sagome } from './sagome.js'
import { AFFIORAMENTI, scaricaRocce } from './rocce.js'
import { ACQUA } from './acqua.js'
import { tramaRoccia, tramaRumore, tramaChiome } from './paesaggio-trame.js'
import { PAESAGGIO } from './paesaggio-misure.js'
import { Filari } from './filari.js'
import { RILIEVO, GLSL_ALZA, GLSL_RILIEVO } from './rilievo.js'
import { Lontano } from './lontano.js'
import { GLSL_SCARTO, GLSL_PENDENZE, GLSL_PENDENZE_QUI, pari, sfuma } from './sfumature.js'
import { GLSL_NEVE, tramaNeve } from './trame-neve.js'
import { GLSL_GNEISS, tramaGneiss } from './pietra.js'
import { NEVE_FINE } from './natura.js'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

/** Il laghetto per l'innevamento sopra la Rinneralm: contorno letto dalla mappa vista dall'alto. Quota dell'acqua in metri. */
const LAGO = [[376, 425], [408, 423], [436, 430], [464, 442], [490, 462], [510, 486], [529, 513], [519, 520], [497, 522], [466, 519], [432, 519], [404, 514], [386, 501], [375, 476], [370, 446]]
const QUOTA_LAGO = 1869.4

export async function scaricaPaesaggio(base) {
  const [J, g, orizzonte, rocce] = await Promise.all([fetch(base + 'paesaggio.json').then((r) => r.json()), fetch(base + 'paesaggio.dat').then((r) => r.arrayBuffer()), scaricaOrizzonte(base), scaricaRocce(base)])
  const primi = new Uint8Array(g, 0, 2), b = primi[0] === 0x1f && primi[1] === 0x8b ? await new Response(new Blob([g]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : g
  const n = J.fine.w * J.fine.h, L = J.lontano.w, res = new Int8Array(b, 0, n), roccia = new Uint8Array(b, n, n)
  const d = new DataView(b, 2 * n, L * L * 2), q = new Uint16Array(L * L) // differenze nei due versi: si rifanno le somme
  for (let j = 0; j < L; j++) { let s = 0; for (let i = 0; i < L; i++) { s = (s + d.getUint16((j * L + i) * 2, true)) & 0xffff; q[j * L + i] = (s + (j ? q[(j - 1) * L + i] : 0)) & 0xffff } }
  return { J, res, roccia, q, orizzonte, rocce, ombra: new Uint8Array(b, 2 * n + L * L * 2, L * L) }
}

// ───────── Pezzi di shader in comune: pietra, cenge innevate, marmo
export const GLSL_ROCCIA = GLSL_SCARTO + /* glsl */`
  uniform sampler2D uRoccia, uRumore;
  // le zone di marmo chiaro: le Cime Bianche (Ratschinger Weißen) e le Cime Bianche di Telves
  float marmo(vec2 p){ return max(1.-smoothstep(900.,1900.,length((p-vec2(-7200.,-2250.))*vec2(1.,1.25))), 1.-smoothstep(500.,1300.,length((p-vec2(3400.,-7750.))*vec2(.7,1.2)))); }
  // la trama di roccia proiettata dai tre lati, con gli strati un poco inclinati: x chiaro/scuro, y tenuta della neve
  vec2 sasso(vec3 p, vec3 n, float s, out vec3 dn, vec3 pX, vec3 pY){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; const vec3 SU=vec3(.23,1.,.11);
    float su=p.y+.23*p.x+.11*p.z, sX=dot(pX,SU), sY=dot(pY,SU);
    vec4 a=textureGrad(uRoccia,vec2(p.z,su)*s,vec2(pX.z,sX)*s,vec2(pY.z,sY)*s), b=textureGrad(uRoccia,p.xz*s*.9+.37,pX.xz*s*.9,pY.xz*s*.9), c=textureGrad(uRoccia,vec2(p.x,su)*s+.61,vec2(pX.x,sX)*s,vec2(pY.x,sY)*s);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return vec2(a.r*w.x+b.r*w.y+c.r*w.z, a.a*w.x+b.a*w.y+c.a*w.z);
  }
  vec2 sasso(vec3 p, vec3 n, float s, out vec3 dn){ return sasso(p,n,s,dn,${pari('p')}); }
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
    this.U = { uRoccia: { value: tramaRoccia(PAESAGGIO.tramaRoccia) }, uRumore: { value: tramaRumore() }, uChiome: { value: tramaChiome() }, uMappa: { value: null }, uOrizzonte: { value: null },
      uMappaDa: { value: new THREE.Vector2(this.x0 - this.p / 2, this.z0 - this.p / 2) }, uMappaDim: { value: new THREE.Vector2(this.w * this.p, this.h * this.p) }, uLago: { value: new THREE.Vector2(...this.centro) },
      uTempo: { value: 0 },
      uBosco: { value: this.cartaBosco() }, uBoscoDa: { value: M.bosco.x0 - M.bosco.passo / 2 }, uBoscoDim: { value: M.bosco.w * M.bosco.passo }, uQuota0: { value: h0 } }
    this.ombreFuori = { uMonti: { value: this.U.uRumore.value }, uMontiDove: { value: new THREE.Vector4(0, 1, 0, 40) } } // le riempie src/cielo.js, che nasce prima delle montagne
    this.massiPer = new Map(); this.affioraPer = new Map(); this.sagome = new Sagome(this); this.giroPietre = { x: 1e9, z: 0, coda: [], nuovi: 0 }; this.ultimo = new THREE.Vector2(1e9, 0)
  }

  /** I contorni veri dei boschi, 10 m a punto, per il colore delle montagne. */
  cartaBosco() {
    const w = this.ap.M.bosco.w, t = new THREE.DataTexture(this.ap.selva, w, w, THREE.RedFormat)
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t
  }
  /** Rilegge src/paesaggio-misure.js e src/natura.js. */
  regola() { this.filari?.regola() }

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

  /** Nell'ultima fascia della zona vicina (480 m più 120 di sfumatura) le quote vengono dal modello a 25 m, unito a facce piatte: da lontano si vedevano righe e gradini.
   *  Si ripassa con una curva liscia sugli stessi punti. Dentro, dove il dato è a 2,5 m, e vicino alle piste non cambia niente. */
  *ricuci() {
    const { M, q, piste } = this.ap, w = this.LW, L = this.lon, P = this.LP, p = {}, B = (t) => { const a = 1 - t, u = t * t, v = u * t; return [a * a * a / 6, (3 * v - 6 * u + 4) / 6, (-3 * v + 3 * u + 3 * t + 1) / 6, v / 6] }
    // i nodi si correggono prima (tre giri), così la curva passa dalle quote vere: senza, dorsi e creste perdevano fino a 7 metri
    const i0 = Math.floor((M.x0 - this.L0) / P) - 4, j0 = Math.floor((M.z0 - this.L0) / P) - 4, nx = Math.ceil(M.w * M.passo / P) + 9, nz = Math.ceil(M.h * M.passo / P) + 9, vere = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) vere[j * nx + i] = L[(j0 + j) * w + i0 + i]
    let nodi = vere; for (let g = 0; g < 3; g++) { const n2 = nodi.slice(); for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const c = j * nx + i; let m = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) m += nodi[c + v * nx + u] * (u ? 1 : 4) * (v ? 1 : 4); n2[c] += vere[c] - m / 36 } nodi = n2 }
    const X = Array.from({ length: M.w }, (_, i) => { const u = (M.x0 + i * M.passo - this.L0) / P, k = Math.floor(u); return [k, B(u - k)] })
    for (let j = 0; j < M.h; j++) {
      if (j % 24 === 23) yield
      const dj = Math.min(j, M.h - 1 - j) * M.passo, v = (M.z0 + j * M.passo - this.L0) / P, k = Math.floor(v), Y = B(v - k)
      for (let i = 0; i < M.w; i++) {
        const d = Math.min(dj, Math.min(i, M.w - 1 - i) * M.passo); if (d >= 600) { i = M.w - 1 - Math.ceil(600 / M.passo); continue }
        const [a, x] = X[i]; let h = 0; for (let b = 0; b < 4; b++) { const r = (k - 1 + b - j0) * nx + a - 1 - i0; h += Y[b] * (nodi[r] * x[0] + nodi[r + 1] * x[1] + nodi[r + 2] * x[2] + nodi[r + 3] * x[3]) }
        const n = j * M.w + i; let t = 1 - smooth(480, 600, d); piste.vicina(M.x0 + i * M.passo, M.z0 + j * M.passo, p); t *= smooth(-6, -16, p.margine); q[n] += (h - q[n]) * t
      }
    }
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
      const tx = (bx - ax) / L, tz = (bz - az) / L, w0 = pista.l?.[k] ?? pista.w, cala = pista.l ? (pista.l[k + 1] - w0) / L : 0, m = Math.max(w0, w0 + cala * L) / 2 + 7
      for (let j = Math.max(0, Math.floor((Math.min(az, bz) - m - z0) / p)); j <= Math.min(h - 1, Math.ceil((Math.max(az, bz) + m - z0) / p)); j++) for (let i = Math.max(0, Math.floor((Math.min(ax, bx) - m - x0) / p)); i <= Math.min(w - 1, Math.ceil((Math.max(ax, bx) + m - x0) / p)); i++) {
        const dx = x0 + i * p - ax, dz = z0 + j * p - az, t = Math.min(L, Math.max(0, dx * tx + dz * tz)), ex = dx - tx * t, ez = dz - tz * t, D = Math.hypot(ex, ez), dentro = (w0 + cala * t) / 2 - D, c = j * w + i
        if (dentro > meglio[c]) { meglio[c] = dentro; lato[c] = D * Math.sign(ex * tz - ez * tx || 1) }
      }
    }
    // il pietrisco: sotto le rocce, verso valle, spuntano sassi (nel canale della roccia lo zero vuol dire prato: niente pareti)
    const somma = new Float32Array(n), sfoca = new Float32Array(n), R = 7
    for (let j = 0; j < h; j++) { let s = 0; for (let i = -R; i < w; i++) { if (i + R < w) s += this.roc[j * w + i + R]; if (i - R - 1 >= 0) s -= this.roc[j * w + i - R - 1]; if (i >= 0) somma[j * w + i] = s / (2 * R + 1) } }
    for (let i = 0; i < w; i++) { let s = 0; for (let j = -R; j < h; j++) { if (j + R < h) s += somma[(j + R) * w + i]; if (j - R - 1 >= 0) s -= somma[(j - R - 1) * w + i]; if (j >= 0) sfoca[j * w + i] = s / (2 * R + 1) } }
    this.pietrisco = sfoca
    for (let c = 0; c < n; c++) { d[c * 4] = this.prato[c] ? 0 : 16 + (this.roc[c] * 239) / 255; d[c * 4 + 1] = Math.max(0, Math.min(255, (meglio[c] + 6) * 25.5)); d[c * 4 + 2] = Math.max(0, Math.min(255, (lato[c] / 48 + 0.5) * 255)); d[c * 4 + 3] = Math.min(255, sfoca[c] * 2.2) }
    // attorno alle stazioni degli impianti le scarpate le ha fatte il gatto: neve, non pareti
    for (const I of this.ap.M.impianti) for (const [x, z] of [I.valle, I.monte]) for (let j = Math.max(0, Math.ceil((z - 38 - z0) / p)); j <= Math.min(h - 1, (z + 38 - z0) / p); j++) for (let i = Math.max(0, Math.ceil((x - 38 - x0) / p)); i <= Math.min(w - 1, (x + 38 - x0) / p); i++) { const c = (j * w + i) * 4; d[c] *= smooth(28, 38, Math.hypot(x0 + i * p - x, z0 + j * p - z)) }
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
  // ───────── Le montagne lontane: il rilievo vero a 25 m
  quotaLontana(x, z) {
    const w = this.LW, u = Math.min(w - 1.001, Math.max(0, (x - this.L0) / this.LP)), v = Math.min(w - 1.001, Math.max(0, (z - this.L0) / this.LP)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * w + i, q = this.lon
    return (q[k] * (1 - a) + q[k + 1] * a) * (1 - b) + (q[k + w] * (1 - a) + q[k + w + 1] * a) * b
  }
  /** cinta: le catene oltre il quadrato di 25,6 km, che hanno la loro carta di pendenze e creste (src/orizzonte.js). */
  materialeMontagne(cinta) {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.55 }); m.userData.insieme = [0, 0] // le ombre delle montagne le mette src/luce.js, a ogni ora
    m.onBeforeCompile = (s) => {
      for (const n of ['uRoccia', 'uRumore', 'uChiome', 'uBosco', 'uBoscoDa', 'uBoscoDim', 'uQuota0', 'uOrizzonte']) s.uniforms[n] = this.U[n]
      if (cinta) Object.assign(s.uniforms, this.ombreFuori) // le ombre che le catene si fanno fra loro, da una carta di 120 km
      Object.assign(s.uniforms, RILIEVO, { uNeve: { value: tramaNeve() }, uGneiss: { value: tramaGneiss() }, uNeveFine: NEVE_FINE })
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;' + (cinta ? 'attribute vec2 aCarta; varying vec2 vCarta;' : GLSL_ALZA)).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (cinta ? 'vCarta=aCarta;' : 'transformed.y+=alza_(position);') + ' vM=transformed;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM; ${cinta ? 'uniform sampler2D uOrizzonte; varying vec2 vCarta;' : ''} uniform sampler2D uChiome, uBosco; uniform float uBoscoDa, uBoscoDim, uQuota0;
        ${GLSL_PENDENZE + GLSL_ROCCIA + GLSL_NEVE + GLSL_GNEISS + GLSL_RILIEVO}`)
        .replace('#include <color_fragment>', `#include <color_fragment>${GLSL_PENDENZE_QUI}
          float dst=length(vViewPosition); ${cinta ? 'vec4 L=vec4(0.); { vec4 o=texture2D(uOrizzonte,vCarta); L.w=o.b-.5; L.xy=1.-o.rg*2.; } vec3 n0; n0.xz=-L.xy; n0.y=sqrt(max(.04,1.-dot(n0.xz,n0.xz)));' : 'vec4 L=largo_(vM.xz); vec3 n0=normalize(vec3(-L.x,1.,-L.y));'}
          float acc=L.z, cresta=L.w, quota=vM.y+uQuota0, ripido=1.-n0.y, mm=marmo(vM.xz);   // acc: neve accumulata (canaloni, sottovento) o spazzata (costole)
          // le macchie grandi stanno ferme sul terreno; il disegno fine si allarga a raddoppi con la distanza, così è nitido ovunque e non si ripete mai
          const mat2 GI=mat2(.81,.59,-.59,.81); vec4 r1=(texture2D(uRumore,vM.xz/2310.+.3)+texture2D(uRumore,GI*vM.xz/730.))*.5; r1=(r1-.5)*1.35+.5;
          float kd=max(0.,log2(dst*uPixel/700.)), kb=floor(kd), kf=smoothstep(.3,.7,kd-kb), sm=137.*exp2(kb); if(uFine<.5) kf=step(.5,kf);
          vec4 r2=vec4(0.); if(kf<.995) r2+=texture2D(uRumore,vM.xz/sm)*(1.-kf); if(kf>.005) r2+=texture2D(uRumore,GI*vM.xz/(sm*2.))*kf;
          vec4 r3=texture2D(uRumore,GI*vM.xz/(sm*.27*(1.+step(.5,kf)))+.4);      // grana fine: orli sbriciolati, chiome, neve soffiata fra i sassi
          float orlo=(r3.r-.5)*.55+(r3.a-.5)*.45;
          vec3 dn=vec3(0.); ${cinta ? `
          { // costole e canaloni che scendono: larghi un mezzo grado visti dalle piste, a qualunque distanza
            vec2 u=vec2(vCarta.x*90.+(r1.a-.5)*.5,vM.y/(length(vM.xz)*.42)); vec2 g0=texture2D(uRumore,u).ra, g1=texture2D(uRumore,u+vec2(.012,0.)).ra;
            float forte=smoothstep(.04,.18,ripido), solchi=g0.x-.5+(g0.y-.5)*.6; acc=clamp(-solchi*2.2*forte-cresta*1.1,-1.,1.); vec2 lungo=normalize(vec2(-vM.z,vM.x)); dn.xz-=lungo*dot(g1-g0,vec2(1.,.6))*3.4*forte; n0=normalize(n0+dn); ripido=1.-n0.y; dn=vec3(0.); }` : ''}
          vec3 neve=vec3(.83,.85,.89)*(.95+.10*r2.g)*(1.+cresta*.05), col=neve; float scoperto=0.;
          float ghiaccio=smoothstep(2720.,2980.,quota+(r1.r-.5)*260.)*smoothstep(.02,.09,ripido)*(1.-smoothstep(.17,.26,ripido));      // i ghiacciai: lisci, azzurri dove si rompono
          col=mix(col,vec3(.60,.735,.83),ghiaccio*(.12+.55*smoothstep(.56,.70,r2.b+(ripido-.1)*.8)));
          float alSole=dot(n0.xz,vec2(-.30,.95));
          // i solchi che l'acqua e la neve scavano lungo la massima pendenza: la neve resta dentro, l'erba e il sasso affiorano sui fili. Senza, un versante nudo è una macchia sfocata
          float solco=0.; vec2 dSolco=vec2(0.); if(ripido>.05){ float fi=smoothstep(.35,.65,n0.x*n0.x/(n0.x*n0.x+n0.z*n0.z+1e-4)), storto=(r1.r-.5)*.9+(r2.r-.5)*.10, giu_=vM.y/1700.; vec2 a_=vec2(vM.x/230.+storto,giu_), b_=vec2(vM.z/230.+storto+.37,giu_);
            vec2 aX=vec2(gX_.x/230.,gX_.y/1700.), aY=vec2(gY_.x/230.,gY_.y/1700.), bX=vec2(gX_.z/230.,gX_.y/1700.), bY=vec2(gY_.z/230.,gY_.y/1700.);
            vec2 g0=mix(textureGrad(uRumore,a_,aX,aY).ga,textureGrad(uRumore,b_,bX,bY).ga,fi), g1=mix(textureGrad(uRumore,a_+vec2(.02,0.),aX,aY).ga,textureGrad(uRumore,b_+vec2(.02,0.),bX,bY).ga,fi); float forte=smoothstep(.05,.16,ripido);
            solco=(g0.x*.62+g0.y*.38-.5)*2.*forte; float d_=dot(g1-g0,vec2(.62,.38))*forte; dSolco=vec2(1.-fi,fi)*d_; }
          float nudo=smoothstep(.44,.74, orlo*.30+ripido*1.20+alSole*.58-smoothstep(1500.,2350.,quota)*.36-smoothstep(2300.,2650.,quota)*.6+cresta*.35-acc*.42-solco*.42+(r2.r-.5)*.18+(r1.g-.5)*.30-uFresca.w*.34);   // versanti ripidi al sole: la neve scivola via, resta erba secca
          float roccia=smoothstep(.225,.345,ripido+orlo*.13+(r2.r-.5)*.15+(r1.g-.5)*.08-solco*.045+cresta*.24-acc*.13+mm*.055+smoothstep(2300.,2800.,quota)*.02);
          if(nudo+roccia>.004){ // strati e fratture, nella misura che si legge a questa distanza
            float kr=max(0.,log2(dst*uPixel/80.)), ka=floor(kr), kg=smoothstep(.25,.75,kr-ka), sc=.08*exp2(-ka); if(uFine<.5) kg=step(.5,kg); vec3 g1=vec3(0.),g2=vec3(0.); vec2 v1=vec2(0.),v2=vec2(0.);
            if(kg<.995) v1=strato(vM,n0,sc,g1); if(kg>.005) v2=strato(vM.zyx+9.1,n0.zyx,sc*.5,g2); vec2 st=mix(v1,v2,kg); st.x=(st.x-.48)*1.05+.48+(r3.b-.5)*.28+(r2.r-.5)*.25; dn=mix(g1,g2.zyx,kg)*.85+vec3(r3.g-.5,0.,r3.b-.5)*.35;   // strati appena accennati: da lontano una parete è fatta di spigoli e ombre, non di righe
            vec3 erba=mix(vec3(.088,.066,.042),vec3(.225,.176,.112),smoothstep(.28,.72,r2.b*.55+r3.g*.45)); erba=mix(erba,vec3(.050,.048,.032),smoothstep(.50,.62,r3.a*.45+r2.a*.25+r1.a*.3)*.55)*clamp(1.-1.5*solco,.45,1.6);   // erba secca, rododendri, ghiaia
            float chiazze=smoothstep(.44,.56,nudo*.80+(r2.a-.5)*.12+orlo*.72-solco*.75-acc*.22); col=mix(col,erba,chiazze*(.80+.18*r3.b));
            float nv=smoothstep(.50,.60,n0.y*.72+(st.x-.48)*.42+orlo*.60+acc*.30+solco*.30+(r2.g-.5)*.30+smoothstep(2200.,2900.,quota)*.03+uFresca.w*.16);      // la neve resta su cenge e in canalini
            vec3 sasso_=mix(pietra(st.x,mm,r1.b),tintaSasso(st,mm,r1.b)*vec3(1.02,1.05,1.08),.65); float viva=roccia*(1.-nv); sasso_=mix(sasso_,vec3(dot(sasso_,vec3(.3,.6,.1))),.38); col=mix(col,sasso_,viva);
            scoperto=max(chiazze,viva); dn=dn*roccia*1.7+vec3(r3.r-.5,0.,r3.g-.5)*chiazze*.7;
          }
          col*=1.-.10*smoothstep(.02,-.22,cresta)*(1.-scoperto)*vec3(1.,.75,.4);
          // il bosco: contorni veri dov'è disegnato sulla mappa, più lontano a quota. Verso l'alto si dirada pianta per pianta; nei canaloni passano le valanghe e non cresce
          vec2 bu=(vM.xz-uBoscoDa+(r2.rb-.5)*22.)/uBoscoDim; float fuoriMappa=smoothstep(.485,.498,max(abs(bu.x-.5),abs(bu.y-.5)));
          float limite=1.-smoothstep(1780.,2110.,quota+(r1.r-.5)*300.-cresta*160.+max(0.,acc)*170.);
          float distante=smoothstep(5000.,11000.,dst), tetto_=mix(1330.,1080.,distante); float prati=max((1.-smoothstep(.008,.034,ripido+(r2.r-.5)*.012*(1.-distante)+.010*distante))*(1.-smoothstep(tetto_-80.,tetto_+90.,quota)), smoothstep(.70,.76,r1.b)*(1.-smoothstep(.07,.13,ripido))*(1.-distante));   // fondivalle e malghe sono prati
          float aQuota=limite*(1.-prati)*(1.-smoothstep(.42,.66,acc)*smoothstep(.12,.22,ripido))*(1.-smoothstep(.42,.60,ripido));
          float selva=mix(smoothstep(.35,.65,texture2D(uBosco,bu).r)*(.62+.38*limite),aQuota,fuoriMappa), chioma=0.;
          if(selva>.02){
            float lontano=smoothstep(900.,2300.,dst), fitto=clamp(selva*(1.18-smoothstep(.34,.55,ripido)*.5)+(r2.b-.5)*.30*(1.-lontano),0.,1.)*smoothstep(.02,.12,selva); vec4 ch=vec4(0.);
            if(lontano<1.){ ch=texture2D(uChiome,vM.xz/137.+r2.ba*.08); chioma=smoothstep(.95-fitto*1.02,1.05-fitto*1.02,ch.r+.02)*step(.03,fitto); }
            float punti=smoothstep(.40,.60,fitto*1.12-.06+((r3.a-.5)*1.25+(r2.a-.5)*.12)*(1.-smoothstep(.75,1.,fitto)*.8)*(1.-.75*distante)); chioma=mix(chioma,punti*clamp(.95+.7*(r3.b-.40),mix(.72,.93,distante),1.),lontano);
            chioma=max(chioma,smoothstep(.45,.8,fitto)*.88*(1.-smoothstep(3300.,3900.,dst)));                                     // fra una fila e l'altra è buio, non neve
            col=mix(col,mix(mix(vec3(.010,.014,.010),vec3(.020,.027,.018),lontano),vec3(.050,.056,.032),mix(ch.g*ch.g*.7+r2.a*.35,smoothstep(.3,.75,r3.a*.65+r2.a*.35),lontano)),chioma*(.97-.40*uFresca.x*(.5+r3.b))); scoperto=max(scoperto,chioma); dn=dn*(1.-chioma)+vec3(r3.r-.5,0.,r3.g-.5)*1.1*chioma*lontano*(1.-.65*distante);
          }
          diffuseColor.rgb=col; float spoglia_=scoperto*(1.-chioma);   // i solchi si leggono sull'erba e sul sasso; sulla neve facevano venature da marmo`)
        .replace('#include <normal_fragment_maps>', `
          { vec3 nn=n0+dn+vec3(dSolco.x,0.,dSolco.y)*2.2*spoglia_; if(scoperto<.97){ vec2 pelle=ventata_(vM.xz,dst,.25+.4*max(0.,acc))*.30*(1.-scoperto); nn-=vec3(pelle.x,0.,pelle.y); }
            normal=normalize((viewMatrix*vec4(normalize(nn),0.)).xyz); }`)
      s.fragmentShader = sfuma(s.fragmentShader)
    }
    if (cinta) m.customProgramCacheKey = () => 'cinta'
    return m
  }
  /** Il quadrato vero di 25,6 km in una maglia sola (src/lontano.js), poi le catene vere fino a 60 km (src/orizzonte.js). */
  quotaFuori() { const f = quotaOrizzonte(this.D.orizzonte, this.ap.M.h0), L = -this.L0; return (x, z) => (Math.max(Math.abs(x), Math.abs(z)) < L ? this.quotaLontana(x, z) : f(x, z)) }
  *montagne() { // un pezzo per volta
    const metti = (o) => { this.ap.scena.add(o); this.pezzi.push(o) }; this.pezzi = []; this.lontano = new Lontano(this); yield; for (const o of this.lontano.maglie(this.materialeMontagne())) { if (o) metti(o); yield }
    const O = this.D.orizzonte; this.U.uOrizzonte.value = cartaOrizzonte(O.carta); for (const o of maglieOrizzonte(O, this.ap.M.h0, (x, z) => this.quotaLontana(x, z), this.materialeMontagne(true))) { metti(o); yield }
  }

  *costruisci() { yield* this.montagne(); this.filari = new Filari(this.ap, this); yield; this.massi(); yield; this.lago(); this.torrenti() }
  aggiorna(x, z, t, tutto) {
    this.U.uTempo.value = t ?? this.U.uTempo.value
    this.filari.aggiorna(x, z)
    if (tutto || Math.hypot(x - this.ultimo.x, z - this.ultimo.y) > 22) { this.ultimo.set(x, z); this.aggiornaMassi(x, z, tutto) }
    else if (this.daFare) this.aggiornaMassi(x, z)
    else this.aggiornaPiedi(x, z)
    this.aggiornaAffioramenti(x, z, tutto)
    if (tutto) while (this.aggiornaPiedi(x, z));
  }
}
Object.assign(Paesaggio.prototype, MASSI, AFFIORAMENTI, ACQUA) // massi vicini, lago e torrenti stanno nei loro file
