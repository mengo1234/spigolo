// La neve ricorda dove si è passati. Canale (solchi.js) e tracce (tracce.js) sono anelli: quando la testa sta per riscrivere un pezzo vecchio, quel pezzo
// passa qui, com'è, e torna in vista da solo quando ci si ripassa vicino. Le buche (impronta.js) fanno lo stesso per conto loro, con un quadretto alla volta.
import * as THREE from 'three'
import { sottopelle } from './neve-mossa.js'
import { perLivello } from './qualita.js'

/** canale, tracce: [pezzi in vista insieme, fin dove (metri), quanti se ne tengono in tutta la partita]; buche: quadretti tenuti. Un pezzo di canale è 4 m, uno di traccia 6–19. */
export const MEMORIA = { canale: [44, 60, 1500], tracce: [40, 240, 700], buche: 2500 }
perLivello(MEMORIA, { leggera: { canale: [22, 38, 800], tracce: [22, 160, 400], buche: 1200 }, media: { canale: [32, 48, 1200], tracce: [30, 200, 550], buche: 1800 }, ultra: { canale: [70, 80, 2200], tracce: [60, 300, 1000], buche: 3500 } })
const CELLA = 32, chiave = (x, z) => Math.floor(x / CELLA) * 65536 + Math.floor(z / CELLA)

/**
 * Un anello che non dimentica. attributi: [[l'attributo dell'anello, float per sezione, la geometria (0, 1 …)]], il primo è la posizione; lungo: sezioni per pezzo;
 * giunta: 1 se fra una sezione e la prossima c'è pelle, 0 se ogni sezione sta da sola; indici: per ogni geometria, (prima sezione) => triangoli di una sezione;
 * maglie: le Mesh dell'anello, che danno materiale e ordine; pelle: quali sono coperchi, con la loro sottopelle (neve-mossa.js); quale: la voce di MEMORIA; quota(x, z): il terreno di adesso; riempi(quale, dati, resta): la neve caduta dopo; chiudi(dati, capi): 1 = manca il pezzo prima, 2 = quello dopo.
 */
export class Memoria {
  constructor(o) { Object.assign(this, o); this.tutti = new Map(); this.celle = new Map(); this.prossimo = 0; this.id = 0; this.x = this.z = 1e9; this.posti = []; this.coda = []; this.taglia = 0 }
  get sezioni() { return this.lungo + this.giunta }

  /** La testa è alla sezione `testa` di un anello lungo `usa`: mette da parte i pezzi che fra poco riscrive. visto: quanta neve era caduta. */
  salva(testa, usa, visto) {
    const n = Math.floor(usa / this.lungo); if (this.prossimo >= n) this.prossimo = 0
    for (let g = 0; g < 4 && (this.prossimo * this.lungo - testa + usa) % usa <= this.margine; g++) { this.prendi(this.prossimo * this.lungo, usa, visto); this.prossimo = (this.prossimo + 1) % n }
  }
  /** Tutto l'anello, prima di svuotarlo. */
  salvaTutto(usa, visto) { for (let p = 0; p + this.lungo <= usa; p += this.lungo) this.prendi(p, usa, visto); this.prossimo = 0 }

  prendi(da, usa, visto) {
    const P = this.attributi[0][0].array, l = this.attributi[0][1]; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
    for (let s = 0; s < this.sezioni; s++) { const q = ((da + s) % usa) * l; if (!P[q] && !P[q + 2]) continue; x0 = Math.min(x0, P[q]); x1 = Math.max(x1, P[q]); z0 = Math.min(z0, P[q + 2]); z1 = Math.max(z1, P[q + 2]) }
    if (x1 < x0) return
    const b = { id: this.id++, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, visto: visto[da], dati: this.attributi.map(([a, f]) => { const D = new Float32Array(this.sezioni * f); for (let s = 0; s < this.sezioni; s++) { const q = ((da + s) % usa) * f; D.set(a.array.subarray(q, q + f), s * f) } return D }) }
    b.orma = [P[da * l], P[da * l + 2], this.quota(P[da * l], P[da * l + 2])]; b.k = chiave(b.x, b.z)
    this.tutti.set(b.id, b); let C = this.celle.get(b.k); if (!C) this.celle.set(b.k, (C = new Set())); C.add(b); this.nuovo = true
    if (this.tutti.size > MEMORIA[this.quale][2]) this.scarta(this.tutti.values().next().value)
  }
  scarta(b) { this.tutti.delete(b.id); const C = this.celle.get(b.k); C?.delete(b); if (C && !C.size) this.celle.delete(b.k) }
  scorda() { this.tutti.clear(); this.celle.clear(); this.prossimo = 0; this.posti.fill(null); this.coda.length = 0; for (const m of this.mie ?? []) m.visible = false; this.x = 1e9 }

  prepara() {
    const n = (this.taglia = MEMORIA[this.quale][0]), S = this.sezioni; this.posti = Array(n).fill(null); this.coda.length = 0; this.x = 1e9
    const G = this.maglie.map(() => new THREE.BufferGeometry()); this.miei = this.attributi.map(([a, f, g, nome]) => { const m = new THREE.BufferAttribute(new Float32Array(n * S * f), a.itemSize); m.setUsage(THREE.DynamicDrawUsage); G[g].setAttribute(nome, m); return m })
    G.forEach((g, i) => { const I = []; for (let b = 0; b < n; b++) for (let s = 0; s < this.lungo; s++) this.indici[i](b * S + s, I); g.setIndex(I) })
    if (this.mie) this.mie.forEach((m, i) => { m.geometry.dispose(); m.geometry = G[i]; m.visible = false; for (const p of m.children) p.geometry = G[i] })
    else this.mie = this.maglie.map((u, i) => { const m = new THREE.Mesh(G[i], u.material); m.renderOrder = u.renderOrder; m.receiveShadow = u.receiveShadow; m.castShadow = u.castShadow; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.userData.senzaPiede = true; u.parent.add(m); if (this.pelle?.includes(i)) sottopelle(m, G[i]); return m })
  }

  /** A ogni fotogramma: chi guarda è in (x, z). Un pezzo per volta, così non si sente. */
  aggiorna(x, z, scesa = 0) {
    if (!this.tutti.size) return; if (this.taglia !== MEMORIA[this.quale][0]) this.prepara()
    if (Math.hypot(x - this.x, z - this.z) > 3 || this.nuovo || Math.abs(scesa - (this.scesa ?? 0)) > 0.02) { this.x = x; this.z = z; this.nuovo = false; this.scesa = scesa; this.scegli(x, z, scesa) }
    if (this.coda.length) this.posa(this.coda.shift(), scesa)
  }
  scegli(x, z, scesa) {
    const R = MEMORIA[this.quale][1], L = [], c = Math.ceil(R / CELLA) + 1, a = Math.floor(x / CELLA), e = Math.floor(z / CELLA)
    for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++) for (const b of this.celle.get((a + i) * 65536 + e + j) ?? []) { b.d = Math.hypot(b.x - x, b.z - z) - b.r; if (b.d < R) L.push(b) }
    L.sort((p, q) => p.d - q.d); const scelti = new Set(L.slice(0, this.taglia)), vuole = new Set(scelti); this.coda.length = 0; const liberi = []
    // il pezzo che viene prima o dopo non si vede: qui il canale va chiuso, se no in fondo si guarda nel vuoto. L'ultimo messo da parte continua in quello vivo
    if (this.chiudi) for (const b of scelti) b.capi = (scelti.has(this.tutti.get(b.id - 1)) ? 0 : 1) + (b.id + 1 === this.id || scelti.has(this.tutti.get(b.id + 1)) ? 0 : 2)
    this.posti.forEach((b, i) => { if (b && vuole.has(b) && Math.abs(scesa - b.a) < 0.02 && b.capi === b.chiusi) vuole.delete(b); else liberi.push(i) }) // chi c'è già resta al suo posto
    for (const b of vuole) this.coda.push([liberi.pop(), b]); for (const i of liberi) if (this.posti[i]) this.coda.push([i, null])
  }
  posa([i, b], scesa) {
    const S = this.sezioni; if (b && !this.tutti.has(b.id)) b = null
    if (b && Math.abs(this.quota(b.orma[0], b.orma[1]) - b.orma[2]) > 0.04) { this.scarta(b); b = null } // ci è passato il gatto: lì la neve è nuova
    this.posti[i] = b; const resta = b ? Math.exp(-Math.max(0, scesa - b.visto) / 0.22) : 0; if (b) { b.a = scesa; b.chiusi = b.capi } if (b && resta < 0.04) { this.scarta(b); b = this.posti[i] = null }
    this.miei.forEach((m, q) => { const f = this.attributi[q][1], l = S * f, o = i * l; if (b) { m.array.set(b.dati[q], o); if (resta < 0.98) this.riempi?.(q, m.array.subarray(o, o + l), resta) } else m.array.fill(0, o, o + l); m.addUpdateRange(o, l); m.needsUpdate = true })
    if (b?.capi) this.chiudi(this.miei.map((m, q) => m.array.subarray(i * S * this.attributi[q][1], (i + 1) * S * this.attributi[q][1])), b.capi)
    for (const m of this.mie) m.visible = this.posti.some(Boolean)
  }
}
