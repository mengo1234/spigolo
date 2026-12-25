// Il paesaggio naturale di Racines: rocce e massi dove il rilievo vero è aspro, le montagne lontane con le loro
// forme e ombre, il lago dell'innevamento e i torrenti. Dati in public/racines da strumenti/paesaggio.py.
import { CASE_VERE } from './case-vere.js'
import * as THREE from 'three'
import { MASSI } from './massi.js'
import { ACQUA } from './acqua.js'
import { tramaRoccia, tramaRumore, tramaChiome } from './paesaggio-trame.js'
import { PAESAGGIO } from './paesaggio-misure.js'
import { Filari } from './filari.js'
import { RILIEVO, GLSL_ALZA, GLSL_RILIEVO } from './rilievo.js'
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
  const [J, g] = await Promise.all([fetch(base + 'paesaggio.json').then((r) => r.json()), fetch(base + 'paesaggio.dat').then((r) => r.arrayBuffer())])
  const primi = new Uint8Array(g, 0, 2), b = primi[0] === 0x1f && primi[1] === 0x8b ? await new Response(new Blob([g]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : g
  const n = J.fine.w * J.fine.h, L = J.lontano.w, res = new Int8Array(b, 0, n), roccia = new Uint8Array(b, n, n)
  const d = new DataView(b, 2 * n, L * L * 2), q = new Uint16Array(L * L) // differenze nei due versi: si rifanno le somme
  for (let j = 0; j < L; j++) { let s = 0; for (let i = 0; i < L; i++) { s = (s + d.getUint16((j * L + i) * 2, true)) & 0xffff; q[j * L + i] = (s + (j ? q[(j - 1) * L + i] : 0)) & 0xffff } }
  const C = J.cinta, e = new DataView(b, 2 * n + L * L * 3), cinta = new Uint16Array(C.w * C.h)
  for (let j = 0; j < C.h; j++) { let s = 0; for (let i = 0; i < C.w; i++) cinta[j * C.w + i] = s = (s + e.getUint16((j * C.w + i) * 2, true)) & 0xffff }
  return { J, res, roccia, q, cinta, ombra: new Uint8Array(b, 2 * n + L * L * 2, L * L) }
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
    this.U = { uRoccia: { value: tramaRoccia(PAESAGGIO.tramaRoccia) }, uRumore: { value: tramaRumore() }, uChiome: { value: tramaChiome() }, uMappa: { value: null }, uLontano: { value: null },
      uMappaDa: { value: new THREE.Vector2(this.x0 - this.p / 2, this.z0 - this.p / 2) }, uMappaDim: { value: new THREE.Vector2(this.w * this.p, this.h * this.p) }, uLago: { value: new THREE.Vector2(...this.centro) },
      uLonDa: { value: L.x0 - L.passo / 2 }, uLonDim: { value: L.w * L.passo }, uTempo: { value: 0 },
      uBosco: { value: this.cartaBosco() }, uBoscoDa: { value: M.bosco.x0 - M.bosco.passo / 2 }, uBoscoDim: { value: M.bosco.w * M.bosco.passo }, uQuota0: { value: h0 }, uNerv: { value: PAESAGGIO.nervature } }
    this.massiPer = new Map(); this.ultimo = new THREE.Vector2(1e9, 0)
  }

  /** I contorni veri dei boschi, 10 m a punto, per il colore delle montagne. */
  cartaBosco() {
    const w = this.ap.M.bosco.w, t = new THREE.DataTexture(this.ap.selva, w, w, THREE.RedFormat)
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t
  }
  /** Rilegge src/paesaggio-misure.js e src/natura.js. */
  regola() { this.U.uNerv.value = PAESAGGIO.nervature; this.filari?.regola() }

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
  ricuci() {
    const { M, q, piste } = this.ap, w = this.LW, L = this.lon, P = this.LP, p = {}, B = (t) => { const a = 1 - t, u = t * t, v = u * t; return [a * a * a / 6, (3 * v - 6 * u + 4) / 6, (-3 * v + 3 * u + 3 * t + 1) / 6, v / 6] }
    const X = Array.from({ length: M.w }, (_, i) => { const u = (M.x0 + i * M.passo - this.L0) / P, k = Math.floor(u); return [k, B(u - k)] })
    for (let j = 0; j < M.h; j++) {
      const dj = Math.min(j, M.h - 1 - j) * M.passo, v = (M.z0 + j * M.passo - this.L0) / P, k = Math.floor(v), Y = B(v - k)
      for (let i = 0; i < M.w; i++) {
        const d = Math.min(dj, Math.min(i, M.w - 1 - i) * M.passo); if (d >= 600) { i = M.w - 1 - Math.ceil(600 / M.passo); continue }
        const [a, x] = X[i]; let h = 0; for (let b = 0; b < 4; b++) { const r = (k - 1 + b) * w + a - 1; h += Y[b] * (L[r] * x[0] + L[r + 1] * x[1] + L[r + 2] * x[2] + L[r + 3] * x[3]) }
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
  materialeMontagne(cinta) {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.55 }); m.userData.insieme = [0, 0] // le ombre delle montagne le mette src/luce.js, a ogni ora
    m.onBeforeCompile = (s) => {
      for (const n of ['uRoccia', 'uRumore', 'uChiome', 'uLontano', 'uLonDa', 'uLonDim', 'uBosco', 'uBoscoDa', 'uBoscoDim', 'uQuota0', 'uNerv']) s.uniforms[n] = this.U[n]
      if (!cinta) Object.assign(s.uniforms, RILIEVO, { uNeve: { value: tramaNeve() }, uGneiss: { value: tramaGneiss() }, uNeveFine: NEVE_FINE })
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM, vNb;' + (cinta ? '' : GLSL_ALZA)).replace('#include <begin_vertex>', `#include <begin_vertex>\n${cinta ? '' : 'transformed.y+=alza_(position);'} vM=transformed; vNb=normal;`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM, vNb; uniform sampler2D uLontano, uChiome, uBosco; uniform float uLonDa, uLonDim, uBoscoDa, uBoscoDim, uQuota0, uNerv;
        ${GLSL_ROCCIA}${cinta ? '' : GLSL_NEVE + GLSL_GNEISS + GLSL_RILIEVO}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          ${cinta ? 'vec4 l=vec4(.5,.5,.5,0.); vec3 n0=normalize(vNb);' : `vec4 l=texture2D(uLontano,(vM.xz-uLonDa)/uLonDim);
          vec3 n0; n0.xz=l.rg*2.-1.; n0.y=sqrt(max(.04,1.-dot(n0.xz,n0.xz)));`}
          float dst=length(vViewPosition), acc=0., fatto=0.; ${cinta ? '' : 'vec4 ril=rilievo_(vM.xz); fatto=ril.w; acc=ril.z*fatto; n0=normalize(mix(n0,normalize(vec3(-ril.x,1.,-ril.y)),fatto));'}
          float cresta=l.b-.5, quota=vM.y+uQuota0, ripido=1.-n0.y;
          vec4 r1=texture2D(uRumore,vM.xz/610.), r2=texture2D(uRumore,vM.xz/137.);
          float mm=marmo(vM.xz);
          // costole e canalini: righe che scendono lungo il pendio, più marcate dov'è ripido
          float nerv=0., fili=0.; vec3 dn=vec3(0.);
          if(uNerv>.01){
            vec2 lati=abs(n0.xz)+1e-4; lati/=lati.x+lati.y;
            vec2 sx=vec2(vM.z/290.+r1.a*.25,vM.y/2100.), sz=vec2(vM.x/290.+r1.a*.25,vM.y/2100.+.4);
            vec2 g=texture2D(uRumore,sx).ra*lati.x+texture2D(uRumore,sz).ra*lati.y;
            nerv=(g.x-.5+(g.y-.5)*.6)*uNerv*smoothstep(.06,.24,ripido)*(1.-.75*fatto)-acc*.42*smoothstep(.04,.2,ripido);   // dove c'è la carta dei versanti i canalini sono i suoi
            fili=(texture2D(uRumore,vec2(vM.z/88.+g.x*.5,vM.y/420.)).b*lati.x+texture2D(uRumore,vec2(vM.x/88.+g.x*.5,vM.y/420.+.3)).b*lati.y-.5)*uNerv;
            float e=.02; vec2 gx=texture2D(uRumore,sx+vec2(e,0.)).ra, gz=texture2D(uRumore,sz+vec2(e,0.)).ra, g0=texture2D(uRumore,sx).ra, g1=texture2D(uRumore,sz).ra;
            dn+=vec3(dot(gz-g1,vec2(1.,.6))*lati.y,0.,dot(gx-g0,vec2(1.,.6))*lati.x)*-1.9*uNerv*smoothstep(.06,.24,ripido)*(1.-.8*fatto);
          }
          // il bosco: contorni veri dov'è disegnato sulla mappa, più lontano a quota
          vec2 bu=(vM.xz-uBoscoDa+(r2.rb-.5)*22.)/uBoscoDim; float fuoriMappa=smoothstep(.485,.498,max(abs(bu.x-.5),abs(bu.y-.5)));
          float limite=1.-smoothstep(1880.,2060.,quota+(r1.r-.5)*330.+(r2.g-.5)*90.+nerv*260.);
          float prati=(1.-smoothstep(.015,.055,ripido+(r2.r-.5)*.03))*(1.-smoothstep(1250.,1420.,quota));   // i fondivalle piani sono prati
          float aQuota=limite*(1.-prati)*smoothstep(.10,.24,r1.g*.55+r1.b*.35+cresta*.5+nerv*.35-.06)*(1.-smoothstep(.42,.60,ripido));
          float selva=mix(smoothstep(.35,.65,texture2D(uBosco,bu).r),aQuota,fuoriMappa);
          // dove la neve scivola via: i versanti ripidi al sole, più in basso di più; restano erba secca, cespugli e ghiaia
          float alSole=dot(n0.xz,vec2(-.30,.95));
          float nudo=smoothstep(.30,.62, ripido*1.25+alSole*.62-smoothstep(1500.,2350.,quota)*.34-smoothstep(2300.,2700.,quota)*.5+cresta*.30+nerv*.55+(r2.r-.5)*.34+(r1.g-.5)*.25);
          float roccia=smoothstep(.215,.33,ripido+(r2.r-.5)*.12+(r1.g-.5)*.08+cresta*.24+nerv*.16+mm*.055);
          vec3 neve=vec3(.83,.85,.89)*(.93+.14*r2.g)*(1.+cresta*.05), col=neve; float scoperto=0.;
          if(nudo>.002){
            vec3 erba=mix(vec3(.105,.078,.050),vec3(.235,.180,.112),smoothstep(.3,.7,r2.b)); erba=mix(erba,vec3(.052,.050,.034),smoothstep(.52,.66,r2.a)*.8);   // erba secca, rododendri
            float chiazze=smoothstep(.30,.56,nudo*.62+(r2.a-.5)*.25+fili*.75+nerv*.35+(texture2D(uRumore,vM.xz/41.).a-.5)*.4); scoperto=chiazze; col=mix(col,erba,chiazze*.94);
          }
          if(roccia>.002){
            vec3 d1,d2, pm=vM+vec3(0.,(r1.r-.5)*130.+(r2.a-.5)*30.,0.); vec2 a=sasso(pm,n0,1./330.,d1), b=sasso(pm,n0,1./85.,d2);
            float nv=cengiaNeve(a.y*.62+b.y*.38-cresta*.34-nerv*.25-fili*.22-nudo*.13, n0.y);
            col=mix(col,pietra(a.x*.55+b.x*.45,mm,r1.b),roccia*(1.-nv)); ${cinta ? '' : `if(fatto>.01 && dst<5000.){ float kr=max(0.,log2(dst/90.)), ka=floor(kr), kf=smoothstep(.25,.75,kr-ka), sc=.08*exp2(-ka); if(uFine<.5) kf=step(.5,kf); vec3 g1=vec3(0.),g2=vec3(0.); vec2 v1=vec2(0.), v2=vec2(0.); if(kf<.995) v1=strato(vM,n0,sc,g1); if(kf>.005) v2=strato(vM.zyx+9.1,n0.zyx,sc*.5,g2); vec2 st=mix(v1,v2,kf); st.x=(st.x-.48)*1.35+.48; float q=fatto*(1.-smoothstep(3000.,5000.,dst));
              nv=mix(nv,max(nv*.8,smoothstep(.53,.60,n0.y*.72+(st.x-.48)*.75+acc*.12+(a.y-.5)*.35)),q); col=mix(col,mix(tintaSasso(st,mm,r1.b)*vec3(1.02,1.05,1.08),neve,nv),roccia*q*.7); d1=mix(d1,d1*.5+mix(g1,g2.zyx,kf)*1.8,q); }`}
            dn+=(d1+d2*.7)*roccia; scoperto=max(scoperto,roccia*(1.-nv));
          }
          // canaloni e schiene: la neve non è un lenzuolo liscio
          col*=1.-.10*smoothstep(.02,-.22,cresta)*vec3(1.,.75,.4);
          vec4 ch=texture2D(uChiome,vM.xz/137.+r2.ba*.08);
          float fitto=clamp(selva*(1.18-smoothstep(.34,.55,ripido)*.5)+(r2.b-.5)*.30*step(.03,selva),0.,1.)*smoothstep(.02,.12,selva);
          float chioma=smoothstep(.95-fitto*1.02,1.05-fitto*1.02,ch.r+.02)*step(.03,fitto);
          chioma=mix(chioma,smoothstep(.12,.5,fitto)*clamp(.90+.7*(texture2D(uRumore,vM.xz/290.).a-.40),.70,1.),smoothstep(1500.,3800.,dst));   // lontano: macchie, non vernice
          chioma=max(chioma,smoothstep(.45,.8,fitto)*.88*(1.-smoothstep(3300.,3900.,dst)));                                     // fra una fila e l'altra è buio, non neve
          vec3 verde=mix(vec3(.010,.014,.010),vec3(.050,.056,.032),ch.g*ch.g*.7+r2.a*.35)*(1.+nerv*.8);
          col=mix(col,verde,chioma*.97); scoperto=max(scoperto,chioma);
          diffuseColor.rgb=col;`)
        .replace('#include <normal_fragment_maps>', `
          { vec3 nn=normalize(n0+dn*1.25+vec3(r2.r-.5,0.,r2.g-.5)*.13*(1.-chioma)*(1.-fatto));
            ${cinta ? '' : 'if(fatto>.01){ vec2 pelle=ventata_(vM.xz,dst,.25+.4*max(0.,acc))*.30*fatto*(1.-scoperto); nn=normalize(nn-vec3(pelle.x,0.,pelle.y)); }'}
            normal=normalize((viewMatrix*vec4(nn,0.)).xyz); }`)
    }
    if (cinta) m.customProgramCacheKey = () => 'cinta'
    return m
  }
  /** Oltre il confine: la catena dalla Zuckerhütl ai Tribulaun, cime vere e selle approssimate. */
  cinta() {
    const C = this.D.J.cinta, h0 = this.ap.M.h0, q = this.D.cinta, pos = new Float32Array(C.w * C.h * 3), idx = []
    for (let j = 0; j < C.h; j++) for (let i = 0; i < C.w; i++) {
      const x = C.x0 + i * C.passo, z = C.z0 + j * C.passo, k = j * C.w + i, unito = j === C.h - 1 && Math.abs(x) <= -this.L0
      pos.set([x, unito ? this.quotaLontana(x, z) : q[k] + 500 - h0, z], k * 3); if (i && j) idx.push(k - C.w - 1, k - 1, k - C.w, k - C.w, k - 1, k)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere()
    const o = new THREE.Mesh(g, this.materialeMontagne(true)); o.matrixAutoUpdate = false; this.ap.scena.add(o); this.pezzi.push(o)
  }
  montagne() {
    this.cartaLontana()
    const ap = this.ap, m = this.materialeMontagne()
    const dentro = (x, z, k) => x > ap.min[0] + k && x < ap.max[0] - k && z > ap.min[1] + k && z < ap.max[1] - k
    this.pezzi = []
    for (const [passo, mezzo, buco, seguente, B] of [[25, 3600, 0, 50, 48], [50, 6400, 3600, 100, 64], [100, 12800, 6400, 0, 64]]) {
      const n = (2 * mezzo) / passo
      const salta = (x, z) => (buco ? Math.abs(x + passo / 2) < buco && Math.abs(z + passo / 2) < buco : dentro(x, z, 40) && dentro(x + passo, z + passo, 40))
      for (let bj = 0; bj < n; bj += B) for (let bi = 0; bi < n; bi += B) {
        const pos = [], nor = [], idx = [], nodo = new Map()
        const v = (i, j) => {
          const chiave = j * (n + 1) + i; let k = nodo.get(chiave); if (k !== undefined) return k
          const x = -mezzo + i * passo, z = -mezzo + j * passo; let y = this.quotaLontana(x, z)
          // sul bordo dell'anello i punti di troppo stanno sulla retta dell'anello dopo: niente fessure
          if (seguente && (i === 0 || i === n) && (z + mezzo) % seguente) y = (this.quotaLontana(x, z - passo) + this.quotaLontana(x, z + passo)) / 2
          if (seguente && (j === 0 || j === n) && (x + mezzo) % seguente) y = (this.quotaLontana(x - passo, z) + this.quotaLontana(x + passo, z)) / 2
          if (!buco && dentro(x, z, 0)) y -= dentro(x, z, 30) ? 45 : 5 // sotto la neve vicina non deve spuntare
          const a = this.quotaLontana(x - passo, z) - this.quotaLontana(x + passo, z), b = this.quotaLontana(x, z - passo) - this.quotaLontana(x, z + passo), l = Math.hypot(a, b, 2 * passo)
          k = pos.length / 3; nodo.set(chiave, k); pos.push(x, y, z); nor.push(a / l, 2 * passo / l, b / l); return k
        }
        for (let j = bj; j < Math.min(n, bj + B); j++) for (let i = bi; i < Math.min(n, bi + B); i++) {
          if (salta(-mezzo + i * passo, -mezzo + j * passo)) continue
          const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); idx.push(a, c, b, b, c, d)
        }
        if (!idx.length) continue
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.computeBoundingSphere()
        const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; ap.scena.add(o); this.pezzi.push(o)
      }
    }
  }

  costruisci() { this.montagne(); this.cinta(); this.filari = new Filari(this.ap, this); this.massi(); this.lago(); this.torrenti() }
  aggiorna(x, z, t, tutto) {
    this.U.uTempo.value = t ?? this.U.uTempo.value
    this.filari.aggiorna(x, z)
    if (tutto || Math.hypot(x - this.ultimo.x, z - this.ultimo.y) > 22) { this.ultimo.set(x, z); this.aggiornaMassi(x, z, tutto) }
    else if (this.daFare) this.aggiornaMassi(x, z)
    else this.aggiornaPiedi(x, z)
    if (tutto) while (this.aggiornaPiedi(x, z));
  }
}
Object.assign(Paesaggio.prototype, MASSI, ACQUA) // massi vicini, lago e torrenti stanno nei loro file
