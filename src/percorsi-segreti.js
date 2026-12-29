// I percorsi segreti fuori pista: si entra da una porta di legno accanto alla pista e si esce su un'altra pista.
// Qui stanno le linee, il terreno modellato, la guida, l'andamento e i premi; l'arredo di ognuno sta nel suo file.
import * as THREE from 'three'
import { LINEE } from './percorsi-linee.js'
import { portale, traccia, uscita } from './percorsi-porte.js'
import { Slavina } from './slavina.js'
import { creaGrotta } from './grotta.js'
import { creaSassi } from './sassi.js'
import { creaBosco } from './bosco-segreto.js'
import { creaCascata, creaTunnel } from './galleria.js'
import { creaAurora, creaLume, creaVecchia } from './vie-nascoste.js'
import { creaRete } from './bivio-bosco.js'
import { creaBivio } from './bivio-arredo.js'
import { LUCE } from './luce.js'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const limita = (v, a, b) => Math.min(b, Math.max(a, v))

/** Una casetta accanto alla via, [metri lungo la via, lato, scala]: dove sta e dove guarda la porta. */
const postoCasetta = (V, [s, l, k]) => { const p = V.posto(s, l * (V.P.mezza + 3.6)); return { x: p.x, z: p.z, k, giro: Math.atan2(-l * p.tz - p.tx * 0.7, l * p.tx - p.tz * 0.7) } }
/** mezza: metà della via, in metri. taglio: il fondo viene livellato (se no resta il pendio vero, solo più liscio). battuto: quanto la neve
 *  è già pestata (0–1). tieni: quanto la guida ti lascia dove sei di lato (1 = non ti porta in mezzo). sponda, conca, banca: la forma del solco. */
const TIPI = {
  slavina: { mezza: 9, sfuma: 6, battuto: 0.6, tieni: 0.8, albero: 12 },
  sassi: { mezza: 9, sfuma: 5, battuto: 0.35, tieni: 1, albero: 14 },
  grotta: { mezza: 5, sfuma: 6, battuto: 0.7, tieni: 0.35, taglio: true, banca: 2, albero: 14 },
  bosco: { mezza: 3.4, sfuma: 4.2, battuto: 0.72, tieni: 0.4, taglio: true, banca: 4.5, sponda: 0.32, albero: 4.3 },
  serpentina: { mezza: 5.4, sfuma: 4, battuto: 0.9, tieni: 0.55, taglio: true, banca: 6, conca: 1.5, albero: 7 },
  lume: { mezza: 4, sfuma: 4.5, battuto: 0.55, tieni: 0.4, taglio: true, banca: 4, sponda: 0.22, albero: 4.8 },
  aurora: { mezza: 7, sfuma: 7, battuto: 0.85, tieni: 0.75, taglio: true, banca: 5, conca: 0.8, albero: 14 },
  tunnel: { mezza: 4.8, sfuma: 6, battuto: 0.75, tieni: 0.35, taglio: true, banca: 2, albero: 14, coperta: [180, 356], pareti: 1.9 },
  cascata: { mezza: 4.6, sfuma: 7, battuto: 0.5, tieni: 0.7, taglio: true, banca: 2, albero: 13, coperta: [128, 230] },
  bivio: { mezza: 3.6, sfuma: 5, battuto: 0.6, tieni: 0.45, taglio: true, albero: 5.4, ampio: 40 },
  vecchia: { mezza: 7, sfuma: 5, battuto: 0.3, tieni: 0.75, taglio: true, banca: 3, albero: 8.4 },
}
export const VIE = [
  { id: 'slavina', tipo: 'slavina', nome: 'La Slavina', invito: 'Scappa dalla valanga!', colore: '#d81e5b' },
  { id: 'sassi', tipo: 'sassi', nome: 'I Giganti di Pietra', invito: 'Slalom fra i massi', colore: '#7a4a24' },
  { id: 'grotta', tipo: 'grotta', nome: 'Grotta dei Cristalli', invito: 'Dentro la montagna', colore: '#1287a8' },
  { id: 'gnomi', tipo: 'bosco', nome: 'Sentiero degli Gnomi', invito: 'Fra gli alberi, piano piano', colore: '#2f7d32', dossi: [[132, 0.95], [282, 1.05]], tronco: 214, casette: [[106, 1, 1], [182, -1, 1.15], [310, 1, 0.95]], soglie: [[310, 1, 0.95]] },
  { id: 'capriolo', tipo: 'bosco', nome: 'Bosco del Capriolo', invito: 'Zitto, che scappa', colore: '#a8641a', dossi: [[166, 1.05], [408, 0.95]], tronco: 232 },
  { id: 'serpentina', tipo: 'serpentina', nome: 'La Serpentina', invito: 'La pista da bob naturale', colore: '#5b2bc4', dossi: [] },
  { id: 'bivio', tipo: 'bivio', nome: 'Il Bivio della Ghiandaia', invito: 'Scegli tu la strada', colore: '#2f5fc4' },
  // Le vie nascoste: niente insegna e niente cartina finché non le hai fatte. Si notano da tracce, luci e forme.
  { id: 'lume', tipo: 'lume', nome: 'Il Bosco che si Accende', invito: 'Passa vicino ai funghi, e si svegliano', colore: '#0f8f7a', nascosta: true },
  { id: 'aurora', tipo: 'aurora', nome: 'La Pista dell’Aurora', invito: 'Resta nella scia', colore: '#1f9d63', nascosta: true, quando: 'notte' },
  { id: 'tunnel', tipo: 'tunnel', nome: 'Il Tubo di Ghiaccio', invito: 'Le gemme stanno in alto, sulle pareti', colore: '#1b6fc2', nascosta: true },
  { id: 'cascata', tipo: 'cascata', nome: 'Dietro la Cascata', invito: 'Occhio ai ghiaccioli', colore: '#2f7f9e', nascosta: true },
  { id: 'vecchia', tipo: 'vecchia', nome: 'La Pista Dimenticata', invito: 'Uno slalom di tanti anni fa', colore: '#8a5a34', nascosta: true, dossi: [[262, 0.9]] },
]

/** Una via: punti ogni due metri con direzione, quota di progetto e curvatura. */
class Via {
  constructor(dati, quota) {
    Object.assign(this, dati, { P: { ...TIPI[dati.tipo] }, ostacoli: [], monete: [] })
    const c = new THREE.CatmullRomCurve3(LINEE[dati.id].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), L = c.getLength()
    const n = this.n = Math.round(L / 2); this.lunga = n * 2; c.arcLengthDivisions = 600; c.updateArcLengths()
    const X = this.X = new Float32Array(n + 1), Z = this.Z = new Float32Array(n + 1), Q = this.Q = new Float32Array(n + 1), v = new THREE.Vector3()
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, v); X[i] = v.x; Z[i] = v.z; Q[i] = quota(v.x, v.z) }
    for (let k = 0; k < 70; k++) { let prima = Q[0]; for (let i = 1; i < n; i++) { const q = Q[i]; Q[i] = (prima + 2 * q + Q[i + 1]) / 4; prima = q } }
    for (let i = 1; i <= n; i++) Q[i] = Math.min(Q[i], Q[i - 1] - 0.12) // si scende sempre: non ci si può fermare in una conca
    this.T = Array.from({ length: n + 1 }, (_, i) => { const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = X[b] - X[a], dz = Z[b] - Z[a], m = Math.hypot(dx, dz) || 1; return [dx / m, dz / m] })
    this.K = Float32Array.from({ length: n + 1 }, (_, i) => { const [a, b] = this.T[Math.max(0, i - 3)], [d, e] = this.T[Math.min(n, i + 3)]; return Math.asin(limita(a * e - b * d, -1, 1)) / 12 }) // + = curva a destra
    this.centro = [(X[0] + X[n]) / 2, (Z[0] + Z[n]) / 2]; this.raggio = 0; for (let i = 0; i <= n; i++) this.raggio = Math.max(this.raggio, Math.hypot(X[i] - this.centro[0], Z[i] - this.centro[1]))
  }
  /** Il punto a s metri dall'ingresso, l metri a sinistra (l negativo = destra), con la direzione. */
  posto(s, l = 0) {
    const u = limita(s / 2, 0, this.n), i = Math.min(this.n - 1, u | 0), t = u - i, [ax, az] = this.T[i], [bx, bz] = this.T[i + 1]
    let tx = ax + (bx - ax) * t, tz = az + (bz - az) * t; const m = Math.hypot(tx, tz) || 1; tx /= m; tz /= m
    const oltre = s < 0 ? s : s > this.lunga ? s - this.lunga : 0
    return { x: this.X[i] + (this.X[i + 1] - this.X[i]) * t + tz * l + tx * oltre, z: this.Z[i] + (this.Z[i + 1] - this.Z[i]) * t - tx * l + tz * oltre, tx, tz }
  }
  /** Quota del fondo di progetto, con dossi, sponde e curve paraboliche. */
  fondo(s, l) {
    const u = limita(s / 2, 0, this.n), i = Math.min(this.n - 1, u | 0), t = u - i, P = this.P, a = Math.abs(l)
    let q = this.Q[i] + (this.Q[i + 1] - this.Q[i]) * t
    const k = this.K[i] + (this.K[i + 1] - this.K[i]) * t
    q += limita(k * l * (P.banca ?? 0), -0.9, 0.9)
    if (P.conca) q += P.conca * Math.min(1.35, (l / P.mezza) ** 2) - 0.45
    if (P.sponda) q += P.sponda * smooth(P.mezza - 0.9, P.mezza + 0.5, a) * (1 - smooth(P.mezza + 0.8, P.mezza + 3.2, a))
    for (const [c, h] of this.dossi ?? []) { const d = s - c; if (d > -11 && d < 5) q += h * (d < 0 ? smooth(-11, 0, d) : 1 - smooth(0, 5, d)) }
    return q
  }
  /** Dove si passa al coperto il fondo è costruito (src/galleria.js), un palmo sopra il terreno; nel tubo le pareti salgono. */
  sopra(s, l) { const T = this.P.coperta; if (!T || s < T[0] - 4 || s > T[1] + 4) return 0; const k = smooth(T[0] - 4, T[0] + 4, s) * (1 - smooth(T[1] - 4, T[1] + 4, s)); return k * (0.32 + (this.P.pareti ?? 0) * Math.min(1.5, (l / this.P.mezza) ** 2)) * (1 - smooth(this.P.mezza + 2, this.P.mezza + 4, Math.abs(l))) }
}

const Rete = creaRete(Via) // più linee nello stesso bosco: src/bivio-bosco.js
const NASCOSTE = { bivio: creaBivio, lume: creaLume, aurora: creaAurora, tunnel: creaTunnel, cascata: creaCascata, vecchia: creaVecchia }
export class Percorsi {
  constructor(mondo) {
    this.M = mondo; this.t = 0; this.attiva = null; this.tregua = 0
    const grezza = (x, z) => mondo.grezza(x, z)
    this.lista = VIE.map((v) => new (v.tipo === 'bivio' ? Rete : Via)(v, grezza))
    this.indicizza(); this.modella()
  }

  // ───────── Dove sei rispetto alle vie
  indicizza() {
    this.celle = new Map()
    for (const V of this.lista) for (let i = 0; i <= V.n; i++) {
      const R = V.P.ampio ?? V.P.mezza + V.P.sfuma + 9, a = Math.floor((V.X[i] - R) / 10), b = Math.floor((V.X[i] + R) / 10), c = Math.floor((V.Z[i] - R) / 10), d = Math.floor((V.Z[i] + R) / 10)
      for (let x = a; x <= b; x++) for (let z = c; z <= d; z++) { const k = x * 8192 + z, e = this.celle.get(k); if (!e) this.celle.set(k, { V, a: i, b: i }); else if (e.V === V) e.b = i }
    }
  }
  /** La via sotto (x, z): distanza dall'ingresso e scostamento (+ = a sinistra), o null. */
  dove(x, z) {
    const e = this.celle.get(Math.floor(x / 10) * 8192 + Math.floor(z / 10)); if (!e) return null
    const V = e.V; let D = 1e9, s = 0, l = 0
    for (let i = Math.max(0, e.a - 2), f = Math.min(V.n - 1, e.b + 2); i <= f; i++) {
      const ax = V.X[i], az = V.Z[i], bx = V.X[i + 1] - ax, bz = V.Z[i + 1] - az, q = bx * bx + bz * bz, t = limita(((x - ax) * bx + (z - az) * bz) / q, 0, 1), ex = x - ax - bx * t, ez = z - az - bz * t, d = ex * ex + ez * ez
      if (d < D) { D = d; s = (i + t) * 2; l = Math.sqrt(d) * (ex * bz - ez * bx < 0 ? -1 : 1) }
    }
    // lontano dalla spina i tratti da due metri farebbero gradini: qui si cerca la perpendicolare vera, l'inverso esatto di `posto`
    if (V.rete && s > 0.5 && s < V.lunga - 0.5) for (let k = 0; k < 3; k++) { const p = V.posto(s), dx = x - p.x, dz = z - p.z; s = limita(s + dx * p.tx + dz * p.tz, 0, V.lunga); l = dx * p.tz - dz * p.tx }
    return { V, s, l, a: V.rete ? V.scarto(s, l) : Math.abs(l) } // in una rete `a` è la distanza dalla linea più vicina
  }
  /** Quanto comanda la via sul terreno in questo punto (0–1): svanisce ai lati, ai capi e verso la pista. */
  peso(e, margine) { const P = e.V.P; return (1 - smooth(P.mezza + 0.4, P.mezza + P.sfuma, e.a)) * smooth(0, 12, e.s) * smooth(0, 12, e.V.lunga - e.s) * smooth(-1.5, -7, margine) }

  /** Lo spiazzo davanti a una casetta che guarda a monte (V.soglie: [s, lato, scala]): piano fino oltre i gradini, poi una rampa dolce verso il sentiero.
   *  Senza, il pendio copriva i gradini e tagliava la porta. Quota decisa una volta sola sul terreno di prima, 45 cm sopra il centro della casa. */
  spiazzo(e, x, z) {
    let w = 0, q0 = null; if (!e?.V.soglie) return null
    for (const q of e.V.piazze ??= (e.V.soglie ?? []).map((q) => ({ ...postoCasetta(e.V, q), y: null }))) {
      const dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz > 50) continue
      const u = (Math.cos(q.giro) * dx - Math.sin(q.giro) * dz) / q.k, v = (Math.sin(q.giro) * dx + Math.cos(q.giro) * dz) / q.k
      const f = smooth(0.2, 0.9, v) * (1 - smooth(2, 6.2, v)) * (1 - smooth(1.7, 4.2, Math.abs(u))) * smooth(2.7, 4.6, e.a); if (f <= w) continue
      w = f; q0 = q
    }
    return q0 && { w, q: q0 }
  }

  /** Il terreno, il bosco e gli ostacoli del mondo sanno delle vie: prima che si costruisca la neve. */
  modella() {
    const M = this.M, altezza = M.altezza.bind(M), cunette = M.cunette.bind(M), bosco = M.bosco.bind(M), urto = M.urto.bind(M)
    const liscia = (x, z, margine, e) => {
      const v = cunette(x, z, margine); if (!e) return v
      const k = this.peso(e, margine), su = e.V.rete ? e.V.spalla(e.s, e.l) * smooth(-1.5, -7, margine) : 0; if (k <= 0) return v + su
      return e.V.P.taglio ? v * (1 - k) + (e.V.fondo(e.s, e.l) - M.grezza(x, z)) * k + su : v * (1 - 0.75 * k)
    }
    M.cunette = (x, z, margine) => {
      const e = this.dove(x, z), v = liscia(x, z, margine, e), P = this.spiazzo(e, x, z); if (!P) return v
      const q = P.q; q.y ??= M.grezza(q.x, q.z) + liscia(q.x, q.z, M.piste.vicina(q.x, q.z, {}).margine, this.dove(q.x, q.z)) + 0.45
      return v + (q.y - M.grezza(x, z) - v) * P.w
    }
    M.altezza = (x, z) => { const e = this.dove(x, z); return altezza(x, z) + (e?.V.P.coperta ? e.V.sopra(e.s, e.l) : 0) }
    // un corridoio senza alberi, e gli alberi fitti subito accanto: così è davvero un sentiero nel bosco
    M.bosco = (x, z, h, margine) => {
      const v = bosco(x, z, h, margine), e = this.dove(x, z); if (!e) return v
      if (this.spiazzo(e, x, z)?.w > 0.05) return 0
      if (e.a < e.V.P.albero || e.s < 6 && !(e.V.rete && e.a > 14) || e.V.rete && e.V.pulito(e.s, e.l)) return 0
      return (e.V.tipo === 'bosco' || e.V.tipo === 'lume') && e.a < e.V.P.albero + 6 && margine < -9 && v > 0.12 && e.s > 24 ? 1 : v
    }
    M.casette = this.lista.flatMap((V) => (V.casette ?? []).map((q) => postoCasetta(V, q))) // il bosco lascia libere loro e le porte: src/pianta-libera.js
    M.battuto = (x, z) => { const e = this.dove(x, z); if (this.spiazzo(e, x, z)?.w > 0.05) return 0.12 /* spalato: niente alberi davanti alla porta */; return e ? e.V.rete && (e.a < e.V.P.albero && (e.a > e.V.P.mezza + 1 || e.s < 4) || e.V.pulito(e.s, e.l)) ? 0.12 : e.V.P.battuto * (1 - smooth(e.V.P.mezza, e.V.P.mezza + 2, e.a)) * smooth(0, 10, e.s) : 0 }
    // le isole di bosco fra le linee di una rete: alberi come gli altri, stesso disegno e stessi urti
    const veri = M.alberiRilevati?.bind(M), isole = veri && this.lista.filter((V) => V.rete).map((V) => { const x = V.centro[0] - V.raggio, z = V.centro[1] - V.raggio, l = V.raggio * 2; return [x, z, l, V.piantati([...veri(x, z, l)].filter((a) => a[3] !== 5 && !(M.battuto(a[0], a[1]) > 0.1)))] })
    if (isole?.length) M.alberiRilevati = function* (x0, z0, lato) { yield* veri(x0, z0, lato); for (const [x, z, l, A] of isole) if (x0 < x + l && x0 + lato > x && z0 < z + l && z0 + lato > z) for (const a of A) if (a[0] >= x0 && a[1] >= z0 && a[0] < x0 + lato && a[1] < z0 + lato) yield a }
    M.urto = (x, z) => {
      for (const V of this.lista) { if (Math.hypot(x - V.centro[0], z - V.centro[1]) > V.raggio + 25) continue
        for (const o of V.ostacoli) { const dx = x - o[0], dz = z - o[1], d = Math.hypot(dx, dz); if (d < o[2] && d > 0.01) return [x - dx / d * 1.55, z - dz / d * 1.55] } }
      return urto(x, z)
    }
  }

  /** I punti in cui non devono stare massi, trampolini e altre sorprese: [x, z, raggio]. */
  spazi() { return this.lista.flatMap((V) => V.rete ? V.rami.flatMap((R) => Array.from({ length: Math.ceil((R.a - R.da + (R.da ? 0 : 22)) / 6) + 1 }, (_, k) => { const s = Math.min(R.a, R.da + k * 6 - (R.da ? 0 : 18)), p = V.posto(s, R.f(s)); return [p.x, p.z, V.P.mezza + 4 + V.largo(R.id, s)] })) : Array.from({ length: Math.floor(V.lunga / 7) + 4 }, (_, k) => { const p = V.posto(k * 7 - 18); return [p.x, p.z, V.P.mezza + 4] })) }
  /** Quanto è notte, 0–1. */
  buio() { return LUCE.uGiorno.value.w }
  occupa(x, z, largo = 8) { const e = this.dove(x, z); if (e && e.a < e.V.P.mezza + largo) return true; return this.lista.some((V) => [-10, -22].some((s) => { const p = V.posto(s); return Math.hypot(p.x - x, p.z - z) < 12 })) }

  /** Porte, arredo e tutto quello che si vede. */
  arreda(scena) {
    this.scena = scena; const M = this.M, altezza = (x, z) => M.altezza(x, z)
    // i torrenti erano stesi sul terreno di prima: si riposano su quello nuovo, e sulla via passano sotto un ponte di neve
    for (const o of scena.children) { const c = o.geometry?.attributes.corso, p = o.geometry?.attributes.position; if (!c) continue
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = this.dove(x, z); if (!e || e.a > e.V.P.mezza + e.V.P.sfuma + 2) continue; p.setY(i, altezza(x, z) + 0.14); if (e.a < e.V.P.mezza + 2) c.setZ(i, 0) } }
    for (const V of this.lista) {
      const G = V.gruppo = new THREE.Group(); G.matrixAutoUpdate = false; scena.add(G)
      const K = { V, G, altezza, mondo: M, polvere: this.polvere }
      if (!V.nascosta) portale(K); uscita(K)
      if (V.tipo === 'slavina') { V.vivo = new Slavina(K); for (let s = 40, k = 0; s < V.lunga - 30; s += 7, k++) if (k % 12 < 6) V.monete.push([s, 4.5 * Math.sin(s / 26), 0.9]) }
      else if (V.tipo === 'sassi') V.vivo = creaSassi(K)
      else if (V.tipo === 'grotta') V.vivo = creaGrotta(K)
      else V.vivo = (NASCOSTE[V.tipo] ?? creaBosco)(K)
      if (!V.rete) traccia(K, V.vivo?.dentro ? (s) => s > V.vivo.dentro[0] - 5 && s < V.vivo.dentro[1] + 3 : undefined)
      G.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.matrixAutoUpdate && o.parent === G) { o.updateMatrix() } })
    }
  }
  /** Le monete lungo le vie: segnano la linea buona. */
  monete() { return this.lista.flatMap((V) => V.monete.map(([s, l, alto]) => { const p = V.posto(s, l); return { x: p.x, z: p.z, y: this.M.altezza(p.x, p.z) + alto, volo: alto > 1.3 } })) }

  /** La rotta che ti tiene sul sentiero se non stai curvando tu; davanti alla porta ti ci porta dentro. */
  mira(x, z, rotta) {
    const sua = this.attiva?.V.vivo?.mira?.(x, z, rotta); if (sua !== undefined) return sua // la valanga: chi scappa di lato non viene riportato in mezzo
    const fx = Math.sin(rotta), fz = -Math.cos(rotta), e = this.dove(x, z), v = this.v ?? 8
    if (e && !e.V.chiusa && e.s > 1 && e.s < e.V.lunga - 5 && e.a < e.V.P.mezza + 4 && (this.attiva?.V === e.V || e.a < e.V.P.mezza)) {
      if (e.V.rete) return e.V.guida(x, z, rotta, e, v)
      const V = e.V, P = V.P, q = V.posto(e.s); if (fx * q.tx + fz * q.tz < 0.1) return null
      const tetto = P.mezza - 1.5, s = Math.min(V.lunga + 6, e.s + 6 + v * 0.62)
      const k = V.linea ? limita((this.aiuto ?? 0) * 1.3 + 0.45 * (this.attiva?.cadute ?? 0), 0, 1) : 0, l = e.l * P.tieni * (1 - k) + (k && V.linea(s)) * k // fra i massi l'aiuto ti porta verso la linea buona, di più a ogni caduta
      const a = V.posto(s, limita(l, -tetto, tetto))
      return Math.atan2(a.x - x, z - a.z)
    }
    for (const V of this.lista) {
      if (V.chiusa) continue
      const p = V.posto(0), dx = x - p.x, dz = z - p.z; if (Math.abs(dx) > 34 || Math.abs(dz) > 34) continue
      const u = dx * p.tx + dz * p.tz, l = dx * p.tz - dz * p.tx
      if (u < -30 || u > 2 || Math.abs(l) > 4.5 || fx * p.tx + fz * p.tz < 0.85) continue
      return Math.atan2(p.x + p.tx * (u + 9) - x, z - p.z - p.tz * (u + 9))
    }
    return null
  }

  /** Subito davanti alla porta, per chi ci va dalla cartina. */
  davanti(V, d = 16) { const p = V.posto(-d); return [p.x, p.z, Math.atan2(p.tx, -p.tz)] }

  lascia() { if (this.attiva) { this.attiva.V.vivo?.fine?.(); this.attiva = null; this.tregua = 4 } }

  /** Un passo: ingressi, avanzamento, pericoli, arrivo. d: la discesa libera. Restituisce gli eventi. */
  passo(dt, d, gara) {
    this.t += dt; this.v = d.v; this.aiuto = d.aiuto; this.tregua = Math.max(0, this.tregua - dt); const out = [], e = this.dove(d.x, d.z)
    const salto = Math.hypot(d.x - (this.px ?? 1e9), d.z - (this.pz ?? 0)) > 30; this.px = d.x; this.pz = d.z // spostati dalla cartina: si riguarda subito chi è vicino
    for (const V of this.lista) { if (salto || !(((V.giro = (V.giro ?? 0) + 1) - 1) % 20)) { let m = 1e9; for (let i = 0; i <= V.n; i += 10) m = Math.min(m, Math.hypot(d.x - V.X[i], d.z - V.Z[i])); V.vicino = m < 330 } const vicino = V.vicino; V.chiusa = V.quando === 'notte' && this.buio() < 0.35 && this.attiva?.V !== V; if (V.gruppo) V.gruppo.visible = vicino && !V.chiusa; if (vicino && !V.chiusa) V.vivo?.anima?.(this.t, dt, d, this.attiva?.V === V ? this.attiva : null) }
    let A = this.attiva
    if (!A) {
      if (this.tregua > 0 || gara || d.caduta || !e || e.V.chiusa || e.s < 2 || e.s > 26 || e.a > e.V.P.mezza) return out
      const q = e.V.posto(e.s); if (Math.sin(d.rotta) * q.tx - Math.cos(d.rotta) * q.tz < 0.35) return out
      A = this.attiva = { V: e.V, t: 0, s: e.s, fuori: 0, fermo: 0, da: e.s, cadute: 0 }; e.V.vivo?.inizio?.(A)
      out.push({ tipo: 'entra', V: e.V }); return out
    }
    A.t += dt
    const V = A.V, qui = e?.V === V && Math.abs(e.s - A.s) < 60 ? e : null
    if (qui) { A.s = Math.max(A.s, qui.s); A.l = qui.l }
    const impegna = !!V.vivo?.impegna; A.fuori = impegna || V.vivo?.L?.rientra || qui && qui.a < V.P.mezza + 7 ? 0 : A.fuori + dt
    if (A.fuori > 3) { this.lascia(); out.push({ tipo: 'lasciata', V }); return out }
    if (d.caduta && !A.giu) A.cadute++; A.giu = !!d.caduta
    // chi resta incastrato torna in mezzo al sentiero
    if (d.caduta || d.piedi || impegna || V.rete || A.s - A.da > 3) { // a piedi si sta fermi quanto si vuole, e nella rete nessuno ti sposta: si esce sciando
      A.da = A.s; A.fermo = 0 } else if ((A.fermo += dt) > 4.5) { const p = V.posto(A.s + 3); d.metti(p.x, p.z, Math.atan2(p.tx, -p.tz)); d.immune = 2; A.da = A.s; A.fermo = 0; out.push({ tipo: 'riporta', V }) }
    for (const ev of V.vivo?.passo?.(dt, d, A, qui) ?? []) { out.push({ V, ...ev }); if (ev.tipo === 'ricerca') { out.at(-1).tempo = A.t; out.at(-1).cadute = A.cadute; this.lascia(); this.tregua = 1e6; return out } } // da qui si cerca a piedi: valanga-scena.js
    if (A.s > V.lunga - 8 && !V.vivo?.impegna) { const { t, cadute } = A, gioco = V.vivo?.gioco?.(A) ?? null, fila = V.vivo?.fila?.() ?? 0; this.lascia(); this.tregua = 6; V.premio?.(this.t); out.push({ tipo: 'fine', V, tempo: t, cadute, gioco, fila }) }
    return out
  }
  /** Il riquadro mentre ci sei dentro: nome, tempo, quello che conta, metri che mancano. */
  riquadro() {
    const A = this.attiva; if (!A) return null; const m = Math.max(0, Math.round((A.V.lunga - A.s) / 10) * 10)
    return { nome: A.V.nome, crono: A.t, dati: [A.V.vivo?.scritta?.(A) ?? `${Math.min(100, Math.round(A.s / A.V.lunga * 100))}%`, `${m} m`] }
  }
}
