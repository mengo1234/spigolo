// Il chiosco del bar che cede. È fatto di assi vere, una per una (chiosco.js): qui si ritrovano nella maglia, si contano i pali che lo reggono e si guarda
// chi appoggia su chi. Un urto debole lo fa gemere e inclinare; uno forte spezza le assi dove arriva, e quello che non è più retto da niente viene giù:
// il tetto in tre pezzi con la sua neve, l'insegna, le mensole, le bottiglie che si rompono. Ogni pezzo è un corpo vero (sfuse.js): si spinge e si carica.
//   new Rovina(bancone)            una sola, sul banco che si vede
//   .tocca(prova)                  i punti del chiosco intero contro la sagoma di un mezzo
//   .urta(E, dt, …)                joule che arrivano; torna quanti ne ha presi, o 0 se ha tenuto
//   .travolge(prova, …)            un mezzo in mezzo ai resti ancora in piedi; torna i chili smossi
//   .scoppio(x, z, raggio, forza)
import * as THREE from 'three'
import { misura } from './sfuse.js'
import { forma, triangoli } from './appoggi.js'
import { forgia, vesti } from './gusci.js'
import { perLivello } from './qualita.js'
import { vivo } from './vivo.js'

/** pezzi: quante assi e pannelli; oggetti: quante bottiglie, tazze e macchine; fila: quante assi restano insieme; scatole: per gli urti di ogni pezzo; ms: al fotogramma, per prepararsi mentre il mezzo arriva. */
export const MISURE = { pezzi: 40, oggetti: 16, fila: 2, scatole: 6, ms: 2, vicino: 45, muri: 3 }
perLivello(MISURE, { leggera: { pezzi: 13, oggetti: 5, fila: 5, scatole: 3, ms: 1, muri: 2 }, media: { pezzi: 23, oggetti: 10, fila: 3, scatole: 4, ms: 1.4, muri: 2.5 }, ultra: { pezzi: 52, oggetti: 26, fila: 1, scatole: 8, ms: 3, muri: 4 } })
/** serve: joule per aprirlo; regge: metri al secondo sotto cui la motoslitta non rompe niente; torna: secondi e metri prima che lo ricostruiscano. */
export const TENUTA = { serve: 52000, slitta: 9, torna: 45, lontano: 230 }
/** Pianta (coordinate del banco): da −x a x, da z0 a z1; sopra spunta il tetto. */
export const PIANTA = { x: 1.62, z0: -1.62, z1: 0.42 }

const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), Q = new THREE.Quaternion(), EU = new THREE.Euler()
const FRESCO = [0.60, 0.38, 0.19] // il legno chiaro dentro un'asse spezzata
const lato = (b) => [b[3] - b[0], b[4] - b[1], b[5] - b[2]], lungo = (b) => Math.max(...lato(b)), vuota = () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
const unisci = (a, b) => { for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], b[i]); a[i + 3] = Math.max(a[i + 3], b[i + 3]) } return a }
const lontani = (a, b) => Math.hypot(...[0, 1, 2].map((i) => Math.max(0, a[i] - b[i + 3], b[i] - a[i + 3]))), centri = (a, b) => Math.hypot(...[0, 1, 2].map((i) => (a[i] + a[i + 3] - b[i] - b[i + 3]) / 2))

// ───────── Dalla maglia ai suoi pezzi
/** Le parti staccate fra loro di una maglia, dalla faccia `da` alla faccia `a` dell'indice: [{ g, tri, box }]. */
function* parti(g, da = 0, a = g.userData.gradini?.[0][1] ?? g.index?.count ?? 0) { // in coda agli indici possono esserci le versioni sfoltite (gazebo-leggero.js): qui serve solo l'intera
  if (!g.index || a <= da) return []; const P = g.attributes.position, I = g.index.array, n = P.count, capo = new Int32Array(n), su = (i) => { while (capo[i] !== i) i = capo[i] = capo[capo[i]]; return i }, posti = new Map()
  for (let i = 0; i < n; i++) capo[i] = i; for (let k = da; k < a; k++) { const i = I[k]; if (k % 3000 === 0) yield; const c = (Math.round(P.getX(i) * 2e4) + 131072) * 68719476736 + (Math.round(P.getY(i) * 2e4) + 131072) * 262144 + Math.round(P.getZ(i) * 2e4) + 131072, j = posti.get(c); if (j === undefined) posti.set(c, i); else if (j !== i) capo[su(i)] = su(j) }
  for (let k = da; k < a; k += 3) { if (k % 9000 === 0) yield; capo[su(I[k])] = su(I[k + 1]); capo[su(I[k + 1])] = su(I[k + 2]) }
  const L = new Map(); for (let k = da; k < a; k += 3) { if (k % 9000 === 0) yield; const r = su(I[k]); let q = L.get(r); if (!q) L.set(r, (q = { g, tri: [], box: vuota() })); q.tri.push(I[k], I[k + 1], I[k + 2]); const b = q.box; for (let j = 0; j < 3; j++) { const i = I[k + j], x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (z < b[2]) b[2] = z; if (x > b[3]) b[3] = x; if (y > b[4]) b[4] = y; if (z > b[5]) b[5] = z } }
  return [...L.values()]
}
/** Più parti della stessa maglia in una geometria sola, coi soli vertici che servono. */
function* cuci(L) {
  const g = L[0].g, dove = new Map(), ind = []; for (const p of L) { yield; for (const i of p.tri) { let j = dove.get(i); if (j === undefined) dove.set(i, (j = dove.size)); ind.push(j) } }
  const N = new THREE.BufferGeometry(); for (const [nome, a] of Object.entries(g.attributes)) { const s = a.itemSize, v = new Float32Array(dove.size * s); for (const [i, j] of dove) for (let k = 0; k < s; k++) v[j * s + k] = a.getComponent(i, k); N.setAttribute(nome, new THREE.BufferAttribute(v, s)); yield } N.setIndex(ind); return N
}
/** Spezza un'asse in due vicino a x: i capi restano scheggiati, col legno chiaro di dentro. Torna due parti nuove. */
function spezza(p, x) {
  const g = p.g, K = Object.keys(g.attributes), da = {}; let n = 0; for (const k of K) { da[k] = n; n += g.attributes[k].itemSize }
  const leggi = (i) => { const v = new Float32Array(n); for (const k of K) { const a = g.attributes[k]; for (let j = 0; j < a.itemSize; j++) v[da[k] + j] = a.getComponent(i, j) } return v }, ky = tra(-0.35, 0.35), kz = tra(-0.35, 0.35), [, cy, cz] = [0, 1, 2].map((i) => (p.box[i] + p.box[i + 3]) / 2), alto = Math.min(0.3, p.box[4] - p.box[1]), o = da.position
  const s = (v) => v[o] - x + (Math.abs(v[o + 1] - cy) < 0.4 ? ky * (v[o + 1] - cy) : 0) + (Math.abs(v[o + 2] - cz) < 0.2 ? kz * (v[o + 2] - cz) : 0), mezzo = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), lati = [[], []], orlo = []
  for (let i = 0; i < p.tri.length; i += 3) {
    const T = [leggi(p.tri[i]), leggi(p.tri[i + 1]), leggi(p.tri[i + 2])], S = T.map(s); if (S.every((q) => q <= 0)) { lati[0].push(...T); continue } if (S.every((q) => q >= 0)) { lati[1].push(...T); continue }
    const A = [], B = [], tagli = []; for (let j = 0; j < 3; j++) { const k = (j + 1) % 3; (S[j] <= 0 ? A : B).push(T[j]); if (S[j] * S[k] < 0) { const m = mezzo(T[j], T[k], S[j] / (S[j] - S[k])); A.push(m); B.push(m); tagli.push(m) } }
    for (const [L, P] of [[lati[0], A], [lati[1], B]]) for (let j = 1; j + 1 < P.length; j++) L.push(P[0], P[j], P[j + 1]); if (tagli.length === 2) orlo.push(tagli)
  }
  if (!lati[0].length || !lati[1].length || !orlo.length) return null
  const c = new Float32Array(n); for (const [a, b] of orlo) for (let i = 0; i < n; i++) c[i] += (a[i] + b[i]) / (2 * orlo.length)
  return lati.map((L, l) => {
    const verso = l ? -1 : 1, punta = (v, k) => { const q = v.slice(); q[o] += verso * k; return q }, C = punta(c, tra(-0.01, 0.03))
    for (const [a, b] of orlo) { const m = punta(a.map((q, i) => (q + b[i] + c[i]) / 3), tra(0, 0.1) * Math.min(1, alto * 6)); for (const [u, w] of [[a, b], [b, C], [C, a]]) {
      const e = [0, 1, 2].map((i) => w[o + i] - u[o + i]), f = [0, 1, 2].map((i) => m[o + i] - u[o + i]); let N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const h = Math.hypot(...N); if (h < 1e-9) continue; const gira = N[0] * verso < 0; N = N.map((q) => q / h * (gira ? -1 : 1)); const T = gira ? [w, u, m] : [u, w, m]
      for (const v of T) { const q = v.slice(); for (let i = 0; i < 3; i++) { q[da.normal + i] = N[i]; if (da.color !== undefined) q[da.color + i] = FRESCO[i] * tra(0.75, 1.2) } L.push(q) } } }
    const N = new THREE.BufferGeometry(); for (const k of K) { const z = g.attributes[k].itemSize, v = new Float32Array(L.length * z); L.forEach((q, i) => { for (let j = 0; j < z; j++) v[i * z + j] = q[da[k] + j] }); N.setAttribute(k, new THREE.BufferAttribute(v, z)) }
    const box = vuota(), tri = L.map((_, i) => i); for (const q of L) for (let i = 0; i < 3; i++) { box[i] = Math.min(box[i], q[o + i]); box[i + 3] = Math.max(box[i + 3], q[o + i]) } N.setIndex(tri); return { g: N, tri, box, legno: p.legno }
  })
}

/** Per gli urti bastano le parti grosse e semplici; dove non ce n'è, la scatola. */
function* sagoma(q) {
  const G = new THREE.Group(), L = q.parti.filter((p) => p.tri.length < 6000 && (q.parti.length < 4 || lungo(p.box) > lungo(q.box) * 0.35)); let n = 0
  if (L.reduce((s, p) => s + p.tri.length, 0) < 9000) for (const p of L) { G.add(new THREE.Mesh(yield* cuci([p]))); n++ }
  if (!n) { const b = q.box, [x, y, z] = lato(b); G.add(new THREE.Mesh(new THREE.BoxGeometry(x, y, z).translate(b[0] + x / 2, b[1] + y / 2, b[2] + z / 2))) } return G
}

export class Rovina {
  constructor(banco) { this.B = banco; this.M = banco.mondo; this.rotto = false; this.pronta = false; this.pezzi = []; this.fatica = 0; this.t = 0; this.trema = 0; this.lato = [0, 0]; this.piega = [0, 0]; this.conti = { pezzi: 0, vetri: 0 } }
  get U() { return this.M.urti }
  /** Da coordinate del mondo a quelle del banco. */
  nel(x, z) { const p = this.B.qui, s = Math.sin(p.rot), c = Math.cos(p.rot), dx = x - p.x, dz = z - p.z; return [dx * c - dz * s, dx * s + dz * c] }
  mondo(u, v) { const p = this.B.qui, s = Math.sin(p.rot), c = Math.cos(p.rot); return [p.x + u * c + v * s, p.z - u * s + v * c] }
  lontano(x, z) { const p = this.B.qui; return p && this.B.pronta >= 0 ? Math.hypot(p.x - x, p.z - z) : 1e9 }

  // ───────── Si prepara mentre qualcuno di pesante si avvicina, un po' per fotogramma
  *lavora() {
    const B = this.B, casa = B.casa.geometry, N = casa.userData.neveDa ?? casa.index.count, resta = [], vie = [], mat = B.casa.material /* lo stesso: è già pronto sulla scheda grafica, i pezzi si vedono dal primo istante */
    // l'ossatura
    let semi = [], piccoli = []; for (const p of yield* parti(casa, 0, N)) { const [a, b, c] = lato(p.box); p.m = mat; p.legno = true; if (p.box[4] < 0.12) resta.push(p); else if (a > 2.5 && b > 0.9 && c < 0.05) vie.push(p) /* i fondi scuri dietro le assi */; else (lungo(p.box) > 0.45 && !(p.box[1] > 2.1 && a < 0.12 && c > 2) ? semi : piccoli).push(p) }
    const insegna = semi.filter((p) => p.box[2] > 0.86 && p.box[1] > 2.1), G = []; semi = semi.filter((p) => !insegna.includes(p)); if (insegna.length) G.push({ parti: insegna, box: insegna.reduce((b, p) => unisci(b, p.box), vuota()), insegna: true })
    // le assi lunghe si spezzano in due, il tetto in tre; quelle sovrapposte della stessa parete restano insieme a file
    const file = new Map(), X = [tra(-0.8, -0.5), tra(0.5, 0.8)]; for (const p of semi) {
      yield; const [a, b, c] = lato(p.box), tetto = p.box[1] > 2.2 && (c > 2 || a > 3.4); if (a < 2) { const fianco = c > 1.4 && b < 0.2 && p.box[4] < 1.05, k = fianco ? `f${p.box[0] > 0}${Math.floor(p.box[1] / 0.156 / Math.max(2, MISURE.fila))}` : null; if (k && file.has(k)) { const q = file.get(k); q.parti.push(p); unisci(q.box, p.box) } else { const q = { parti: [p], box: [...p.box] }; G.push(q); if (k) file.set(k, q) } continue }
      const parete = b > 0.1 && b < 0.2 && c < 0.08, fila = parete ? `${p.box[2] < 0 ? 'd' : 'a'}${Math.floor(p.box[1] / b / MISURE.fila)}` : `${G.length}`, xs = tetto ? X.map((x) => x + tra(-0.05, 0.05)) : [(file.get(fila + 'x') ?? file.set(fila + 'x', tra(-0.6, 0.6)).get(fila + 'x')) + tra(-0.09, 0.09)]
      let L = [p]; for (const x of xs) { const q = spezza(L.at(-1), x); if (q) { L.pop(); L.push(...q) } } L.forEach((q, i) => { q.m = mat; const k = `${fila}/${i}`, w = parete && file.get(k); if (w) { w.parti.push(q); unisci(w.box, q.box) } else { const w = { parti: [q], box: [...q.box] }; G.push(w); if (parete) file.set(k, w) } })
    }
    // chiodi, scandole e listelli stanno con l'asse più vicina; il resto si raggruppa: una bottiglia è vetro, vino ed etichetta
    const attacca = (p) => { let m = null, D = 1e9; for (const q of G) { const d = lontani(p.box, q.box) + centri(p.box, q.box) * 0.02; if (d < D) { D = d; m = q } } m?.parti.push(p) }; for (const p of piccoli) attacca(p); yield
    const cose = []; for (const [o, m] of [[B.dentro, mat], [B.vetri, B.vetri.material], [B.carte, B.carte.material]]) for (const p of yield* parti(o.geometry)) { if (cose.length % 16 === 0) yield; p.m = m; p.vetro = o === B.vetri; const l = lungo(p.box); if (l > 0.9 || (l < 0.13 && !p.vetro && m === mat && G.some((q) => lontani(p.box, q.box) < 0.003))) attacca(p); else cose.push(p) } yield
    cose.sort((a, b) => a.box[0] - b.box[0]); const capo = cose.map((_, i) => i), su = (i) => { while (capo[i] !== i) i = capo[i]; return i }; for (let i = 0; i < cose.length; i++) { if (i % 40 === 0) yield; for (let j = i + 1; j < cose.length && cose[j].box[0] < cose[i].box[3] - 0.001; j++) { const a = cose[i].box, b = cose[j].box; if (a[1] < b[4] - 0.001 && b[1] < a[4] - 0.001 && a[2] < b[5] - 0.001 && b[2] < a[5] - 0.001) capo[su(j)] = su(i) } }
    const O = new Map(); cose.forEach((p, i) => { const k = su(i); let q = O.get(k); if (!q) O.set(k, (q = { parti: [], box: vuota(), cosa: true })); q.parti.push(p); unisci(q.box, p.box); q.vetro ||= p.vetro }); const tutti = [...O.values()].sort((a, b) => lungo(b.box) - lungo(a.box)), bott = tutti.filter((q) => q.vetro && lungo(q.box) < 0.5), grandi = tutti.filter((q) => !bott.includes(q) && lato(q.box).every((l) => l > 0.04)), nb = Math.min(bott.length, Math.ceil(MISURE.oggetti * 0.55)), passo = bott.length / Math.max(1, nb), oggetti = [...grandi.slice(0, MISURE.oggetti - nb), ...Array.from({ length: nb }, (_, i) => bott[Math.floor(i * passo)])]; this.briciole = tutti.filter((q) => !oggetti.includes(q)).map((q) => ({ x: (q.box[0] + q.box[3]) / 2, y: q.box[1], z: (q.box[2] + q.box[5]) / 2, vetro: q.vetro })) // le tazzine in più finiscono in schegge
    // troppi per questo telefono: i più piccoli vanno col vicino
    while (G.length > MISURE.pezzi) { yield; G.sort((a, b) => lungo(b.box) - lungo(a.box)); const p = G.pop(); let m = null, D = 1e9; for (const q of G) { if (q.insegna || lato(q.box)[1] > 2.2) continue; const d = lontani(p.box, q.box) + centri(p.box, q.box) * 0.4; if (d < D) { D = d; m = q } } if (!m) { G.push(p); break } m.parti.push(...p.parti); unisci(m.box, p.box) }
    // quello che resta a terra comunque: il pavimento e i cumuli ai lati
    for (const p of yield* parti(casa, N)) { p.m = mat; if (p.box[4] < 1) resta.push(p) }
    const vesti = function* (L, dove) { const di = new Map(); for (const p of L) { const k = p.g.uuid + p.m.uuid; (di.get(k) ?? di.set(k, []).get(k)).push(p) } for (const l of di.values()) { const o = new THREE.Mesh(yield* cuci(l), l[0].m); o.castShadow = !l[0].vetro; o.receiveShadow = true; o.frustumCulled = false; dove.add(o); yield } return dove }
    const R = new THREE.Group(); yield* vesti(resta, R)
    const P = []; for (const q of [...G, ...oggetti]) {
      const g = yield* vesti(q.parti, new THREE.Group()); if (q.insegna) { const o = B.insegna.clone(false); o.geometry = B.insegna.geometry.clone().translate(...B.insegna.position.toArray()); o.position.set(0, 0, 0); o.quaternion.identity(); g.add(o) }
      const S = misura(g); yield; const G = yield* sagoma(q), F = forma(G, S.c, MISURE.scatole); yield; const [a, b, c] = S.m, kg = q.vetro && lungo(q.box) < 0.5 ? 0.9 : q.cosa ? limita(a * b * c * 8 * 520, 0.2, 32) : limita(q.parti.reduce((s, p) => { const [x, y, z] = lato(p.box); return s + (p.legno ? x * y * z * 480 : 0) }, 0), 0.6, 85)
      const vetro = q.vetro && kg < 1; let I = null; if (vetro) { const T = triangoli(G); for (let i = 0; i < T.length; i += 3) { T[i] -= S.c.x; T[i + 1] -= S.c.y; T[i + 2] -= S.c.z } I = yield* forgia(T) } // le bottiglie si toccano fra loro col loro involucro
      P.push({ g, S, F, I, box: q.box, kg, vetro, cosa: q.cosa, insegna: q.insegna, palo: !q.cosa && lato(q.box)[1] > 2.2, terra: q.box[1] < 0.22, su: q.box[4], vicini: [] })
    }
    for (let i = 0; i < P.length; i++) { yield; for (let j = i + 1; j < P.length; j++) if (lontani(P[i].box, P[j].box) < (P[i].insegna || P[j].insegna ? 0.12 : 0.035)) { P[i].vicini.push(P[j]); P[j].vicini.push(P[i]) } } this.pezzi = P; this.resti = R; void vie
  }
  prepara(ms = MISURE.ms) {
    const B = this.B; if (this.rotto || B.pronta < 0) return false; if (this.di !== B.casa.geometry) { this.scorda(); this.di = B.casa.geometry; this.lavoro = this.lavora() } if (this.pronta) return true
    const t = performance.now(); while (!this.lavoro.next().done) if (performance.now() - t > ms) return false; this.lavoro = null; return (this.pronta = true)
  }
  /** I muri del rifugio lì accanto, su cui i pezzi sbatteranno: mobili.js li prepara con calma (un minuto e più), e se servono prima si ferma tutto. Con qualcuno così vicino si va più svelti. */
  muri() { const O = this.M.mobili, p = this.B.qui; for (const g of O?.gruppi ?? []) if (g.pezzi.length && Math.hypot(g.x - p.x, g.z - p.z) < 60) { if (!O.zuppa(g).anticipa(MISURE.muri)) return false } return true }
  scorda() { for (const p of [...this.pezzi, { g: this.resti }]) p.g?.traverse((o) => o.geometry?.dispose()); this.resti?.removeFromParent(); for (const p of this.pezzi) p.g.removeFromParent(); this.pezzi = []; this.resti = null; this.pronta = false; this.di = null; this.lavoro = null }

  // ───────── Gli urti
  /** prova(x, z): c'è il mezzo lì? Torna il punto toccato [x, z, nx, nz] con la normale verso fuori, o null. */
  tocca(prova) {
    if (this.rotto) return null; const { x: X, z0, z1 } = PIANTA; let n = 0, a = 0, b = 0; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) { const u = -X + 2 * X * i / 6, v = z0 + (z1 - z0) * j / 4, [x, z] = this.mondo(u, v); if (prova(x, z)) { n++; a += u; b += v } } if (!n) return null
    a /= n; b /= n; const f = [[X - a, 1, 0], [a + X, -1, 0], [z1 - b, 0, 1], [b - z0, 0, -1]].sort((p, q) => p[0] - q[0])[0], [x, z] = this.mondo(a, b), r = this.B.qui.rot; return [x, z, f[1] * Math.cos(r) + f[2] * Math.sin(r), -f[1] * Math.sin(r) + f[2] * Math.cos(r)]
  }
  /** Un colpo che non basta: trema, si inclina un po', e si stanca. */
  geme(ux, uz, k) { const r = this.B.qui.rot, u = ux * Math.cos(r) - uz * Math.sin(r), v = ux * Math.sin(r) + uz * Math.cos(r); this.trema = Math.max(this.trema, limita(k, 0.15, 1)); this.lato = [v, -u]; const m = 0.035 * limita(this.fatica / TENUTA.serve, 0, 1); this.piega = [v * m, -u * m] }
  /** Tutto il chiosco si apre: da qui in poi ci sono i pezzi. */
  apri() {
    if (this.rotto) return true; if (!this.prepara(1e9)) return false; const B = this.B, p = B.qui; this.rotto = p.rotto = true; this.t = 0; this.crolla = 0; this.dritto(); this.luce(0)
    B.G.add(this.resti); for (const q of this.pezzi) { q.via = null; B.G.add(q.g) } B.G.updateWorldMatrix(true, true); this.nascondi(); vivo.manda('chiosco-rotto', { x: p.x, z: p.z }); vivo.manda('reato', { tipo: 'danni', x: p.x, z: p.z, gravita: 2 }); return true
  }
  /** Le lanterne si spengono col chiosco: il chiarore sulle assi è nel loro materiale. */
  luce(k) { const u = this.B.casa.material.userData.acceso; if (u) u.value = k }
  nascondi() { const B = this.B; for (const o of [B.casa, B.dentro, B.vetri, B.carte, B.fuoco, B.vapore, B.leva, B.insegna, B.segno]) if (o) o.visible = false; B.oste.spina = null }
  /** Chi serve e chi beve lì davanti: buttati di lato, fuori dalla strada del mezzo. */
  gente(x, z, ux, uz, v) { const P = this.M.persone; if (!P) return; for (const r of P.vicine(this.B.qui.x, this.B.qui.z, 3.4)) { if (r.stato === 'giu' || P.di(r)?.gruppo !== this.B.oste.gruppo) continue; const l = Math.sign((r.x - x) * -uz + (r.z - z) * ux) || 1, k = 2.6 + v * 0.25; P.butta(r, { vx: -uz * l * k + ux * v * 0.4, vy: 1.4, vz: ux * l * k + uz * v * 0.4, come: 'scontro', forza: 1 }) } }
  /** Un mezzo punta il chiosco: chi serve e chi beve scappano di lato, se fanno in tempo. */
  scappano(f) {
    const g = this.B.oste.gruppo, P = this.M.persone, v = Math.hypot(f.vx, f.vz); if (!g?.pronto || !P || v < 0.7) return; const p = this.B.qui, dx = p.x - f.x, dz = p.z - f.z, l = Math.hypot(dx, dz) || 1, ux = f.vx / v, uz = f.vz / v; if (l > 4.5 + v * 1.7 || (dx * ux + dz * uz) / l < 0.8) return
    const [a0, b0] = this.nel(f.x, f.z), r = p.rot, a = ux * Math.cos(r) - uz * Math.sin(r), b = ux * Math.sin(r) + uz * Math.cos(r); P.spavento(p.x, p.z, 5, 'mezzo')
    for (const q of g.gente) { if (q.rif.bambino || q.rif.stato === 'giu' || q.rif.stato === 'via') continue; const c = q.corpo, d = (c.x - a0) * -b + (c.z - b0) * a, s = Math.abs(d) > 0.3 ? Math.sign(d) : c.z > 0 ? Math.sign(a) || 1 : -Math.sign(a) || 1; P.reagisce(q); q.rif.stato = 'fugge'; q.reaz = 'fugge'; q.vf = 4.1; q.vero = 1.5; q.scivola = -1; q.tf = 0; q.meta = { x: c.x - b * s * 13 + a * 3, z: c.z + a * s * 13 + b * 3 } } this.via = this.t + 20
  }
  /** Stacca un pezzo: d'ora in poi è un corpo. */
  stacca(q, vel, gira = null) {
    if (q.via) return; const F = this.M.persone?.sfuse; if (!F) return; q.g.removeFromParent(); this.M.scena.add(q.g); const R = { massa: q.kg, di: q.vetro ? 'vetro' : q.cosa ? 'coccio' : 'legno', aria: 0.08 }; R.mobile = true; if (q.vetro) R.rompe = 3.6 // «mobile» anche il vetro, mentre si lancia: così la sua forma non si ricalcola
    const s = F.lancia(q.vetro ? 'vino' : 'mobile', this.B.G.matrixWorld, vel, gira, { o: q.g, scatola: q.S, R, pieno: 0 }); if (!s) { q.via = { via: true }; q.g.removeFromParent(); return }
    if (q.vetro) R.mobile = false; s.c.veri = null; /* le scatole di ogni asse bastano: rifarle dai triangoli del tetto fermava il gioco mezzo secondo */ s.c.punti = q.F.punti; s.c.pezzi = q.F.pezzi; s.c.raggio = q.F.raggio; if (q.I) vesti(s.c, q.I); q.via = s; this.conti.pezzi++; if (q.vetro) this.conti.vetri++
  }
  /** I pezzi ancora in piedi che stanno in una zona partono con una spinta: dove(box, q) dice di sì; vel(q) la velocità. Torna i chili. */
  parte(dove, vel) { let kg = 0; for (const q of this.pezzi) if (!q.via && dove(q)) { this.stacca(q, vel(q)); kg += q.kg } if (kg) this.regge(); return kg }
  /** Chi non poggia più su niente che arrivi a terra viene giù; con meno di tre pali cede tutto il tetto. */
  regge() { const su = new Set(), L = this.pezzi.filter((q) => !q.via && q.terra); for (const q of L) su.add(q); while (L.length) for (const p of L.pop().vicini) if (!p.via && !su.has(p)) { su.add(p); L.push(p) } this.cadono = this.pezzi.filter((q) => !q.via && !su.has(q)); if (!this.crolla && this.pezzi.filter((q) => q.palo && !q.via).length < 3) this.crolla = 0.28 }
  *punti(q) { const b = q.box, n = Math.max(1, Math.ceil((b[3] - b[0]) / 0.5)), m = Math.max(1, Math.ceil((b[5] - b[2]) / 0.5)); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) yield this.mondo(b[0] + (b[3] - b[0]) * i / n, b[2] + (b[5] - b[2]) * j / m) }
  /** Un mezzo ci passa in mezzo. alto: fin dove arriva (nel mondo); s, c: dove va. */
  travolge(prova, ux, uz, v, alto) {
    if (!this.rotto) return 0; const y = this.B.G.position.y, tocca = (q) => { if (y + q.box[1] > alto) return false; for (const [x, z] of this.punti(q)) if (prova(x, z)) return true; return false }
    return this.parte(tocca, (q) => { const k = v * tra(0.75, 1.15) * (q.kg < 6 ? 1.2 : 1); return [ux * k + tra(-0.7, 0.7), tra(0.2, 0.7 + v * 0.22), uz * k + tra(-0.7, 0.7)] })
  }
  /** Un colpo in un punto solo (una motoslitta, uno scoppio): cede quello che sta entro r. */
  colpo(x, z, r, ux, uz, v, alto = 1.5) { if (!this.apri()) return 0; const [a, b] = this.nel(x, z), P = [a, 0.2, b, a, alto, b]; return this.parte((q) => lontani(P, q.box) < r && !(q.palo && v < 14), () => [ux * v * tra(0.3, 0.7) + tra(-1, 1), tra(0.5, 2.4), uz * v * tra(0.3, 0.7) + tra(-1, 1)]) }
  scoppio(x, z, raggio, forza) {
    const p = this.B.qui, l = this.lontano(x, z); if (!p || forza < 6 || l > raggio + 1.4) return; if (!this.apri()) return; this.gente(x, z, (p.x - x) / (l || 1), (p.z - z) / (l || 1), 5); this.frantumi(p.x, p.z, 0, 0, 5)
    this.parte((q) => { const [cx, cz] = this.mondo((q.box[0] + q.box[3]) / 2, (q.box[2] + q.box[5]) / 2); return Math.hypot(cx - x, cz - z) < raggio * 0.75 }, (q) => { const [cx, cz] = this.mondo((q.box[0] + q.box[3]) / 2, (q.box[2] + q.box[5]) / 2), dx = cx - x, dz = cz - z, d = Math.hypot(dx, dz) || 0.3, k = forza * (1 - d / (raggio + 1)) * limita(20 / (q.kg + 8), 0.3, 1.1); return [dx / d * k + tra(-1, 1), k * tra(0.4, 0.8), dz / d * k + tra(-1, 1)] })
  }
  /** Schegge di legno, cocci e vetro nel punto dove si rompe. */
  frantumi(x, z, ux, uz, v) {
    const U = this.U, y = this.B.G.position.y; if (!U) return; const S = U.schegge, n = Math.round(MISURE.pezzi / 3); U.suona('legno', 1, x, z, true); U.suona('vetro', 0.9, x, z, true)
    for (let i = 0; i < n; i++) S.lancia(i % 3 ? 'asse' : 'coccio', x + tra(-0.9, 0.9), y + tra(0.3, 1.5), z + tra(-0.9, 0.9), ux * v * tra(0.3, 1) + tra(-1.6, 1.6), tra(0.8, 3.4), uz * v * tra(0.3, 1) + tra(-1.6, 1.6), { colore: i % 2 ? '#c79a62' : '#8f6a42', scala: [tra(0.15, 0.6), tra(0.5, 1), tra(0.2, 0.8)] })
    const F = this.M.persone?.sfuse, m = new THREE.Matrix4(); let k = 0; for (const b of this.briciole ?? []) { if (b.fatta || k++ > MISURE.oggetti) break; b.fatta = true; const [a, c] = this.mondo(b.x, b.z); m.makeTranslation(a, y + b.y, c); const w = [ux * v * 0.5 + tra(-1.4, 1.4), tra(0.4, 2.2), uz * v * 0.5 + tra(-1.4, 1.4)]; if (b.vetro && F) F.lancia('scheggiav' + k % 3, m, w); else S.lancia('coccio', a, y + b.y, c, ...w, { colore: '#e9e4d8' }) }
  }
  /** La neve del tetto viene giù tutta insieme e resta lì. */
  neve() { const p = this.B.qui, U = this.U, M = this.M, y = this.B.G.position.y; for (const u of [-1.3, 0, 1.3]) for (const v of [-1.4, 0.1]) { const [x, z] = this.mondo(u, v); U?.strappo?.(x, y + 1.9, z, tra(-0.6, 0.6), tra(-0.6, 0.6), 5); M.mossa?.versa(x, z, 0.12, 0.9) } U?.suona('neve', 0.9, p.x, p.z) }

  // ───────── Ogni fotogramma
  dritto() { this.trema = 0; this.fatica = 0; this.piega = [0, 0]; this.inclina(0, 0) }
  inclina(a, b) { const B = this.B; Q.setFromEuler(EU.set(a, 0, b)); for (const o of [B.casa, B.dentro, B.vetri, B.carte, B.fuoco]) o.quaternion.copy(Q); B.insegna.quaternion.copy(Q); B.insegna.position.copy(this.posto ??= B.insegna.position.clone()).applyQuaternion(Q); this.storto = a !== 0 || b !== 0 }
  passo(dt, x, z) {
    this.t += dt; if (!this.rotto) {
      const Z = this.M.mezzi?.q; if (Z?.f && this.lontano(Z.f.x, Z.f.z) < Math.max(MISURE.vicino, Math.abs(Z.f.v) * 7) || this.lontano(x, z) < MISURE.vicino) { if (this.prepara()) this.muri() } /* anche a piedi: una granata non avvisa */ if (Z?.f && this.t > (this.via ?? 0) && this.lontano(Z.f.x, Z.f.z) < 16) this.scappano(Z.f); this.fatica = Math.max(0, this.fatica - dt * 900)
      if (this.trema > 0.004 || this.piega[0] || this.piega[1] || this.storto) { this.trema = this.trema > 0.004 ? this.trema * Math.exp(-dt * 3.2) : 0; const k = 0.022 * this.trema * Math.sin(this.t * 31); this.inclina(this.piega[0] + this.lato[0] * k, this.piega[1] + this.lato[1] * k) } return
    }
    this.nascondi(); const o = this.B.oste, g = o.gruppo; if (g?.pronto) g.calma = Math.min(g.calma, 9); else if (g) { o.via(); o.n = null } // finché è per terra nessuno torna a servire, nemmeno se ci si allontana e si torna
    if (this.crolla && this.crolla > 0 && (this.crolla -= dt) <= 0) { this.crolla = -1; this.neve(); this.U?.suona('legno', 1, this.B.qui.x, this.B.qui.z, true); this.cadono = this.pezzi.filter((q) => !q.via && (q.su > 1.15 || q.palo)) }
    if (this.cadono?.length) { for (const q of this.cadono) this.stacca(q, [tra(-0.35, 0.35), tra(-0.4, 0), tra(-0.35, 0.35)], [tra(-0.5, 0.5), tra(-0.2, 0.2), tra(-0.5, 0.5)]); this.cadono = null; this.regge() }
    if (this.t > TENUTA.torna && this.lontano(x, z) > TENUTA.lontano) this.rimetti()
  }
  /** Lo hanno ricostruito (quando nessuno guarda). */
  rimetti() {
    if (!this.rotto) return; const F = this.M.persone?.sfuse; for (const q of this.pezzi) if (q.via && !q.via.via) F?.togli(q.via); this.rotto = false; for (const p of this.B.posti) p.rotto = false; this.scorda(); this.dritto(); this.luce(1); this.B.insegna.visible = true; const o = this.B.oste; o.via(); o.n = null
  }
}
