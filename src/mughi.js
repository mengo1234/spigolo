// Il fuoripista com'è davvero sopra il bosco: i dossi fra una pista e l'altra non sono neve liscia, sono macchie di pino mugo e di
// ontano verde alte un metro o due, che d'inverno bucano il manto a chiazze. Dove stanno è misurato sulle foto dal satellite.
// Da vicino rami e ciuffi (la materia è quella del bosco: neve che cade, vento, rami che si scostano), poi tre piani incrociati, da lontano due.
import * as THREE from 'three'
import { PEZZI_BOSCO, materialeBosco } from './alberi.js'
import { NATURA } from './natura.js'
import { vivo } from './vivo.js'

/** Le macchie: centro x, z, mezzo largo, mezzo fondo, giro in gradi (positivo: verso est la testa scende a sud), quanto fitte. */
export const MACCHIE = [
  // fra le piste Rinneralm: le due grandi in ombra, la striscia lungo la seggiovia, le minori
  [306, 1022, 92, 66, 18, 1], [71, 1072, 57, 48, 0, 1], [385, 1141, 104, 32, 8, 0.8], [428, 822, 22, 62, -32, 0.8], [48, 1198, 62, 28, 0, 0.7], [180, 780, 52, 17, 0, 0.55], [518, 808, 26, 56, -28, 0.55],
  // fra Rinneralm e il Calice
  [765, 757, 46, 40, 0, 1], [702, 751, 44, 50, 0, 0.7], [908, 722, 38, 28, 0, 0.8], [1000, 911, 46, 36, 0, 0.9], [1034, 957, 70, 26, 20, 0.8], [874, 1003, 72, 34, 0, 1], [702, 911, 42, 28, 0, 0.6], [816, 1106, 30, 42, 0, 0.9], [667, 1152, 24, 42, 0, 0.8],
  [1000, 1083, 112, 66, 0, 0.75], [1000, 1210, 118, 30, 0, 0.7], [1115, 1015, 50, 38, 0, 0.7],
  // sotto la Kalcheralm, il dosso in ombra
  [1469, 547, 78, 40, 0, 0.9],
  // attorno all'Enzian, dalla stazione alta fin sopra la strada
  [-230, 1141, 38, 42, 0, 0.8], [-137, 1157, 50, 40, 0, 0.9], [-137, 1242, 46, 42, 0, 0.8], [-238, 1238, 32, 34, 0, 0.6], [-308, 1157, 45, 34, 0, 0.5], [-28, 1273, 40, 25, 0, 0.6], [-494, 1289, 36, 42, 0, 0.9], [-580, 1227, 22, 14, 0, 0.8],
  [-463, 1234, 16, 26, 0, 0.8], [-397, 1398, 20, 30, 0, 0.9], [-432, 1476, 30, 17, 0, 0.7], [-362, 1335, 16, 14, 0, 0.7], [-417, 1024, 46, 36, 0, 0.7], [-339, 923, 42, 26, 0, 0.8], [-214, 931, 40, 35, 0, 0.7], [-572, 1024, 26, 36, 0, 0.5],
  // sotto la Saxnerhütte, fra la seggiovia e la pista
  [-1030, 1031, 25, 36, 0, 0.8], [-1147, 1031, 60, 60, 0, 0.4], [-851, 992, 40, 35, 0, 0.7],
  // attorno alla cima Saxner
  [-1699, 1185, 84, 52, 0, 0.7], [-1378, 1185, 165, 58, 0, 0.75], [-1286, 1009, 62, 40, 0, 0.6],
]
const LATO = 60, PASSO = 2.5, VICINI = [11, 14.5], MEDI = [58, 66], LONTANO = [0.8, 0.92], FORME = 2, ORLO = 1.25, BLOCCO = 3
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
const rumore = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

/** Quanto è fitto il mugo in un punto (0–1): dentro le macchie, coi bordi frastagliati e le radure. */
export function fitto(x, z) {
  let m = 0
  for (const [cx, cz, a, b, g, k] of MACCHIE) {
    const dx = x - cx, dz = z - cz; if (Math.abs(dx) + Math.abs(dz) > (a + b) * 1.9) continue
    const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180), r = Math.hypot((dx * c + dz * s) / a, (-dx * s + dz * c) / b) + 0.55 * (rumore(x / 23 + 5, z / 23) - 0.5) + 0.25 * (rumore(x / 8, z / 8 + 9) - 0.5)
    m = Math.max(m, k * (1 - smooth(0.72, ORLO, r)))
  }
  return m ? m * (0.35 + 0.65 * smooth(0.3, 0.52, rumore(x / 13 + 31, z / 13))) : 0
}

// Colori d'inverno: aghi quasi grigio-bruni, appena un'ombra di verde, qualche ramo secco, steli grigi, erba di paglia
const AGHI = [[0.98, 0.62, 0.86], [1.08, 0.66, 0.84], [0.9, 0.59, 0.86], [1.28, 0.7, 0.8]], PAGLIA = [0.86, 0.76, 0.82], STELI = [0.62, 0.52, 0.46]
const tinge = (F, da, c) => F.tinge(da, ...c), conta = (F) => F.pos.length / 3, aghi = (n) => AGHI[n > 0.94 ? 3 : Math.floor(n * 3.3) % 3]
/** L'erba secca che resta in piedi attorno al ceppo, piegata dal vento. */
function paglia(F, quanti, piani = 2) {
  const [R, mezza] = PEZZI_BOSCO.erba, da = conta(F)
  for (let i = 0; i < quanti; i++) {
    const a = i * 2.1 + F.r() * 1.4, r = 0.42 + 0.5 * F.r(), h = 0.26 + 0.2 * F.r(), x = Math.cos(a) * r, z = Math.sin(a) * r
    for (let k = 0; k < piani; k++) { const g = a + 0.8 + k * 1.5, c = Math.cos(g) * mezza * h, s = Math.sin(g) * mezza * h; F.quad(...[[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([l, v]) => F.v(x + c * l + 0.1 * h * v, (v * 1.3 - 0.3) * h, z + s * l - 0.07 * h * v, R, (l + 1) / 2, v, s * 0.3, 1, -c * 0.3, 1.1 + 0.45 * v, -0.12))) }
  }
  tinge(F, da, PAGLIA)
}
/** L'ontano verde senza foglie: un ventaglio di steli grigio-bruni. */
function ontano(piani) { const F = new PEZZI_BOSCO.Forma(97); F.sagoma(PEZZI_BOSCO.cespuglio, piani, 1, 1.5, 0.4, 0.95, 0.2); tinge(F, 0, STELI); if (piani > 2) paglia(F, 3); return F.chiudi() }

/** Un mugo: tanti fusti che partono sdraiati da un ceppo sepolto e si rialzano, coi ciuffi d'aghi in punta e la neve sopra. Alto 1. */
function mugo(seme) {
  const { Forma, CIUFFO, SCORZA, ramettoLegno } = PEZZI_BOSCO, F = new Forma(seme), N = 13
  for (let i = 0; i < N; i++) {
    const a = i * 2.399 + F.r() * 0.6, t = (i + 0.5) / N, L = (1.02 - 0.62 * t) * (0.82 + 0.3 * F.r()), alto = 0.42 + 0.5 * t, c = Math.cos(a), s = Math.sin(a), storto = (F.r() - 0.5) * 0.4
    const P = (u) => [c * L * u - s * storto * u * u, alto * (0.12 * u + 0.88 * u * u * (1.35 - 0.35 * u)), s * L * u + c * storto * u * u] // prima lungo terra, poi su
    for (const [p, q, r] of [[0, 0.5, 0.022], [0.5, 1, 0.013]]) ramettoLegno(F, SCORZA, P(p), P(q), r, 0.7)
    for (const [u, l, k] of [[0.52, 1, 0.8], [0.66, -1, 0.9], [0.8, 1, 0.95], [0.9, -1, 0.9], [1, 0, 1.15]]) {
      const q = P(u), w = l * (0.6 + 0.4 * F.r()), dx = c - s * w, dz = s + c * w, d = 0.34 * k * (0.85 + 0.35 * F.r()), A = [q[0] + dx * 0.12 * Math.abs(l), q[1] + 0.03, q[2] + dz * 0.12 * Math.abs(l)]
      for (const [e, g] of [[1, 0], [0.8, 2.6]]) { const da = conta(F), v = e < 1 ? 0.09 : 0; F.mazzetto(A[0] + v * Math.cos(g + i), A[1] - v * 0.5, A[2] + v * Math.sin(g + i), dx * 0.5 + v * 4 * Math.cos(g + i), 0.95, dz * 0.5 + v * 4 * Math.sin(g + i), d * 0.7 * e, F.r() * 6, 0.6 + 0.42 * q[1], 4, false); tinge(F, da, aghi(caso(i * 3 + g, u * 50 + seme))) }
      if (caso(i * 5 + seme, u * 100) < 0.72) F.cuscino((v) => [A[0] + dx * d * (v * 0.5 - 0.1), A[1] + d * (0.36 + 0.1 * v), A[2] + dz * d * (v * 0.5 - 0.1)], 0, 1, d * 0.6, d * 0.24, i * 7 + u * 31, 3, 5, 0.3)
    }
  }
  paglia(F, 7); F.ombraDa(); const da = conta(F); F.sagoma([CIUFFO, 0.8, -0.06, 0.9], 2, 1, 0.5, seme, 0.7, -0.7); tinge(F, da, AGHI[0]); return F.chiudi()
}
/** Lo stesso da più in là: una cupola di ciuffi in piedi, uno scuro in mezzo, e la neve posata sopra a cuscini. */
function sagoma(seme, ciuffi, cuscini, lati) {
  const { Forma, CIUFFO } = PEZZI_BOSCO, F = new Forma(seme)
  for (let i = 0; i < ciuffi; i++) {
    const da = conta(F), a = i * 2.399 + F.r() * 0.7, r = i ? 0.3 + 0.55 * Math.sqrt(i / ciuffi) : 0, d = (lati > 4 ? 0.5 : 0.7) * (0.85 + 0.35 * F.r()), h = 0.52 - 0.44 * r * r + 0.2 * F.r(), x = Math.cos(a) * r, z = Math.sin(a) * r, g = a + Math.PI / 2 + (F.r() - 0.5) * 1.5, c = Math.cos(g), s = Math.sin(g), su = 0.34 * r, l = 0.62 + 0.3 * F.r()
    F.quad(...[[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([u, v]) => F.v(x + c * u * d * 0.62 + Math.cos(a) * su * v, h - 0.42 * d + v * d * 0.95, z + s * u * d * 0.62 + Math.sin(a) * su * v, CIUFFO, (u + 1) / 2, v, Math.cos(a) * r + c * u * 0.5, 0.55 + 0.4 * v, Math.sin(a) * r + s * u * 0.5, l * (0.45 + 0.55 * v), -0.03))); tinge(F, da, aghi(F.r()))
  }
  for (let i = 0; i < cuscini; i++) {
    const a = i * 2.399 + 1.1 + F.r(), r = i ? 0.25 + 0.45 * Math.sqrt(i / cuscini) : 0.05, w = (0.6 - 0.16 * r) * (0.75 + 0.5 * F.r()), x = Math.cos(a) * r, z = Math.sin(a) * r, y = 0.86 - 0.6 * r * r + 0.1 * F.r(), q = a + F.r() * 2, c = Math.cos(q), s = Math.sin(q)
    F.cuscino((v) => [x + c * w * (v - 0.5), y + 0.03 * Math.sin(v * 9 + i), z + s * w * (v - 0.5)], 0, 1, w * 0.7, w * 0.27, i * 13 + seme * 7, 3, lati > 4 ? 4 : 3, 0.25)
  }
  if (lati > 4) paglia(F, 4, 1); return F.chiudi()
}

export class Mughi {
  constructor(ap) {
    this.ap = ap; this.dove = [1e9, 0]; this.toccati = new Map(); this.attorno = []; this.dentro = new Set()
    const blocchi = new Map(), servite = new Set()
    for (const [x, z, a, b] of MACCHIE) {
      const r = Math.max(a, b) * 1.5; for (let j = Math.floor((z - r) / LATO); j <= Math.floor((z + r) / LATO); j++) for (let i = Math.floor((x - r) / LATO); i <= Math.floor((x + r) / LATO); i++) {
        if (servite.has(i + ',' + j)) continue; servite.add(i + ',' + j)
        const I = Math.floor(i / BLOCCO), J = Math.floor(j / BLOCCO), k = I + ',' + J; let B = blocchi.get(k); if (!B) blocchi.set(k, (B = { x: (I + 0.5) * BLOCCO * LATO, z: (J + 0.5) * BLOCCO * LATO, celle: [], vuote: 0, o: undefined })); B.celle.push({ i, j, lista: null }); B.vuote++
      }
    }
    this.blocchi = [...blocchi.values()]
    const vicino = materialeBosco([-2, -1], VICINI), medio = materialeBosco([VICINI[0], (VICINI[0] + VICINI[1]) / 2], MEDI); this.matLontano = materialeBosco(MEDI.map((d) => d - 5), [NATURA.alberiLontani * LONTANO[0], NATURA.alberiLontani * LONTANO[1]]); this.materiali = [vicino, medio, this.matLontano]; vicino.userData.u.uArbusto.value = medio.userData.u.uArbusto.value = 1 // si piegano quando ci passi
    const ist = (g, m, n, ombra) => {
      const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; o.castShadow = ombra; o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); g.setAttribute('pendio', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('spoglio', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3)); o.di = []
      const da = g.userData.ombra; if (da) { o.onBeforeShadow = () => g.setDrawRange(da, Infinity); o.onAfterShadow = () => g.setDrawRange(0, Infinity) }
      ap.scena.add(o); return o
    }
    this.vicini = [ist(mugo(5), vicino, 16, true), ist(mugo(17), vicino, 16, true), ist(ontano(4), vicino, 14, true)]
    this.medi = [ist(sagoma(3, 26, 15, 5), medio, 420, false), ist(ontano(3), medio, 160, false)]
    this.pezzi = [...this.vicini, ...this.medi]; this.forme = [sagoma(3, 6, 6, 3), ontano(2)]; this.regola()
  }
  /** Il livello decide fin dove arrivano i cespugli di mezzo (32 m sul telefono, 42 e oltre sul computer) e quanti ne stanno da vicino. */
  regola() {
    const k = Math.min(1.2, Math.max(0.55, NATURA.alberiMedi / 58)), u = this.materiali.map((m) => m.userData.u); this.mezzo = MEDI.map((d) => d * k); this.tetto = k < 0.65 ? 8 : 16
    u[1].uEsce.value.set(...this.mezzo); u[2].uEntra.value.set(this.mezzo[0] - 5, this.mezzo[1] - 5)
    this.matLontano.userData.u.uEsce.value.set(NATURA.alberiLontani * LONTANO[0], NATURA.alberiLontani * LONTANO[1]); this.dove[0] = 1e9
  }
  /** I cespugli di una cella, sempre gli stessi: x, y, z, alto, largo, giro, tinta, pendenza x, pendenza z, specie (0 mugo, 1 ontano). */
  semina(i, j) {
    const ap = this.ap, out = [], p = {}, x0 = i * LATO, z0 = j * LATO
    for (let b = Math.floor(z0 / PASSO); b * PASSO < z0 + LATO; b++) for (let a = Math.floor(x0 / PASSO); a * PASSO < x0 + LATO; a++) {
      const x = (a + caso(a + 4, b)) * PASSO, z = (b + caso(b + 31, a)) * PASSO; if (x < x0 || z < z0 || x >= x0 + LATO || z >= z0 + LATO) continue
      const f = fitto(x, z); if (f < 0.05 || caso(a + 83, b + 19) > f * 0.72) continue
      ap.piste.vicina(x, z, p); if (p.margine > -6 || ap.paese?.occupato(x, z) || ap.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) || ap.paesaggio.riva(x, z) < 7 || ap.battuto?.(x, z) > 0.1) continue
      if (ap.M.rifugi.some((r) => Math.hypot(r.p[0] - x, r.p[1] - z) < 30)) continue
      if (ap.impianti.some((q) => { const dx = x - q.valle[0], dz = z - q.valle[1], t = dx * q.ux + dz * q.uz; return t > -40 && t < q.L + 40 && Math.abs(dx * q.uz - dz * q.ux) < (t < 40 || t > q.L - 40 ? 34 : 4.5) })) continue
      const gx = (ap.grezza(x + 1.5, z) - ap.grezza(x - 1.5, z)) / 3, gz = (ap.grezza(x, z + 1.5) - ap.grezza(x, z - 1.5)) / 3, ripido = Math.hypot(gx, gz); if (ripido > 1.1) continue
      const c = caso(a, b + 57), ontano = caso(a + 9, b + 41) < 0.4 + 0.45 * smooth(0.45, 0.7, rumore(x / 38 + 3, z / 38)), alto = ontano ? 0.8 + 0.9 * c : (0.62 + 0.95 * c * c) * (0.7 + 0.45 * f) * (0.8 + 0.4 * rumore(x / 19, z / 19 + 50))
      out.push(x, ap.quotaNeve(x, z, p.margine) - 0.14 - 0.2 * alto, z, alto, alto * (ontano ? 1 : 0.95 + 0.42 * caso(a + 2, b + 6)), caso(b, a) * 6.283, 0.62 + 0.3 * caso(a + 71, b), gx, gz, ontano ? 1 : 0)
    }
    return new Float32Array(out)
  }
  /** La cella vista da lontano: un disegno per specie. */
  /** I cespugli lontani di un blocco di celle (BLOCCO × BLOCCO), un disegno per specie. */
  lontano(f, x, z) {
    const G = new THREE.Group(); let y0 = 1e9, y1 = -1e9; for (let k = 0; k < f.length; k += 10) { y0 = Math.min(y0, f[k + 1]); y1 = Math.max(y1, f[k + 1] + f[k + 3]) }
    for (let t = 0; t < FORME; t++) {
      let n = 0; for (let k = 9; k < f.length; k += 10) if (f[k] === t) n++; if (!n) continue
      const g = this.forme[t].clone(), o = new THREE.InstancedMesh(g, this.matLontano, n); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); g.setAttribute('pendio', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2)); n = 0
      for (let k = 0; k < f.length; k += 10) if (f[k + 9] === t) this.posa(o, n++, f, k)
      o.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, (y0 + y1) / 2, z), Math.hypot(LATO * BLOCCO * 0.71, (y1 - y0) / 2) + 2); o.matrixAutoUpdate = false; G.add(o)
    }
    G.visible = false; this.ap.scena.add(G); return G
  }
  /** La neve rimasta su un arbusto già toccato va scritta nello stampo dove sta adesso: tre altezze, quattro spicchi, otto passi (src/neve-rami.js). */
  scrivi(o, n, s) { const a = o.geometry.attributes.spoglio, v = a.array; for (let t = 0; t < 3; t++) { let m = 0; if (s) for (let k = 0; k < 4; k++) m += Math.round((1 - s.q[t * 4 + k]) * 7) * 8 ** k; if (v[n * 3 + t] !== m) { v[n * 3 + t] = m; a.needsUpdate = true } } }
  /**
   * Chi scia sta in (x, y, z), un passo alla volta: gli arbusti sotto gli sci si schiacciano (lo fa lo shader), scaricano la neve e frusciano.
   * Torna quanto frenano: da 0 (niente) a 1 (nel folto).
   */
  tocca(x, y, z, t) {
    const q = this.chi ??= { x, z, t }, dt = t - q.t, passo = Math.hypot(x - q.x, z - q.z), v = dt > 1e-3 && dt < 0.5 ? passo / dt : 0; q.x = x; q.z = z; q.t = t; const C = this.ap.boschi?.carico; if (!C) return 0
    let folto = 0; if (v < 60) for (const [f, k] of this.attorno) {
      const h = f[k + 3], R = f[k + 4] * 0.85 + 0.2, d = Math.hypot(f[k] - x, f[k + 2] - z), b = C.chiave(f[k], f[k + 2]); if (d > R || y > f[k + 1] + h) { this.dentro.delete(b); continue } if (v < 0.5) continue
      let s = this.toccati.get(b); if (!s) { this.toccati.set(b, (s = { x: f[k], y: f[k + 1], z: f[k + 2], h, giro: f[k + 5], tipo: 0, q: new Float32Array(12).fill(1) })); if (this.toccati.size > 400) this.toccati.delete(this.toccati.keys().next().value) }
      const g = 1 - d / R, entra = !this.dentro.has(b); this.dentro.add(b); folto = Math.max(folto, Math.min(1, 0.35 + g) * Math.min(1, h)); if (entra) vivo.manda('frasca', { x: s.x, z: s.z, forza: Math.min(1, 0.2 + v / 14) * (0.45 + 0.55 * g) })
      if (f[k + 9]) continue; const via = Math.min(1, (entra ? 0.25 + v * 0.03 : 0) + (0.3 + g) * passo * 0.7) // l'ontano non porta cuscini
      for (let i = 0; i < 12; i++) C.scarica(s, Math.floor(i / 4), i % 4, via * (0.7 + 0.5 * caso(i, b % 97)), v * 0.4)
    }
    for (const o of this.pezzi) for (let n = 0; n < o.count && n < 24; n++) { const s = this.toccati.get(o.di[n]); if (s?.cambiato) this.scrivi(o, n, s) } // solo i primi: sono i più vicini
    for (const s of this.toccati.values()) s.cambiato = false
    return folto
  }
  posa(o, n, f, k) {
    if (o.di) this.scrivi(o, n, this.toccati.get(o.di[n] = this.ap.boschi.carico.chiave(f[k], f[k + 2]))) // chi è, e se qualcuno l'ha già scrollato
    const M = (this.m ??= new THREE.Matrix4()), Q = (this.q ??= new THREE.Quaternion()), su = (this.su ??= new THREE.Vector3(0, 1, 0)), P = (this.p ??= new THREE.Vector3()), S = (this.s ??= new THREE.Vector3())
    o.setMatrixAt(n, M.compose(P.set(f[k], f[k + 1], f[k + 2]), Q.setFromAxisAngle(su, f[k + 5]), S.set(f[k + 4], f[k + 3], f[k + 4])))
    const c = o.instanceColor.array, t = f[k + 6]; c[n * 3] = t; c[n * 3 + 1] = t; c[n * 3 + 2] = t * 0.96; const g = o.geometry.attributes.pendio.array; g[n * 2] = f[k + 7]; g[n * 2 + 1] = f[k + 8]
  }
  /** Una cella nuova per volta (con `tutto` anche tutte): torna quante ne ha fatte. */
  aggiorna(x, z, tutto) {
    const L = LATO * BLOCCO, R = NATURA.alberiLontani * LONTANO[1] + L * 0.71, mosso = Math.hypot(x - this.dove[0], z - this.dove[1]) > 1.6; if (!mosso && !this.manca && !tutto) return 0
    let fatte = 0; this.manca = false; const qui = []
    for (const B of this.blocchi) {
      const d = Math.hypot(B.x - x, B.z - z); if (B.o) B.o.visible = d < R; if (d > R) continue
      for (const c of B.celle) {
        if (!c.lista) { if (!tutto && fatte) { this.manca = true; continue } fatte++; c.lista = this.semina(c.i, c.j); B.vuote-- }
        if (c.lista.length && Math.hypot((c.i + 0.5) * LATO - x, (c.j + 0.5) * LATO - z) < this.mezzo[1] + LATO * 0.72) qui.push(c.lista)
      }
      if (!B.vuote && B.o === undefined) { // seminato tutto il blocco: la sagoma lontana si fa una volta sola
        const f = new Float32Array(B.celle.reduce((n, c) => n + c.lista.length, 0)); let n = 0; for (const c of B.celle) { f.set(c.lista, n); n += c.lista.length }
        B.o = n ? this.lontano(f, B.x, B.z) : null; if (B.o) B.o.visible = true
      }
    }
    if (mosso || fatte) {
      this.dove = [x, z]; const tutti = []; for (const f of qui) for (let k = 0; k < f.length; k += 10) { const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d < this.mezzo[1] * 1.12) tutti.push([d, f, k]) }
      tutti.sort((a, b) => a[0] - b[0]); this.attorno = []; for (const [d, f, k] of tutti) { if (d > 6) break; this.attorno.push([f, k]) } const n = [0, 0, 0], q = [0, 0]
      for (const [d, f, k] of tutti) {
        const t = f[k + 9]; if (d < VICINI[1] * 1.12) { const s = t ? 2 : Math.round(f[k] * 10) & 1, o = this.vicini[s]; if (n[s] < Math.min(this.tetto, o.instanceMatrix.count)) this.posa(o, n[s]++, f, k) }
        const o = this.medi[t]; if (d > VICINI[0] * 0.88 && q[t] < o.instanceMatrix.count) this.posa(o, q[t]++, f, k)
      }
      const fine = (o, k) => { o.count = k; o.visible = k > 0; for (const a of [o.instanceMatrix, o.instanceColor, o.geometry.attributes.pendio]) { a.clearUpdateRanges(); a.addUpdateRange(0, k * a.itemSize); a.needsUpdate = true } }
      this.vicini.forEach((o, i) => fine(o, n[i])); this.medi.forEach((o, i) => fine(o, q[i]))
    }
    return fatte
  }
}
