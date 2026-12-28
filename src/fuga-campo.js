// Dove si può scappare a piedi, e dietro a che cosa ci si ripara. Una griglia di mezzo metro attorno a ogni gruppo di persone.js: ogni cella si
// guarda una volta sola, quando serve (tavoli del gruppo, muri veri dei rifugi e delle case, tronchi, piloni, gradini). Da lì vengono due cose:
// i ripari (le celle libere accanto a qualcosa di solido, trovate a fettine mentre tutto è calmo) e la strada per arrivarci (A*, una persona per volta).
// Qui solo conti nel sistema del gruppo: chi scappa, quando e con che animo lo decide panico-piedi.js.
import { dalMuro } from './appoggio.js'

const PASSO = .5, IGNOTA = 0, LIBERA = 1, BASSA = 2, ALTA = 3, TASS = 160 // TASS: come in aperto.js
const V8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]
// memoria di lavoro della ricerca: una per chi scappa, che cerca a pezzetti su più fotogrammi, una per chi vuole la strada subito
const memoria = () => ({ costo: new Float32Array(0), stima: new Float32Array(0), padre: new Int32Array(0), giro: new Uint32Array(0), chiusa: new Uint32Array(0), volta: 0, mucchio: [] })
const PEZZI = memoria(), SUBITO = memoria()

/** Un muro, un tronco, un pilone o una macchina in (x, z) del mondo: i tronchi hanno la loro misura vera, non quella larga di chi arriva sugli sci. */
function solidoNelMondo(M, x, z) {
  const F = M.foreste?.get(Math.floor((z - M.min[1]) / TASS) * 100 + Math.floor((x - M.min[0]) / TASS))
  if (F) for (let k = 0; k < F.length; k += 5) if (Math.abs(F[k] - x) < .55 && Math.abs(F[k + 2] - z) < .55 && !M.boschi?.carico.spezzato(F[k], F[k + 2])) return true
  for (const c of M.case ?? []) {
    const dx = x - c.p[0], dz = z - c.p[1]; if (Math.abs(dx) > 40 || Math.abs(dz) > 40 || !c.terra?.muri) continue
    const k = Math.cos(c.rot), s = Math.sin(c.rot), u = dx * k - dz * s, v = dx * s + dz * k; for (const r of c.terra.muri) if (!r.terrazza && dalMuro(r, u, v) < .38) return true
  }
  const P = M.paese; if (P?.muro?.(x, z) || P?.macchine?.urto?.(x, z)) return true
  // il resto (piloni, arredi, crolli): si chiede al mondo, senza case né alberi né traffico, che sono già contati o si muovono
  const a = M.aPiedi, b = M.senzaAlberi, p = M.paese; let q = null; M.aPiedi = true; M.senzaAlberi = true; M.paese = null
  try { q = M.urto?.(x, z) } finally { M.aPiedi = a; M.senzaAlberi = b; M.paese = p }
  return !!q && Math.hypot(q[0] - x, q[1] - z) < .8
}

export class Campo {
  constructor(g, mondo) {
    this.g = g; this.mondo = mondo; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of g.gente) { a = Math.min(a, p.corpo.x); b = Math.max(b, p.corpo.x); c = Math.min(c, p.corpo.z); d = Math.max(d, p.corpo.z) }
    this.w = Math.min(260, Math.ceil((b - a + 60) / PASSO)); this.h = Math.min(260, Math.ceil((d - c + 60) / PASSO)); this.x0 = (a + b - this.w * PASSO) / 2; this.z0 = (c + d - this.h * PASSO) / 2
    this.t = new Uint8Array(this.w * this.h); this.y = new Float32Array(this.w * this.h); this.folla = new Uint8Array(this.w * this.h); this.ripari = []; this.pronto = false; this.lavoro = this.cerca()
    const e = g.G.matrixWorld.elements; this.m = [e[0], e[2], e[8], e[10], e[12], e[14]]
  }
  i(x, z) { const u = Math.floor((x - this.x0) / PASSO), v = Math.floor((z - this.z0) / PASSO); return u < 0 || v < 0 || u >= this.w || v >= this.h ? -1 : v * this.w + u }
  px(i) { return this.x0 + (i % this.w + .5) * PASSO }
  pz(i) { return this.z0 + (Math.floor(i / this.w) + .5) * PASSO }
  /** Che cosa c'è in un punto del gruppo, con quanto spazio serve a un corpo. */
  guarda(x, z) {
    const { g, m } = this; for (const o of g.ostacoli) { const s = Math.sin(o.giro ?? 0), k = Math.cos(o.giro ?? 0); if (Math.abs((x - o.x) * k - (z - o.z) * s) < o.w / 2 + .3 && Math.abs((x - o.x) * s + (z - o.z) * k) < o.d / 2 + .3) return BASSA }
    return solidoNelMondo(this.mondo, m[0] * x + m[2] * z + m[4], m[1] * x + m[3] * z + m[5]) ? ALTA : LIBERA
  }
  tipo(i) { let t = this.t[i]; if (t === IGNOTA) { const x = this.px(i), z = this.pz(i); t = this.t[i] = this.guarda(x, z); this.y[i] = this.g.suolo(x, z) } return t }
  /** Un muro o un tronco in (x, z)? Fuori dalla griglia si guarda dal vero. */
  muro(x, z) { const i = this.i(x, z); return (i < 0 ? this.guarda(x, z) : this.tipo(i)) === ALTA }
  chiuso(x, z) { const i = this.i(x, z); return (i < 0 ? this.guarda(x, z) : this.tipo(i)) !== LIBERA }
  /** Si va dritti da a a b? */
  dritto(ax, az, bx, bz) { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / .3); let y = null; for (let k = 0; k <= n; k++) { const i = this.i(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (i < 0) continue; if (this.tipo(i) !== LIBERA && k > 0) return false; if (y !== null && Math.abs(this.y[i] - y) > .42) return false; y = this.y[i] } return true }
  /** Mentre tutto è calmo cerca i ripari, `ms` millesimi per volta: nessun fotogramma se ne accorge. */
  prepara(ms = .25) { if (this.pronto) return; const t = performance.now(); do if (this.lavoro.next().done) { this.pronto = true; this.lavoro = null; return } while (performance.now() - t < ms) }
  * cerca() {
    // dal centro verso fuori: i ripari vicini si conoscono per primi
    const { w, h } = this, cu = w >> 1, cv = h >> 1; let n = 0
    for (let r = 0; r < Math.max(w, h) >> 1; r++) for (let v = cv - r; v <= cv + r; v++) for (let u = cu - r; u <= cu + r; u += Math.abs(v - cv) === r || r === 0 ? 1 : 2 * r) {
      if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) continue; const i = v * w + u; if (++n % 4 === 0) yield; if (this.tipo(i) !== LIBERA) continue
      let nx = 0, nz = 0, alto = 0, gradino = false; for (const [du, dv, l] of V8) { const j = i + dv * w + du, t = this.tipo(j); if (t !== ALTA && Math.abs(this.y[j] - this.y[i]) > .12) gradino = true; if (t === LIBERA || Math.abs(this.y[j] - this.y[i]) > .5 && t === BASSA) continue; nx += du / l; nz += dv / l; if (t === ALTA) alto = 1 }
      const l = Math.hypot(nx, nz); if (l > .5 && !gradino) this.ripari.push({ i, x: this.px(i), z: this.pz(i), nx: nx / l, nz: nz / l, alto, presi: 0 })
    }
  }
  /** Un pericolo nuovo: i ripari tornano liberi, le strade battute si dimenticano. */
  daCapo() { for (const r of this.ripari) r.presi = 0; this.folla.fill(0) }
  /** Il riparo r copre ancora da un pericolo in (x, z)? */
  copre(r, x, z) { const dx = x - r.x, dz = z - r.z, l = Math.hypot(dx, dz) || 1; return (dx * r.nx + dz * r.nz) / l }
  /** La strada da (ax, az) a (bx, bz) lontano dal pericolo D: [[x, z], …] o null. Le vie già prese da altri costano di più: così non ci si mette in fila. */
  strada(ax, az, bx, bz, D, max = 2200, casa = false) { const R = this.cercaStrada(ax, az, bx, bz, D, max, SUBITO, casa); let q; do q = R.next(); while (!q.done); return q.value }
  /** La stessa ricerca, che si ferma ogni pochi nodi: nel mondo vero le celle mai guardate costano, e tutte insieme fanno saltare un fotogramma. */
  * cercaStrada(ax, az, bx, bz, D, max = 2200, Q = PEZZI, casa = false) { // casa: chi torna al suo posto fra tavoli e panche può anche infilarsi fra i mobili, ma costa: solo dove non c'è altro modo
    const { w, h } = this, a = this.i(ax, az), b = this.i(bx, bz), N = w * h; if (a < 0 || b < 0) return null
    if (Q.costo.length < N) { Q.costo = new Float32Array(N); Q.stima = new Float32Array(N); Q.padre = new Int32Array(N); Q.giro = new Uint32Array(N); Q.chiusa = new Uint32Array(N); Q.volta = 0 }
    const { costo, stima, padre, giro, chiusa, mucchio } = Q, volta = ++Q.volta; mucchio.length = 0; const d0 = Math.hypot(ax - D.x, az - D.z), dritta = (i) => { const u = Math.abs(i % w - b % w), v = Math.abs(((i / w) | 0) - ((b / w) | 0)); return (u + v - .586 * Math.min(u, v)) * PASSO }
    costo[a] = 0; stima[a] = dritta(a); padre[a] = -1; giro[a] = volta; metti(mucchio, stima, a); let n = 0, vicino = a
    while (mucchio.length && n < max) {
      const i = togli(mucchio, stima); if (chiusa[i] === volta) continue; chiusa[i] = volta; if (++n % 6 === 0) yield; if (i === b) { vicino = b; break }
      const u = i % w, v = (i / w) | 0, li = this.tipo(i) === LIBERA, y = this.y[i], vinto = Math.hypot(this.px(i) - ax, this.pz(i) - az)
      for (const [du, dv, l] of V8) {
        const U = u + du, V = v + dv; if (U < 0 || V < 0 || U >= w || V >= h) continue; const j = V * w + U; if (chiusa[j] === volta) continue
        const lj = this.tipo(j) === LIBERA; if (!lj && (li || vinto > 1.6) && j !== b && !(casa && this.tipo(j) === BASSA)) continue // chi parte da dentro un tavolo ne può uscire, nessuno ci rientra
        if (li && (Math.abs(this.y[j] - y) > .45 || du && dv && (casa ? this.tipo(i + du) === ALTA || this.tipo(i + dv * w) === ALTA : this.tipo(i + du) !== LIBERA || this.tipo(i + dv * w) !== LIBERA))) continue
        const d = Math.hypot(this.px(j) - D.x, this.pz(j) - D.z), c = costo[i] + l * PASSO * (1 + this.folla[j] * .8 + (lj ? 0 : casa ? 5 : 1.5) + (d < d0 - .8 ? 5 : 0) + (d < 5 ? 6 : 0))
        if (giro[j] !== volta || c < costo[j]) { costo[j] = c; stima[j] = c + dritta(j); padre[j] = i; giro[j] = volta; metti(mucchio, stima, j) }
      }
    }
    if (vicino !== b) return null
    const L = []; for (let i = b; i >= 0; i = padre[i]) { L.push(i); if (this.folla[i] < 6) this.folla[i]++ } L.reverse()
    // la corda tirata: si tengono solo le curve che servono
    const R = []; let k = 0, x = ax, z = az; while (k < L.length - 1) { let q = Math.min(L.length - 1, k + 14); while (q > k + 1 && !this.dritto(x, z, this.px(L[q]), this.pz(L[q]))) q--; k = q; x = this.px(L[k]); z = this.pz(L[k]); R.push([x, z]); yield }
    if (R.length) R[R.length - 1] = [bx, bz]; else R.push([bx, bz]); R.costo = costo[b]; return R
  }
}
function metti(mucchio, stima, i) { let k = mucchio.push(i) - 1; const s = stima[i]; while (k) { const p = (k - 1) >> 1; if (stima[mucchio[p]] <= s) break; mucchio[k] = mucchio[p]; k = p } mucchio[k] = i }
function togli(mucchio, stima) { const r = mucchio[0], i = mucchio.pop(), n = mucchio.length; if (n) { const s = stima[i]; let k = 0; for (;;) { let f = 2 * k + 1; if (f >= n) break; if (f + 1 < n && stima[mucchio[f + 1]] < stima[mucchio[f]]) f++; if (stima[mucchio[f]] >= s) break; mucchio[k] = mucchio[f]; k = f } mucchio[k] = i } return r }
