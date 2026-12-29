import { radiciFini, sfila, pesoBarba, dietroOrecchio, liberaOrecchio, piegaFascio, cadutaLunga } from './filamenti.js'
import { posaSuTesta, guida, ricampiona, vesti as vestiTesta, vestiViso, FOLTO, pienezza } from './chiome.js'
import { attornoOrecchio, VESTE_ORECCHIO } from './orecchio.js'
import { teloSciolto, teloRaccolto, teloCorto, massa } from './telo-capelli.js'
import { CORTI, regolaCorta } from './tagli-corti.js'
import { basette, contorno, legame, pettinaBarba, capelliSciolti } from './pettine.js'
// Capelli, barbe e sopracciglia a ciocche: nastri sottili piantati sulla pelle e pettinati lungo la testa. Nessun modello scaricato: nascono dal codice, una volta per taglio.
// Escono nello stesso formato dei pezzi di persone-corpo.js, quindi entrano nella maglia di ciascuno: stesso materiale, nessuna chiamata in più.
// Per aggiungere un taglio: una voce in TAGLI. Per usarne uno: capi.push({ n: 'lunghi', posto: POSTO.capelli, disegno: DISEGNO.ciocche, testa: 'tu' | 'maestro', seme }).
const PI = Math.PI, lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 269.5 + 311.7) * 43758.5453; return v - Math.floor(v) }
const onda = (x, y, z) => Math.sin(x * 61 + z * 23) * .5 + Math.sin(y * 47 + x * 31 + 1.7) * .3 + Math.sin(z * 53 - y * 29 + 4.1) * .4   // la stessa per ciocche vicine: le tiene insieme
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const SCALA = 2.2 / 32767, PASSO = 22, TESTA = 13, COLLO = 12, SCHIENA = 11, MANDIBOLA = 52

// ───────── Il cranio: una forma liscia, la stessa a cui persone-corpo.js arrotonda le teste
export const CRANI = { tu: { x: .0885, y: .1035, dietro: .1095, davanti: .1115 }, maestro: { x: .0845, y: .1025, dietro: .0975, davanti: .1125 } }
const CX = 0, CY = 1.703, CZ = .012, E = 2.3
/** Quanto dista dal centro la superficie del cranio nella direzione u (unitaria). */
export function raggio(u, c) { const y = u[1] > 0 ? c.y : c.y * 1.12; return Math.pow(Math.pow(Math.abs(u[0]) / c.x, E) + Math.pow(Math.abs(u[1]) / y, E) + Math.pow(Math.abs(u[2]) / (u[2] < 0 ? c.dietro : c.davanti), E), -1 / E) }
export function sulCranio(p, c) { const u = uni([p[0] - CX, p[1] - CY, p[2] - CZ]), r = raggio(u, c); return [CX + u[0] * r, CY + u[1] * r, CZ + u[2] * r] }
export function normaleCranio(p, c) { const x = p[0] - CX, y = p[1] - CY, z = p[2] - CZ, f = (v, r) => Math.sign(v) * Math.pow(Math.abs(v) / r, E - 1) / r; return uni([f(x, c.x), f(y, y > 0 ? c.y : c.y * 1.12), f(z, z < 0 ? c.dietro : c.davanti)]) }
/** L'attaccatura dei capelli: altezza sotto cui, a quell'angolo (gradi dal naso), la pelle è nuda. La rasatura dipinta la legge da qui, punto per punto (persone-corpo.js, quarto numero della normale). */
export function attaccatura(an, stempio = 0) {
  // più bassa di prima e mai diritta: rientra e sporge di uno o due millimetri
  if (an < 50) return 1.7462 + .003 * Math.cos(an * .1) + .0013 * Math.sin(an * .37 + 1) + .0008 * Math.sin(an * .93) + stempio * .030 * S(10, 34, an) - .024 * S(32, 50, an) * (1 - stempio * .5)
  if (an < 65) return mis(1.7245 + stempio * .042, 1.664, S(50, 65, an)); if (an < 98) return mis(1.664, 1.7005, S(73, 83, an))
  return mis(1.7005, 1.588, S(96, 122, an))
}
const angolo = (p) => Math.abs(Math.atan2(p[0], p[2] - .008)) * 180 / PI

// ───────── I nastri
export class Nastri {
  constructor() { this.P = []; this.N = []; this.T = []; this.U = []; this.O = []; this.W = []; this.I = []; this.rado = 1; this.conta = 0 /* rado: quota di fili tenuta sul telefono */ }
  get triangoli() { return this.I.length / 3 }
  /** Una ciocca: pt i punti dalla radice alla punta, no la direzione «fuori» a ogni punto, w(t) la mezza larghezza. tinta 0..4 dentro il posto dei capelli; seme 0..31; molle 0..15: quanto la muove il vento. */
  ciocca(pt, no, w, { tinta = 0, seme = 0, molle = 0, storta = 0, ossa = null, tonda = .30, da = 0, fino = 1 /* 1 = la punta si sfila; meno = resta piena, legata nel nastro */ } = {}) {
    if (this.rado < 1) { if (caso(this.conta++, 78) > this.rado) return; const w0 = w, p = Math.pow(this.rado, -.6); w = (t) => w0(t) * p }
    const n = pt.length, v0 = this.P.length / 3, largo = 2 * Math.max(w(.12), w(.35), w(.6))
    seme = (largo < .0012 ? 0 : largo < .0036 ? 8 : largo < .0100 ? 16 : 24) + Math.floor(seme) % 8 // quanti capelli ci stanno: 5, 12, 34, 64 (persone-corpo.js li disegna così)
    const fine = this.fine && tinta !== 1 && n > 2 && n <= 30
    let lato = null
    for (let i = 0; i < n; i++) {
      const a = pt[Math.max(0, i - 1)], b = pt[Math.min(n - 1, i + 1)], t = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let s = uni(cro(t, no[i]));
      const k = i / (n - 1), giro = storta + (fine ? .21*k*Math.sin(k*5.2+seme) : 0)
      if (giro) { const c = Math.cos(giro), q = Math.sin(giro), f = cro(s, t); s = uni([s[0] * c + f[0] * q, s[1] * c + f[1] * q, s[2] * c + f[2] * q]) }
      // Se la curva sfiora la normale, evita di scambiare i due lembi.
      if (fine && lato && pun(s,lato)<0) s=[-s[0],-s[1],-s[2]]
      lato=s
      const rastrema = !fine ? 1 : this.fine.folta ? .94-.73*S(.36,1,k) : this.fine.barba ? .85-.40*S(.49,1,k) : (.70+.30*S(0,.23,k))*(1-.79*S(.57,1,k))
      const g0 = cro(s, t), dr = pun(no[i], t), fu = uni([no[i][0] - t[0] * dr, no[i][1] - t[1] * dr, no[i][2] - t[2] * dr]), sg = pun(g0, fu) < 0 ? -.3 : .3, f = uni([fu[0] + g0[0] * sg, fu[1] + g0[1] * sg, fu[2] + g0[2] * sg]) /* la luce segue la testa, non la torsione di ogni nastro */, m = w(k)*rastrema, v = da + (fino - da) * k, os = ossa ? ossa(pt[i], k) : null
      for (const l of [-1, 1]) { this.P.push(pt[i][0] + s[0] * m * l, pt[i][1] + s[1] * m * l, pt[i][2] + s[2] * m * l); const q = uni([f[0] + s[0] * tonda * l, f[1] + s[1] * tonda * l, f[2] + s[2] * tonda * l]); this.N.push(q[0], q[1], q[2]); this.T.push(tinta); this.U.push((seme + .02 + .96 * (l > 0 ? 1 : 0)) / 32, (molle + .01 + .98 * v) / 16); this.O.push(...(os ? os[0] : [TESTA, 0, 0, 0])); this.W.push(...(os ? os[1] : [255, 0, 0, 0])) }
      if (i) { const q = v0 + i * 2; this.I.push(q - 2, q - 1, q + 1, q - 2, q + 1, q) }
    }
    if(fine) sfila(this,pt,no,seme,molle,ossa,da,v0)
  }
  /** Nel formato di persone.bin. */
  pezzo(strato = 7) {
    const n = this.P.length / 3, b = new ArrayBuffer(n * PASSO), i16 = new Int16Array(b), u16 = new Uint16Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b), q = 1 / SCALA
    for (let i = 0; i < n; i++) { const o = i * PASSO, h = o >> 1; for (let a = 0; a < 3; a++) { i16[h + a] = Math.round(this.P[i * 3 + a] * q); i8[o + 6 + a] = Math.round(this.N[i * 3 + a] * 127) } u8[o + 9] = this.T[i]; u16[h + 5] = this.U[i * 2] * 65535; u16[h + 6] = this.U[i * 2 + 1] * 65535; for (let a = 0; a < 4; a++) { u8[o + 14 + a] = this.O[i * 4 + a]; u8[o + 18 + a] = this.W[i * 4 + a] } }
    return { i16, i8, u8, i: n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), v0: 0, n, i0: 0, m: this.I.length, strato }
  }
}

// ───────── Il pettine: da una radice sulla pelle, la ciocca segue la testa e poi cade
/** Quanto spazio serve attorno all'asse del collo perché i capelli stiano fuori da collo, bavero e spalle. */
const attorno = (y, dietro) => y > 1.60 ? 0 : mis(mis(.074, .098, S(1.60, 1.53, y)), dietro ? .150 : .158, S(1.53, 1.42, y))
function pettina(da, lungo, passi, corrente, alza, c, fine = 0, viso = false) {
  const pt = [da], no = [normaleCranio(da, c)]; let p = da, h = 0; const ds = lungo / (passi - 1)
  if (fine === 2) { const n0 = no[0]; for (let i = 1; i < passi; i++) { const t = i / (passi - 1); let d = corrente(p, t, n0); const k = pun(d, n0); d = uni([d[0] - k * n0[0], d[1] - k * n0[1], d[2] - k * n0[2]]); p = [p[0] + d[0] * ds, p[1] + d[1] * ds, p[2] + d[2] * ds]; h = alza(t); const n = p[1] > 1.69 ? normaleCranio(p, c) : n0, b = p[1] > 1.69 ? sulCranio(p, c) : p; pt.push([b[0] + n[0] * h, b[1] + n[1] * h, b[2] + n[2] * h]); no.push(n) } return [pt, no] } // i corti stanno sulla pelle: niente bavero da scavalcare
  for (let i = 1; i < passi; i++) {
    const t = i / (passi - 1), n = no[i - 1], ds = lungo / (passi - 1) * mis(.30, 1.70, (i - 1) / Math.max(1, passi - 2)); let d = corrente(p, t, n); const k = pun(d, n); if (k < 0) d = [d[0] - k * n[0], d[1] - k * n[1], d[2] - k * n[2]]; d = uni(d); p = [p[0] + d[0] * ds, p[1] + d[1] * ds, p[2] + d[2] * ds]
    h = alza(t); const sotto = p[1] < 1.655 && (p[2] < .03 || Math.abs(p[0]) > .05), u = uni([p[0] - CX, p[1] - CY, p[2] - CZ]), r = raggio(u, c) + h, q = Math.hypot(p[0] - CX, p[1] - CY, p[2] - CZ); let nn = normaleCranio(p, c)
    if (!sotto) { if (q < r || t < .9 && fine === 0) { p = [CX + u[0] * r, CY + u[1] * r, CZ + u[2] * r] } } else { const zc = -.012, dx = p[0], dz = p[2] - zc, l = Math.hypot(dx, dz) || 1e-3, m = Math.max(l, attorno(p[1], dz < 0) * (Math.abs(dx) / l * .72 + .28 * 1 + Math.abs(dz) / l * .06) + h * .6); p = [dx / l * m, p[1], zc + dz / l * m]; nn = uni([dx, .15 * l, dz]) }
    if (viso && p[2] > .02 && p[1] < 1.735) { const lx = mis(.0, .088 + h, S(1.745, 1.655, p[1])), s = Math.sign(p[0]) || 1; if (Math.abs(p[0]) < lx) p = [s * lx, p[1], p[2]]; const zz = mis(.085, .052, S(1.735, 1.66, p[1])); if (p[2] > zz) p = [p[0], p[1], zz]; nn = uni([s, .1, .45]) } // incornicia il viso, non lo copre
    pt.push(p); no.push(nn)
  }
  return [pt, no]
}
/** Punti sparsi in modo uniforme su mezza testa. */
function radici(n, c, tiene) { const o = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.62, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996323 + .3 * (caso(i, 9) - .5), p = sulCranio([CX + Math.sin(a) * r, CY + y, CZ + Math.cos(a) * r], c); if (tiene(p)) o.push([p, i]) } return o }
const sopraLinea = (stempio, margine = 0) => (p) => p[1] > attaccatura(angolo(p), stempio) + margine
const COLLOTESTA = (p) => { const k = S(1.57, 1.44, p[1]); return k < .01 ? [[TESTA, 0, 0, 0], [255, 0, 0, 0]] : [[TESTA, COLLO, SCHIENA, 0], [Math.round(255 * (1 - .75 * k)), Math.round(255 * .35 * k), 255 - Math.round(255 * (1 - .75 * k)) - Math.round(255 * .35 * k), 0]] }

/** La pelle vera delle teste: ce la mette persone-corpo.js quando carica. Serve dove il cranio liscio non basta: nuca, mascella, labbro, sopracciglia. */
export const MAGLIE = {}
/** Punti sulla pelle vera, sparsi in modo uniforme (area per area), solo dove tiene(p, n) > 0 (è anche una probabilità). Ognuno: { p, n, ossa: [indici, pesi], i }. */
export function* sullaPelle(testa, quanti, tiene, seme = 0) {
  const M = MAGLIE[testa]; if (!M) return []; const o = [], buoni = []; let area = 0
  for (let k = 0; k < M.T.length; k += 3) { const [a, b, c] = [M.V[M.T[k]], M.V[M.T[k + 1]], M.V[M.T[k + 2]]]; if (a.fermo || b.fermo || c.fermo) continue; if (tiene(a.p,a.n) <= 0 && tiene(b.p,b.n) <= 0 && tiene(c.p,c.n) <= 0 && tiene([0, 1, 2].map((j) => (a.p[j] + b.p[j] + c.p[j]) / 3), a.n) <= 0) continue; const e = cro([0, 1, 2].map((j) => b.p[j] - a.p[j]), [0, 1, 2].map((j) => c.p[j] - a.p[j])); area += Math.hypot(...e) / 2; buoni.push([a, b, c, area]) }
  let q = 0; const passo = area / quanti; for (let i = 0; i < quanti; i++) { if (i % 400 === 399) yield; const x = (i + caso(i, 21 + seme)) * passo; while (q < buoni.length - 1 && buoni[q][3] < x) q++; const [a, b, c] = buoni[q] ?? []; if (!a) break; let u = caso(i, 22 + seme), v = caso(i, 23 + seme); if (u + v > 1) { u = 1 - u; v = 1 - v } const w = 1 - u - v, p = [0, 1, 2].map((j) => a.p[j] * w + b.p[j] * u + c.p[j] * v), n = uni([0, 1, 2].map((j) => a.n[j] * w + b.n[j] * u + c.n[j] * v)); if (tiene(p, n) <= caso(i, 24 + seme)) continue; o.push({ p, n, ossa: legame(a,b,c,u,v), i }) }
  return o
}
/** Peluria corta che segue la pelle vera: verso(p, n, i) la direzione, alza quanto si stacca in punta. */
export function* peli(N, punti, { lungo, largo, verso, alza = .003, passi = 4, tinta = null, molle = 0, storta = .5, curva = 0, base = 0, punta = .75, attacco = false, barba = false, baffi = false }) {
  let fatti = 0; for (const { p, n, ossa, i } of punti) { if (++fatti % 90 === 0) yield; let d = uni(verso(p, n, i)), q = [...p]; const L = (typeof lungo === 'function' ? lungo(p, i) : lungo) * (.7 + .6 * caso(i, 31)), al = typeof alza === 'function' ? alza(p, i) : alza, pt = [], no = []
    // Sulle guance i peli corti bastano a descrivere la curva con meno
    // segmenti. Usiamo i triangoli risparmiati per distribuire più radici.
    const folta = barba && N.fine?.folta
    let campioni = passi
    if (folta && !baffi) {
      if (passi === 7) campioni = L < .022 ? 4 : L < .049 ? 5 : 7
      if (passi === 4 && L < .0195) campioni = 3
    }
    const sporgenza = folta && !baffi ? Math.min(al, .405*L) : al
    for (let k = 0; k < campioni; k++) {
      const t = k / (campioni - 1), dn = pun(d, n)
      const e = uni([d[0] - dn * n[0], d[1] - dn * n[1] - curva * t, d[2] - dn * n[2]])
      if (k) q = [0, 1, 2].map(j => q[j] + e[j] * L / (campioni - 1))
      const h = base + sporgenza * Math.pow(t, .8) * (.6 + .8 * caso(i, 32))
      pt.push([0, 1, 2].map(j => q[j] + n[j] * h))
      no.push(n)
    }
    if (barba) pettinaBarba(pt, p, i, baffi, L)
    if (barba && N.fine) pesoBarba(pt,p,i,baffi,L,folta)
    const w = largo * (.7 + .6 * caso(i, 33)), morbida = barba && passi > 2
    const profilo = t => {
      if (folta && baffi) return w * (.065+.78*S(.018,.335,t)) * (1-.95*t*t)
      if (folta) return w * (.10+.94*S(.045,.39,t)) * (1-.93*t*t*t)
      if (morbida) return w * (.12+.98*S(0,.38,t)) * (1-.93*t*t*t)
      return w * (1-punta*t*t) * (attacco ? .12+.88*S(0,.42,t) : 1)
    }
    const vento = barba ? (molle ? Math.min(11, Math.max(1, Math.round(L * (baffi ? 60 : 115)))) : 0) : molle
    N.ciocca(pt, no, profilo, { tinta: tinta ?? (caso(i, 34) < .2 ? 3 : caso(i, 35) < .3 ? 2 : 0), seme: Math.floor(caso(i, 36) * 31.9), molle: vento, storta: (caso(i, 37) - .5) * storta, ossa: () => ossa }) }
}
/** La nuca: lì la testa diventa collo e il cranio liscio non arriva. su = tirati verso l'alto (coda, chignon, trecce). */
function* nuca(N, liv, testa, su, seme, T = null) { if (liv > 1) return; yield* peli(N, yield* sullaPelle(testa, liv ? 26 : 900, (p, n) => p[2] < .02 && p[1] < 1.700 && p[1] > 1.575 && p[1] > attaccatura(angolo(p), .1) - .002 && angolo(p) > 99 ? 1 : 0, seme), { lungo: (p) => su ? .030 : mis(.013, .024, S(1.59, 1.68, p[1])), largo: liv ? .012 : .0012, passi: liv ? 3 : 4, alza: su ? .004 : .0038, base: -.00035, punta: .95, attacco: true, verso: (p, n, i) => su ? [T[0] - p[0] + .02 * (caso(i, 3) - .5), T[1] - p[1] + .01, T[2] - p[2]] : [-p[0] * 2 + .5 * (caso(i, 3) - .5), -1, 0], molle: 0 }) }

/** Quante ciocche e quanti passi, per livello di dettaglio: [quante, passi corti, passi lunghi, larghezza]. */
const FITTO = [[1050, 5, 10, 1], [150, 3, 5, 2.5], [28, 3, 3, 5], [10, 2, 3, 8.4]]
/** Semina n ciocche con le regole di un taglio: r(p, i) → { lungo, corrente, alza, largo, molle, tinta }. */
function* semina(N, liv, c, tiene, regola, seme, lunghi = false, quante = 1) {
  const [n, pc, pl, lar] = FITTO[liv], tot = Math.round(n * quante)
  yield; let fatti = 0; for (const [p, i] of radici(tot, c, tiene)) { if (++fatti % 60 === 0) yield; const g = regola(p, i, caso(i + seme * 31, 1), caso(i, 2)); if (!g) continue; const passi = g.passi ?? (lunghi ? pl : pc), [pt, no] = pettina(p, g.lungo, passi, g.corrente, g.alza, c, g.libera ?? 0, g.viso), w0 = g.largo * lar * (.75 + .5 * caso(i, 3))
    if (lunghi && g.viso && liv < 2) capelliSciolti(pt, i, seme)
    if (!liv && (N.fine?.corto || lunghi && g.viso)) piegaFascio(pt,i,seme,lunghi)
    if (N.fine?.lunghi) cadutaLunga(pt,no,c===CRANI.maestro,i,seme)
    const fascio = liv ? 1 : N.fine?.lunghi ? .70+.24*caso(i,52) : N.fine?.corto ? .63+.25*caso(i,52) : lunghi && g.viso ? .56+.26*caso(i,52) : 1
    N.ciocca(pt, no, (t) => w0 * fascio * (1 - (g.punta ?? .55) * t * t) * (g.radice ? mis(g.radice, 1, S(0, .16, t)) : 1), { tinta: g.tinta ?? (caso(i, 4) < .22 ? 3 : caso(i, 5) < .25 ? 2 : 0), seme: Math.floor(caso(i, 6) * 31.9), molle: g.molle ?? 1, storta: liv < 2 ? (caso(i, 7) - .5) * (g.storta ?? .7) : 0, ossa: lunghi ? COLLOTESTA : null }) }
}
/** Le ciocche corte e sottili lungo l'attaccatura: tolgono la riga netta fra pelle e capelli. */
function* orlo(N, liv, c, stempio, verso, lungo, seme, solo = () => true) { if (liv > 1) return; const n = liv ? 26 : 420; for (let i = 0; i < n; i++) { const an = (i + caso(i, 11)) / n * 360 - 180, a = an * PI / 180, y = attaccatura(Math.abs(an), stempio) - .001 + .007 * caso(i, 12); let r = .1, p = null; for (let k = 0; k < 4; k++) { p = sulCranio([Math.sin(a) * r, y, .008 + Math.cos(a) * r], c); r = Math.hypot(p[0], p[2] - .008); p[1] = y } if (Math.abs(an) > 82 && Math.abs(an) < 108 || !solo(p, an)) continue
    const [pt, no] = pettina(p, lungo * (.6 + .8 * caso(i, 13)), liv ? 3 : 4, (q, t, n) => verso(q, t, n, i), (t) => .0022 * t + .0008, c, 2), w = (liv ? .0075 : .00052) * (.7 + .6 * caso(i, 14)); N.ciocca(pt, no, (t) => w * (1 - .7 * t), { tinta: 2, seme: Math.floor(caso(i, 15) * 31.9), molle: 1 }) } }

const lato = (seme) => (seme % 2 ? 1 : -1)
export const TAGLI = {
  *sottoCasco(N, liv, c, seme, testa) {
    if(!liv) yield* radiciFini(N,'sottoCasco',testa,seme,MAGLIE[testa],sullaPelle,peli,attaccatura)
    // quelli veri non spariscono sotto il guscio: escono schiacciati sulla nuca e davanti alle orecchie, a ciuffi, uno diverso dall'altro
    if (!liv) yield* peli(N, yield* sullaPelle(testa, 1500, (p) => p[1] < 1.688 && p[1] > 1.60 && p[2] < -.026 && p[1] > attaccatura(angolo(p), .1) - .001 ? 1 : 0, seme + 41), { lungo: (p) => mis(.016, .034 - .003 * (seme % 3), S(1.61, 1.68, p[1])), largo: .00095, passi: 5, alza: (p, i) => .0052 + .004 * caso(i, 5), base: -.0004, attacco: true, punta: .93, storta: .8, molle: 3, verso: (p, n, i) => { const f = Math.sin(p[0] * 210 + seme * 2) ; return [f * .45 + .25 * (caso(i, 3) - .5), -1, -.10 + .12 * f] } })
  },
  *basette(N, liv, c, seme, testa) {
    yield* basette(N, liv, testa, seme, sullaPelle, peli)
    contorno(N, liv, c, seme, 'corti', curva, COLLOTESTA)
  },
  *cioccheLunghe(N, liv, c, seme) { contorno(N, liv, c, seme, 'lunghi', curva, COLLOTESTA) },
  *cioccheTrecce(N, liv, c, seme) { contorno(N, liv, c, seme, 'trecce', curva, COLLOTESTA) },
  /** Corto da uomo: pieno sopra, sfumato ai lati. */
  *cortiCoperti(N, liv, c, seme, testa) { yield* TAGLI.corti(N, liv, c, seme, testa, true) },
  *corti(N, liv, c, seme, testa, coperti = false) {
    if (!coperti) return yield* corto(N, liv, c, seme, testa, 'corti')
    const s = lato(seme), stile = seme % 3, stem = stempioDi('corti')
    // I corti si fermano entro 50 mm dalle radici. Con il copricapo
    // evitiamo di tessere la calotta nascosta, lasciando intatta la nuca.
    const nasce = sopraLinea(stem, .003)
    const visibile = p => nasce(p) && (!coperti || (p[1] < 1.77 && (p[1] > 1.70 || p[2] < .003)))
    const regola = (p, i, a, b) => { const su = S(1.728, 1.768, p[1]), av = S(.0, .085, p[2]), on = onda(p[0], p[1], p[2] + seme), f = mis(.023, stile === 2 ? .050 : .040, su) * (.75 + .5 * a), h = mis(.0026, .011 + .008 * av * (stile !== 1 ? 1 : .4), su) * (.55 + .8 * b)
      return { libera: 2, lungo: f, largo: mis(.0040, .0056, su), alza: (t) => h * Math.pow(t, .55) * (1 - .22 * t), corrente: (q) => { const g = S(1.735, 1.77, q[1]); return stile === 0 ? [s * (.75 + .35 * on) * g, -.35 - 1.1 * (1 - g), (.35 + .4 * av) * g - .25 * (1 - g) + .3 * on] : stile === 1 ? [q[0] * 4 + .3 * on, -1.2 + g, 1.1 * g - .2 + .25 * on] : [s * .35 * g + .45 * on * g, -.2 - 1.1 * (1 - g) + .7 * g * av, (-.95 * g) - .3 * (1 - g)] }, molle: su > .5 ? 2 : 0, storta: .9 } }
    if (!liv) yield* daVicino(N, c, seme, visibile, regola, { guide: 520, quante: 6000, passi: 4, largo: .00130, stretta: .62, alto: .0035, mosso: .0010, stempio: stem, molle: 1, libera: 2 })
    else yield* semina(N, liv, c, visibile, regola, seme, false, 1)
    yield* orlo(N, liv, c, stem, (q, t, n, i) => q[2] > .05 && q[1] > 1.735 ? [s * .8 * (stile === 1 ? .1 : 1), .55 * (stile !== 1 ? 1 : -.2), stile === 2 ? -.8 : .25] : [0, -1, -.45], .016, seme, (p,an) => !coperti || Math.abs(an)>98); yield* nuca(N, liv, testa, false, seme)
  },
  /** Ciuffo lungo pettinato all'indietro, lati rasati. */
  *ciuffo(N, liv, c, seme, testa) {
    const s = lato(seme), regola = (p, i, a, b) => { const su = S(1.748, 1.772, p[1]), av = S(-.03, .09, p[2]), on = onda(p[0], p[1], p[2] + seme); const h = mis(.0025, .010 + .020 * av, su) * (.6 + .6 * b); return { libera: 2, lungo: mis(.017, .055 + .030 * av, su) * (.8 + .4 * a), largo: mis(.0050, .0056, su), alza: (t) => h * Math.sin(Math.min(1, t * 1.5) * PI / 2) * (1 - .35 * S(.6, 1, t)), corrente: (q) => { const g = S(1.74, 1.77, q[1]); return [s * .30 * g + .3 * on * g, .9 * av * g - .25 - .9 * (1 - g), -1.1 * g - .3 * (1 - g)] }, molle: su > .5 ? 4 : 0 } }
    if (liv) return yield* corto(N, liv, c, seme, testa, 'ciuffo')
    if (!liv) yield* daVicino(N, c, seme, sopraLinea(.15, .002), regola, { guide: 340, quante: 4800, passi: 5, largo: .00145, stretta: .52, alto: .0040, mosso: .0012, stempio: .15, molle: 3, libera: 2 })
    else yield* semina(N, liv, c, sopraLinea(.15, .003), regola, seme)
    yield* orlo(N, liv, c, .15, (q) => q[2] > .05 && q[1] > 1.735 ? [s * .3, 1.2, -.5] : [0, -1, -.45], .018, seme); yield* nuca(N, liv, testa, false, seme)
  },
  /** Chi ne ha persi: solo la corona, ai lati e dietro. */
  /** Pieno e a strati, pettinato in avanti e di lato. */
  *scalato(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'scalato') },
  /** La riga di lato. */
  *riga(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'riga') },
  /** Mossi, lunghi una spanna di dita. */
  *mosso(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'mosso') },
  /** Come restano dopo una mattina di casco. */
  *spettinato(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'spettinato') },
  /** Da bambino: scendono dal cocuzzolo tutto intorno, con la frangetta. */
  *scodella(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'scodella') },
  /** Le tempie sono salite, sopra ce ne sono ancora: pettinati indietro, in ordine. */
  *stempiati(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'stempiati') },
  /** Da uomo, fino al collo. */
  *mediolungo(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.612 - .010 * (seme % 3), riga: lato(seme) * (seme % 3 ? .026 : .008), mossi: [1.5, .8, 1.9][seme % 3] }) },
  /** Lunghi e lisci. */
  *lisci(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.425 - .025 * (seme % 3), riga: seme % 3 === 0 ? 0 : lato(seme) * .022, mossi: .22 }) },
  /** Lunghi con la frangia. */
  *frangia(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.46 - .03 * (seme % 3), riga: 0, mossi: seme % 2 ? .4 : 1.1, frangia: true }) },
  /** Lunghi a boccoli larghi. */
  *boccoli(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.47 - .025 * (seme % 3), riga: lato(seme) * (seme % 3 === 1 ? .004 : .025), mossi: 2.0, boccolo: .0085 }) },
  *corona(N, liv, c, seme, testa) { const m = sopraLinea(.4, .002); yield* semina(N, liv, c, (p) => m(p) && p[1] < 1.722 + .026 * caso(p[0] * 999, p[2] * 777) && angolo(p) > 58, (p, i, a) => ({ libera: 2, lungo: .017 * (.7 + .6 * a), largo: liv ? .0030 : .0011, alza: (t) => .0018 * Math.pow(t, .6), corrente: (q) => [q[0] * 3, -1, -.75 * S(-.06, .03, q[2]) + .2 * onda(q[0], q[1], q[2])], molle: 0 }), seme, false, liv ? 3.2 : 8); yield* orlo(N, liv, c, .4, () => [0, -1, -.5], .012, seme, (p, an) => Math.abs(an) > 60); yield* nuca(N, liv, testa, false, seme) },
  /** Ricci: molle elicoidali che si aprono verso l'alto. */
  *ricci(N, liv, c, seme, testa) {
    if (liv) teloCorto(N, liv, c, seme, .1, { alto: (u) => .021 * (1 + .22 * Math.sin(u[0] * 31 + u[2] * 17) * Math.sin(u[1] * 27 + u[2] * 23)), orlo: (g) => attaccatura(Math.abs(g), .1) - .004 }, { raggio, attaccatura })
    const [n, , , lar] = FITTO[liv], g = [17, 6, 3, 3][liv]; let fatti = 0; for (const [p, i] of radici([560, 46, 14, 6][liv], c, sopraLinea(.1, .001))) { if (++fatti % 25 === 0) yield; const nn = normaleCranio(p, c), a = caso(i, 1), on = caso(i, 2), L = (liv ? .040 + .020 * a : .030 + .018 * a) * mis(.6, 1, S(1.66, 1.76, p[1])), tg = uni(cro(nn, [Math.sin(i * 2.1), Math.cos(i * 1.3), Math.sin(i * .7 + 1)])), d = uni([0, 1, 2].map((j) => nn[j] * (.55 + .35 * on) + tg[j] * .95 - (j === 1 ? .25 : 0))), s1 = uni(cro(d, [.3, 1, .2])), s2 = cro(d, s1), ph = a * 7, gi = liv ? 1.5 + .7 * on : 1.6 + .8 * on, R = liv > 1 ? .002 : (liv ? .0060 : .0050) * (.7 + .6 * on), alto = liv ? .006 + .026 * caso(i, 8) : .003 + .019 * caso(i, 8), pt = [], no = []
      for (let k = 0; k < g; k++) { const t = k / (g - 1), q = ph + t * gi * 2 * PI, r = R * S(0, .25, t), x = L * t, cad = .020 * t * t; pt.push([0, 1, 2].map((j) => p[j] + nn[j] * alto * S(0, .4, t) + d[j] * x + (s1[j] * Math.cos(q) + s2[j] * Math.sin(q)) * r - (j === 1 ? cad : 0))); no.push(uni([0, 1, 2].map((j) => s1[j] * Math.cos(q) + s2[j] * Math.sin(q) + d[j] * .5 + nn[j] * (liv ? 0 : 1.1)))) }
      if (!liv) { for (let f = 0; f < 3; f++) { const e = [0, 1, 2].map((j) => (caso(i * 5 + f, 90 + j) - .5) * .0042), al = .86 + .2 * caso(i * 5 + f, 94), m = Math.round((g - 1) * al); N.ciocca(pt.slice(0, Math.min(g, m + 1)).map((q, k) => [0, 1, 2].map((j) => q[j] + e[j] * (.35 + .65 * Math.sin(k * .5 + f * 2)))), no.slice(0, Math.min(g, m + 1)), (t) => .00092 * (.6 + .4 * Math.sin(t * PI)) * (1 - .5 * t * t), { tinta: caso(i * 5 + f, 95) < .22 ? 3 : caso(i, 97) < .3 ? 2 : 0, seme: Math.floor(caso(i * 5 + f, 96) * 31.9), molle: 3, storta: .3 }) } continue }
      const w = .0044 * lar * (.7 + .5 * on); N.ciocca(pt, no, (t) => w * (.65 + .35 * Math.sin(t * PI)) * (1 - .4 * t), { tinta: a < .25 ? 3 : on < .25 ? 2 : 0, seme: Math.floor(caso(i, 6) * 31.9), molle: 3 }) }
    yield* semina(N, liv, c, sopraLinea(.1, .003), (p, i, a) => ({ libera: 2, lungo: .036, largo: liv ? .0074 : .0036, alza: (t) => .016 * Math.pow(t, .5), corrente: (q, t) => [onda(q[0] * 2, q[1], q[2]), Math.sin(a * 9 + t * 6), onda(q[2], q[0], q[1] * 2)], tinta: 2, molle: 1 }), seme, false, liv ? .5 : 1.9); yield* orlo(N, liv, c, .1, (q, t, n, i) => [Math.sin(i * 3), .5, .4], .014, seme); yield* nuca(N, liv, testa, false, seme)
  },
  /** Lunghi sciolti, con la riga di lato o in mezzo. */
  *lunghi(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.405 - .03 * (seme % 3), riga: seme % 3 === 1 ? 0 : lato(seme) * .024, mossi: seme % 2 ? .7 : 1.6 }) },
  /** Caschetto alla mandibola, a volte con la frangia. */
  *caschetto(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: seme % 3 === 2 ? 1.640 : 1.575, riga: lato(seme) * (seme % 3 === 2 ? .030 : .02), mossi: seme % 3 === 2 ? 1.9 : .35, frangia: seme % 2 === 0 }) },
  /** Coda alta: tutto tirato indietro, elastico, e la coda che cade. */
  *coda(N, liv, c, seme, testa) { yield* raccolta(N, liv, c, seme, [0, 1.716, -.004 - c.dietro]); yield* nuca(N, liv, testa, true, seme, [0, 1.716, -.09]); const y0 = 1.716, z0 = CZ - c.dietro - .010; yield* coda(N, liv, [0, y0, z0], [[0, y0 + .004, z0 + (liv > 1 ? .020 : .004)], [.002 * lato(seme), y0 + .002, z0 - .015], [.004 * lato(seme), y0 - .030, z0 - .030], [.008 * lato(seme), y0 - .11, z0 - .038], [.012 * lato(seme), y0 - .20, z0 - .036], [.010 * lato(seme), y0 - .275, z0 - .032]], .022, seme) },
  /** Coda bassa, morbida, legata alla nuca. */
  *codabassa(N, liv, c, seme, testa) { const y0 = 1.655, z0 = CZ - c.dietro * .92, l = lato(seme); yield* raccolta(N, liv, c, seme, [0, y0, z0]); yield* nuca(N, liv, testa, true, seme, [0, y0, z0]); yield* coda(N, liv, [0, y0, z0 - .006], [[0, y0 + .002, z0], [.002 * l, y0 - .006, z0 - .020], [.004 * l, y0 - .045, z0 - .030], [.008 * l, y0 - .12, z0 - .040], [.010 * l, y0 - .19, z0 - .046], [.008 * l, y0 - .245, z0 - .046]], .021, seme) },
  /** Una treccia sola, lungo la schiena. */
  *treccia(N, liv, c, seme, testa) { const y0 = 1.655, z0 = CZ - c.dietro * .92, l = lato(seme); yield* raccolta(N, liv, c, seme, [0, y0, z0]); yield* nuca(N, liv, testa, true, seme, [0, y0, z0]); yield* treccia(N, liv, [[0, y0 + .006, z0 - .004], [.001 * l, y0 - .045, z0 - .024], [.003 * l, y0 - .11, z0 - .040], [.006 * l, y0 - .18, z0 - .048], [.006 * l, y0 - .25, z0 - .050]], .0205, seme) },
  /** Raccolti in uno chignon basso, con qualche filo che scappa. Va bene per chi sta al banco. */
  *raccolti(N, liv, c, seme, testa) {
    const T = [0, 1.672, CZ - c.dietro * .94], B = [0, 1.676, T[2] - .024], R = .034; yield* raccolta(N, liv, c, seme, T); yield* nuca(N, liv, testa, true, seme, T); const n = [380, 24, 6, 3][liv], g = [8, 6, 4, 3][liv], lar = FITTO[liv][3]
    for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r0 = Math.sqrt(1 - y * y), a0 = i * 2.4, pt = [], no = [], len = 1.5 + caso(i, 1); for (let k = 0; k < g; k++) { const t = k / (g - 1), a = a0 + t * len, yy = lim(y + .5 * (t - .5) * (caso(i, 2) - .5), -.97, .97), r = Math.sqrt(1 - yy * yy), q = [Math.cos(a) * r, Math.sin(a) * r, yy * .72], m = R * (1 + .10 * caso(i, 3) + .05 * Math.sin(a * 3)); pt.push([B[0] + q[0] * m, B[1] + q[1] * m, B[2] + q[2] * m]); no.push(uni(q)) } N.ciocca(pt, no, () => (liv ? .0052 : .0016) * lar * (.7 + .5 * caso(i, 4)), { tinta: caso(i, 5) < .25 ? 3 : caso(i, 5) > .75 ? 2 : 0, seme: i % 32 }) }
    if (liv < 2) for (let i = 0; i < (liv ? 6 : 14); i++) { const s = i % 2 ? 1 : -1, p = sulCranio([s * .08, 1.702 + .008 * caso(i, 1), .050 + .012 * caso(i, 2)], c); if (i > 7) continue; const [pt, no] = pettina(p, .075 + .035 * caso(i, 3), 7, (q, t) => [s * .25, -1, .1 - .5 * t], (t) => .004 + .010 * t, c, 1); if (liv) N.ciocca(pt, no, (t) => .0022 * (1 - .6 * t), { seme: i * 3, molle: 8 }); else for (let f = 0; f < 7; f++) { const a = caso(i * 7 + f, 61) - .5, b = caso(i * 7 + f, 62) - .5, m = 4 + (caso(i * 7 + f, 63) * 4 | 0); N.ciocca(pt.slice(0, m).map((q, k) => [q[0] + a * .0022, q[1], q[2] + b * .0050 * mis(1, .35, k / 6) + .0012 * Math.sin(k * 1.1 + f)]), no.slice(0, m), (t) => .0011 * (1 - .8 * t), { seme: f * 5, molle: 8, tinta: f % 3 === 1 ? 3 : 0 }) } }
  },
  /** Le sopracciglia: peli veri sopra quelle dipinte. Seme pari = da uomo, folte e basse; dispari = sottili e arcuate. Nel posto dei capelli, tinta 4. */
  *sopracciglia(N, liv, c, seme, testa) {
    if (liv) return; const d = seme % 2, arco = (x) => d ? 1.6965 + .0062 * Math.sin(lim((x - .012) / .043, 0, 1) * 2.35) - .0022 * S(.040, .060, x) : 1.6952 + .0056 * Math.sin(lim((x - .010) / .048, 0, 1) * 2.3) - .004 * S(.044, .062, x), alto = (x) => (d ? .0031 : .0040) * (1 - .72 * S(.028, .060, x))
    const radici = yield* sullaPelle(testa, d ? 980 : 1050, (p, n) => {
      const x = Math.abs(p[0])
      return n[2] > .1 && p[2] > .05 && x > (d ? .013 : .010) && x < .058 && Math.abs(p[1] - arco(x)) < alto(x) ? 1 : 0
    }, seme)
    // I due bordi dell'arcata convergono nella parte folta. All'esterno
    // il pelo decade seguendo il profilo e si accorcia verso la tempia.
    yield* peli(N, radici, {
      lungo: p => (d ? .0058 : .0078) * (1 - .25 * S(.042, .058, Math.abs(p[0]))),
      largo: d ? .000105 : .000125, passi: 3, alza: .00113, base: -.00023,
      tinta: 4, storta: .52, curva: .32, punta: .85,
      verso(p, n, i) {
        const x = Math.abs(p[0]), k = S(.010, .026, x)
        const bordo = (p[1] - arco(x)) / alto(x)
        const inclinazione = mis(1, d ? .20 : .26, k) - .55 * S(.036, .056, x)
        const varia = .23 * (caso(i, 43) - .5) - .36 * bordo
        return [Math.sign(p[0]) * mis(.22, 1, k), inclinazione + varia + .17, 0]
      }
    })
    if (d) ciglia(N, testa)
  },
  /** Due trecce che scendono davanti. */
  *trecce(N, liv, c, seme, testa) {
    yield* nuca(N, liv, testa, true, seme, [.0, 1.69, -.08]);
    for (const s of [1, -1]) { const T = [s * .078, 1.648, -.030]; yield* raccolta(N, liv, c, seme, T, (p) => (p[0] || .001) * s > 0, .5); yield* treccia(N, liv, [T, [s * .092, 1.600, -.012], [s * .100, 1.540, .030], [s * .098, 1.470, .100], [s * .092, 1.400, .148], [s * .088, 1.330, .164]], .0185, seme, liv ? null : nascono(c, T, s)) }
  },
}
/** Le ciglia di sopra: peli curvi piantati sul bordo della palpebra, legati al suo osso (sbattono con lei). Più lunghe verso l'angolo esterno. */
function ciglia(N, testa) {
  const M = MAGLIE[testa]; if (!M) return; const bordo = [[.0212, 1.6850, .1090], [.0241, 1.6872, .1104], [.0281, 1.6889, .1110], [.0341, 1.6901, .1113], [.0384, 1.6895, .1109], [.0425, 1.6884, .1102], [.0464, 1.6858, .1076]]
  for (const s of [1, -1]) { const vicini = M.V.filter((v) => v.p[0] * s > .018 && v.p[0] * s < .050 && Math.abs(v.p[1] - 1.688) < .008 && v.p[2] > .104 && !v.fermo)
    for (let i = 0; i < 62; i++) { const t = (i + .6 * caso(i, 71)) / 62, b = curva(bordo, t), p = [b[0] * s, b[1], b[2]]; let q = null, m = 1; for (const v of vicini) { const e = Math.hypot(v.p[0] - p[0], v.p[1] - p[1], v.p[2] - p[2]); if (e < m) { m = e; q = v } } if (!q) return
      const L = mis(.0045, .0088, S(.05, .8, t)) * (.8 + .35 * caso(i, 72)), ap = mis(-.35, .85, t) + .25 * (caso(i, 73) - .5), pt = [], no = []; for (let k = 0; k < 4; k++) { const u = k / 3; pt.push([p[0] + s * ap * L * .55 * u, p[1] + L * (-.10 * u + .62 * u * u), p[2] + L * (.86 * u - .22 * u * u)]); no.push([0, .8, -.6]) }
      N.ciocca(pt, no, (u) => .00017 * (1 - .8 * u), { tinta: 4, seme: i % 32, ossa: () => [q.o, q.w] }) } }
}
/** Un boccolo: la guida gira attorno a se stessa, sempre più larga andando in giù. I vicini girano insieme. */
function arriccia(pt, no, r, i, seme) {
  const n = pt.length, P = pt.map((p) => p.slice()), a0 = Math.floor(Math.atan2(P[0][0], P[0][2]) * 5) * 1.9 + seme + caso(i, 71) * 1.1, giri = 3.1 + .8 * caso(Math.floor(a0 * 3), 72)
  for (let k = 1; k < n; k++) { const t = k / (n - 1), T = uni([0, 1, 2].map((e) => P[Math.min(n - 1, k + 1)][e] - P[k - 1][e])), f = uni(no[k]), l = uni(cro(T, f)), w = r * S(.22, .62, t) * (1 - .25 * t) * S(1.70, 1.64, P[k][1]), q = a0 + t * giri * 2 * PI; for (let e = 0; e < 3; e++) pt[k][e] += (l[e] * Math.cos(q) + f[e] * (Math.sin(q) + .7)) * w }
}
/** Lo strato pettinato sulla calotta: ciocche larghe e piatte dalla riga in giù (verso(p) → direzione). Senza, in cima si vedeva la testa dipinta. */
function* calotta(N, liv, c, seme, riga, verso, da = 1.728) {
  if (liv > 1) return; const m = sopraLinea(.08, .001), n = liv ? 130 : 1000, lar = liv ? 2.6 : 1, R = radici(n, c, (p) => m(p) && p[1] > da)
  for (let i = 0; i < (liv ? 24 : 170); i++) { const s = i & 1 ? 1 : -1, f = mis(1.12, -.80, (i + caso(i, 60)) / (liv ? 24 : 170)), z = CZ + Math.sin(f) * .1, p = sulCranio([riga * S(-.06, .02, z) + s * .0014, CY + Math.cos(f) * .1, z], c); if (m(p)) R.push([p, 5000 + i]) } // la fila che nasce proprio sulla riga
  let fatti = 0; for (const [p, i] of R) { if (++fatti % 60 === 0) yield; const a = caso(i, 61), s = Math.sign(p[0] - riga) || 1, on = onda(p[0], p[1], p[2] + seme * 1.3), vicino = S(.016, .0, Math.abs(p[0] - riga)), h = mis(.0022, .0046, a) + .003 * vicino
    const [pt, no] = pettina(p, mis(.045, .075, caso(i, 62)), liv ? 4 : 7, (q) => { const v = verso(q, s); return [v[0] + .10 * on, v[1], v[2] + .16 * on] }, (t) => .0009 + h * Math.sin(Math.min(1, t * 1.7) * PI / 2) * (1 - .35 * S(.6, 1, t)), c, 0), w0 = .0043 * lar * (.75 + .5 * caso(i, 63))
    N.ciocca(pt, no, (t) => w0 * mis(.22, 1, S(0, .22, t)) * (1 - .8 * t * t), { tinta: caso(i, 64) < .20 ? 3 : caso(i, 65) < .22 ? 2 : 0, seme: Math.floor(caso(i, 66) * 31.9), molle: 1, storta: (caso(i, 67) - .5) * .35 }) }
}
/** Da vicino: le guide seguono la regola del taglio, le ciocche sottili seguono le guide (chiome.js). */
function* daVicino(N, c, seme, tiene, regola, o) {
  const G = [], tieniFine = N.fine; let k = 0
  for (const [p, i] of radici(o.guide, c, tiene)) { if (++k % 40 === 0) yield; const g = regola(p, i, caso(i + seme * 31, 1), caso(i, 2)); if (!g) continue; let [pt, no] = pettina(p, g.lungo, o.lunghi ? 19 : o.passi + 2, g.corrente, g.alza, c, g.libera ?? 0, g.viso); if (o.lunghi && g.viso) capelliSciolti(pt, i, seme); if (N.fine?.lunghi) cadutaLunga(pt, no, c === CRANI.maestro, i, seme); if (o.lunghi) for (let r = 0; r < 9; r++) { const z = pt.map((a) => a.slice()); for (let j = 1; j < pt.length - 1; j++) for (let e = 0; e < 3; e++) pt[j][e] += .34 * (z[j - 1][e] + z[j + 1][e] - 2 * z[j][e]) } [pt, no] = ricampiona(pt, no, o.boccolo ? 30 : o.lunghi ? 22 : o.passi + 2); if (o.boccolo) arriccia(pt, no, o.boccolo, i, seme); const q = guida(pt, no); q.sp = o.separa?.(p); G.push(q) }
  N.fine = null; const R = radici(o.quante * 1.0 | 0, c, tiene); if (o.altre) R.push(...o.altre); yield* vestiTesta(N, c, G, R, o); N.fine = tieniFine
}
/** I tagli corti (tagli-corti.js): da vicino migliaia di fili che seguono le guide; da lontano un telo chiuso alto quanto le stesse guide, più qualche ciocca che ne rompe il bordo. */
function* corto(N, liv, c, seme, testa, n) {
  const P = CORTI[n], stem = stempioDi(n), s = lato(seme), regola = regolaCorta(P, s, seme, onda), nasce = sopraLinea(stem, .002), rado = (p) => nasce(p) && caso(p[0] * 4e3 | 0, p[2] * 4e3 | 0) > (P.rado ?? 0) * S(1.735, 1.78, p[1])
  if (!liv) yield* daVicino(N, c, seme, P.rado ? rado : nasce, regola, { guide: P.guide ?? 520, quante: P.quante ?? 5600, passi: P.passi ?? 5, largo: P.largo ?? .00132, stretta: P.stretta ?? .55, alto: .0040, mosso: .0011, stempio: stem, molle: P.molle ?? 2, volano: .06, separa: P.riga ? (p) => (p[1] > 1.745 && p[2] > -.05 ? Math.sign(p[0] * s + P.riga) || 1 : undefined) : undefined })
  else {
    const guide = []; let k = 0; for (const [p, i] of radici(420, c, nasce)) { if (++k % 60 === 0) yield; const g = regola(p, i, caso(i + seme * 31, 1), caso(i, 2)); guide.push(pettina(p, g.lungo, 6, g.corrente, g.alza, c, 2)[0]) }
    teloCorto(N, liv, c, seme, stem, massa(guide, c, { raggio, attaccatura }, stem), { raggio, attaccatura }); if (liv < 3) yield* semina(N, liv, c, nasce, regola, seme, false, liv === 1 ? .62 : .9)
  }
  yield* orlo(N, liv, c, stem, (q, t, n0, i) => q[2] > .05 && q[1] > 1.735 ? P.orlo(s, i) : [0, -1, -.45], P.lungoOrlo ?? .017, seme); yield* nuca(N, liv, testa, false, seme)
}
/** Capelli sciolti che partono dalla riga e cadono: fine = altezza delle punte. boccolo: quanto è largo il ricciolo (m). */
function* sciolti(N, liv, c, seme, { fine, riga, mossi, frangia = false, boccolo = 0 }) {
  const regola = (p, i, a, b) => { if (liv && p[1] < 1.735 && caso(i, 41) < .62) return null; const s = Math.sign(p[0] - riga * S(-.06, .02, p[2])) || (a < .5 ? 1 : -1), an = angolo(p), av = S(.02, .08, p[2]), on = onda(p[0], p[1], p[2] + seme * 1.3), fr = frangia && p[2] > .055 && an < 46 && p[1] > 1.745, L = fr ? Math.max(.03, p[1] - 1.722 + .034) : (p[1] - fine) * (.74 + .34 * a * (2 - a)) + .045 + .06 * S(.09, 0, Math.abs(p[0] - riga)) * S(1.74, 1.80, p[1]), h = (.003 + .006 * b)
    return { lungo: L, passi: liv ? undefined : fr ? 9 : 19, largo: mis(.0037, .0090, S(.0, .022, p[1] - attaccatura(an, .08))), punta: .89, radice: .35, libera: 0, viso: !fr, alza: (t) => h * S(0, .16, t) * (1 + .25 * Math.sin(t * 9 * mossi + on * 3)), molle: fr ? 3 : fine > 1.5 ? 7 : 11, storta: .8, corrente: (q, t) => { if (fr) return [q[0] * 3 + .1 * on, -1, .75]; const g = S(1.735, 1.785, q[1]), viso = q[2] > .035 && q[1] < 1.745 ? 1 : 0, w = mossi * Math.sin(t * 11 + on * 4 + a * 1.5); return [s * (1.25 * g + .10 + .20 * viso) * (liv ? 1 : S(-.105, -.03, q[2])) + .16 * w + .1 * on, -.35 - 1.15 * (1 - g) + (t < .22 ? .9 * S(.055, .085, q[2]) * (1 - viso) : 0), -.42 * av * g - 1.05 * viso - (p[2] < -.02 ? .06 : .10) * (1 - g) + .12 * w * mossi] } } }
  if (!liv) { const m = sopraLinea(.08, .001), R = []; for (let i = 0; i < 260; i++) { const s = i & 1 ? 1 : -1, f = mis(1.12, -.80, (i + caso(i, 60)) / 260), z = CZ + Math.sin(f) * .1, p = sulCranio([riga * S(-.06, .02, z) + s * (.0010 + .002 * caso(i, 59)), CY + Math.cos(f) * .1, z], c); if (m(p)) R.push([p, 9000 + i]) }
    yield* daVicino(N, c, seme, m, regola, { guide: 230, quante: 2300, altre: R, passi: boccolo ? 22 : fine > 1.5 ? 12 : 17, boccolo, largo: .0029, stretta: .52, alto: .0060, mosso: .0018, volano: .015, molle: fine > 1.5 ? 7 : 11, ossa: COLLOTESTA, lunghi: true, separa: (p) => p[2] < -.045 ? undefined : Math.sign(p[0] - riga * S(-.06, .02, p[2])) || 1 }); yield* orlo(N, liv, c, .08, (q) => frangia && q[2] > .05 && Math.abs(q[0]) < .07 ? [q[0] * 3, -1, .7] : [Math.sign(q[0] - riga) * .9, .15, -.8], .026, seme); return }
  teloSciolto(N, liv, c, seme, { riga, fine, mossi, frangia }, { raggio, attaccatura, attorno }, COLLOTESTA)
  yield* orlo(N, liv, c, .08, (q) => frangia && q[2] > .05 && Math.abs(q[0]) < .07 ? [q[0] * 3, -1, .7] : [Math.sign(q[0] - riga) * .9, .15, -.8], .026, seme)
}
/** Tutti i capelli tirati verso un punto T. */
function* raccolta(N, liv, c, seme, T, solo = () => true, quante = 1) {
  if (liv) { teloRaccolto(N, liv, c, seme, T, solo([1, 0, 0]) && solo([-1, 0, 0]) ? 0 : solo([1, 0, 0]) ? 1 : -1, { raggio, attaccatura }, COLLOTESTA); yield* orlo(N, liv, c, .08, (q) => [T[0] - q[0], T[1] - q[1] + .06, T[2] - q[2]], .024, seme, (p) => solo(p)); return }
  const m = sopraLinea(.08, .002), [, , pl, lar] = FITTO[liv], lente = seme % 3 === 0 ? .0045 : .002
  const bordo = (p) => p[2] > -.02 && p[1] - attaccatura(angolo(p), .08) < .032, R = liv ? radici(Math.round(FITTO[liv][0] * .85), c, (p) => m(p) && solo(p)) : [...radici(560, c, (p) => m(p) && solo(p)).map(([p, i]) => [p, i, 1]), ...radici(1900, c, (p) => m(p) && solo(p)), ...radici(5200, c, (p) => m(p) && solo(p) && bordo(p)).map(([p, i]) => [p, i + 20000, 2])]
  for (const [p, i, sotto] of R) { if (!liv && i % 150 === 0) yield; if (!liv && Math.abs(p[0]) > .055 && p[1] < 1.704 && p[2] > -.026) continue /* qui ci pensa orecchio.js */; const passi = liv ? Math.max(2, Math.min(pl, 6)) : sotto === 2 ? 7 : p[2] > .02 ? 9 : 6 /* con pochi punti, in cima la corda entrava nel cranio */, a = uni([p[0] - CX, p[1] - CY, p[2] - CZ]), b = uni([T[0] - CX, T[1] - CY, T[2] - CZ]), fi = Math.acos(lim(pun(a, b), -1, 1)), pt = [], no = [], fin = 1 - .10 * caso(i, 1) , r1 = caso(i, 2)
    for (let k = 0; k < passi; k++) { const t = k / (passi - 1) * fin, sa = Math.sin(fi) || 1e-3, u = uni([0, 1, 2].map((j) => a[j] * Math.sin((1 - t) * fi) / sa + b[j] * Math.sin(t * fi) / sa)), w = .012 * Math.sin(t * PI) * Math.sin(i * 1.7) * .4; u[0] += w; const q = uni(u), r = raggio(q, c) + .0012 + (liv ? 0 : .0030 * S(1.735, 1.775, CY + q[1] * .1) * S(0, .2, t)) + (sotto === 1 ? .0004 : lente + .0035 * r1) * Math.sin(Math.min(1, t * 1.6) * PI / 2) + .004 * S(.75, 1, t); pt.push([CX + q[0] * r, CY + q[1] * r, CZ + q[2] * r])
      if (liv===0 && k>0) dietroOrecchio(pt[k], c===CRANI.maestro)
      no.push(normaleCranio(pt[k], c))
    }
    const w0 = (liv ? .0066 : sotto === 1 ? .0082 : sotto ? .0034 : .0026) * lar * (.7 + .5 * caso(i, 3)); N.ciocca(pt, no, (t) => w0 * (liv ? 1 : mis(sotto === 1 ? .15 : .35, 1, S(0, sotto === 1 ? .15 : .04, t))) * (1 - .5 * t), { tinta: sotto === 1 ? 2 : caso(i, 4) < .2 ? 3 : caso(i, 5) < .28 ? 2 : 0, seme: Math.floor(caso(i, 6) * 31.9), molle: 0, storta: liv < 2 ? (caso(i, 7) - .5) * .5 : 0, da: liv ? 0 : .17 }) }
  yield* orlo(N, liv, c, .08, (q) => [T[0] - q[0], T[1] - q[1] + .06, T[2] - q[2]], .024, seme, (p) => solo(p))
}
const curva = (P, t) => { const n = P.length - 1, x = lim(t, 0, .9999) * n, i = Math.floor(x), u = x - i, q = (k) => P[lim(k, 0, n)]; return [0, 1, 2].map((j) => { const a = q(i - 1)[j], b = q(i)[j], c = q(i + 1)[j], d = q(i + 2)[j]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u) }) }
/** La coda: fili che escono dall'elastico, si allargano e si stringono in punta. */
function* coda(N, liv, T, via, R, seme) {
  const n = [520, 26, 7, 3][liv], g = [12, 6, 4, 3][liv], lar = FITTO[liv][3]
  for (let i = 0; i < n; i++) { if (i % 60 === 59) yield; const a = i * 2.4, r = Math.sqrt((i + .5) / n), L = .82 + .2 * caso(i, 1), pt = [], no = []; for (let k = 0; k < g; k++) { const t = k / (g - 1), q = curva(via, t * L), m = R * r * mis(liv ? .42 : .55, 1, S(0, .22, t)) * mis(1, .42, S(.55, 1, t)), w = .25 * Math.sin(t * 7 + i); pt.push([q[0] + Math.cos(a + w) * m, q[1] + .3 * Math.sin(a) * m * (1 - t), q[2] + Math.sin(a + w) * m]); no.push(uni([Math.cos(a + w), .1, Math.sin(a + w)])) }
    N.ciocca(pt, no, (t) => (liv ? .0052 : .0017) * lar * (1 - (liv ? .5 : .75) * t * t), { tinta: caso(i, 4) < .25 ? 3 : r < .6 ? 2 : 0, seme: i % 32, molle: 13, ossa: COLLOTESTA }) }
  elastico(N, liv, T, uni([via[1][0] - T[0], via[0][1] - T[1] + .002, via[0][2] - T[2]]), liv ? .0115 : .0098)
}
/** L'elastico: un anello nella tinta 1. */
function elastico(N, liv, c, d, r) { if (liv > 1) return; const s1 = uni(cro(d, [.2, 1, .1])), s2 = cro(d, s1), n = liv ? 7 : 13, pt = [], no = []; for (let k = 0; k <= n; k++) { const a = k / n * 2 * PI, u = [0, 1, 2].map((j) => s1[j] * Math.cos(a) + s2[j] * Math.sin(a)); pt.push([0, 1, 2].map((j) => c[j] + d[j] * .004 + u[j] * r)); no.push(u) } N.ciocca(pt, no, () => .0048, { tinta: 1, seme: 3, tonda: .9, ossa: COLLOTESTA }) }
/** Dove nascono le tre ciocche di una treccia: ognuna parte larga sulla testa (da sopra l'orecchio, da dietro, dalla nuca) e si stringe entrando nell'intreccio. */
const nascono = (c, T, s) => (q, f, p0, n0) => {
  const [y, z, ly, lz] = [[.050, -.014, .016, .016], [.022, -.052, .030, .014], [-.020, -.040, .014, .022]][q], u = caso(f * 3 + q, 71) * 2 - 1, v = caso(f * 3 + q, 72) * 2 - 1, K = 9, P = [], M = [], da = sulCranio([s * .085, T[1] + y + ly * u, T[2] + z + lz * v], c)
  for (let k = 0; k < K; k++) { const t = k / K, e = S(0, 1, t) * .55 + t * .45, d = [0, 1, 2].map((j) => mis(da[j], p0[j], e)), sul = sulCranio(d, c), n = normaleCranio(sul, c), h = .0008 + .0040 * S(0, .4, t) * (.4 + .6 * caso(f, 73 + q)) + .010 * Math.sin(t * PI * .85) * t, w = S(.72, 1, t), q1 = [0, 1, 2].map((j) => mis(sul[j] + n[j] * h, d[j], w)); if (k > 0 && q === 0) dietroOrecchio(q1, c === CRANI.maestro); P.push(q1); M.push(uni([0, 1, 2].map((j) => mis(n[j], n0[j], w)))) }
  return [P, M]
}
/** Una treccia di tre ciocche lungo una curva. */
function* treccia(N, liv, via, R, seme, nascita = null) {
  N.rado = 1; /* una treccia rada ha i buchi: meno fili, ma più larghi */ const giri = 4.5, g = [84, 16, 5, 3][liv], fili = [FOLTO.k < 1 ? 9 : 15, 2, 1, 1][liv], lar = [FOLTO.k < 1 ? .56 : .40, 2.1, 3, 3.6][liv]
  for (let q = 0; q < 3; q++) for (let f = 0; f < fili; f++) { if (f % 4 === 3) yield; const pt = [], no = [], fa = (f / fili) * 2 * PI + q; for (let k = 0; k < g; k++) { const t = k / (g - 1), a = curva(via, t), b = curva(via, Math.min(1, t + .02)), d = uni([b[0] - a[0], b[1] - a[1] - 1e-5, b[2] - a[2]]), n = uni([a[0] * .4, 0, a[2] + .12]), s = uni(cro(d, n)), fuori = cro(s, d), ph = t * giri * 2 * PI + q * 2 * PI / 3, m = R * mis(1, .55, t), x = Math.sin(ph) * m * .82, z = Math.sin(ph * 2) * m * .42, c = m * (liv ? .46 : .30 + .17 * caso(f, 81 + q)), u = [0, 1, 2].map((j) => s[j] * Math.cos(fa + ph * .5) + fuori[j] * Math.sin(fa + ph * .5)); pt.push([0, 1, 2].map((j) => a[j] + s[j] * x + fuori[j] * (z + m * .5) + u[j] * c)); no.push(uni(u)) } let da0 = 0, inizio = 0; if (nascita) { const [a, b] = nascita(q, f, pt[0], no[0]); inizio = a.length; pt.unshift(...a); no.unshift(...b); da0 = .40 } N.ciocca(pt, no, (t) => (liv ? .0050 : mis(.0016, .0039, S(0, inizio / g, t))) * lar, { fino: .66, da: liv ? 0 : da0 || .17, tinta: f % 3 === 1 ? 3 : f % 3 === 2 ? 2 : 0, seme: (q * 9 + f * 3) % 32, molle: 5, ossa: COLLOTESTA, tonda: .7 }) }
  const e = curva(via, .995), p = curva(via, .93); elastico(N, liv, e, uni([e[0] - p[0], e[1] - p[1], e[2] - p[2]]), R * .55); const n = [22, 10, 3, 1][liv]; for (let i = 0; i < n; i++) { const a = i * 2.4, r = .006 * Math.sqrt((i + .5) / n); N.ciocca([0, .5, 1].map((t) => [e[0] + Math.cos(a) * r * (1 + 1.2 * Math.sin(t * PI)), e[1] - .045 * t, e[2] + Math.sin(a) * r * (1 + 1.2 * Math.sin(t * PI)) - .004 * t]), [0, 1, 2].map(() => uni([Math.cos(a), .1, Math.sin(a)])), (t) => .0032 * lar * (1 - .6 * t), { seme: i % 32, molle: 5, ossa: COLLOTESTA }) }
}
// ───────── Barbe e baffi: peli piantati sulla pelle vera, legati alla mascella (seguono la bocca che parla)
const MENTO = { tu: 1.553, maestro: 1.562 }
/** Dove cresce la barba: sotto la linea delle guance, fuori dalle labbra, fin sotto il mento. 0…1. alta: quanto sale sulle guance. */
function doveBarba(testa, alta = 0, orecchie = true) { const m = MENTO[testa]; return (p, n) => { const x = Math.abs(p[0]), y = p[1], z = p[2]; if (z < (y > 1.63 ? .012 : .0) || y < m - .006 || x > .086 || y > 1.619 && z < .031 && x > .064) return 0
  const linea = x < .027 ? 1.5985 : x < .046 ? mis(1.5985, 1.622 + alta, S(.027, .046, x)) : mis(1.622 + alta, orecchie ? 1.672 : 1.640, S(.046, .072, x)), fossa = x > .008 && x < .024 && y > 1.591 ? .55 : 1 // la mosca sotto il labbro, più rado ai lati
  return S(linea + .002, linea - .006, y) * fossa * S(.002, .036, z + .5 * Math.max(0, y - 1.60)) * S(m - .006, m + .003, y) } }
/** I baffi: fra il naso e il labbro, più bassi verso gli angoli. giu: quanto scendono oltre la bocca. */
const doveBaffi = (giu = 0, vicino = false) => Object.assign((p, n) => { const x = Math.abs(p[0]), y = p[1]; if (p[2] < .09 || x > .038) return 0; const alto = 1.6345 - .010 * S(.012, .036, x), basso = 1.6200 - .004 * S(.018, .036, x) - giu * S(.026, .034, x); if (vicino) return S(alto + .0012, alto - .0032, y) * S(basso - .0008, basso + .0016, y) * S(.0385, .031, x) * mis(.30, 1, S(.0004, .0040, x)); return y < alto && y > basso ? (x < .0014 ? .5 : 1) : 0 }, { baffi: true })
const versoBarba = (p, n, i) => { const x = p[0], k = S(.02, .06, Math.abs(x)); return [x * -1.2 * (1 - k) + .30 * (caso(i, 3) - .5) + .28 * onda(p[0] * 3, p[1] * 2, i % 7), -1, mis(.35, -.35 + .5 * S(1.60, 1.66, p[1]), k)] }
const TANTI = [1, .08, .018], LARGHI = [1, 3.8, 9]
function* barba(N, liv, testa, seme, dove, { quanti, lungo, largo = .0017, alza, molle = 0, curva = 0, passi = 5, storta = .7, verso = versoBarba, punta = .72 }) {
  if (liv > 2 || liv === 2 && typeof lungo !== 'function' || liv === 2 && dove.baffi) return // da lontano basta quella dipinta sulla pelle
  if (!liv && quanti > 1000) { quanti *= FOLTO.k; largo *= pienezza() }
  const n = Math.max(6, Math.round(quanti * TANTI[liv])); yield* peli(N, yield* sullaPelle(testa, n, dove, seme), { lungo: liv > 1 && typeof lungo === 'number' ? lungo * 1.2 : lungo, largo: largo * LARGHI[liv], passi: Math.max(2, Math.min(passi, [9, 4, 2, 2][liv])), alza, base: passi > 2 ? N.fine?.folta ? -.00032 : -.00075 : liv ? .0003 : -.00024, barba: true, baffi: !!dove.baffi, molle, curva, storta: liv < 2 ? storta : 0, verso, punta })
}
/** Da vicino barba e baffi non sono nastri: le regole di prima fanno da guida, i fili li mette vestiViso. raccolta: linea a cui i baffi si stringono. */
function* barbaVera(N, testa, seme, dove, regole, { guide, fili, stretta = .45, mosso = .0011, largo = .00026, passi = 5, corto, raccogli }) {
  const G = [], finto = { fine: N.fine, ciocca: (pt, no, w, o) => { if (raccogli) for (let k = 1; k < pt.length; k++) raccogli(pt[k], k / (pt.length - 1)); G.push({ pt, molle: o.molle }) } }
  yield* peli(finto, yield* sullaPelle(testa, guide, dove, seme), { base: 0, barba: true, baffi: !!dove.baffi, storta: 0, punta: .7, verso: versoBarba, ...regole })
  const resta = N.fine; N.fine = null; yield* vestiViso(N, G, yield* sullaPelle(testa, fili, dove, seme + 13), { stretta, mosso, largo, passi, corto }); N.fine = resta
}
const versoBaffi = (su) => (p, n, i) => { const s = Math.sign(p[0]) || 1, x = Math.abs(p[0]); return [s * mis(.16, 1, S(0, .017, x)) + .16 * (caso(i, 3) - .5), -mis(1, .42, S(.003, .026, x)) + su * .25, -.1] }
const lineaBaffi = (su, forza) => (q, t) => { const x = Math.abs(q[0]), y = su ? 1.6225 - .0085 * S(.008, .034, x) + 9 * Math.max(0, x - .034) ** 2 * su * 1.5 : 1.6240 - .0105 * S(.008, .034, x) - .32 * Math.max(0, x - .030); q[1] += (y - q[1]) * forza * S(.15, 1, t) * S(.006, .022, x) }
const baffi = (N, liv, testa, seme, o = {}) => liv ? baffiLontani(N, liv, testa, seme, o) : barbaVera(N, testa, seme + 3, doveBaffi(o.giu, true), { lungo: (p) => (o.lungo ?? .013) * mis(.72, 1.25, S(.004, .026, Math.abs(p[0]))), alza: o.folti ?? .0035, molle: (o.lungo ?? .013) > .012 ? 3 : 0, passi: 7, curva: -(o.su ?? 0), verso: versoBaffi(o.su ?? 0) }, { guide: o.su ? 130 : 170, fili: o.su ? 2300 : 2100, stretta: o.su ? .28 : .42, mosso: .0006, largo: .00017, passi: 5, corto: .6, raccogli: lineaBaffi(o.su ?? 0, o.su ? .80 : .55) })
const baffiLontani = (N, liv, testa, seme, { lungo = .013, quanti = 420, giu = 0, su = 0, folti = .0035, largo = .0013 } = {}) => barba(N, liv, testa, seme + 3, doveBaffi(giu), { quanti, largo, molle: lungo > .012 ? 3 : 0, lungo: (p) => lungo * mis(.72, 1.15, S(.004, .026, Math.abs(p[0]))), alza: folti, passi: su ? 7 : 5, storta: .35, curva: -su, punta: .8, verso: (p, n, i) => { const s = Math.sign(p[0]) || 1, x = Math.abs(p[0]); return [s * mis(liv ? .55 : .10, 1, S(0, .021, x)) + .2 * (caso(i, 3) - .5), -mis(1, .55, S(.004, .03, x)) + su * .25, -.1] } })
Object.assign(TAGLI, {
  /** Ricrescita di qualche giorno: peletti cortissimi, il grosso lo fa la pelle dipinta. */
  *ricrescita(N, liv, c, seme, testa) { if (liv > 1) return; yield* barba(N, liv, testa, seme, doveBarba(testa), { quanti: liv ? 1500 : 5600, lungo: .0030, largo: liv ? .00034 : .000085, alza: .0011, passi: 2 }); yield* barba(N, liv, testa, seme, doveBaffi(), { quanti: liv ? 260 : 1100, lungo: .0032, largo: liv ? .00034 : .000085, alza: .0011, passi: 2 }) },
  /** Corta e curata. */
  *barbacorta(N, liv, c, seme, testa) { yield* barba(N, liv, testa, seme, doveBarba(testa), { quanti: liv ? 4200 : 15000, lungo: .0084, largo: liv ? .00062 : .00013, alza: .0036, passi: liv ? 3 : 2, punta: .6 }); yield* baffi(N, liv, testa, seme, { lungo: .0100, folti: .0026, largo: liv ? .0009 : .00015, quanti: liv ? 420 : 2600 }) },
  /** Piena: due o tre centimetri, più lunga sul mento. */
  *barbapiena(N, liv, c, seme, testa) { const lungo = (p) => mis(.026, .012, S(1.575, 1.65, p[1])), alza = (p) => mis(.0110, .0036, S(1.575, 1.65, p[1]))
    if (liv) yield* barba(N, liv, testa, seme, doveBarba(testa, .004), { quanti: 3200, lungo, largo: .0011, alza, molle: 2, passi: 4 }); else yield* barbaVera(N, testa, seme, doveBarba(testa, .005), { lungo, alza, molle: 2, passi: 4 }, { guide: 620, fili: 6200, stretta: .55, mosso: .0010, largo: .00026, passi: 4 })
    yield* baffi(N, liv, testa, seme, { lungo: .014, folti: .0042, giu: .006 }) },
  /** Da montanaro: scende sul petto e si muove col vento. */
  *barbalunga(N, liv, c, seme, testa) {
    const m = MENTO[testa]
    // Sfumare sui due lati della mandibola. Una soglia secca su z
    // accorciava di colpo i peli vicini, a volte di oltre tre centimetri.
    const lunghezza = ([x,y,z]) => {
      const sotto = mis(.082, .026, S(m+.006, 1.63, y))
      if (liv) return (y > m-.012 && z < .05) || y > 1.625 ? .017 : sotto * mis(.62,1,S(.05,.012, Math.abs(x)))
      return mis(.017, sotto * mis(.62,1,S(.061,.012, Math.abs(x))), S(.018,.069,z)*S(1.635,1.614,y))
    }
    const alza = p => mis(.020, .005, S(m, 1.64, p[1]))
    if (liv) yield* barba(N, liv, testa, seme, doveBarba(testa, .006), { quanti: 2000, lungo: lunghezza, largo: .0024, alza, molle: 6, curva: .8, passi: 7, storta: 1.10 })
    else { // sotto uno strato corto e fitto che copre la pelle, sopra i fili lunghi raccolti in ciocche
      yield* barbaVera(N, testa, seme + 29, doveBarba(testa, .008), { lungo: p => mis(.024, .010, S(m, 1.63, p[1])), alza: p => mis(.010, .0034, S(m, 1.63, p[1])), molle: 3, passi: 4 }, { guide: 420, fili: 5200, stretta: .75, largo: .00036, passi: 3 })
      yield* barbaVera(N, testa, seme, doveBarba(testa, .006), { lungo: lunghezza, alza, molle: 6, curva: .8, passi: 7 }, { guide: 360, fili: 4200, stretta: .34, mosso: .0024, largo: .00034, passi: 6, corto: .5 })
    }
    yield* baffi(N, liv, testa, seme, { lungo: .021, folti: .006, giu: .008, largo: .0016 }) },
  /** Pizzetto coi baffi: mento e giro della bocca. */
  *pizzetto(N, liv, c, seme, testa) { const d = doveBarba(testa), dove = (p, n) => (Math.abs(p[0]) < .031 && p[2] > .096 ? d(p, n) * S(.031, .025, Math.abs(p[0])) : 0), lungo = (p) => mis(.026, .010, S(1.565, 1.60, p[1]))
    if (liv) yield* barba(N, liv, testa, seme, dove, { quanti: 900, lungo, largo: .0013, alza: .0050, molle: 2, passi: 5 }); else yield* barbaVera(N, testa, seme, dove, { lungo, alza: .0050, molle: 2, passi: 5 }, { guide: 170, fili: 2600, stretta: .42, mosso: .0009, largo: .00021, passi: 5 })
    yield* baffi(N, liv, testa, seme, { lungo: .012, folti: .003, giu: .012 }) },
  /** Baffoni a manubrio, con le punte in su. */
  *baffoni(N, liv, c, seme, testa) { yield* baffi(N, liv, testa, seme, { lungo: .030, quanti: liv ? 620 : 2600, folti: .0062, largo: liv ? .0016 : .00022, su: .9 }) },
  /** Baffi semplici, folti. */
  *soli_baffi(N, liv, c, seme, testa) { yield* baffi(N, liv, testa, seme, { lungo: .015, quanti: liv ? 560 : 3000, folti: .0040, largo: liv ? .0013 : .00017 }) },
})
export const BARBE = ['ricrescita', 'barbacorta', 'barbapiena', 'barbalunga', 'pizzetto', 'baffoni', 'soli_baffi']
/** Le chiome che scendono sotto l'orecchio o sporgono dietro: non stanno dentro un casco. */
export const LUNGHI = ['lunghi', 'lisci', 'frangia', 'boccoli'], GRANDI = ['ricci', ...LUNGHI, 'coda', 'codabassa', 'raccolti', 'trecce', 'treccia', 'caschetto', 'mediolungo'], CHIOME = [...GRANDI, ...Object.keys(CORTI), 'corona']
/** Quanto sono salite le tempie, da 0 a 1: la stessa misura per le ciocche e per la tinta sotto. */
const STEMPIO = { corona: .4, stempiati: .5, ciuffo: .15, corti: .12, cortiCoperti: .12 }
export function stempioDi(n) { return STEMPIO[n] ?? .1 }
/** I tagli che non passano da chiome.js: qui i fili in meno si tolgono uno sì e uno no. */
const RADI = ['ricci', 'coda', 'codabassa', 'raccolti', 'trecce', 'treccia', 'corona', 'basette']
/** Quanto la massa dei capelli si alza dal cranio (metri): in cima e ai lati. Al bordo resta sulla pelle e cresce in tre centimetri, quindi l'attaccatura non si stacca. */
const VOLUME = { lunghi: [.011, .0020], caschetto: [.015, .010], coda: [.0085, .0035], raccolti: [.0095, .0045], trecce: [.0080, .0035], lisci: [.010, .0025], frangia: [.012, .0035], boccoli: [.014, .0085], mediolungo: [.013, .0085], codabassa: [.0100, .0055], treccia: [.0095, .0050], corti: [.0070, .0028], scalato: [.0115, .0052], riga: [.0100, .0040], mosso: [.0120, .0075], spettinato: [.0085, .0055], scodella: [.0115, .0070], stempiati: [.0050, .0022], cortiCoperti: [.0020, .0005], ciuffo: [.0110, .0024], ricci: [.0085, .0070] }
/** Si chiama mentre si cuce, a testa scoperta: sotto un berretto il volume non c'è. */
export function gonfia(p, n, testa, seme, vol = 1) {
  const V = VOLUME[n], [x, y, z] = p; if (!V || y < 1.52) return
  const c = CRANI[testa], a = [x - CX, y - CY, z - CZ], l = Math.hypot(...a) || 1, via = l - raggio(a.map((q) => q / l), c); if (via > .034) return
  const d = y - attaccatura(Math.abs(Math.atan2(x, z - .008)) * 180 / PI, .08), w = Math.max(S(.001, .034, d), S(.002, .026, via) * (SCIOLTI.includes(n) ? 1 : 0)) * S(1.52, 1.64, y); if (w <= 0) return
  const h = w * vol * mis(V[1], V[0], S(1.70, 1.785, y)) * (1 + .08 * onda(x * .5, y * .5, z * .5 + seme % 6)); for (let j = 0; j < 3; j++) p[j] += a[j] / l * h
}
const SCIOLTI = [...LUNGHI, 'caschetto', 'mediolungo']
/** Ognuno li porta lunghi a modo suo: si allungano o si accorciano le punte, dal collo in giù. k = 1 com'è il taglio. */
export function allunga(p, k) { if (p[1] < 1.60) p[1] = 1.60 - (1.60 - p[1]) * k }
/** Le chiome da vicino pesano mezzo megabyte l'una: restano le ultime che sono servite. */
const TENUTE = 48
const FATTI = new Map()
/** Il pezzo di un taglio a un livello; nasce la prima volta e resta. */
export function taglio(n, liv, testa, seme) { const g = taglioPiano(n, liv, testa, seme); let q; while (!(q = g.next()).done); return q.value }
/** Lo stesso a fettine: chi la chiama decide quando andare avanti (una chioma intera sono decine di millisecondi). */
export function* taglioPiano(n, liv, testa = 'tu', seme = 0) {
  const v = seme % 6, k = `${n}|${liv}|${testa}|${v}|${liv ? 1 : FOLTO.k}`
  let z = FATTI.get(k)
  if (!z) {
    const N = new Nastri(), barba = BARBE.includes(n), chioma = CHIOME.includes(n)
    const corto = !!CORTI[n] || ['corona','cortiCoperti'].includes(n)
    if (!liv && (barba || chioma || corto)) N.fine = { barba, folta: n==='barbapiena' || n==='barbalunga', corto, lunghi:LUNGHI.includes(n), seme:v, resto:n==='cortiCoperti' ? 0 : barba ? 820 : 860 }
    if (!liv && FOLTO.k < 1 && RADI.includes(n)) N.rado = Math.pow(FOLTO.k, .6)
    yield* TAGLI[n](N, liv, CRANI[testa], v, testa)
    N.fine=null; N.rado = 1
    if ((!liv || CORTI[n]) && (chioma || corto)) { posaSuTesta(N.P, testa, CRANI[testa], MAGLIE[testa]); yield }
    if (!liv && chioma) yield* radiciFini(N,n,testa,v,MAGLIE[testa],sullaPelle,peli,attaccatura)
    if (!liv && (chioma || corto || n==='basette' || n==='sottoCasco')) {
      liberaOrecchio(N.P,testa,SCIOLTI.includes(n)||n==='ricci')
    }
    if (!liv && VESTE_ORECCHIO.includes(n)) yield* attornoOrecchio(N, n, testa, v, sullaPelle, peli)
    yield
    z = N.pezzo()
    FATTI.set(k, z)
    if (!liv) { const L = [...FATTI.keys()].filter((q) => q.split('|')[1] === '0'); if (L.length > TENUTE) FATTI.delete(L[0]) }
  }
  else if (!liv) { FATTI.delete(k); FATTI.set(k, z) } // usata adesso: va in fondo alla fila
  return z
}
