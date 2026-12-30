// Quello che chi guarda non può vedere non si manda alla scheda. Solo per l'occhio: le carte delle ombre, le fotografie e gli specchi continuano a disegnare tutto.
//   maglie   dietro un monte: la palla intera sta sotto l'orizzonte del terreno visto da qui (non dipende da dove si gira la testa: ai bordi non sparisce niente)
//   coperte  dietro a una casa, a un bosco, a un dosso: lo dice la scheda (src/coperti.js)
//   serie    nessuna istanza nel campo visivo: non si chiama; se sono poche, quelle nel campo si mettono per prime e si disegnano solo loro (come alle-spalle.js)
// Il conto dell'orizzonte sbaglia sempre dalla parte di chi disegna: terreno preso più basso di com'è, palla più grande.
import * as THREE from 'three'
import { alleSpalle } from './alle-spalle.js'
import { TELEFONO } from './edifici-livelli.js'
import { ALZA } from './rilievo.js'
import { neveInCampo } from './neve-campo.js'
import { Coperti } from './coperti.js'

export const CAMPO = { senzaMonti: false, senzaSerie: false, dietro: 0, serie: 0 } // le prime due per le prove: true = si disegna come una volta
const CELLA = 20, GIRI = 1024, DA = 60, FINO = 4200, PASSI = 64, RAPPORTO = (FINO / DA) ** (1 / (PASSI - 1)), SOTTO = 4, SCARTO = 5, SU = 2.5, MOSSO = 240, // da qui in là il programma alza e abbassa il terreno disegnato, fino ad ALZA metri (rilievo.js)
  PI2 = Math.PI * 2, NIENTE = -1e9
const LONTANO = Float32Array.from({ length: PASSI }, (_, k) => DA * RAPPORTO ** k), S = new THREE.Sphere(), M = new THREE.Matrix4(), P = new THREE.Vector3()
let qui = null // il mondo aperto: { campo, occhio, … }
let attivo = false, principale = null

/** Il terreno più basso attorno a ogni punto, a celle di 20 m come la maglia più larga della neve. Si riempie a righe. */
function* campoBasso(ap) {
  const [x0, z0] = ap.min, w = Math.floor((ap.max[0] - x0) / CELLA) + 1, h = Math.floor((ap.max[1] - z0) / CELLA) + 1, q = new Float32Array(w * h), b = new Float32Array(w * h).fill(NIENTE)
  for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) q[j * w + i] = ap.quotaNeve(x0 + i * CELLA, z0 + j * CELLA, -9); yield }
  for (let j = 1; j < h - 2; j++) for (let i = 1; i < w - 2; i++) { let m = 1e9; for (let c = -1; c < 3; c++) for (let a = -1; a < 3; a++) m = Math.min(m, q[(j + c) * w + i + a]); b[j * w + i] = m - SOTTO }
  return { b, w, h, x0, z0 }
}
/** Per ogni direzione, quanto sale l'orizzonte del terreno fino a ogni distanza. */
function* orizzonte(C, O, x, y, z) {
  const { b, w, h, x0, z0 } = C
  for (let g = 0; g < GIRI; g++) {
    if (g && g % 128 === 0) yield
    const a = g / GIRI * PI2, c = Math.cos(a), s = Math.sin(a); let su = NIENTE
    for (let k = 0; k < PASSI; k++) {
      const t = LONTANO[k], i = Math.floor((x + c * t - x0) / CELLA), j = Math.floor((z + s * t - z0) / CELLA), q = i >= 0 && j >= 0 && i < w && j < h ? b[j * w + i] - y - SU - (t > MOSSO ? ALZA : 0) : NIENTE
      if (q > NIENTE) su = Math.max(su, q > 0 ? q / (t + SCARTO) : q / (t - SCARTO)); O[g * PASSI + k] = su
    }
  }
}
export class DietroIMonti {
  constructor(ap) {
    Object.assign(this, { ap, C: null, O: new Float32Array(GIRI * PASSI), N: new Float32Array(GIRI * PASSI), da: new THREE.Vector3(1e9, 0, 0), poi: new THREE.Vector3(), lavoro: null, campo: campoBasso(ap), vale: false, occhio: null }); qui = this
    this.coperti = TELEFONO ? null : new Coperti(ap.scena, () => this.occhio)
    ap.scena.onBeforeRender = (r, scena, camera) => { attivo = !!camera && camera === this.occhio; principale = null; if (attivo) { this.coperti?.via(r, camera); CAMPO.dietro = CAMPO.serie = 0; this.e = camera.position; this.vale = !!this.C && this.lontanoDa(this.da) } }
    ap.scena.onAfterRender = () => { attivo = false }
  }
  /** I conti fatti da «p» valgono ancora per dove si guarda adesso? */
  lontanoDa(p) { const e = this.occhio.position; return Math.hypot(e.x - p.x, e.z - p.z) < SCARTO && Math.abs(e.y - p.y) < SU }
  /** A ogni fotogramma, prima di disegnare: il conto nuovo si fa a fettine e prende il posto del vecchio quando è finito. */
  passo(camera) {
    const ora = performance.now(), tempo = Math.min(3, Math.max(0.5, (ora - (this.ora ?? ora)) * 0.04)); this.ora = ora // dove i fotogrammi sono lunghi una fetta sola per volta arriverebbe tardi
    if (TELEFONO) return // lì tutto resta com'era
    this.occhio = camera
    if (!this.C) { let q; do q = this.campo.next(); while (!q.done && performance.now() - ora < tempo); if (!q.done) return; this.C = q.value; this.campo = null }
    const e = camera.position
    if (!this.lavoro && Math.hypot(e.x - this.da.x, e.z - this.da.z, (e.y - this.da.y) * 2) > 1.5) {
      if (e.y < this.ap.grezza(e.x, e.z) - 0.5) { this.da.x = 1e9; return } // sotto terra (scale, stive) l'orizzonte non è quello
      this.poi.copy(e); this.lavoro = orizzonte(this.C, this.N, e.x, e.y, e.z)
    }
    let fine = false; if (this.lavoro) do fine = this.lavoro.next().done; while (!fine && performance.now() - ora < tempo)
    if (fine) { const o = this.O; this.O = this.N; this.N = o; this.da.copy(this.poi); this.lavoro = null }
  }
  /** Tutta la palla sta dietro il terreno? */
  nasconde(c, r, cima = 1e9) { // cima: la quota del punto più alto, se si sa meglio di così
    const e = this.e, dx = c.x - e.x, dz = c.z - e.z, D = Math.hypot(dx, dz); r = r * 1.02 + 1.5; const vicino = D - r - SCARTO; if (vicino < DA + SCARTO || r > D * 0.9) return false
    const su = Math.min(c.y + r, cima + 1.5) - e.y + (D + r > MOSSO ? ALZA : 0), m = su > 0 ? su / (D - r) : su / (D + r), k = Math.min(PASSI - 1, Math.floor(Math.log(vicino / DA) / Math.log(RAPPORTO))), O = this.O
    const g = Math.atan2(dz, dx) / PI2 * GIRI, l = Math.asin(r / D) / PI2 * GIRI + 1, a = Math.floor(g - l), z = Math.ceil(g + l), meta = Math.round(g)
    if (!(O[((meta % GIRI + GIRI) % GIRI) * PASSI + k] > m)) return false // quasi sempre basta guardare in mezzo
    for (let i = a; i <= z; i++) if (!(O[((i % GIRI + GIRI) % GIRI) * PASSI + k] > m)) return false
    return true
  }
}
/** La quota del punto più alto: dalla scatola dei vertici, più stretta della palla. Solo se la palla è quella dei vertici: dove è scritta a mano (il bosco lontano e i filari
 *  hanno le istanze nella geometria, le bandiere e le funi si muovono nel programma) i vertici da soli non dicono dove finisce la cosa, e vale la palla intera. */
const CIME = new WeakMap()
export function cimaDi(g, e) {
  const s = g.boundingSphere, c = s.center; let q = CIME.get(g); if (!q || !g.boundingBox /* buttata via con la palla, che rifatta può venire uguale */ || q.r !== s.radius || q.x !== c.x || q.y !== c.y || q.z !== c.z) { // palla cambiata: i vertici sono altri
    if (q || !g.boundingBox) g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, mezza = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 2
    CIME.set(g, q = { r: s.radius, x: c.x, y: c.y, z: c.z, si: !g.isInstancedBufferGeometry && Math.hypot(c.x - (a.x + b.x) / 2, c.y - (a.y + b.y) / 2, c.z - (a.z + b.z) / 2) + s.radius <= mezza * 1.001 + 0.01 })
  }
  if (!q.si) return 1e9; const { min: a, max: b } = g.boundingBox
  return (e[1] * (a.x + b.x) + e[5] * (a.y + b.y) + e[9] * (a.z + b.z) + Math.abs(e[1]) * (b.x - a.x) + Math.abs(e[5]) * (b.y - a.y) + Math.abs(e[9]) * (b.z - a.z)) / 2 + e[13]
}
/** Il primo campo chiesto dopo l'inizio di un disegno è quello dell'occhio; quelli delle ombre vengono dopo e sono altri. */
const dellOcchio = (f) => attivo && (principale ??= f) === f
/** Mentre si disegna per l'occhio: il suo campo (chi chiede per primo è lui). Altrimenti null: specchi, fotografie, prove. */
export const campoDellOcchio = (f) => (attivo ? (principale ??= f) : null)
{
  const vede = THREE.Mesh.prototype.intersectsFrustum
  THREE.Mesh.prototype.intersectsFrustum = function (f) {
    const occhio = dellOcchio(f); if (!vede.call(this, f)) return false
    if (!occhio || this.isSkinnedMesh || this.isInstancedMesh) return true
    const g = this.geometry, cima = cimaDi(g, this.matrixWorld.elements); S.copy(g.boundingSphere).applyMatrix4(this.matrixWorld)
    if (!CAMPO.senzaMonti && qui.vale && qui.nasconde(S.center, S.radius, cima)) { CAMPO.dietro++; return false }
    if (this.material === qui.ap.matNeve && this.parent === qui.ap.gruppoNeve && !qui.ap.boschi?.festaVicina) return neveInCampo(this, f)
    return !(qui.coperti && this.material !== qui.ap.matNeve && qui.coperti.salta(this, S.center.distanceTo(qui.e) - S.radius, cima < 1e9 && g.boundingBox))
  }
}

const sfere = (o) => { // la palla di ogni istanza, nel mondo della maglia: si rifà solo quando le istanze cambiano
  const u = o.userData.sfere ??= { v: -1, n: -1, a: new Float32Array(o.instanceMatrix.count * 4) }; if (u.v === o.instanceMatrix.version && u.n === o.count) return u.a
  const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const e = o.instanceMatrix.array, { center: c, radius: r } = g.boundingSphere, a = u.a
  for (let i = 0; i < o.count; i++) { const k = i * 16, w = Math.sqrt(Math.max(e[k] ** 2 + e[k + 1] ** 2 + e[k + 2] ** 2, e[k + 4] ** 2 + e[k + 5] ** 2 + e[k + 6] ** 2, e[k + 8] ** 2 + e[k + 9] ** 2 + e[k + 10] ** 2)); P.copy(c).applyMatrix4(M.fromArray(e, k)); a.set([P.x, P.y, P.z, w], i * 4); a[i * 4 + 3] = w ? w * r : NIENTE }
  u.v = o.instanceMatrix.version; u.n = o.count; o.userData.davanti = o.count; return a
}
const scambia = (a, n, i, j) => { for (let k = 0; k < n; k++) { const t = a[i * n + k]; a[i * n + k] = a[j * n + k]; a[j * n + k] = t } }
/** Serie di cose sparse. largo: quanto la maglia può uscire dalla sua palla (stoffa, neve al piede), in volte e in metri; ordina: le istanze si possono rimescolare (nessuno si ricorda il numero della sua); poche: sotto questo numero non vale la pena, o tutte o nessuna; care: poche e pesanti, si rimettono in fila appena una esce. */
export function serieNelCampo(maglie, { largo = 1.15, piu = 0.4, ordina = false, poche = 8, care = false } = {}) {
  for (const o of maglie) {
    o.frustumCulled = true
    o.intersectsFrustum = (f) => {
      if (!o.count) return false
      if (!dellOcchio(f) || CAMPO.senzaSerie) { if (attivo && principale === f) o.userData.davanti = o.count; return true }
      const a = sfere(o), n = o.count, fermo = o.matrixWorld, dentro = (i, molto) => { const k = i * 4; S.center.set(a[k], a[k + 1], a[k + 2]); S.radius = a[k + 3] * largo + piu; S.applyMatrix4(fermo); if (molto) S.radius += 1.5 + 0.08 * S.center.distanceTo(qui.e); return f.intersectsSphere(S) }
      if (!ordina || n < poche) { for (let i = 0; i < n; i++) if (dentro(i)) return true; CAMPO.serie++; return false }
      let visti = 0, fuori = false; const d = o.userData.davanti ?? n, u = o.userData; u.giri = (u.giri ?? 0) + 1
      for (let i = 0; i < n && !fuori; i++) if (dentro(i)) { visti++; if (i >= d) fuori = true }
      if (!visti) { CAMPO.serie++; return false }
      if (!fuori && !(care ? u.giri > 8 && visti < d : u.giri > 40 && visti * 2 < d)) return true // le prime bastano ancora
      u.giri = 0
      let p = 0; const A = [o.instanceMatrix, o.instanceColor, ...Object.values(o.geometry.attributes).filter((q) => q.isInstancedBufferAttribute)].filter(Boolean); let mosse = 0
      for (let i = 0; i < n; i++) if (dentro(i, true)) { if (i !== p) { for (const q of A) scambia(q.array, q.itemSize, i, p); scambia(a, 4, i, p); mosse++ } p++ }
      if (mosse) { for (const q of A) q.needsUpdate = true; o.userData.sfere.v = o.instanceMatrix.version }
      o.userData.davanti = p; return true
    }
  }
  if (ordina) alleSpalle(maglie, () => (qui ? qui.occhio : null))
  return maglie
}
