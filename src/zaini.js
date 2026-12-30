// Gli zaini da sci. Non sono scatole appese: si costruiscono sopra la giacca che trovano (la superficie vera della tuta a riposo) e ne copiano i pesi delle ossa,
// così spallacci, cintura e schienale seguono spalle, braccia e busto in ogni posa. Ogni pezzo è calcolato due volte, pieno e vuoto: riempi(0–1) passa dall'uno all'altro.
// Zaino(atleta, tipo, colori) → { riempi(0–1), apri(), chiudi(), porta(oggetto), mano, termos, passo(dt, moto), dettaglio(n) }. I tipi stanno in ZAINI.
// ── Per gli altri file (firme stabili) ──
//   sciatore.zaino                                  lo zaino del giocatore: riempi(0–1), apri(), chiudi(); mano e termos sono Object3D (dove si fruga, dove sta il termos)
//   sciatore.zaino.porta(oggetto)                   sci o tavola in diagonale sul dorso; porta(null) li toglie
//   sciatore.metti(tipo, COLORI_ZAINI.x)            cambia modello: cresta, vetta, lampo, rullo, scuola
//   new Zaino({ gruppo, B: { Spine2 }, scala: 1, pelle, rapporto }, tipo, colori)   addosso a un altro corpo; poi passo(dt, velocità, neve) a ogni fotogramma e libera() alla fine
import { SOPRA_COSCE } from './giacca-cosce.js'
import * as THREE from 'three'
import { seMosso } from './luce.js'
import { innesto, reteCasco, tascaVita, ritorno, idratazione } from './zaini-finiture.js'

const PI = Math.PI, PI2 = PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, pot = (x, k) => Math.sign(x) * Math.abs(x) ** k
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }
const tavolozza = C => [C.base, C.secondo, C.nastri ?? '#15181c', C.vivo ?? '#ff7a1a', C.vivo ?? '#121417']
  .map((c, i) => Object.assign(lin(c), { parte: i + 1 }))
/** Facce per ogni finezza: quanto si infittiscono le griglie, e da che finezza spariscono i particolari. */
export const QUALITA_ZAINI = { grana: [1, 0.55, 0.3], minuterie: 1, cuciture: 1 }

export const ZAINI = {
  /** Da fuoripista: pannello a U con la cerniera, tasca attrezzi, rete per il casco, occhielli per gli sci in diagonale. */
  cresta: { nome: 'CRESTA 28', y: [0.985, 1.462], w: 0.140, d: 0.142, spalla: 0.066, pannello: true, tascaAlta: true, stringi: [1.10, 1.31], rete: true, diagonale: true, piccozza: true, vita: true, tascaVita: true },
  /** Da gita: più alto, col cappuccio che si chiude con due fibbie sopra la bocca a sacco. */
  vetta: { nome: 'VETTA 38', y: [0.975, 1.485], w: 0.146, d: 0.165, spalla: 0.070, patta: true, tascaDavanti: true, stringi: [1.07, 1.23], piccozza: true, diagonale: true, vita: true },
  /** Sottile, per chi sta in pista. */
  lampo: { nome: 'LAMPO 16', y: [1.035, 1.452], w: 0.124, d: 0.098, spalla: 0.054, onda: true, tascaAlta: true, stringi: [1.12] },
  /** Bocca arrotolata: si arrotola e si chiude ai lati. */
  rullo: { nome: 'RULLO 25', y: [0.995, 1.455], w: 0.140, d: 0.138, spalla: 0.062, rotolo: true, tascaDavanti: true, stringi: [1.14], vita: true },
  /** Del maestro: pulito, tasca della radio sullo spallaccio e strisce che riflettono. */
  scuola: { nome: 'SCUOLA SCI', y: [1.005, 1.458], w: 0.134, d: 0.118, spalla: 0.064, pannello: true, stringi: [1.13], strisce: true, radio: true, vita: true },
}
const PIEDI = [[0, 0.30, 0.25], [0.012, 0.62, 0.60], [0.045, 0.88, 0.88], [0.10, 0.98, 1], [0.28, 1, 1.0], [0.55, 1, 0.96], [0.78, 0.97, 0.84], [0.90, 0.90, 0.68], [0.965, 0.76, 0.50], [0.992, 0.54, 0.30], [1, 0.26, 0.12]] // quota, larghezza, spessore
const tab = (T, t, k) => { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const q = lim((t - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1), s = q * q * (3 - 2 * q) * 0.35 + q * 0.65; return T[i][k] + (T[i + 1][k] - T[i][k]) * s }

// Il contorno del sacco va percorso a metri uguali, se no scritte, trama e rete si stirano al centro: arco(a) = strada fatta, angolo(s) = il contrario.
const ARCO = (() => { const n = 720, L = [0]; let x0 = 1, z0 = 0; for (let i = 1; i <= n; i++) { const a = i / n * PI, x = pot(Math.cos(a), 0.58), z = Math.sin(a) ** 0.72; L.push(L[i - 1] + Math.hypot(x - x0, z - z0)); x0 = x; z0 = z } const t = L[n]; return L.map((l) => l / t * PI) })()
const arco = (a) => { if (a <= 0 || a >= PI) return a; const q = a / PI * 720, i = Math.floor(q); return ARCO[i] + (ARCO[Math.min(720, i + 1)] - ARCO[i]) * (q - i) }
const angolo = (s) => { if (s <= 0 || s >= PI) return s; let a = 0, b = 720; while (b - a > 1) { const c = (a + b) >> 1; if (ARCO[c] <= s) a = c; else b = c } return (a + (s - ARCO[a]) / (ARCO[b] - ARCO[a] || 1)) / 720 * PI }
const tra = (a0, a1, u) => angolo(arco(a0) + (arco(a1) - arco(a0)) * u)

/** La giacca a riposo, interrogabile: dov'è la stoffa vicino a un punto, dove guarda, quali ossa la muovono. */
export class Giacca {
  /** k: quanto è grande questo corpo rispetto alla tuta del giocatore (spalle a 1,43 m). Dentro si lavora sempre a misura di giocatore. */
  constructor(g, k = 1) {
    this.k = k; this.trovati = new Map(); const P = this.P = k === 1 ? g.attributes.position : new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => g.attributes.position.array[i] / k), 3), D = g.attributes.disegno; this.N = g.attributes.normal; this.W = g.attributes.skinWeight; this.J = g.attributes.skinIndex; this.G = new Map(); this.schiena = new Map()
    for (let i = 0; i < P.count; i++) { if (D && (D.getW(i) < 0.5 || D.getW(i) > 2.05 || g.attributes.paramento?.getX(i) > 0)) continue; const k = this.cella(P.getX(i), P.getY(i), P.getZ(i)); (this.G.get(k) ?? this.G.set(k, []).get(k)).push(i) }
  }
  cella(x, y, z) { return (Math.floor(x / 0.02) + 64) * 16384 + (Math.floor(y / 0.02)) * 128 + Math.floor(z / 0.02) + 64 }
  /** Il punto della stoffa più vicino a p, spostato di e verso fuori. */
  su(p, e = 0, w = null) {
    // gli stessi punti tornano per lo zaino pieno, per quello vuoto e per ogni colore: si cercano una volta sola
    const chiave = `${Math.round(p.x * 5e4)},${Math.round(p.y * 5e4)},${Math.round(p.z * 5e4)}`; let r = this.trovati.get(chiave); if (!r) this.trovati.set(chiave, (r = this.cerca(p)))
    if (!r.c) return { p: p.clone(), n: V(0, 0, -1) }; if (w) w.set(r.w); return { p: p.clone().addScaledVector(r.n, r.v.copy(r.c).sub(p).dot(r.n) + e), n: r.n.clone() }
  }
  cerca(p) {
    const w = new Float32Array(this.ossa ?? 32);
    const { P, N } = this
    const candidati = this.candidati ??= [], distanze = this.distanze ??= []
    let d0 = Infinity
    for (let R = .02; R < .16; R += .02) {
      d0 = Infinity
      const n = Math.ceil(R / .02), r2 = (R + .008) ** 2
      candidati.length = distanze.length = 0
      for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (let c = -n; c <= n; c++) {
        const lista = this.G.get(this.cella(p.x + a * .02, p.y + b * .02, p.z + c * .02))
        if (!lista) continue
        for (const i of lista) {
          const x = P.getX(i) - p.x, y = P.getY(i) - p.y, z = P.getZ(i) - p.z, r = x * x + y * y + z * z
          if (r >= r2) continue
          const d = Math.sqrt(r)
          candidati.push(i); distanze.push(d)
          if (d < d0) d0 = d
        }
      }
      if (candidati.length > 6) break
    }
    if (!candidati.length) return {}
    // Basta conoscere la distanza minima per applicare lo stesso peso.
    // Una seconda passata evita l'ordinamento e i vettori per campione.
    const c = V(), n = V(); let t = 0
    for (let j = 0; j < candidati.length; j++) {
      const i = candidati[j], q = Math.exp(-(((distanze[j] - d0) / .012) ** 2)) + 1e-9
      if (q < .002) continue
      c.x += P.getX(i) * q; c.y += P.getY(i) * q; c.z += P.getZ(i) * q
      n.x += N.getX(i) * q; n.y += N.getY(i) * q; n.z += N.getZ(i) * q; t += q
      for (let k = 0; k < 4; k++) w[this.J.getComponent(i, k)] += this.W.getComponent(i, k) * q
    }
    c.divideScalar(t); n.normalize(); for (let k = 0; k < w.length; k++) w[k] /= t
    return { c, n, w, v: V() }
  }
  /** Quanto sporge la schiena alla quota y (media tra le scapole) e chi la muove. */
  dorso(y) {
    const k = Math.round(y * 200); if (this.schiena.has(k)) return this.schiena.get(k); const w = new Float32Array(32), q = new Float32Array(32); let z = 0, n = 0
    for (const dy of [-0.04, -0.02, 0, 0.02, 0.04]) for (const x of [-0.08, -0.05, 0.05, 0.08]) { const s = this.su(V(x, Math.min(1.44, k / 200 + dy), -0.17), 0, q); z += Math.min(s.p.z, -0.12); for (let i = 0; i < 32; i++) w[i] += q[i]; n++ }
    for (let i = 0; i < 32; i++) w[i] /= n; const r = { z: z / n, w }; this.schiena.set(k, r); return r
  }
}

/** Raccoglie le superfici di uno zaino (posizioni, normali, metri di stoffa, cuciture, pesi). s: 0 cordura, 1 fettuccia, 2 plastica, 3 cerniera, 4 rete a nido, 5 gommato, 6 metallo, 7 riflettente, 8 rete elastica, 9 stampa, 10 fodera */
class Sarto {
  constructor(G, lod) { this.G = G; this.tinte = []; this.lod = lod; this.g = QUALITA_ZAINI.grana[lod]; for (const k of ['P', 'N', 'U', 'C', 'S', 'E', 'L', 'W', 'J', 'I']) this[k] = []; this.t = { s: 0, c: [1, 1, 1], libero: 0, apre: 0, pesi: null } }
  con(c, s = 0, piu = {}) { this.t = { s, c: Array.isArray(c) ? c : lin(c), libero: 0, apre: 0, pesi: null, ...piu }; return this }
  /** p(u, v) → [x, y, z]; o: { giro, rovescia, metri: [a, b], orlo: distanza dal bordo cucito (u, v) in m, ombra(u, v), libero(u, v) } */
  tela(nu, nv, p, o = {}) {
    nu = Math.max(o.minU ?? 1, Math.round(nu * this.g)); nv = Math.max(1, Math.round(nv * this.g)); const da = this.P.length / 3, m = nu + 1, Q = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) Q.push(p(i / nu, j / nv))
    const a = V(), b = V(), s = o.rovescia ? -1 : 1, at = (i, j) => Q[j * m + i], [mu, mv] = o.metri ?? [0.1, 0.1], t = this.t, w = new Float32Array(32)
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const q = at(i, j), l = at(i ? i - 1 : o.giro ? nu - 1 : 0, j), r = at(i < nu ? i + 1 : o.giro ? 1 : nu, j), g = at(i, Math.max(0, j - 1)), h = at(i, Math.min(nv, j + 1)), u = i / nu, v = j / nv
      a.set(r[0] - l[0], r[1] - l[1], r[2] - l[2]); if (a.lengthSq() < 1e-12) { const k = j < nv ? j + 1 : j - 1, x = at(i ? i - 1 : o.giro ? nu - 1 : 0, k), y = at(i < nu ? i + 1 : o.giro ? 1 : nu, k); a.set(y[0] - x[0], y[1] - x[1], y[2] - x[2]) }
      b.set(h[0] - g[0], h[1] - g[1], h[2] - g[2]); a.cross(b).normalize().multiplyScalar(s); const k = o.ombra ? o.ombra(u, v) : 1
      this.P.push(q[0], q[1], q[2]); this.N.push(a.x, a.y, a.z); this.U.push(u * mu, v * mv); this.C.push(t.c[0] * k, t.c[1] * k, t.c[2] * k); this.tinte.push(t.c.parte ? t.c.parte * 2 + k : 0); this.S.push(t.s); this.E.push(o.orlo ? o.orlo(u, v) : 1); this.L.push(typeof t.libero === 'function' ? t.libero(u, v) : t.libero, t.apre)
      if (Array.isArray(t.pesi)) w.set(t.pesi[j]); else if (t.pesi instanceof Float32Array) w.set(t.pesi); else if (t.pesi === 'stoffa') this.G.su(V(...q), 0, w); else w.set(this.G.dorso(lim(t.pesi ?? q[1], 0.98, 1.44)).w)
      const top = [0, 0, 0, 0], id = [0, 0, 0, 0]; for (let z = 0; z < 32; z++) for (let y = 0; y < 4; y++) if (w[z] > top[y]) { for (let x = 3; x > y; x--) { top[x] = top[x - 1]; id[x] = id[x - 1] } top[y] = w[z]; id[y] = z; break } const z = top[0] + top[1] + top[2] + top[3] || 1; this.W.push(top[0] / z, top[1] / z, top[2] / z, top[3] / z); this.J.push(...id)
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = da + j * m + i; if (o.rovescia) this.I.push(k, k + m, k + m + 1, k, k + m + 1, k + 1); else this.I.push(k, k + 1, k + m + 1, k, k + m + 1, k + m) }
    return this
  }
  /** Un nastro steso: riga = [{ p, n }], largo w(t), alto h(t); il profilo è un cuscinetto (tondo) o una fettuccia (piatto). addosso: ogni punto del bordo cerca la stoffa. */
  nastro(riga, w, h, { tondo = 0.3, lati = 6, addosso = false, metri = null, sotto = 0.0025, libero = null } = {}) {
    const n = riga.length - 1, T = riga.map((_, i) => riga[Math.min(n, i + 1)].p.clone().sub(riga[Math.max(0, i - 1)].p).normalize()), W = typeof w === 'function' ? w : () => w, H = typeof h === 'function' ? h : () => h; let L = 0; for (let i = 1; i <= n; i++) L += riga[i].p.distanceTo(riga[i - 1].p)
    const giro = lati * 2 + 2, F = [], fatti = new Map(), base = (i, x) => { const k = `${i}:${x.toFixed(4)}`; let r = fatti.get(k); if (!r) { const R = riga[i], b = V().crossVectors(R.n, T[i]).normalize(), q = R.p.clone().addScaledVector(b, x); r = addosso ? this.G.su(q) : { p: q, n: R.n }; fatti.set(k, r) } return r }
    if (libero) this.t.libero = (u, v) => libero(v)
    this.tela(giro / this.g, n / this.g, (u, v) => { // il contorno: sopra da −1 a 1, poi sotto di ritorno
      const i = Math.round(v * n), k = Math.round(u * giro) % giro, su = k <= lati, x = su ? -1 + 2 * k / lati : 1 - 2 * (k - lati - 1) / lati, t = i / n, l = W(t) / 2, r = base(i, x * l), e = su ? H(t) * (tondo ? (1 - Math.abs(x) ** 3.2 * 0.72) ** tondo : 1) : -sotto; return [r.p.x + r.n.x * e, r.p.y + r.n.y * e, r.p.z + r.n.z * e]
    }, { giro: true, rovescia: true, metri: metri ?? [W(0.5) * 2, L], orlo: (u) => { const k = Math.round(u * giro) % giro; return k <= lati ? (1 - Math.abs(-1 + 2 * k / lati)) * W(0.5) / 2 : 1 } })
    return L
  }
  /** Una scatoletta dai bordi tondi, in un telaio (matrice). */
  scatola(M, [a, b, c], r = 0.002) { const q = V(); for (const [f, g, h, sx] of [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]]) { const G0 = this.g; this.g = 1; const taglio = (t, l) => { const k = Math.round(t * 3); return this.lod ? t : [0, r / l, 1 - r / l, 1][k] }; this.tela(this.lod ? 1 : 3, this.lod ? 1 : 3, (u, v) => { u = taglio(u, S_(a, b, c, f)); v = taglio(v, S_(a, b, c, g)); const S = [a / 2, b / 2, c / 2], x = [0, 0, 0]; x[f] = (u * 2 - 1) * S[f] * sx; x[g] = (v * 2 - 1) * S[g]; x[h] = S[h] * sx; const k = x.map((e, i) => lim(e, -S[i] + r, S[i] - r)), d = x.map((e, i) => e - k[i]), l = Math.hypot(...d) || 1; q.set(k[0] + d[0] / l * r, k[1] + d[1] / l * r, k[2] + d[2] / l * r).applyMatrix4(M); return [q.x, q.y, q.z] }, { metri: [S_(a, b, c, f), S_(a, b, c, g)] }); this.g = G0 } }
}
const S_ = (a, b, c, k) => [a, b, c][k]
const telaio = (p, n, su) => { const z = n.clone().normalize(), x = su.clone().cross(z).normalize(), y = z.clone().cross(x); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(p) }
const curva = (punti, n) => { const c = new THREE.CatmullRomCurve3(punti, false, 'centripetal'); return Array.from({ length: n + 1 }, (_, i) => c.getPointAt(i / n)) }

/** Costruisce tutto, col ripieno dato (1 gonfio, 0 floscio): stesse facce, posizioni diverse. */
function cuci(G, Z, C, pieno, lod) {
  const B = new Sarto(G, lod), [y0, y1] = Z.y, H = y1 - y0, fine = lod <= QUALITA_ZAINI.minuterie, [base, due, nastri, vivo, sgancio] = tavolozza(C), vuoto = 1 - pieno
  // il sacco: a = angolo (0 e π i fianchi, π/2 fuori, −π/2 contro la schiena), y = quota
  const forma = (y) => { const t = lim((y - y0) / H, 0, 1); return [tab(PIEDI, t, 1) * Z.w * (1 - 0.05 * vuoto * Math.sin(t * PI)), tab(PIEDI, t, 2) * Z.d * (1 - vuoto * (0.36 + 0.24 * sfuma(0.35, 0.9, t)))] }
  const piega = (a, y) => { const t = (y - y0) / H, f = Math.max(0, Math.sin(a)); return vuoto * f * (0.0075 * Math.sin(y * 74 + 2.2 * Math.sin(a * 2.3 + y * 21)) * Math.sin(t * PI) + 0.005 * Math.sin(y * 131 + a * 5) * sfuma(0.1, 0.4, t)) + 0.0016 * f * Math.sin(y * 57 + a * 6) * Math.sin(a * 9 - y * 23) }
  const giu = (y) => y - vuoto * 0.030 * sfuma(0.45, 1, (y - y0) / H) // vuoto, si siede
  const sacco = (a, y, e = 0) => {
    const [w, d] = forma(y), c = Math.cos(a), s = Math.sin(a), x = pot(c, 0.58) * w, Y = giu(y), zb = G.dorso(Y).z - 0.017; let f = s >= 0 ? pot(s, 0.72) * d : 0
    f += piega(a, y); if (s > 0) { const fianco = Math.abs(c) ** 0.8; for (const q of Z.stringi) f -= (0.004 + 0.012 * fianco) * Math.exp(-(((y - q) / 0.017) ** 2)) * Math.min(1, s * 3); f += 0.006 * pieno * Math.sin(lim((y - y0) / H, 0, 1) * PI) * (1 - fianco) }
    if (s < 0) { const t = Math.min(1, -a > 1.6 ? (a + PI2 - PI) / 0.42 : (a > PI ? a - PI : -a) / 0.42), X = x * (1 - 0.05 * t), q = G.su(V(X, Y, zb + 0.014)).p.z; return [X, Y, zb + (Math.max(zb, q + 0.004) - zb) * t] }
    const nx = pot(c, 1.4), nz = Math.max(0, s) ** 1.2 + 1e-3, l = Math.hypot(nx, nz); return [x + nx / l * e, Y, zb - f - nz / l * e]
  }
  const pt = (a, y, e) => V(...sacco(a, y, e)), norma = (a, y) => { const p = pt(a, y, 0), u = pt(a + 0.03, y, 0).sub(p), v = pt(a, y + 0.006, 0).sub(p); return v.cross(u).normalize().multiplyScalar(-1) }
  const riga = (punti, n, e, appoggio) => {
    const c = curva(punti.map(([a, y]) => V(arco(a) * .13, y, 0)), n)
    return c.map(({ x, y }) => {
      const a = angolo(x / .13)
      if (appoggio) return appoggio(a, y)
      const m = norma(a, y)
      return { p: pt(a, y, 0).addScaledVector(m, typeof e === 'function' ? e(a, y) : e), n: m }
    })
  }
  const ombra = (y) => 0.72 + 0.28 * sfuma(y0, y0 + 0.07, y)
  // schienale: due cuscini di rete col canale in mezzo, a contatto con la giacca
  B.con('#1b1f24', 4); B.tela(22, 22, (u, v) => { const y = y0 + 0.018 + v * (H - 0.045), [w] = forma(y), x = (u * 2 - 1) * w * 0.93, Y = giu(y), d = G.dorso(Y).z, s = G.su(V(x, Y, d - 0.01)).p.z, canale = Math.exp(-((x / 0.018) ** 2)) + 0.6 * Math.exp(-(((v - 0.42) / 0.035) ** 2)), bordo = Math.max(Math.abs(u * 2 - 1) ** 8, Math.abs(v * 2 - 1) ** 12); return [x, Y, Math.min(-0.09, s + 0.004) - 0.011 * Math.min(1, canale) - 0.016 * bordo] }, { metri: [0.26, H], ombra: () => 0.7 })
  // il corpo
  const ny = 46, na = 56, sopra = Z.patta || Z.rotolo ? 0.93 : 1
  B.con(base, 0); B.tela(na, ny, (u, v) => { const y = y0 + (0.0005 + (v ** 0.9) * sopra * 0.999) * H; return sacco(tra(-0.42, PI + 0.42, u), y) }, { metri: [0.52, H], orlo: (u, v) => Math.min(Math.abs(u - 0.155), Math.abs(u - 0.845)) * 0.5, ombra: (u, v) => ombra(y0 + v * H) })
  // fondo rinforzato, gommato, col filetto
  B.con('#1c2026', 5); B.tela(na, 8, (u, v) => sacco(tra(-0.42, PI + 0.42, u), y0 + 0.002 + v * 0.072 + 0.018 * Math.sin(u * PI) * v, 0.0010 + 0.0016 * Math.sin(Math.min(1, v * 1.15 + 0.12) * PI) ** 0.4), { metri: [0.52, 0.09], orlo: (u, v) => (1 - v) * 0.08, ombra: (u, v) => 0.6 + 0.4 * v })

  let sporge = () => 0
  // tasche in rilievo: a0–a1 l'arco, b0–b1 le quote, g quanto gonfiano
  const tasca = (a0, a1, b0, b1, g, c, s = 0, n = [26, 20], tondo = 7, piu = {}) => { sporge = (a, y) => { const A0 = arco(a0), A1 = arco(a1), A = arco(a), q = Math.min(1, Math.abs((A - (A0 + A1) / 2) / (A1 - A0) * 2) ** tondo + Math.abs((y - (b0 + b1) / 2) / (b1 - b0) * 2) ** tondo), u = (A - A0) / (A1 - A0), v = (y - b0) / (b1 - b0); return -0.0015 + (g * (0.45 + 0.55 * pieno) + 0.003) * (1 - q ** 2.2) ** 0.42 * (1 + 0.10 * Math.sin(u * 9 + v * 7) * Math.sin(v * 11)) }; B.con(c, s, piu); const k = g * (0.45 + 0.55 * pieno); B.tela(n[0], n[1], (u, v) => { const x = Math.abs(u * 2 - 1), y = Math.abs(v * 2 - 1), q = Math.min(1, (x ** tondo + y ** tondo)), m = (x ** tondo + y ** tondo) ** (1 / tondo), f = m > 1 ? 1 / m : 1; return sacco(tra(a0, a1, 0.5 + (u - 0.5) * f), (b0 + b1) / 2 + (v - 0.5) * (b1 - b0) * f, -0.0015 + (k + 0.003) * (1 - q ** 2.2) ** 0.42 * (1 + 0.10 * Math.sin(u * 9 + v * 7) * Math.sin(v * 11))) }, { metri: [(arco(a1) - arco(a0)) * 0.135, b1 - b0], orlo: (u, v) => Math.min(Math.min(u, 1 - u) * (arco(a1) - arco(a0)) * 0.135, Math.min(v, 1 - v) * (b1 - b0)), ombra: (u, v) => 0.78 + 0.22 * sfuma(0, 0.12, Math.min(u, 1 - u, v, 1 - v)) }) }
  const tiretto = (q, appoggio) => {
    if (!fine) return
    const { p, n } = q
    B.con('#b9bec4', 6, { pesi: p.y }).scatola(telaio(p.clone().addScaledVector(n, .003), n, V(0, 1, 0)), [.0075, .011, .0045], .0015)
    const r = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8, y = -.004 - .034 * t
      const m = appoggio ? appoggio(q.a, q.y + y) : { p: p.clone().add(V(0, y, 0)), n }
      m.p.x += .0025 * Math.sin(t * 5)
      m.p.addScaledVector(m.n, .0045 + .005 * Math.sin(t * PI))
      return m
    })
    B.con(vivo, 1, { pesi: p.y }).nastro(r, t => t > .7 ? .0062 : .0034, t => t > .7 ? .0036 : .0022, { lati: 3, libero: t => t * .55 })
  }
  const cerniera = (punti, n = 40, dove = .94) => {
    // Lampo attraversa la tasca ondulata. Vetta e Rullo la sfiorano
    // con la zip ma è il tirante a scenderci sopra.
    const appoggio = (Z.onda || Z.tascaDavanti) && grande ? (a, y) => {
      const h = Math.max(.002, grande(a, y) + .002)
      const p = pt(a, y, h)
      return { a, y, p, n: pt(a, y, h + .003).sub(p).normalize() }
    } : undefined
    const r = riga(punti, Math.max(6, Math.round(n * B.g)), .0014, appoggio)
    B.con('#101316', 3).nastro(r, .0125, .0022, { tondo: .18, lati: 4, sotto: .002 })
    tiretto(r[Math.round(dove * (r.length - 1))], appoggio)
  }
  const vincolo = p => { const w = new Float32Array(32); G.su(p, 0, w); return w }
  const fibbia = (p, n, su, w = .022, c = '#292f35', pesi = p.y) => {
    if (!fine) return
    if (!lod) return innesto(B, p, n, su, w, c, pesi)
    B.con(c, 2, { pesi }).scatola(telaio(p.clone().addScaledVector(n, .0045), n, su), [w * 1.35, w * 1.9, .007], .002)
  }
  const passante = (p, n, su, w = .022, pesi = p.y) => {
    if (!fine) return
    if (!lod) return innesto(B, p, n, su, w, '#121417', pesi, true)
    B.con('#121417', 2, { pesi }).scatola(telaio(p.clone().addScaledVector(n, .003), n, su), [w * 1.28, .016, .0042], .0012)
  }
  const coda = (p, n, l, w = 0.0135, verso = V(0, -1, 0), c = nastri, pesi = p.y) => { if (!fine) return; const r = Array.from({ length: 10 }, (_, i) => { const t = i / 9; return { p: p.clone().addScaledVector(verso, l * t).addScaledVector(n, 0.003 + 0.013 * Math.sin(t * 2.4)).add(V(0.004 * Math.sin(t * 6), 0, 0)), n: n.clone().addScaledVector(verso, -0.25 * Math.cos(t * 2.4)).normalize() } }); B.con(c, 1, { pesi }); B.nastro(r, w, (t) => (t > 0.93 ? 0.0034 : 0.0015), { tondo: 0.1, lati: 3, sotto: 0.0008, libero: (t) => t }) }
  const targa = (a0, a1, b0, b1, uv) => { B.con('#ffffff', 9); const da = B.U.length; B.tela(20, 8, (u, v) => { const a = tra(a0, a1, u), y = b0 + (b1 - b0) * v; return sacco(a, y, (grande?.(a, y) ?? 0) + 0.0012) }); for (let i = da; i < B.U.length; i += 2) { B.U[i] = uv[0] + B.U[i] / 0.1 * uv[2]; B.U[i + 1] = uv[1] + B.U[i + 1] / 0.1 * uv[3] } }
  const m = PI / 2; let grande = null; const yT = y1 - 0.055, yB = y0 + 0.10
  if (Z.pannello) { // la grande apertura a U
    tasca(m - 0.93, m + 0.93, yB, yT - 0.055, 0.017, due, 0, [40, 34], 9); grande = sporge;
    const U = []; for (let i = 0; i <= 26; i++) { const t = i / 26, g = PI * (1.16 - 1.32 * t); U.push([m - Math.cos(g) * 0.99, (yT - 0.115) + pot(Math.sin(g), 0.6) * 0.066 - (Math.sin(g) < 0 ? 0.13 * -Math.sin(g) / 0.48 : 0)]) } cerniera(U, 70, 0.985)
  }
  if (Z.tascaAlta) { cerniera([[m + 0.86, y1 - 0.062], [m + 0.4, y1 - 0.040], [m, y1 - 0.034], [m - 0.4, y1 - 0.040], [m - 0.86, y1 - 0.062]], 34, 0.06) }
  if (Z.tascaDavanti) { tasca(m - 0.80, m + 0.80, yB - 0.01, yB + H * 0.44, 0.026, due, 0, [34, 26], 8); grande = sporge; cerniera([[m + 0.62, yB + H * 0.445], [m, yB + H * 0.462], [m - 0.62, yB + H * 0.445]], 30, 0.06) }
  if (Z.onda) { tasca(m - 0.70, m + 0.62, yB - 0.02, y1 - 0.12, 0.011, due, 0, [34, 30], 4.5); grande = sporge; cerniera([[m + 0.62, y1 - 0.10], [m + 0.30, y1 - 0.2], [m + 0.5, y0 + 0.2], [m + 0.15, y0 + 0.09]], 44, 0.04) }
  // Le strisce che riflettono sono di gomma cucita: tirate, non seguono ogni grinza della tasca.
  const tira = (r) => { for (let q = 0; q < 8; q++) { const v = r.map((x) => ({ p: x.p.clone(), n: x.n.clone() })); for (let i = 1; i < r.length - 1; i++) { r[i].p.copy(v[i].p).multiplyScalar(2).add(v[i - 1].p).add(v[i + 1].p).multiplyScalar(0.25); r[i].n.copy(v[i].n).multiplyScalar(2).add(v[i - 1].n).add(v[i + 1].n).normalize() } } return r }
  if (Z.strisce) for (const k of [0, 1]) { B.con('#e8edf0', 7); B.nastro(tira(riga([[m + 0.80, y0 + 0.165 + k * 0.026], [m, y0 + 0.125 + k * 0.026], [m - 0.80, y0 + 0.165 + k * 0.026]], 30, (a, y) => (grande?.(a, y) ?? 0) + 0.0022)), 0.013, 0.0012, { tondo: 0.1, lati: 3 }) }
  // Bordo elastico e compressione seguono sia il fianco che la
  // superficie della tasca. Una fettuccia a quota fissa finirebbe nel
  // tessuto col termos dentro e resterebbe tesa nel vuoto senza carico.
  for (const s of [1, -1]) {
    const a0 = s < 0 ? PI - .62 : 0, a1 = s < 0 ? PI : .62
    tasca(a0, a1, y0 + .03, y0 + .165, s > 0 ? .030 : .012, '#22272d', 4, [18, 14], 6)
    const fianco = (a, y, e) => {
      const h = Math.max(.001, sporge(a, y), grande?.(a, y) ?? 0)
      const p = pt(a, y, h + e)
      return { p, n: pt(a, y, h + e + .003).sub(p).normalize() }
    }
    const r = Array.from({ length: 19 }, (_, i) => {
      const t = i / 18, a = tra(a0, a1, .030 + .94 * t)
      return fianco(a, y0 + .156 - .005 * Math.sin(PI * t), .001)
    })
    B.con(vivo, 1).nastro(r, .011, .003, { lati: 3 })
    for (const y of Z.stringi) {
      const r = Array.from({ length: 17 }, (_, i) => {
        const t = i / 16, a = m - s * (1.475 - .707 * t)
        return fianco(a, y - .005 + .011 * t, .002 + .0025 * Math.sin(PI * t))
      })
      B.con(nastri, 1).nastro(r, .019, .0021, { tondo: .1, lati: 3 })
      const q = r[10], z = r[4]
      fibbia(q.p, q.n, r[11].p.clone().sub(r[9].p).normalize(), .0185)
      passante(z.p, z.n, r[5].p.clone().sub(r[3].p).normalize(), .0185)
      coda(z.p, z.n, .057 + .017 * s, .0165, V(s * .12, -1, 0).normalize())
    }
  }
  if (Z.diagonale && fine) { // l'occhiello basso e il gancio alto per gli sci in diagonale
    const a = m + .94, y = y0 + .061, p = pt(a, y, .002)
    const n = pt(a, y, .005).sub(p).normalize(), su = V(0, 1, 0), x = su.clone().cross(n)
    const r = [], pesi = y0 + .06
    // Le due estremità rientrano sotto la pezza cucita al fondo gommato.
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, g = (t - .5) * 2 * PI
      const alza = .002 + (.016 + .014 * Math.sin(g)) * sfuma(0, .3, 1 + Math.cos(g))
      const q = p.clone().addScaledVector(n, alza).addScaledVector(x, .008 * (t - .5))
      q.y += .004 - .033 * (1 + Math.cos(g))
      r.push({ p: q, n: n.clone().multiplyScalar(Math.sin(g)).addScaledVector(su, -Math.cos(g)).normalize() })
    }
    B.con(nastri, 1, { pesi }).nastro(r, .020, .0018, { tondo: .1, lati: 3 })
    B.con('#323941', 5, { pesi }).scatola(telaio(p.clone().addScaledVector(n, .004), n, su), [.033, .018, .008], .003)
    const g = riga([[m - 0.78, y1 - 0.085], [m - 0.5, y1 - 0.075], [m - 0.25, y1 - 0.078]], 12, 0.003); B.con(nastri, 1); B.nastro(g, 0.015, 0.002, { tondo: 0.1, lati: 3 }); const q = g[6]; B.con('#b9bec4', 6, { pesi: q.p.y }).scatola(telaio(q.p.clone().addScaledVector(q.n, 0.003), q.n, V(0, 1, 0)), [0.018, 0.010, 0.005], 0.002)
  }
  if (Z.piccozza && fine) { const q = pt(m - 0.35, y0 + 0.055, 0.004), n = norma(m - 0.35, y0 + 0.055), r = []; for (let i = 0; i <= 14; i++) { const g = i / 14 * PI; r.push({ p: q.clone().add(V(-0.0125 * Math.cos(g), -0.030 * Math.sin(g) ** 0.8, 0)).addScaledVector(n, 0.004 + 0.010 * Math.sin(g)), n }) } B.con(vivo, 1, { pesi: y0 + 0.06 }); B.nastro(r, 0.010, 0.002, { tondo: 0.1, lati: 3 }) }
  if (Z.rete) reteCasco(B, sacco, grande, tra, y0, vivo, nastri, pieno)
  if (Z.patta) { // il cappuccio: un cuscino sopra la bocca, che scende davanti; gira sulla cerniera di dietro (apre)
    const Y = y0 + 0.93 * H; B.con(due, 0, { apre: 1, pesi: Y - 0.03 }); const cupola = (a, v, e = 0) => { const [w, d] = forma(Y - 0.05), c = Math.cos(a), k = Math.max(0, Math.sin(a)), q = Math.min(1, v / 0.66), g = Math.max(0, v - 0.66) / 0.34, r = Math.sin(q * PI / 2) ** 0.8 * (1 + 0.035 * Math.sin(g * PI)) + e * 6, zb = G.dorso(giu(Y)).z - 0.012, tondo_ = Math.cos(q * PI / 2) ** 0.75; return [pot(c, 0.6) * w * 1.04 * r, giu(Y) + 0.010 + (0.026 + 0.026 * pieno) * tondo_ - g * (0.030 + 0.030 * k) + 0.0022 * Math.sin(a * 5 + v * 11) * r + e, zb - d * 0.52 - pot(Math.sin(a), 0.72) * d * 0.57 * r - 0.004] }
    B.tela(64, 26, (u, v) => cupola(u * PI2, v), { giro: true, rovescia: true, metri: [0.72, 0.22], orlo: (u, v) => (1 - v) * 0.16, ombra: (u, v) => 1 - 0.3 * sfuma(0.9, 1, v) })
    B.con(nastri, 5, { apre: 1, pesi: Y - 0.03 }); B.nastro(Array.from({ length: 49 }, (_, i) => { const a = i / 48 * PI2, p = V(...cupola(a, 1)); return { p, n: V(p.x, 0, p.z + 0.2).normalize() } }), 0.008, 0.0028, { tondo: 0.5, lati: 4 }); if (fine) { B.con('#101316', 3, { apre: 1, pesi: Y - 0.03 }); B.nastro(Array.from({ length: 25 }, (_, i) => { const a = 0.75 + i / 24 * (PI - 1.5), p = V(...cupola(a, 0.70, 0.0012)); return { p, n: V(Math.cos(a) * 0.4, 0.25, -Math.sin(a)).normalize() } }), 0.0125, 0.002, { tondo: 0.18, lati: 4 }) }
    B.con('#2a2f36', 10); B.tela(40, 6, (u, v) => { const a = u * PI2, [w, d] = forma(Y - 0.02), r = 1 - v * 0.97, zb = G.dorso(giu(Y)).z - 0.017; return [pot(Math.cos(a), 0.7) * w * r * 0.98, giu(Y) - 0.012 - 0.010 * Math.sin(v * 9 + a * 6) * v, zb - d * 0.5 - pot(Math.sin(a), 0.75) * d * 0.5 * r] }, { giro: true, metri: [0.6, 0.1], ombra: (u, v) => 0.65 - 0.3 * v })
    for (const s of [-1, 1]) { const a = m - s * 0.42, r = riga([[a, Y - 0.17], [a, Y - 0.12], [a, Y - 0.04]], 12, (x, y) => (grande?.(x, y) ?? 0) + 0.003 + 0.006 * sfuma(Y - 0.09, Y - 0.04, y)); B.con(nastri, 1); B.nastro(r, 0.019, 0.0018, { tondo: 0.1, lati: 3 }); fibbia(r[7].p, r[7].n, V(0, 1, 0), 0.0185); coda(r[5].p, r[5].n, 0.040, 0.0165) }
  } else if (Z.rotolo) { // la bocca arrotolata tre volte, con le clip ai lati
    const Y = y0 + 0.935 * H, [w, d] = forma(Y - 0.02), zc = G.dorso(giu(Y)).z - 0.017 - d * 0.5; B.con(due, 0, { apre: 0.8, pesi: Y - 0.03 }); B.tela(30, lod ? 26 : 48, (u, v) => { const t = v * PI2 * 2.6, r = 0.033 - 0.0078 * v * 2.6 + 0.0015 * Math.sin(u * 17 + t), x = (u * 2 - 1) * (w * 1.02 + 0.004 * Math.sin(t)); return [x, giu(Y) + 0.006 + Math.sin(t - 1.2) * r + 0.016 - 0.012 * (u * 2 - 1) ** 2, zc + Math.cos(t - 1.2) * r * 1.15] }, { metri: [0.28, 0.4], orlo: (u, v) => Math.min(.28 * Math.min(u, 1 - u), .4 * v), ombra: (u, v) => 0.62 + 0.38 * (1 - v) })
    for (const s of [0, 1]) { const a = s ? PI - 0.06 : 0.06, r = riga([[a, Y - 0.15], [a, Y - 0.08], [a, Y - 0.015]], 12, 0.004); B.con(nastri, 1); B.nastro(r, 0.019, 0.0018, { tondo: 0.1, lati: 3 }); fibbia(r[7].p, r[7].n, V(0, 1, 0), 0.0185); coda(r[3].p, r[3].n, 0.06, 0.0165) }
  }
  // maniglia, cucita tra gli spallacci
  { const q = V(0, giu(y1) - 0.022, G.dorso(giu(y1 - 0.03)).z - 0.022), r = []; for (let i = 0; i <= 18; i++) { const t = i / 18, g = t * PI; r.push({ p: q.clone().add(V((t - 0.5) * 0.085, 0.036 * Math.sin(g) ** 0.55, 0.006 * Math.sin(g))), n: V((t - 0.5) * 1.5, Math.sin(g), -0.35).normalize() }) } B.con(nastri, 1, { pesi: y1 - 0.05 }); B.nastro(r, 0.021, (t) => 0.002 + 0.003 * Math.sin(t * PI) ** 4, { lati: 4 }) }
  B.corpo = B.I.length // fin qui il sacco, da qui le cinghie che abbracciano chi lo porta
  // spallacci: imbottiti, a S; partono alti sulla schiena, scavalcano la spalla, girano sotto l'ascella
  const righe = []
  for (const s of [-1, 1]) {
    const guide = [[0.058, 1.395, -0.19], [0.070, 1.445, -0.150], [0.084, 1.482, -0.075], [0.094, 1.478, -0.005], [0.104, 1.440, 0.075], [0.112, 1.385, 0.130], [0.116, 1.320, 0.160], [0.122, 1.255, 0.160], [0.136, 1.195, 0.140]].map(([x, y, z]) => G.su(V(s * x, y, z)).p), n = Math.round(56 * Math.max(0.5, B.g)), r = curva(guide, n).map((p) => { const q = G.su(p, 0.002); return { p: q.p, n: q.n } }); righe.push(r)
    B.con(base, 0, { pesi: 'stoffa' }); B.nastro(r, (t) => Z.spalla * (0.80 + 0.20 * Math.sin(Math.min(1, t * 1.25) * PI) - 0.34 * sfuma(0.72, 1, t)), (t) => (0.0145 - 0.0045 * sfuma(0.6, 1, t)) * (0.35 + 0.65 * Math.min(1, Math.sin(Math.min(1, t * 1.03) * PI) * 5)), { addosso: true, lati: lod ? 6 : 10, tondo: 0.34, sotto: 0.004 })
    B.con(due, 5, { pesi: 'stoffa' }); B.nastro(r.map((q) => ({ p: q.p.clone().addScaledVector(q.n, 0.0125), n: q.n })).slice(Math.round(n * 0.12), Math.round(n * 0.93)), 0.019, 0.0022, { tondo: 0.1, lati: 3, sotto: 0.004 }) // la fettuccia cucita sopra, coi passanti
    if (fine) for (const k of [0.36, 0.47, 0.58, 0.69, 0.80]) { const q = r[Math.round(k * n)], t = r[Math.round(k * n) + 1].p.clone().sub(r[Math.round(k * n) - 1].p).normalize(), M = telaio(q.p.clone().addScaledVector(q.n, 0.0152), q.n, t); B.con('#0f1114', 1, { pesi: 'stoffa' }).scatola(M, [0.024, 0.0045, 0.0026], 0.001) }
    // richiamo in alto: dalla spalla al sacco
    const z = r[Math.round(n * 0.27)], a = z.p.clone().addScaledVector(z.n, 0.014), b = V(s * 0.082, giu(y1) - 0.045, G.dorso(giu(y1 - 0.05)).z - 0.035); B.con(nastri, 1, { pesi: 1.42 }); B.nastro(Array.from({ length: 9 }, (_, i) => ({ p: a.clone().lerp(b, i / 8).add(V(0, 0.010 * Math.sin(i / 8 * PI), 0)), n: V(0, 1, -0.2).normalize() })), 0.0145, 0.0016, { tondo: 0.1, lati: 3 }); passante(a, z.n, b.clone().sub(a).normalize(), 0.0145)
    // in fondo: la fettuccia che passa sotto l'ascella e torna al sacco, con regolatore e coda
    const f = r[n - Math.max(1, Math.round(n / 29))], giuP = [f.p.clone(), ...[[0.158, 1.155, 0.105], [0.176, 1.115, 0.03], [0.170, 1.085, -0.06], [0.140, 1.062, -0.125]].map(([x, y, z]) => G.su(V(s * x, y, z), 0.003).p), V(s * Z.w * 0.93, Math.max(y0 + 0.045, 1.035), G.dorso(1.04).z - 0.03)], c = curva(giuP, 26).map((p, i) => { const q = G.su(p, 0.004); return i > 21 ? { p: p.clone().lerp(q.p, (26 - i) / 5), n: q.n } : { p: q.p, n: q.n } }); B.con(nastri, 1, { pesi: 'stoffa' }); B.nastro(c, 0.0235, 0.0019, { tondo: 0.1, lati: 4, sotto: 0.002 })
    passante(c[2].p, c[2].n, c[3].p.clone().sub(c[1].p).normalize(), .0235, vincolo(c[2].p))
    if (fine) ritorno(B, c, nastri)
    if (fine && s < 0 && Z.diagonale) idratazione(B, r, vivo, vincolo)
    if (Z.radio && s > 0) { const q = r[Math.round(n * 0.5)], t = r[Math.round(n * 0.5) + 1].p.clone().sub(r[Math.round(n * 0.5) - 1].p).normalize().multiplyScalar(-1), M = telaio(q.p.clone().addScaledVector(q.n, 0.029), q.n, t); B.con('#1a1d21', 0, { pesi: 'stoffa' }).scatola(M, [0.056, 0.086, 0.030], 0.008); B.con('#0e1012', 2, { pesi: 'stoffa' }).scatola(M.clone().multiply(new THREE.Matrix4().makeTranslation(-0.004, 0.048, 0)), [0.044, 0.034, 0.022], 0.004); B.scatola(M.clone().multiply(new THREE.Matrix4().makeTranslation(0.013, 0.105, 0)), [0.0085, 0.092, 0.0085], 0.004); B.con(vivo, 2, { pesi: 'stoffa' }).scatola(M.clone().multiply(new THREE.Matrix4().makeTranslation(-0.013, 0.068, 0)), [0.010, 0.010, 0.010], 0.003) }
  }
  { // cinghietta sul petto, col fischietto nella fibbia
    const [a, b] = righe.map((r) => r[Math.round((r.length - 1) * 0.63)]), n = 22, r = Array.from({ length: n + 1 }, (_, i) => { const p = a.p.clone().lerp(b.p, i / n), q = G.su(p.setZ(Math.max(p.z, 0.15)), 0.003), k = Math.min(1, Math.min(i, n - i) / 3); return { p: q.p.addScaledVector(q.n, .0035 + (1 - k) * .010), n: q.n } }); B.con(nastri, 1, { pesi: 'stoffa' }); B.nastro(r, 0.0195, 0.0018, { tondo: 0.1, lati: 3 }); fibbia(r[n / 2].p, r[n / 2].n, V(1, 0, 0), .0185, sgancio, vincolo(r[n / 2].p)); coda(r[8].p, r[8].n, .056, .0165, V(-.23,-1,.18).normalize(), nastri, vincolo(r[8].p))
  }
  if (Z.vita) { // cintura: ali imbottite sui fianchi, fettuccia e fibbia grossa davanti
    const yv = 1.012, punti = (s) => [[0.105, yv + 0.012, -0.16], [0.150, yv + 0.010, -0.115], [0.176, yv + 0.004, -0.03], [0.170, yv - 0.002, 0.05], [0.140, yv - 0.006, 0.115], [0.085, yv - 0.010, 0.158], [0, yv - 0.012, 0.176]].map(([x, y, z]) => G.su(V(s * x, y, z), 0.004).p)
    for (const s of [-1, 1]) { const r = curva(punti(s), 44).map((p) => { const q = G.su(p, 0.004); return { p: q.p, n: q.n } }); B.con(base, 0, { pesi: 'stoffa' }); B.nastro(r.slice(0, 27), (t) => 0.086 - 0.046 * sfuma(0.45, 1, t), (t) => 0.0125 * (1 - 0.75 * sfuma(0.75, 1, t)), { addosso: true, lati: lod ? 5 : 8, sotto: 0.005 }); B.con(nastri, 1, { pesi: 'stoffa' }); B.nastro(r.slice(12).map((q, i) => ({ p: q.p.clone().addScaledVector(q.n, .012 - .005 * sfuma(8, 16, i)), n: q.n })), 0.0245, 0.002, { tondo: 0.1, lati: 4, sotto: 0.003 }); if (s > 0) coda(r[40].p.clone().addScaledVector(r[40].n, .009), r[40].n, .101, .0225, V(.25, -1, .15).normalize(), nastri, vincolo(r[40].p))
      if (Z.tascaVita && s > 0) tascaVita(B, r, due, nastri, vivo, vincolo)
    }
    const q = G.su(V(0, yv - .012, .18), .012)
    fibbia(q.p, q.n, V(1, 0, 0), .028, '#2f3941', vincolo(q.p))
  }
  // la scritta ricamata e l'etichetta
  { const b = Z.tascaDavanti ? yB + H * 0.25 : y0 + H * 0.60, larga = Z.w > 0.13 ? 0.50 : 0.44; targa(m - larga, m + larga, b, b + 0.034, [0, 0.5, 1, 0.5]); if (Z.pannello || Z.patta) targa(m - 0.15, m + 0.15, b - 0.050, b - 0.012, [0, 0, 0.32, 0.5]) }
  B.punti = { termos: V(...sacco(0.06, y0 + 0.15, 0.014)), mano: V(...sacco(m, y1 - 0.02, 0.01)), porta: V(...sacco(m, (y0 + y1) / 2, 0.045)) }
  return B
}

const TESSUTO = /* glsl */`
float cz(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float nz(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(cz(i),cz(i+vec3(1,0,0)),f.x),mix(cz(i+vec3(0,1,0)),cz(i+vec3(1,1,0)),f.x),f.y),mix(mix(cz(i+vec3(0,0,1)),cz(i+vec3(1,0,1)),f.x),mix(cz(i+vec3(0,1,1)),cz(i+vec3(1,1,1)),f.x),f.y),f.z); }
/** Il rilievo della stoffa in metri, e quanto è scura (y). u: metri; s: che stoffa; e: metri dal bordo cucito */
vec2 trama(vec2 u,float s,float e,vec3 p,float vuoto){
  e=max(e,0.); // sul filo della sagoma il valore esce dal triangolo e va sotto zero: il solco esplodeva e faceva puntini neri
  float passo=fwidth(u.x)+fwidth(u.y), k; vec2 r=vec2(0.,1.);
  if(s<.5||(s>9.5)){ vec2 f=u*3400.; k=1.-smoothstep(.35,1.6,passo*1100.); float a=sin(f.x)*sign(sin(f.y*.5+.01)), b=sin(f.y); r.x+=k*(.00007*(a+b)); r.y-=k*.13*(1.-abs(sin(f.x*.5))*abs(sin(f.y*.5))); vec2 g=abs(fract(u/.0068)-.5)*2.; float q=smoothstep(.86,.95,max(g.x,g.y))*(1.-smoothstep(.0012,.004,passo)); r.x+=q*.00022; r.y+=q*.07; }
  else if(s<1.5){ k=1.-smoothstep(.0004,.0016,passo); float z=abs(fract(u.x/.0065)-.5)*.0036;
    float filo=sin((u.y+z)*3900.);
    r.x+=k*.00016*filo; r.y-=k*.20*(.5-.5*filo);
    float bordo=1.-smoothstep(.00035,.0016,e);
    float impuntura=(1.-smoothstep(.00026,.00085,abs(e-.0024)))*(1.-smoothstep(.25,.39,abs(fract(u.y/.0032)-.5)));
    r.x+=k*(.00036*impuntura-.00015*bordo);
    r.y*=1.-.24*bordo+k*.52*impuntura; }
  else if(s<2.5){ float grano=nz(p*900.)-.5; r.x+=.00012*grano; r.y+=.16*grano; }
  else if(s<3.5){ k=1.-smoothstep(.0006,.002,passo); float c=abs(u.x-.0106); r.x+=k*.0007*(.5+.5*sin(u.y*3500.+(u.x>.0106?1.57:0.)))*(1.-smoothstep(.002,.004,c)); r.y-=k*.35*(.5-.5*sin(u.y*3500.)); }
  else if(s<4.5){ k=1.-smoothstep(.0008,.003,passo); vec2 q=u/.0046; q.x+=.5*step(1.,mod(q.y,2.)); float d=length(fract(q)-.5); r.x-=k*.0007*(1.-smoothstep(.22,.40,d)); r.y-=k*.5*(1.-smoothstep(.25,.42,d)); }
  else if(s<5.5){ r.x+=.00012*nz(p*420.); }
  else if(abs(s-8.)<.5){
    vec2 g=abs(fract(vec2(u.x+u.y,u.x-u.y)/.0125+.5)-.5);
    float fil=1.-smoothstep(.012,.091,min(g.x,g.y));
    float pres=1.-smoothstep(.0008,.003,passo);
    r.x+=pres*(.0007*fil+.0005*(1.-smoothstep(.025,.11,max(g.x,g.y))));
    r.y*=.87+.28*fil;
  }
  if(s<.5&&e<.5){ float t=1.-smoothstep(.0005,.003,passo); float solco=(e-.0012)/.0011; r.x-=.0009*exp(-solco*solco); r.y-=.32*exp(-solco*solco*1.21); // il solco e i punti
    float punto=(1.-smoothstep(.0003,.00065,abs(e-.0052)))*step(.32,fract((u.x+u.y)/.0042)); r.x+=t*.0004*punto; r.y+=t*.42*punto; }
  if(s<.5||s>9.5){ float g=.5*nz(p*vec3(21.,38.,21.))+.3*nz(p*vec3(52.,83.,52.))+.2*nz(p*140.); r.x+=(.0022+.0050*vuoto)*g;
    float c=nz(vec3(p.x*9.+p.y*6.,p.y*24.-p.x*7.,p.z*13.)), d=nz(vec3(p.x*17.-p.y*11.,p.y*37.+p.x*13.,p.z*21.+4.)); c=c*2.-1.; d=d*2.-1.; c=1.-sqrt(c*c+.022)*.99; d=1.-sqrt(d*d+.022)*.99; r.x+=(.0042+.0050*vuoto)*c*c*c+(.0022+.0024*vuoto)*d*d*d; r.y*=.90+.13*c*c;
    if(e<.5){ float o=exp(-e/.016); r.x+=.0011*o*sin((u.x+u.y)*330.+6.*nz(p*30.)); r.y*=1.-.16*o; } }
  return r;
}`
const ZERO = { value: 0 }
/** La stoffa degli zaini. u: { uPieno, uApre, uMoto, uTempo, uNeve, uBrina, uCerniera, uStampa } */
function stoffa(u) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color('#aab4c4') })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uBrina: ZERO }, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 vuotoP,vuotoN; attribute vec2 metri,vivo; attribute float tipo,cucito; uniform float uPieno,uApre; uniform vec3 uMoto,uCerniera; uniform vec2 uTempo; varying vec2 vMetri; varying vec3 vPz; varying float vTipo,vCuc; uniform vec3 uCosce[4]; uniform vec2 uFletti;`)
      .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n#ifdef USE_SKINNING\n' + SOPRA_COSCE + '\n#endif')
      .replace('#include <skinning_vertex>', `vec3 riposo_=transformed;
#include <skinning_vertex>
#ifdef USE_SKINNING
if(uFletti.x+uFletti.y>.02 && riposo_.z>-.03 && riposo_.y<1.2){ // la cintura si sposta quanto la stoffa che ha sotto
  float zc=.172*sqrt(max(0.,1.-riposo_.x*riposo_.x/.0317)); vec3 q=vec3(riposo_.x,max(riposo_.y,CINTA),min(riposo_.z,zc)), p0=(bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix*vec4(q,1.)).xyz, p1=p0;
  sopraCosce(q,p1,.2101,.021); transformed+=p1-p0+normalize((bindMatrixInverse*getBoneMatrix(1.)*bindMatrix)[2].xyz)*.013*smoothstep(.1,.7,max(uFletti.x,uFletti.y))*smoothstep(-.03,.05,riposo_.z)*(1.-smoothstep(1.03,1.12,riposo_.y)); }
#endif`)
      .replace('#include <beginnormal_vertex>', `vec3 objectNormal=normalize(normal+vuotoN*(1.-uPieno)); float ap=vivo.y*uApre*2.0, cA=cos(ap), sA=sin(ap); if(vivo.y>0.) objectNormal.yz=mat2(cA,sA,-sA,cA)*objectNormal.yz;
      #ifdef USE_TANGENT
      vec3 objectTangent=vec3(tangent.xyz);
      #endif`)
      .replace('#include <begin_vertex>', `vec3 transformed=position+vuotoP*(1.-uPieno); vMetri=metri; vTipo=tipo; vCuc=cucito; vPz=position;
      if(vivo.y>0.){ vec2 q=transformed.yz-uCerniera.yz; transformed.yz=uCerniera.yz+mat2(cA,sA,-sA,cA)*q; }
      if(vivo.x>0.){ float l=vivo.x*vivo.x; transformed+=uMoto*l; float f=uTempo.x*(17.+position.x*40.)+position.y*60.; transformed+=vec3(sin(f),.35*sin(f*1.7+2.),cos(f*.83+1.))*uTempo.y*l*.016; }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vMetri; varying vec3 vPz; varying float vTipo,vCuc; uniform float uPieno,uNeve,uBrina; uniform sampler2D uStampa; ${TESSUTO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float tp=floor(vTipo+.5); if(tp==8.){ vec2 q=vec2(vMetri.x+vMetri.y,vMetri.x-vMetri.y)/.0125; vec2 g=abs(fract(q)-.5); float spessore=.075+.055*smoothstep(.04,.40,max(fwidth(q.x),fwidth(q.y))); if(max(g.x,g.y)<.5-spessore) discard; }
      vec2 tr=trama(vMetri,tp,vCuc,vPz,1.-uPieno); if(tp==9.){ vec4 t=texture2D(uStampa,vMetri); if(t.a<.4) discard; diffuseColor.rgb=t.rgb; }
      diffuseColor.rgb*=tr.y*(.93+.14*nz(vPz*31.)); if(tp==7.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.3);
      float nv_=0.; if(uNeve>.004){ float q=.38*nz(vPz*24.)+.30*nz(vPz*71.)+.20*nz(vPz*190.)+.12*nz(vPz*430.); nv_=smoothstep(-.05,.13,q-(.86-.42*uNeve))*smoothstep(0.,.08,uNeve); }`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=tp==2.?.42:tp==3.?.5:tp==5.?.46:tp==6.?.28:tp==7.?.35:tp==9.?.6:.86; roughnessFactor*=.9+.2*nz(vPz*160.); roughnessFactor=mix(roughnessFactor,.95,nv_);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=tp==6.?.95:0.;')
      .replace('#include <normal_fragment_maps>', `{ float cielo=dot(normal,vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z)); nv_=clamp(nv_+uNeve*.6*smoothstep(.45,.85,cielo)*smoothstep(.25,.55,nz(vPz*45.)+uNeve*.3),0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.91,.97),nv_*.95);
        if(uBrina>.003){ float larga=.6*nz(vPz*5.)+.4*nz(vPz*14.), fine=.5*nz(vPz*170.)+.5*nz(vPz*430.), velo=clamp(uBrina*(.05+.55*smoothstep(.40,.72,larga+.22*(fine-.5)))*(.72+.56*fine),0.,.62); if(tp==6.) velo*=.6; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.78,.86)*(.92+.16*fine),velo*(1.-nv_)); roughnessFactor=mix(roughnessFactor,.9,velo); } // la brina di chi è uscito dall'acqua: la stessa della giacca (atleta.js)
        float alta=tr.x*(1.-.8*nv_)+nv_*.0022*nz(vPz*90.); vec3 pX=dFdx(-vViewPosition),pY=dFdy(-vViewPosition),r1=cross(pY,normal),r2=cross(normal,pX); float D=dot(pX,r1)*faceDirection; normal=normalize(abs(D)*normal-sign(D)*(dFdx(alta)*r1+dFdy(alta)*r2)); }`)
      .replace('#include <opaque_fragment>', `float su_=dot(normal,vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z)); outgoingLight*=.84+.30*smoothstep(-.55,.75,su_); vec3 presa_=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.012)); float lume_=clamp(dot(presa_,vec3(.2126,.7152,.0722))/.22,0.,1.); /* quanta luce arriva: di giorno 1, al buio 0 */ outgoingLight+=lume_*diffuseColor.rgb*(.10+.16*max(0.,dot(normal,normalize(vViewPosition))))*(tp==6.?0.:1.); if(tp==7.) outgoingLight+=lume_*vec3(.5)*pow(max(0.,dot(normal,normalize(vViewPosition))),6.);
      #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 'zaino-lume' + seMosso(m); return m
}
const stampe = new Map()
function stampa(nome, C) { const k = nome + C.scritta; if (!stampe.has(k)) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = C.scritta ?? '#f4f6f8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 800 84px "Barlow Condensed", sans-serif'; x.fillText(nome, 256, 66, 480); x.fillStyle = '#e9ecef'; x.fillRect(4, 132, 152, 118); x.fillStyle = '#15181c'; x.beginPath(); x.moveTo(16, 218); x.lineTo(58, 150); x.lineTo(80, 184); x.lineTo(98, 160); x.lineTo(144, 218); x.fill(); x.font = '800 24px "Barlow Condensed", sans-serif'; x.fillText('VAL RIDANNA', 80, 235, 140); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; stampe.set(k, t) } return stampe.get(k) }

// Sui personaggi in pista lo stesso taglio torna in combinazioni di
// colore diverse. Riusa la superficie ed entrambi gli stati di carico.
// La chiave debole lascia liberi anche gli stampi se cambia la giacca.
const giacche = new WeakMap()
function ricolora(stampo, C) {
  const g = new THREE.BufferGeometry(), vecchia = stampo.g
  for (const [nome, attr] of Object.entries(vecchia.attributes)) g.setAttribute(nome, attr)
  g.setIndex(vecchia.index)
  const rgb = vecchia.attributes.color.clone(), colori = tavolozza(C)
  for (let i = 0; i < stampo.tinte.length; i++) {
    const t = stampo.tinte[i]
    if (!t) continue
    const id = Math.floor(t * .5), k = t - 2 * id, c = colori[id - 1]
    rgb.setXYZ(i, c[0] * k, c[1] * k, c[2] * k)
  }
  g.setAttribute('color', rgb)
  return g
}
function pronto(g, corpo, punti, vuoti, G) {
  const solo = new THREE.BufferGeometry()
  for (const n in g.attributes) if (!n.startsWith('skin')) solo.setAttribute(n, g.attributes[n])
  solo.setIndex(g.index); solo.setDrawRange(0, corpo)
  return { g, solo, punti, vuoti, G }
}
export { geometria as geometriaZaino }
function geometria(tuta, tipo, C, lod, rapporto = 1) {
  let G = giacche.get(tuta)
  if (!G) {
    G = new Giacca(tuta, rapporto)
    G.stampi = new Map()
    giacche.set(tuta, G)
  }
  const modello = tipo + lod, k = [C.base, C.secondo, C.nastri, C.vivo].join('|')
  const stampo = G.stampi.get(modello)
  if (stampo) {
    let r = stampo.pronte.get(k)
    if (!r) {
      r = pronto(ricolora(stampo, C), stampo.corpo, stampo.punti, stampo.vuoti, G)
      stampo.pronte.set(k, r)
    }
    return r
  }
  const Z = ZAINI[tipo], a = cuci(G, Z, C, 1, lod), b = cuci(G, Z, C, 0, lod), g = new THREE.BufferGeometry(), f = (n, x, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(x, k))
  const K = (l) => (G.k === 1 ? l : l.map((x) => x * G.k)); f('position', K(a.P), 3); f('normal', a.N, 3); f('metri', a.U, 2); f('color', a.C, 3); f('tipo', a.S, 1); f('cucito', a.E, 1); f('vivo', a.L, 2); f('vuotoP', K(a.P.map((x, i) => b.P[i] - x)), 3); f('vuotoN', a.N.map((x, i) => b.N[i] - x), 3); f('skinWeight', a.W, 4); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(a.J, 4)); g.setIndex(a.I)
  const r = pronto(g, a.corpo, a.punti, b.punti, G)
  G.stampi.set(modello, { ...r, corpo: a.corpo, tinte: new Float32Array(a.tinte), pronte: new Map([[k, r]]) })
  return r
}

export const COLORI_ZAINI = {
  tu: { base: '#243444', secondo: '#e8791a', nastri: '#14181d', vivo: '#ffb02e', scritta: '#f4f6f8' }, maestro: { base: '#8f0f16', secondo: '#2a2e35', nastri: '#121417', vivo: '#f4f6f8', scritta: '#f4f6f8' },
  bosco: { base: '#2f4a38', secondo: '#c9a24a', nastri: '#17211b', vivo: '#ff7a1a', scritta: '#f2ead2' }, ghiaccio: { base: '#1f7fae', secondo: '#dfe8ee', nastri: '#15222c', vivo: '#ffd23a', scritta: '#123040' }, notte: { base: '#1b1e26', secondo: '#5a2ea6', nastri: '#0d0f13', vivo: '#3fe0c8', scritta: '#e9e4ff' }, sole: { base: '#d9a21c', secondo: '#20242b', nastri: '#14171b', vivo: '#d8431c', scritta: '#ffd76a' },
}
/** Chi porta che cosa. */
export const ZAINI_DI = { tu: ['cresta', COLORI_ZAINI.tu], maestro: ['scuola', COLORI_ZAINI.maestro] }

/** Lo zaino da solo, per la folla o posato a terra: { geometria, materiale, punti }. giacca: una geometria con position, normal, skinIndex e skinWeight, su cui si cuce. */
const fermi = new Map()
export function zainoFermo(giacca, tipo = 'cresta', colori = COLORI_ZAINI.tu, lod = 1, pieno = .85) {
  const T = geometria(giacca, tipo, colori, lod), Z = ZAINI[tipo], k = `${tipo}|${colori.base}|${colori.scritta}|${pieno}`; let materiale = fermi.get(k)
  if (!materiale) fermi.set(k, (materiale = stoffa({ uPieno: { value: pieno }, uApre: { value: 0 }, uMoto: { value: V() }, uTempo: { value: new THREE.Vector2() }, uNeve: { value: 0 }, uCerniera: { value: V(0, Z.y[1] - 0.045, T.G.dorso(Z.y[1] - 0.05).z - 0.02) }, uStampa: { value: stampa(Z.nome, colori) } })))
  return { geometria: T.g, materiale, punti: T.punti, corpo: T.solo.drawRange.count, giacca: T.G, stampo: tipo + lod }
}
/** Lo zaino addosso a un Atleta (src/atleta.js) o a un altro corpo con lo scheletro: allora `atleta` = { gruppo, B: { Spine2: osso del petto }, scala: 1,
 *  pelle: SkinnedMesh della giacca (a riposo in piedi, metri, y in su, davanti = +z), rapporto: altezza delle spalle / 1.43 }.
 *  Le ossa sono le sue: non c'è niente da spostare a mano. Per chi è lontano: dettaglio(2), o la sagoma di src/folla.js. */
export class Zaino {
  constructor(atleta, tipo = 'cresta', colori = COLORI_ZAINI.tu) {
    let pelle = atleta.pelle ?? null; const k = this.rapporto = atleta.rapporto ?? 1; if (!pelle) atleta.gruppo.traverse((o) => { if (o.isSkinnedMesh && o.userData.tuta) pelle = o }); this.pelle = pelle; this.tipo = tipo; this.colori = colori; this.atleta = atleta; const T = geometria(pelle.geometry, tipo, colori, 0, k)
    this.u = { uPieno: { value: 1 }, uApre: { value: 0 }, uMoto: { value: V() }, uTempo: { value: new THREE.Vector2() }, uNeve: { value: 0 }, uBrina: { value: 0 }, uCosce: atleta.cosce ?? { value: [V(), V(), V(), V()] }, uFletti: (atleta.cosce && atleta.fletti) || { value: new THREE.Vector2() }, uCerniera: { value: V(0, ZAINI[tipo].y[1] - 0.045, T.G.dorso(ZAINI[tipo].y[1] - 0.05).z - 0.02).multiplyScalar(k) }, uStampa: { value: stampa(ZAINI[tipo].nome, colori) } }
    const m = this.maglia = new THREE.SkinnedMesh(T.g, stoffa(this.u)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.finito = m.userData.zaino = true; m.bind(pelle.skeleton, pelle.bindMatrix); pelle.parent.add(m)
    // i punti si attaccano all'osso della schiena: seguono il busto
    const osso = this.osso = atleta.B.Spine2, i = pelle.skeleton.bones.indexOf(osso), inv = pelle.skeleton.boneInverses[i].clone().multiply(pelle.bindMatrix), punto = (p) => { const o = new THREE.Object3D(); inv.decompose(o.position, o.quaternion, o.scale); o.position.copy(p).multiplyScalar(k).applyMatrix4(inv); osso.add(o); return o }
    /** Dove va la mano per frugare, dove sta il termos (asse y = in piedi), dove si legano gli sci. */
    this.mano = punto(T.punti.mano); this.termos = punto(T.punti.termos); this.legati = punto(T.punti.porta); this.pieno = 1; this.va = { pieno: 1, apre: 0 }; this.v = V(); this.vecchio = null; this.q = new THREE.Quaternion(); this.a = V(); this.b = V(); this.fine = 0
  }
  /** Quanto è pieno (0 floscio, 1 gonfio): ci arriva piano. subito: senza aspettare. */
  riempi(k, subito = false) { this.va.pieno = lim(k, 0, 1); if (subito) { this.pieno = this.va.pieno; this.u.uPieno.value = this.pieno } }
  apri() { this.va.apre = 1 }
  chiudi() { this.va.apre = 0 }
  get visible() { return this.maglia.visible }
  set visible(v) { this.maglia.visible = v; this.legati.visible = v }
  get aperto() { return this.u.uApre.value > 0.5 }
  /** Lega un oggetto (gli sci, la tavola) in diagonale sul dorso; null lo toglie. L'oggetto è lungo y, sottile in z. */
  porta(o) { if (this.carico) this.legati.remove(this.carico); this.carico = o; if (o) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0.42); this.legati.add(o) } }
  dettaglio(n) { if (n === this.fine) return; this.fine = n; const T = geometria(this.pelle.geometry, this.tipo, this.colori, n); this.maglia.geometry = T.g; if (this.grembo) this.grembo.geometry = T.solo }
  /** Sulla seggiola: via dalle spalle, disteso sulle cosce. gambe: [{ anca, ginocchio }] nello spazio del gruppo. */
  sulleGinocchia(si, gruppo, gambe) {
    if (!si) { if (this.grembo?.visible) { this.grembo.visible = false; this.maglia.visible = this.vede } return }
    if (!this.grembo) { this.grembo = new THREE.Mesh(geometria(this.pelle.geometry, this.tipo, this.colori, this.fine).solo, this.maglia.material); this.grembo.castShadow = this.grembo.receiveShadow = true; this.grembo.userData.finito = true; this.grembo.visible = false }
    const o = this.grembo; if (o.parent !== gruppo) gruppo.add(o); if (!o.visible) { this.vede = this.maglia.visible; this.maglia.visible = false; o.visible = this.vede }
    const p = this.a.set(0, 0, 0), g = this.b.set(0, 0, 0); for (const q of gambe) { p.addScaledVector(q.anca, 0.5); g.addScaledVector(q.ginocchio, 0.5) } g.sub(p); // dalle anche alle ginocchia
    const Z = ZAINI[this.tipo], k = this.atleta.scala ?? 1, kk = this.rapporto, alza = 1.45, c = Math.cos(alza), s = Math.sin(alza), l = Math.hypot(g.x, g.z) || 1, fx = g.x / l, fz = g.z / l // in piedi sulle cosce, fra la pancia e la barra, la tasca in avanti
    const y = V(-fx * c, s, -fz * c), z = V(-fx * s, -c, -fz * s), x = V().crossVectors(y, z); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); o.scale.setScalar(k)
    o.position.copy(p).addScaledVector(g, 0.41).y += 0.08 + ((Z.y[1] - Z.y[0]) / 2 * s + Z.d / 2 * c) * k * kk; o.position.sub(g.set(0, (Z.y[0] + Z.y[1]) / 2, -0.17).multiplyScalar(k * kk).applyQuaternion(o.quaternion))
  }
  /** Ogni fotogramma: le cinghie restano indietro quando acceleri, giri e salti, e sbattono nel vento. velocita in m/s, neve 0–1. */
  passo(dt, velocita = 0, neve = 0, brina = 0) {
    const u = this.u, k = 1 - Math.exp(-dt * 3); this.pieno += (this.va.pieno - this.pieno) * k; u.uPieno.value = this.pieno; u.uApre.value += (this.va.apre - u.uApre.value) * (1 - Math.exp(-dt * 7)); u.uNeve.value = neve; u.uBrina.value = brina; u.uTempo.value.set(u.uTempo.value.x + dt, lim((velocita - 3) / 20, 0, 1))
    if (dt <= 0) return; const p = this.osso.getWorldPosition(this.a); if (!this.vecchio) { this.vecchio = p.clone(); this.w = V(); return } // molla smorzata, nel verso del corpo
    const b = this.b.copy(p).sub(this.vecchio).divideScalar(dt); this.vecchio.copy(p); if (b.lengthSq() > 3600) { this.w.set(0, 0, 0); this.v.set(0, 0, 0); return } const ax = b.x - this.w.x, ay = b.y - this.w.y, az = b.z - this.w.z; this.w.copy(b)
    const s = Math.min(1, dt * 30), M = u.uMoto.value; this.maglia.getWorldQuaternion(this.q).invert(); this.a.set(-ax, -ay, -az).multiplyScalar(Math.min(1, dt * 60) * 0.010).applyQuaternion(this.q); this.v.addScaledVector(this.a, 1).addScaledVector(M, -s * 4.2 * dt * 30).multiplyScalar(Math.exp(-dt * 5)); M.addScaledVector(this.v, dt * 6); const l = M.length(); if (l > 0.055) M.multiplyScalar(0.055 / l)
  }
  libera() { this.maglia.removeFromParent(); this.grembo?.removeFromParent(); this.maglia.material.dispose(); for (const o of [this.mano, this.termos, this.legati]) o.removeFromParent() }
}
